import React, { useCallback, useEffect, useState } from 'react';
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Button, ButtonText, ChevronLeftIcon, HStack, Icon, Pressable, RefreshControl, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, FlatList } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { FilterIcon } from 'lucide-react-native';
import { toDotNumberUnit } from '../../common/util/util';
import { useTicketType } from '../../hooks/domain/ticket-type/use-ticket-type';
import { PrizeStructureTotalRewardReportRes } from '../../hooks/domain/prize-structure/types';
import { useTicketRewardWorkOrder } from '../../hooks/domain/ticket-reward-work-order/use-ticket-reward-work-order';
import moment from 'moment';
import CustomSegmentedControl from '../../components/ui/CustomSegmentedControl/CustomSegmentedControl';
import { CmSelectType } from '../../hooks/domain/common-code/types';
import { Footer } from '@expo/html-elements';
import CommonActionSheet from '../../components/ui/common-action-sheet/common-action-sheet';
import { RotatingLogoLoading } from '../../components/ui/rotating-logo-loading/rotating-logo-loading';
import { useWorkingWeek } from '../../hooks/domain/working-week/use-working-week';
import CmSelectWorkingWeek from '../../components/ui/cm-input/cm-select-working-week';
const sortOrder = [
    'REWARD_TYPE_8',
    'REWARD_TYPE_7',
    'REWARD_TYPE_6',
    'REWARD_TYPE_5',
    'REWARD_TYPE_4',
    'REWARD_TYPE_3',
    'REWARD_TYPE_2',
    'REWARD_TYPE_1',
    'REWARD_TYPE_DB',
    'REWARD_TYPE_PDB',
    'REWARD_TYPE_KK'
];

interface Total {
    ticketQuantity: number;
    ticketAmount: number;
    ticketQuantityNotEligable: number;
    ticketNotEligableAmount: number;
    ticketQuantityExpense: number;
    ticketExpenseAmount: number;
    rewardScale: number;
    winnerPersonalIncomeTax: number;
}

const TotalRewardReport = () => {
    const [total, setTotal] = useState<Total>({
        ticketQuantity: 0,
        ticketAmount: 0,
        ticketQuantityNotEligable: 0,
        ticketNotEligableAmount: 0,
        ticketQuantityExpense: 0,
        ticketExpenseAmount: 0,
        rewardScale: 0,
        winnerPersonalIncomeTax: 0,
    });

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
    const [showTotal, setShowTotal] = useState(false)
    const [showActionsheet, setShowActionsheet] = useState(false);
    const [tabIndex, setTabIndex] = useState(0);
    const handleClose = () => { setShowActionsheet(false); setShowTotal(false) };
    // @ ------------------ States ------------------ @ //
    const [refreshing, setRefreshing] = useState(false);
    const [params, setParams] = useState<{ ticketTypePriceId?: string, startDate?: string, endDate?: string, type: string, workingWeekId: string }>(
        {
            ticketTypePriceId: null,
            startDate: moment().startOf('week').toISOString(),
            endDate: moment().endOf('week').toISOString(),
            type: 'week',
            workingWeekId: null
        }
    );
    const [localParams, setLocalParams] = useState<{ ticketTypePriceId?: string, startDate?: string, endDate?: string, type: string, workingWeekId: string }>({
        ticketTypePriceId: null,
        startDate: moment().startOf('week').toISOString(),
        endDate: moment().endOf('week').toISOString(),
        type: 'week',
        workingWeekId: null
    });
    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetAllWorkingWeekQuery } = useWorkingWeek();
    const { data: workingWeeks, isSuccess: isWorkingWeekSuccess, isLoading: isWorkingWeekLoading, refetch: getWorkingWeek } = useGetAllWorkingWeekQuery({ isUsed: true });

    const { useTicketTypeByIdQuery } = useTicketType();
    const { data: ticketTypePrices, isSuccess: isGetByTicketTypeIdSuccess, isLoading: isTicketTypeLoading, refetch: getTicketType } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');
    const { useGetTotalRewardReport } = useTicketRewardWorkOrder();
    const { data: res, error, isLoading, isError, refetch, isSuccess: getReportSuccess } = useGetTotalRewardReport(
        params,
    );
    // @ ------------------ Queries & Mutations ------------------ @ //



    // @ ------------------ Hooks ------------------ @ //
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
            await getTicketType();
        }, 2000);
    }, []);


    // @ ------------------ Functions & Callback functions ------------------ @ //
    const handleFilter = () => {
        setParams(localParams);
        setShowActionsheet(false);
    };
    const [tableData, setTableData] = useState<PrizeStructureTotalRewardReportRes[]>([]);


    useEffect(() => {
        if (ticketTypePrices || isGetByTicketTypeIdSuccess) {
            setLocalParams((prev) => ({ ...prev, ticketTypePriceId: ticketTypePrices[0]?.ticketTypePriceId }));
            setParams((prev) => ({ ...prev, ticketTypePriceId: ticketTypePrices[0]?.ticketTypePriceId }));

        }
    }, [isGetByTicketTypeIdSuccess, ticketTypePrices])
    useEffect(() => {
        if (res && getReportSuccess) {
            const dataSort = [...res].filter(item => item.ticketQuantity && item.ticketAmount)
                .sort((a, b) => {
                    const indexA = sortOrder.indexOf(a.rewardTypeId);
                    const indexB = sortOrder.indexOf(b.rewardTypeId);
                    if (a.rewardTypeId === null) return 1;
                    if (b.rewardTypeId === null) return -1;
                    return indexA - indexB;
                });
            setTableData(dataSort);
        }
    }, [getReportSuccess, res]);
    const totalPrice = () => {
        if (!tableData) return;
        return tableData.reduce(
            (total, data) => total + (data.ticketExpenseAmount || 0),
            0
        );
    }
    const rewardScale = (price: number): number => {
        let total = totalPrice();
        return (price * 100) / total;
    }
    const onChangeYearMonth = (selectedYear: string, selectedMonth: string) => {
        if (!selectedYear || !selectedMonth || isNaN(Number(selectedYear)) || isNaN(Number(selectedMonth))) {
            return;
        }
        const year = parseInt(selectedYear, 10);
        const month = parseInt(selectedMonth, 10) - 1; // Moment.js months are 0-based
        setParams((prev) => ({
            ...prev,
            startDate: moment().year(year).month(month).startOf('month').toISOString(),
            endDate: moment().year(year).month(month).endOf('month').toISOString(),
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
            startDate: moment().year(year).quarter(quarter).startOf('quarter').toISOString(),
            endDate: moment().year(year).quarter(quarter).endOf('quarter').toISOString(),
        }));
    }
    const onChangeYear = (selectedYear: string) => {
        if (!selectedYear || isNaN(Number(selectedYear))) {
            return;
        }
        const year = parseInt(selectedYear, 10);
        setParams((prev) => ({
            ...prev,
            startDate: moment().year(year).startOf('year').toISOString(),
            endDate: moment().year(year).endOf('year').toISOString(),
        }));
    }
    // const rewardScale = (ticketExpenseAmount: number = 0) => {
    //     // Define your reward scale calculation logic here
    //     return ticketExpenseAmount * 0.1; // Example logic (modify as needed)
    // };

    useEffect(() => {
        const newTotal = tableData.reduce(
            (acc, data) => {
                acc.ticketAmount += data.ticketAmount || 0;
                acc.ticketQuantity += data.ticketQuantity || 0;
                acc.ticketExpenseAmount += data.ticketExpenseAmount || 0;
                acc.ticketQuantityExpense += data.ticketQuantityExpense || 0;
                acc.ticketNotEligableAmount += data.ticketNotEligableAmount || 0;
                acc.ticketQuantityNotEligable += data.ticketQuantityNotEligable || 0;
                acc.rewardScale += rewardScale(data.ticketExpenseAmount);
                acc.winnerPersonalIncomeTax += data.winnerPersonalIncomeTax || 0;
                return acc;
            },
            {
                ticketQuantity: 0,
                ticketAmount: 0,
                ticketQuantityNotEligable: 0,
                ticketNotEligableAmount: 0,
                ticketQuantityExpense: 0,
                ticketExpenseAmount: 0,
                rewardScale: 0,
                winnerPersonalIncomeTax: 0,
            }
        );
        setTotal(newTotal);
    }, [tableData]); // Recalculate when reportData changes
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
                startDate: currentWeek?.startDate,
                endDate: currentWeek?.endDate,
                workingWeekId: selectedWeekId
            }));
            setParams((prev) => ({
                ...prev,
                startDate: currentWeek?.startDate,
                endDate: currentWeek?.endDate,
                workingWeekId: selectedWeekId
            }));
            setTypeFilter(`Từ ngày ${moment(currentWeek?.startDate).format('DD/MM/YYYY')} đến ngày ${moment(currentWeek?.endDate).format('DD/MM/YYYY')}`);
        }
    }, [isWorkingWeekSuccess, workingWeeks]);
    const renderSummaryItem = ({ item, index }: { item: PrizeStructureTotalRewardReportRes; index: number }) => (
        <VStack className="border border-border-300 rounded-lg m-2 px-4 py-2 justify-between gap-3" space="sm">
            <Text
                className="font-medium text-typography-900 text-lg"
            >
                {t('lottery.prizeStructureDetail')}
            </Text>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.prize')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        className='text-typography-900 font-bold italic underline'
                    >
                        {item?.prizeName ?? '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.value(d)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.prizePrice ? toDotNumberUnit(item?.prizePrice) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <Text
                className="font-medium text-typography-900 text-lg"
            >
                {t('lottery.ticketRewardByOrder')}
            </Text>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.quantity(ticket)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        className='text-typography-900 font-bold'
                    >
                        {item?.ticketQuantity ? toDotNumberUnit(item?.ticketQuantity) : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.value(d)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.ticketAmount ? toDotNumberUnit(item?.ticketAmount) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <Text
                className="font-medium text-typography-900 text-lg"
            >
                {t('lottery.ticketRewardNotMeetCondition')}
            </Text>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.quantity(ticket)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.ticketQuantityNotEligable ? toDotNumberUnit(item?.ticketQuantityNotEligable) : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.value(d)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.ticketNotEligableAmount ? toDotNumberUnit(item?.ticketNotEligableAmount) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <Text
                className="font-medium text-typography-900 text-lg"
            >
                {t('lottery.ticketRewardRealExpense')}
            </Text>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.quantity(ticket)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.ticketQuantityExpense ? toDotNumberUnit(item?.ticketQuantityExpense) : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.value(d)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.ticketExpenseAmount ? toDotNumberUnit(item?.ticketExpenseAmount) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <HStack className="flex-1 gap-2">
                <Text
                    className="font-medium text-slate-800"
                >
                    {t('lottery.ticketRewardRealExpense')}(%):
                </Text>
                <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    className='text-typography-900 font-bold'
                >
                    {item.ticketExpenseAmount ? rewardScale(item.ticketExpenseAmount).toFixed(1) : '_'}
                </Text>
            </HStack>
            <HStack className="flex-1 gap-2">
                <Text
                    className="font-medium text-slate-800"
                >
                    {t('lottery.prizeWinnerPersonalIncomeTax')}:
                </Text>
                <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    className='text-typography-900 font-bold'
                >
                    {item?.winnerPersonalIncomeTax ? toDotNumberUnit(item?.winnerPersonalIncomeTax) : '_'}
                </Text>
            </HStack>
        </VStack>
    )


    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.totalRewardReport')}
                    rightComponent={
                        <Pressable onPress={() => setShowActionsheet(true)
                        }>
                            <Icon as={FilterIcon} className="text-primary" size='xl' />
                        </Pressable>
                    }
                />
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
                                startDate: localParams.startDate,
                                endDate: localParams.endDate,
                                ticketTypePriceId: localParams.ticketTypePriceId,
                                type: 'week'
                            }));
                            setTypeFilter(`Từ ngày ${moment(localParams.start).format('DD/MM/YYYY')} đến ngày ${moment(localParams.end).format('DD/MM/YYYY')}`);
                            return;
                        }

                        if (index === 1) {
                            setParams((prev) => ({
                                ...prev,
                                startDate: moment().year(year).month(month).startOf('month').toISOString(),
                                endDate: moment().year(year).month(month).endOf('month').toISOString(),
                                type: 'month'
                            }));
                            setTypeFilter(`Tháng ${month + 1}/${year}`);
                            return;
                        }

                        if (index === 2) {
                            setParams((prev) => ({
                                ...prev,
                                startDate: moment().year(year).quarter(quarter).startOf('quarter').toISOString(),
                                endDate: moment().year(year).quarter(quarter).endOf('quarter').toISOString(),
                                type: 'quarter'
                            }));
                            setTypeFilter(`Quý ${quarter}/${year}`);
                            return;
                        }

                        if (index === 3) {
                            setParams((prev) => ({
                                ...prev,
                                startDate: moment().year(year).startOf('year').toISOString(),
                                endDate: moment().year(year).endOf('year').toISOString(),
                                type: 'year'
                            }));
                            setTypeFilter(`Năm ${year}`);
                            return;
                        }
                    }}
                />
                <VStack className='w-full px-3'>
                    {tabIndex == 0 && <HStack className='w-full'>
                        {/* <CmInput
                            className="flex-1"
                            type="daterangepicker"
                            inputText={`${moment().startOf('week').format('DD/MM/YYYY')} - ${moment().endOf('week').format('DD/MM/YYYY')}`}
                            onInputRangeCalendarChange={function (fromDate: string, toDate: string): void {
                                setParams((prev) => ({ ...prev, startDate: fromDate, endDate: toDate }));
                                setTypeFilter(`Từ ngày ${(moment(fromDate).format('DD/MM/YYYY'))} đến ngày ${(moment(toDate).format('DD/MM/YYYY'))}`);
                            }}
                        /> */}

                        {/* <CmSelectWorkingWeek
                            isReadOnly={isLoading}
                            className="flex-1"
                            placeholder={t("lottery.chooseTicketPeriod")}
                            isRequired={true}
                            onInputChange={function (value: string): void {
                                console.log(value);
                            }}
                            options={workingWeeks?.map((e) => ({
                                label: `${e.weekName}(${moment(e.startDate).format('DD/MM/YYYY')} - ${moment(e.endDate).format('DD/MM/YYYY')})`,
                                value: e.workingWeekId ?? "",
                            }))}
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
                                    startDate: value?.startDate,
                                    endDate: value?.endDate,
                                    workingWeekId: value?.workingWeekId,
                                    type: 'week'
                                }));
                                setLocalParams((prev) => ({
                                    ...prev,
                                    startDate: value?.startDate,
                                    endDate: value?.endDate,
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
                {isLoading || isTicketTypeLoading ? <RotatingLogoLoading /> : (isError) ? <Refresh onPress={onRefresh} /> : (
                    res && <FlatList
                        data={tableData}
                        renderItem={renderSummaryItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                        showsVerticalScrollIndicator={false}
                    >

                    </FlatList>
                )}
                <Footer>
                    {(Array.isArray(tableData)) && (
                        tableData.length > 0 && <VStack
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
                {showTotal && <CommonActionSheet title={t('lottery.total')} isOpen={showTotal} onClose={handleClose}>
                    <Text className='text-lg font-bold text-slate-800 underline'>{`${t('lottery.totalRewardReport')} ${typeFilter || '-'}`}</Text>
                    <Text
                        className="font-medium text-typography-900 text-lg"
                    >
                        {t('lottery.ticketRewardByOrder')}
                    </Text>
                    <HStack className="gap-1">
                        <VStack className="flex-1 gap-1">
                            <Text
                                className="font-medium text-slate-800"
                            >
                                {t('lottery.quantity(ticket)')}
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                                className='text-typography-900 font-bold'
                            >
                                {total?.ticketQuantity ? toDotNumberUnit(total?.ticketQuantity) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="flex-1 gap-1">
                            <Text
                                className="font-medium text-slate-800"
                            >
                                {t('lottery.value(d)')}
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {total?.ticketAmount ? toDotNumberUnit(total?.ticketAmount) : '_'}
                            </Text>
                        </VStack>
                    </HStack>
                    <Text
                        className="font-medium text-typography-900 text-lg"
                    >
                        {t('lottery.ticketRewardNotMeetCondition')}
                    </Text>
                    <HStack className="gap-1">
                        <VStack className="flex-1 gap-1">
                            <Text
                                className="font-medium text-slate-800"
                            >
                                {t('lottery.quantity(ticket)')}
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {total?.ticketQuantityNotEligable ? toDotNumberUnit(total?.ticketQuantityNotEligable) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="flex-1 gap-1">
                            <Text
                                className="font-medium text-slate-800"
                            >
                                {t('lottery.value(d)')}
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {total?.ticketNotEligableAmount ? toDotNumberUnit(total?.ticketNotEligableAmount) : '_'}
                            </Text>
                        </VStack>
                    </HStack>
                    <Text
                        className="font-medium text-typography-900 text-lg"
                    >
                        {t('lottery.ticketRewardRealExpense')}
                    </Text>
                    <HStack className="gap-1">
                        <VStack className="flex-1 gap-1">
                            <Text
                                className="font-medium text-slate-800"
                            >
                                {t('lottery.quantity(ticket)')}
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {total?.ticketQuantityExpense ? toDotNumberUnit(total?.ticketQuantityExpense) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="flex-1 gap-1">
                            <Text
                                className="font-medium text-slate-800"
                            >
                                {t('lottery.value(d)')}
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {total?.ticketExpenseAmount ? toDotNumberUnit(total?.ticketExpenseAmount) : '_'}
                            </Text>
                        </VStack>
                    </HStack>
                    <HStack className="flex-1 gap-1 flex-wrap">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.ticketRewardRealExpense')}(%):
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                            className='text-typography-900 font-bold'
                        >
                            {total.ticketExpenseAmount ? rewardScale(total.ticketExpenseAmount).toFixed(1) : '_'}
                        </Text>
                    </HStack>
                    <HStack className="flex-1 gap-1 flex-wrap">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.prizeWinnerPersonalIncomeTax')}:
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                            className='text-typography-900 font-bold'
                        >
                            {total?.winnerPersonalIncomeTax ? toDotNumberUnit(total?.winnerPersonalIncomeTax) : '_'}
                        </Text>
                    </HStack>
                </CommonActionSheet>}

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
            </VStack>
        </View>
    );
};

export default TotalRewardReport;