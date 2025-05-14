import { toDotNumberUnit } from "@/src/common/util/util";
import { VStack, HStack, Text, Pressable, Icon, ActionsheetBackdrop, ActionsheetContent, Actionsheet, ActionsheetDragIndicatorWrapper, ActionsheetDragIndicator, ChevronLeftIcon, Button, ButtonText } from "@/src/components/ui";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { useTicketReward } from "@/src/hooks/domain/ticket-reward/use-ticket-reward";
import { useTicketType } from "@/src/hooks/domain/ticket-type/use-ticket-type";
import { t } from "i18next";
import moment from "moment";
import React, { useCallback, useEffect, useState } from "react";
import { View, ActivityIndicator, RefreshControl } from "react-native";
import { FlatList } from "react-native-gesture-handler";
import { CmSelectType } from "../../hooks/domain/common-code/types";
import CustomSegmentedControl from "../../components/ui/CustomSegmentedControl/CustomSegmentedControl";
import { RotatingLogoLoading } from "../../components/ui/rotating-logo-loading/rotating-logo-loading";
import { FilterIcon } from "lucide-react-native";
import CommonActionSheet from "../../components/ui/common-action-sheet/common-action-sheet";
import { Footer } from "@expo/html-elements";
import { RewardDetailReportRes } from "../../hooks/domain/ticket-reward/types";
import { useWorkingWeek } from "../../hooks/domain/working-week/use-working-week";
import CmSelectWorkingWeek from "../../components/ui/cm-input/cm-select-working-week";

const TicketRewardDetailReportScreen = () => {
    const [tabIndex, setTabIndex] = useState(0);
    const [showTotal, setShowTotal] = useState(false)
    const [selectedMonth] = useState<string>((moment().month() + 1).toString());
    const [selectedQuarter] = useState<string>(moment().quarter().toString());
    const [selectedYear] = useState<string>(moment().year().toString());
    const [listYears] = useState<CmSelectType[]>(Array.from({ length: 5 }, (_, i) => ({
        id: (moment().year() - i).toString(),
        name: `Năm ${(moment().year() - i).toString()}`,
    })));
    const [listMonths] = useState<CmSelectType[]>(Array.from({ length: 12 }, (_, i) => ({
        id: (i + 1).toString(),
        name: `Tháng ${(i + 1).toString()}`,
    })));
    const [listQuarters] = useState<CmSelectType[]>([
        { id: '1', name: t('lottery.1stQuarter') },
        { id: '2', name: t('lottery.2ndQuarter') },
        { id: '3', name: t('lottery.3rdQuarter') },
        { id: '4', name: t('lottery.4thQuarter') },
    ]);
    const [typeFilter, setTypeFilter] = useState<string>(null)
    const { useGetRewardDetailReport } = useTicketReward();
    const { useTicketTypeByIdQuery } = useTicketType();
    const { data: ticketTypePrices, isSuccess: isGetByTicketTypeIdSuccess, isLoading: isTicketTypeLoading } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');
    const [localParams, setLocalParams] = useState<{ start: string, end: string, ticketTypePriceId: string, type: string, workingWeekId: string }>({
        start: moment().startOf('week').toISOString(),
        end: moment().endOf('week').toISOString(),
        ticketTypePriceId: null,
        type: 'week',
        workingWeekId: null
    });
    const { useGetAllWorkingWeekQuery } = useWorkingWeek();
    const { data: workingWeeks, isSuccess: isWorkingWeekSuccess, isLoading: isWorkingWeekLoading, refetch: getWorkingWeek } = useGetAllWorkingWeekQuery({ isUsed: true });
    const [params, setParams] = useState<{ start: string, end: string, ticketTypePriceId: string, type: string, workingWeekId: string }>({
        start: moment().startOf('week').toISOString(),
        end: moment().endOf('week').toISOString(),
        ticketTypePriceId: null,
        type: 'week',
        workingWeekId: null
    });
    const { data: res, error, isLoading, isError, refetch } = useGetRewardDetailReport(
        params,
    );
    const [showActionsheet, setShowActionsheet] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const handleClose = () => { setShowActionsheet(false); setShowTotal(false) };
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);

    useEffect(() => {
        if (isGetByTicketTypeIdSuccess && ticketTypePrices?.length > 0) {
            const firstTicketTypePriceId = ticketTypePrices[0]?.ticketTypePriceId ?? null;
            setParams((prev) => ({ ...prev, ticketTypePriceId: firstTicketTypePriceId }));
            setLocalParams((prev) => ({ ...prev, ticketTypePriceId: firstTicketTypePriceId }));
        }
    }, [isGetByTicketTypeIdSuccess, ticketTypePrices]);
    const onChangeYearMonth = (selectedYear: string, selectedMonth: string) => {
        if (!selectedYear || !selectedMonth || isNaN(Number(selectedYear)) || isNaN(Number(selectedMonth))) {
            return;
        }
        const year = parseInt(selectedYear, 10);
        const month = parseInt(selectedMonth, 10) - 1; // Moment.js months are 0-based
        setParams((prev) => ({
            ...prev,
            start: moment().year(year).month(month).startOf('month').toISOString(),
            end: moment().year(year).month(month).endOf('month').toISOString(),
        }));
    }
    const onChangeYearQuarter = (selectedYear: string, selectedQuarter: string) => {
        if (!selectedYear || !selectedQuarter || isNaN(Number(selectedYear)) || isNaN(Number(selectedQuarter))) {
            return;
        }

        const year = parseInt(selectedYear, 10);
        const quarter = parseInt(selectedQuarter, 10);
        setParams((prev) => ({
            ...prev,
            start: moment().year(year).quarter(quarter).startOf('quarter').toISOString(),
            end: moment().year(year).quarter(quarter).endOf('quarter').toISOString(),
        }));
    }
    const onChangeYear = (selectedYear: string) => {
        if (!selectedYear || isNaN(Number(selectedYear))) {
            return;
        }
        const year = parseInt(selectedYear, 10);
        setParams((prev) => ({
            ...prev,
            start: moment().year(year).startOf('year').toISOString(),
            end: moment().year(year).endOf('year').toISOString(),
        }));
    }


    const sumColumn = (
        data: RewardDetailReportRes[],
        columnName: keyof RewardDetailReportRes
    ): number => {
        if (!data || data.length === 0) {
            return 0;
        }

        return data.reduce((prev, curr) => {
            const value = curr[columnName];
            if (typeof value !== 'number' || isNaN(value)) {
                return prev;
            }
            return prev + value;
        }, 0);
    };
    useEffect(() => {
        if (isWorkingWeekSuccess && workingWeeks.length > 0) {
            const today = new Date();
            const currentWeek = workingWeeks.find((e) => {
                const start = new Date(e.startDate);
                const end = new Date(e.endDate);
                return start <= today && today <= end;
            });
            const selectedWeekId = currentWeek?.workingWeekId ?? workingWeeks[0].workingWeekId;
            setLocalParams((prev) => ({
                ...prev,
                start: currentWeek?.startDate,
                end: currentWeek?.endDate,
                workingWeekId: selectedWeekId,
                type: 'week'
            }));
            setParams((prev) => ({
                ...prev,
                start: currentWeek?.startDate,
                end: currentWeek?.endDate,
                workingWeekId: selectedWeekId,
                type: 'week'
            }));
            setTypeFilter(`Từ ngày ${moment(currentWeek?.startDate).format('DD/MM/YYYY')} đến ngày ${moment(currentWeek?.endDate).format('DD/MM/YYYY')}`);
        }
    }, [isWorkingWeekSuccess, workingWeeks]);
    const renderSummaryItem = ({ item, index }: { item: any; index: number }) => (
        <VStack key={index} className="gap-5 px-4 py-2">
            <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                <VStack className="border-b pb-2" space="md" reversed={false}>
                    <Text
                        className="font-medium text-typography-900 italic text-lg"
                    >
                        {index + 1}. {item.customerTypeId === 'CUSTOMER' ? "Khách lẻ" : "Đại lý"}: {item?.agencyName}({t('com.code')}: {item?.agencyId})
                    </Text>
                </VStack>

                {/* Tổng số theo bảng kê */}
                <VStack className="gap-2">
                    <Text
                        className="text-typography-900 text-base font-semibold text-md"
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {t('com.totalByOrder')}
                    </Text>
                    <HStack space="md" className="gap-2">
                        <VStack className="justify-between flex-1 gap-2">
                            <Text className="text-md text-secondary-400 font-medium">
                                {t('lottery.quantity(ticket)')}:
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {item.ticketQuantity ? toDotNumberUnit(item.ticketQuantity) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="justify-between flex-1 gap-2">
                            <Text className="text-md text-secondary-400 font-medium">
                                {t('lottery.value(d)')}:
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {item.prizePrice ? toDotNumberUnit(item.prizePrice) : '_'}
                            </Text>
                        </VStack>
                    </HStack>
                </VStack>

                {/* Vé SKT */}
                <VStack className="gap-2">
                    <Text
                        className="text-typography-900 text-base font-semibold text-md pb-2"
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {t('lottery.technicalErrorTicket*')}
                    </Text>
                    <HStack space="md" reversed={false} >
                        <VStack className="justify-between flex-1 gap-2">
                            <Text className="text-md text-secondary-400 font-medium">
                                {t('lottery.quantity(ticket)')}:
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {item.invalidTicketQuantity ? toDotNumberUnit(item.invalidTicketQuantity) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="justify-between flex-1 gap-2">
                            <Text className="text-md text-secondary-400 font-medium">
                                {t('lottery.value(d)')}:
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {item.invalidPrizePrice ? toDotNumberUnit(item.invalidPrizePrice) : '_'}
                            </Text>
                        </VStack>
                    </HStack>
                </VStack>

                {/* Trả thưởng trừ SKT */}
                <VStack className="gap-2">
                    <Text
                        className="text-typography-900 text-base font-semibold text-md"
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {t('lottery.rewardExceptSKT')}
                    </Text>
                    <HStack space="md" reversed={false} >
                        <VStack className="justify-between flex-1 gap-2">
                            <Text className="text-md text-secondary-400 font-medium">
                                {t('lottery.quantity(ticket)')}:
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {(item.invalidTicketQuantity && item.ticketQuantity) ? toDotNumberUnit(item.ticketQuantity - item.invalidTicketQuantity) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="justify-between flex-1 gap-2">
                            <Text className="text-md text-secondary-400 font-medium">
                                {t('lottery.value(d)')}:
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {(item.prizePrice && item.invalidPrizePrice) ? toDotNumberUnit(item.prizePrice - item.invalidPrizePrice) : '_'}
                            </Text>
                        </VStack>
                    </HStack>
                </VStack>
            </VStack>
        </VStack>
    );

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.detailRewardReport')} rightComponent={
                    <Pressable onPress={() => setShowActionsheet(true)
                    }>
                        <Icon as={FilterIcon} className="text-primary" size='xl' />
                    </Pressable>
                } />
                <CustomSegmentedControl
                    values={[t('lottery.byWeek'), t('lottery.byMonth'), t('lottery.byQuarter'), t('lottery.byYear')]}
                    selectedIndex={tabIndex}
                    onChange={(index) => {
                        setTabIndex(index);
                        const year = moment().year();
                        const month = moment().month(); // 0-based
                        const quarter = moment().quarter(); // 1-based

                        if (index === 0) {
                            setParams((prev) => ({
                                ...prev,
                                start: localParams.start,
                                end: localParams.end,
                                workingWeekId: localParams.workingWeekId,
                                type: 'week',
                                ticketTypePriceId: localParams.ticketTypePriceId
                            }));
                            setTypeFilter(`Từ ngày ${moment(localParams.start).format('DD/MM/YYYY')} đến ngày ${moment(localParams.end).format('DD/MM/YYYY')}`);
                            return;
                        }

                        if (index === 1) {
                            setParams((prev) => ({
                                ...prev,
                                start: moment().year(year).month(month).startOf('month').toISOString(),
                                end: moment().year(year).month(month).endOf('month').toISOString(),
                                type: 'month'
                            }));
                            setTypeFilter(`Tháng ${month + 1}/${year}`);
                            return;
                        }

                        if (index === 2) {
                            setParams((prev) => ({
                                ...prev,
                                start: moment().year(year).quarter(quarter).startOf('quarter').toISOString(),
                                end: moment().year(year).quarter(quarter).endOf('quarter').toISOString(),
                                type: 'quarter'
                            }));
                            setTypeFilter(`Quý ${quarter}/${year}`);
                            return;
                        }

                        if (index === 3) {
                            setParams((prev) => ({
                                ...prev,
                                start: moment().year(year).startOf('year').toISOString(),
                                end: moment().year(year).endOf('year').toISOString(),
                                type: 'year'
                            }));
                            setTypeFilter(`Năm ${year}`);
                            return;
                        }
                    }}
                />
                {/* <CmInput
                    isReadOnly={isLoading}
                    className="w-full ios:pb-20 android:pb-10 px-4"
                    type="select"
                    placeholder={t("lottery.chooseTicketPeriod")}
                    isRequired={true}
                    inputText={typeName}
                    isShowNotSelectedOption={false}
                    onInputChange={function (value: string): void {
                        // localParams.ticketPeriodId = value;
                        setLocalParams((prev) => ({ ...prev, ticketTypePriceId: value }));
                        handleSearch();
                    }}
                    options={ticketTypePrices?.map((e) => ({
                        label: e.name,
                        value: e.ticketTypePriceId ?? "",
                    }))}
                /> */}

                {/* <CmInput
                    className="flex-1 px-4"
                    type="daterangepicker"
                    inputText={`${moment(params.start).format('DD/MM/YYYY')} - ${moment(params.end).format('DD/MM/YYYY')}`}
                    onInputRangeCalendarChange={function (fromDate: string, toDate: string): void {
                        setParams((prev) => ({ ...prev, start: fromDate, end: toDate }));
                    }}
                /> */}
                <VStack className='w-full px-3'>
                    {tabIndex == 0 && <HStack className='w-full'>
                        {/* <CmInput
                            className="flex-1"
                            type="daterangepicker"
                            inputText={`${moment().startOf('week').format('DD/MM/YYYY')} - ${moment().endOf('week').format('DD/MM/YYYY')}`}
                            onInputRangeCalendarChange={function (fromDate: string, toDate: string): void {
                                setParams((prev) => ({ ...prev, start: fromDate, end: toDate }));
                                setTypeFilter(`Từ ngày ${(moment(fromDate).format('DD/MM/YYYY'))} đến ngày ${(moment(toDate).format('DD/MM/YYYY'))}`);
                            }}
                        /> */}
                        <CmSelectWorkingWeek
                            isReadOnly={isLoading}
                            className="flex-1"
                            placeholder={t("lottery.chooseTicketPeriod")}
                            isRequired={true}
                            options={workingWeeks}
                            onInputChange={(value) => {
                                setParams((prev) => ({
                                    ...prev,
                                    start: value?.startDate,
                                    end: value?.endDate,
                                    workingWeekId: value?.workingWeekId,
                                    type: 'week'
                                }));
                                setLocalParams((prev) => ({
                                    ...prev,
                                    start: value?.startDate,
                                    end: value?.endDate,
                                    type: 'week',
                                    workingWeekId: value?.workingWeekId,
                                }));
                                setTypeFilter(`Từ ngày ${moment(value?.startDate).format('DD/MM/YYYY')} đến ngày ${moment(value?.endDate).format('DD/MM/YYYY')}`);
                            }}
                            inputText={localParams?.workingWeekId}
                        />
                    </HStack>}
                    {tabIndex == 1 && <HStack className='w-full gap-2'>
                        <CmInput
                            className="flex-1"
                            type="select"
                            defaultValue={selectedYear}
                            options={listYears?.map((e) => ({
                                label: e.name ?? "",
                                value: e.id ?? "",
                            }))}
                            onInputChange={function (value: string): void {
                                onChangeYearMonth(value, selectedMonth);
                                setTypeFilter(`Tháng ${selectedMonth}/${value}`);
                            }}
                        />
                        <CmInput
                            className="flex-1"
                            type="select"
                            defaultValue={selectedMonth}
                            options={listMonths?.map((e) => ({
                                label: e.name ?? "",
                                value: e.id ?? "",
                            }))}
                            onInputChange={function (value: string): void {
                                onChangeYearMonth(selectedYear, value);
                                setTypeFilter(`Tháng ${value}/${selectedYear}`);
                            }}
                        />
                    </HStack>}
                    {tabIndex == 2 && <HStack className='w-full gap-2'>
                        <CmInput
                            className="flex-1"
                            type="select"
                            defaultValue={selectedYear}
                            options={listYears?.map((e) => ({
                                label: e.name ?? "",
                                value: e.id ?? "",
                            }))}
                            onInputChange={function (value: string): void {
                                onChangeYearQuarter(value, selectedQuarter);
                                setTypeFilter(`Quý ${selectedQuarter}/${value}`);
                            }}
                        />
                        <CmInput
                            className="flex-1"
                            type="select"
                            defaultValue={selectedQuarter}
                            options={listQuarters?.map((e) => ({
                                label: e.name ?? "",
                                value: e.id ?? "",
                            }))}
                            onInputChange={function (value: string): void {
                                onChangeYearQuarter(selectedYear, value);
                                setTypeFilter(`Quý ${value}/${selectedYear}`);
                            }}
                        />
                    </HStack>}
                    {tabIndex == 3 &&
                        <CmInput
                            className="w-full"
                            type="select"
                            defaultValue={selectedYear}
                            options={listYears?.map((e) => ({
                                label: e.name ?? "",
                                value: e.id ?? "",
                            }))}
                            onInputChange={function (value: string): void {
                                onChangeYear(value);
                                setTypeFilter(`Năm ${value}`);
                            }}
                        />}
                </VStack>

                {isLoading ? <RotatingLogoLoading /> : (isError) ? <Refresh onPress={refetch} /> : (
                    res && <FlatList
                        data={res}
                        renderItem={renderSummaryItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                        showsVerticalScrollIndicator={false}
                    >
                    </FlatList>
                )}
                <Footer>
                    {(Array.isArray(res)) && (
                        res.length > 0 && <VStack
                            className="border-t border-border-300 rounded-lg px-4 pt-3 justify-between gap-1"
                            space="sm">
                            <Button
                                size="md"
                                variant="solid"
                                onPress={() => setShowTotal(true)}
                                disabled={isLoading}
                            >
                                {!isLoading ? <ButtonText>{t('lottery.total')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                            </Button>
                        </VStack>
                    )}
                </Footer>
                {showActionsheet && <Actionsheet isOpen={showActionsheet} onClose={handleClose}>
                    <ActionsheetBackdrop />
                    <ActionsheetContent className="w-full ios:pb-20 android:pb-10">
                        <ActionsheetDragIndicatorWrapper>
                            <ActionsheetDragIndicator />
                        </ActionsheetDragIndicatorWrapper>
                        <VStack className=" w-full">
                            <HStack
                                className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between"
                                space="md"
                            >
                                <HStack className="items-center" space="xl">
                                    <Pressable
                                        onPress={() => {
                                            setShowActionsheet(false)
                                        }}
                                    >
                                        <Icon as={ChevronLeftIcon} className="text-slate-900" size='xl' />
                                    </Pressable>
                                    <Text className="text-slate-900 bold" size="xl">{t('com.filterKit')}</Text>
                                </HStack>
                            </HStack>
                        </VStack>
                        <VStack className="py-5 gap-2">
                            <HStack className="w-full justify-between gap-5 pb-3">
                                <CmInput
                                    isShowNotSelectedOption={false}
                                    className="flex-1"
                                    label={t("lottery.faceValue")}
                                    type="select"
                                    onInputChange={function (value: string): void {
                                        setParams(prev => ({
                                            ...prev,
                                            ticketPeriodId: value
                                        }));
                                    }}
                                    defaultValue={params.ticketTypePriceId}
                                    options={ticketTypePrices?.map((e) => ({
                                        label: e.name ?? '',
                                        value: e.ticketTypePriceId ?? "",
                                    }))} />
                            </HStack>
                        </VStack>
                    </ActionsheetContent>
                </Actionsheet>}
                {showTotal && <CommonActionSheet title={t('lottery.total')} isOpen={showTotal} onClose={handleClose}>
                    <Text className='text-lg font-bold text-slate-800 underline'>{`${t('lottery.detailRewardReport')} ${typeFilter || '-'}`}</Text>
                    <VStack className="gap-2">
                        <Text className="text-typography-900 text-base font-semibold text-md">
                            {t('com.totalByOrder')}
                        </Text>
                        <HStack className="gap-2">
                            <VStack className="flex-1 gap-2">
                                <Text className="text-md text-secondary-400 font-medium">
                                    {t('lottery.quantity(ticket)')}:
                                </Text>
                                <Text className="text-md text-black font-semibold">
                                    {toDotNumberUnit(sumColumn(res, 'ticketQuantity'))}
                                </Text>
                            </VStack>
                            <VStack className="flex-1 gap-2">
                                <Text className="text-md text-secondary-400 font-medium">
                                    {t('lottery.value(d)')}:
                                </Text>
                                <Text className="text-md text-black font-semibold">
                                    {toDotNumberUnit(sumColumn(res, 'prizePrice'))}
                                </Text>
                            </VStack>
                        </HStack>
                    </VStack>

                    <VStack className="gap-2">
                        <Text className="text-typography-900 text-base font-semibold text-md">
                            {t('lottery.technicalErrorTicket*')}
                        </Text>
                        <HStack className="gap-2">
                            <VStack className="flex-1 gap-2">
                                <Text className="text-md text-secondary-400 font-medium">
                                    {t('lottery.quantity(ticket)')}:
                                </Text>
                                <Text className="text-md text-black font-semibold">
                                    {toDotNumberUnit(sumColumn(res, 'invalidTicketQuantity'))}
                                </Text>
                            </VStack>
                            <VStack className="flex-1 gap-2">
                                <Text className="text-md text-secondary-400 font-medium">
                                    {t('lottery.value(d)')}:
                                </Text>
                                <Text className="text-md text-black font-semibold">
                                    {toDotNumberUnit(sumColumn(res, 'invalidPrizePrice'))}
                                </Text>
                            </VStack>
                        </HStack>
                    </VStack>

                    <VStack className="gap-2">
                        <Text className="text-typography-900 text-base font-semibold text-md">
                            {t('lottery.rewardExceptSKT')}
                        </Text>
                        <HStack className="gap-2">
                            <VStack className="flex-1 gap-2">
                                <Text className="text-md text-secondary-400 font-medium">
                                    {t('lottery.quantity(ticket)')}:
                                </Text>
                                <Text className="text-md text-black font-semibold">
                                    {toDotNumberUnit(
                                        sumColumn(res, 'ticketQuantity') -
                                        sumColumn(res, 'invalidTicketQuantity')
                                    )}
                                </Text>
                            </VStack>
                            <VStack className="flex-1 gap-2">
                                <Text className="text-md text-secondary-400 font-medium">
                                    {t('lottery.value(d)')}:
                                </Text>
                                <Text className="text-md text-black font-semibold">
                                    {toDotNumberUnit(
                                        sumColumn(res, 'prizePrice') -
                                        sumColumn(res, 'invalidPrizePrice')
                                    )}
                                </Text>
                            </VStack>
                        </HStack>
                    </VStack>

                </CommonActionSheet>}
            </VStack>

        </View>

    );

};



export default TicketRewardDetailReportScreen;