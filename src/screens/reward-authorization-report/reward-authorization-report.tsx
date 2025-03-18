import { toDotNumberUnit } from "@/src/common/util/util";
import { VStack, HStack, Text } from "@/src/components/ui";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { useTicketReward } from "@/src/hooks/domain/ticket-reward/use-ticket-reward";
import { useTicketType } from "@/src/hooks/domain/ticket-type/use-ticket-type";
import { t } from "i18next";
import React, { useCallback, useEffect, useState } from "react";
import { View, ActivityIndicator, RefreshControl } from "react-native";
import { FlatList } from "react-native-gesture-handler";
import CustomSegmentedControl from "../../components/ui/CustomSegmentedControl/CustomSegmentedControl";
import moment from "moment";
import { CmSelectType } from "../../hooks/domain/common-code/types";
import { AuthorizedOfficerReportRes } from "../../hooks/domain/ticket-reward/types";

const RewardAuthorizationReport = () => {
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
    const [tabIndex, setTabIndex] = useState(0);
    const { useGetRewardAuthorizationReport } = useTicketReward();
    const { useTicketTypeByIdQuery } = useTicketType();
    const { data: ticketTypePrices, isSuccess: isGetByTicketTypeIdSuccess, isLoading: isTicketTypeLoading } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');
    // const [localParams, setLocalParams] = useState<{ start: string, end: string, ticketTypePriceId: string }>({
    //     start: moment().startOf('isoWeek').toISOString(),
    //     end: moment().endOf('isoWeek').toISOString(),
    //     ticketTypePriceId: null,
    // });
    const [params, setParams] = useState<{ start: string, end: string, ticketTypePriceId: string }>({
        start: moment().startOf('isoWeek').toISOString(),
        end: moment().endOf('isoWeek').toISOString(),
        ticketTypePriceId: null,
    });
    const { data: res, error, isLoading, isError, refetch } = useGetRewardAuthorizationReport(
        params,
    );
    const [refreshing, setRefreshing] = useState(false);
    const handleSearch = async () => {
        await refetch();
    };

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
        }
    }, [isGetByTicketTypeIdSuccess, ticketTypePrices]);

    const typeName = ticketTypePrices?.find(
        (e) => e.ticketTypePriceId === params.ticketTypePriceId
    )?.name ?? '';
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
    const renderSummaryItem = ({ item, index }: { item: AuthorizedOfficerReportRes; index: number }) => (
        <VStack key={index} className="gap-5 px-4 py-2">
            <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                <VStack className="border-b pb-2" space="md" reversed={false}>
                    <Text
                        className="font-medium text-typography-900 italic text-lg"
                    >
                        {index + 1}. {"Đại lý"}: {item?.agencyName}({t('com.code')}: {item?.agencyId})
                    </Text>
                </VStack>
                <VStack className="gap-2">
                    <Text className="text-md text-secondary-400 font-medium">
                        {t('lottery.rewardPaidAmount')}:
                    </Text>
                    <Text className="text-md text-black font-semibold">
                        {item.paidPrizeAmount ? toDotNumberUnit(item.paidPrizeAmount) : '_'}
                    </Text>
                </VStack>
                <VStack className="gap-2">
                    <Text className="text-md text-secondary-400 font-medium">
                        {t('lottery.ticketNotMetConditionAmount')}:
                    </Text>
                    <Text className="text-md text-black font-semibold">
                        {item.nonEligibleTicketAmount ? toDotNumberUnit(item.nonEligibleTicketAmount) : '_'}
                    </Text>
                </VStack>
                <VStack className="gap-2">
                    <Text className="text-md text-secondary-400 font-medium">
                        {t('lottery.stockInAmount')}:
                    </Text>
                    <Text className="text-md text-black font-semibold">
                        {item.paidPrizeAmount ? toDotNumberUnit(item.paidPrizeAmount) : '_'}
                    </Text>
                </VStack>
                {/* <VStack className="gap-2">
                    <Text
                        className="text-typography-900 text-base font-semibold text-md"
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {t('com.totalByOrder')}
                    </Text>
                    <HStack space="md" >
                        <VStack className="justify-between flex-1">
                            <Text className="text-md text-secondary-400 font-medium">
                                {t('lottery.rewardPaidAmount')}:
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {item.paidPrizeAmount ? toDotNumberUnit(item.paidPrizeAmount) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="justify-between flex-1">
                            <Text className="text-md text-secondary-400 font-medium">
                                {t('lottery.value(d)')}:
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {item.prizePrice ? toDotNumberUnit(item.prizePrice) : '_'}
                            </Text>
                        </VStack>
                    </HStack>
                </VStack>
                <VStack className="gap-2">
                    <Text
                        className="text-typography-900 text-base font-semibold text-md pb-2"
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {t('lottery.technicalErrorTicket*')}
                    </Text>
                    <HStack space="md" reversed={false} >
                        <VStack className="justify-between flex-1">
                            <Text className="text-md text-secondary-400 font-medium">
                                {t('lottery.quantity(ticket)')}:
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {item.invalidTicketQuantity ? toDotNumberUnit(item.invalidTicketQuantity) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="justify-between flex-1">
                            <Text className="text-md text-secondary-400 font-medium">
                                {t('lottery.value(d)')}:
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {item.invalidPrizePrice ? toDotNumberUnit(item.invalidPrizePrice) : '_'}
                            </Text>
                        </VStack>
                    </HStack>
                </VStack>
                <VStack className="gap-2">
                    <Text
                        className="text-typography-900 text-base font-semibold text-md"
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {t('lottery.rewardExceptSKT')}
                    </Text>
                    <HStack space="md" reversed={false} >
                        <VStack className="justify-between flex-1">
                            <Text className="text-md text-secondary-400 font-medium">
                                {t('lottery.quantity(ticket)')}:
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {(item.invalidTicketQuantity && item.ticketQuantity) ? toDotNumberUnit(item.ticketQuantity - item.invalidTicketQuantity) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="justify-between flex-1">
                            <Text className="text-md text-secondary-400 font-medium">
                                {t('lottery.value(d)')}:
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {(item.prizePrice && item.invalidPrizePrice) ? toDotNumberUnit(item.prizePrice - item.invalidPrizePrice) : '_'}
                            </Text>
                        </VStack>
                    </HStack>
                </VStack> */}
            </VStack>
        </VStack>
    );


    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.rewardAuthorizationReport')} />
                <CustomSegmentedControl
                    values={[t('lottery.byWeek'), t('lottery.byMonth'), t('lottery.byQuarter'), t('lottery.byYear')]}
                    selectedIndex={tabIndex}
                    onChange={
                        (index) => {
                            setTabIndex(index);
                            const year = moment().year();   // Lấy năm hiện tại
                            const month = moment().month(); // Lấy tháng hiện tại (0-11, cần +1 nếu cần 1-12)
                            if (index == 1) {
                                setParams((prev) => ({
                                    ...prev,
                                    start: moment().year(year).month(month).startOf('month').toISOString(),
                                    end: moment().year(year).month(month).endOf('month').toISOString(),
                                }));
                                return;
                            }
                            if (index == 0) {
                                setParams((prev) => ({
                                    ...prev,
                                    start: moment().year(year).month(month).startOf('isoWeek').toISOString(),
                                    end: moment().year(year).month(month).endOf('isoWeek').toISOString(),
                                }));
                                return;
                            }
                            if (index == 2) {
                                setParams((prev) => ({
                                    ...prev,
                                    start: moment().year(year).month(selectedQuarter).startOf('quarter').toISOString(),
                                    end: moment().year(year).month(selectedQuarter).endOf('quarter').toISOString(),
                                }));
                                return;
                            }
                            if (index == 3) {
                                setParams((prev) => ({
                                    ...prev,
                                    start: moment().year(year).month(selectedQuarter).startOf('year').toISOString(),
                                    end: moment().year(year).month(selectedQuarter).endOf('year').toISOString(),
                                }));
                                return;
                            }
                        }}
                />
                <VStack className='w-full px-3'>
                    {tabIndex == 0 && <HStack className='w-full'>
                        <CmInput
                            className="flex-1"
                            type="daterangepicker"
                            inputText={`${moment().startOf('isoWeek').format('DD/MM/YYYY')} - ${moment().endOf('isoWeek').format('DD/MM/YYYY')}`}
                            onInputRangeCalendarChange={function (fromDate: string, toDate: string): void {
                                setParams((prev) => ({ ...prev, start: fromDate, end: toDate }));
                            }}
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
                                onChangeYearQuarter(value, selectedMonth);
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
                            }}
                        />}
                </VStack>
                <VStack space="md" className="items-center w-full px-4">
                    <CmInput
                        isReadOnly={isLoading}
                        className="w-full ios:pb-20 android:pb-10"
                        type="select"
                        placeholder={t("lottery.chooseTicketPeriod")}
                        isRequired={true}
                        inputText={typeName}
                        onInputChange={function (value: string): void {
                            // localParams.ticketPeriodId = value;
                            setParams((prev) => ({ ...prev, ticketTypePriceId: value }));
                            handleSearch();
                        }}
                        options={ticketTypePrices?.map((e) => ({
                            label: e.name,
                            value: e.ticketTypePriceId ?? "",
                        }))}
                    />
                </VStack>

                {/* <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        type="datepicker"
                        inputText={localParams.start ?? ''}
                        onInputChange={function (value: string): void {
                            // localParams.start = value;
                            setLocalParams((prev) => ({ ...prev, start: value }));
                            handleSearch();
                        }}
                    />
                    <CmInput
                        className="flex-1"
                        inputText={localParams.end ?? ''}
                        type="datepicker"
                        placeholder={t("lottery.toDate")}
                        onInputChange={function (value: string): void {
                            // localParams.end = value;
                            setLocalParams((prev) => ({ ...prev, end: value }));
                            handleSearch();
                        }}
                    />
                </HStack> */}


                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
                    res && <FlatList
                        data={res}
                        renderItem={renderSummaryItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    >

                    </FlatList>
                )}
            </VStack>

        </View>

    );

};



export default RewardAuthorizationReport;