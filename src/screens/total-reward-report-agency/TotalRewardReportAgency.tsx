import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Button, ButtonText, ChevronLeftIcon, HStack, Icon, Pressable, RefreshControl, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, FlatList } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { FilterIcon } from 'lucide-react-native';
import { isNullOrWhiteSpace, toDotNumberUnit } from '../../common/util/util';
import { useTicketType } from '../../hooks/domain/ticket-type/use-ticket-type';
import { PrizeStructureTotalRewardReportRes } from '../../hooks/domain/prize-structure/types';
import { useTicketRewardWorkOrder } from '../../hooks/domain/ticket-reward-work-order/use-ticket-reward-work-order';
import moment from 'moment';
import { useAgency } from '@/src/hooks/domain/agency/use-agency';
import CustomAlertDialog from '../../components/ui/custom_dialog/custom_dialog';
import { Footer } from '@expo/html-elements';
import CommonActionSheet from '../../components/ui/common-action-sheet/common-action-sheet';
import { CmSelectType } from '../../hooks/domain/common-code/types';
import CustomSegmentedControl from '../../components/ui/CustomSegmentedControl/CustomSegmentedControl';
import { RotatingLogoLoading } from '../../components/ui/rotating-logo-loading/rotating-logo-loading';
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
const TotalRewardReportAgency = () => {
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
    const [filterWeek, setFilterWeek] = useState<{ ticketTypePriceId?: string, startDate?: string, endDate?: string, agencyId?: string, isAgency?: boolean }>({
        startDate: null,
        endDate: null,
        agencyId: null,
        isAgency: true,
        ticketTypePriceId: null
    })
    const [filterMonthlies, setFilterMonthlies] = useState<{ ticketTypePriceId?: string, startDate?: string, endDate?: string, agencyId?: string, isAgency?: boolean }>({
        startDate: null,
        endDate: null,
        agencyId: null,
        isAgency: true,
        ticketTypePriceId: null
    })
    const [filterQuarters, setFilterQuarters] = useState<{ ticketTypePriceId?: string, startDate?: string, endDate?: string, agencyId?: string, isAgency?: boolean }>({
        startDate: null,
        endDate: null,
        agencyId: null,
        isAgency: true,
        ticketTypePriceId: null

    })
    const [filterYears, setFilterYears] = useState<{ ticketTypePriceId?: string, startDate?: string, endDate?: string, agencyId?: string, isAgency?: boolean }>({
        startDate: null,
        endDate: null,
        agencyId: null,
        isAgency: true,
        ticketTypePriceId: null
    })
    const [tabIndex, setTabIndex] = useState(0);
    const [isDialogOpenUserNotExistAgency, setIsDialogOpenUserNotExistAgency] = useState(false);
    const [showActionsheet, setShowActionsheet] = useState(false)
    const handleClose = () => { setShowActionsheet(false); setShowTotal(false) };
    const [showTotal, setShowTotal] = useState(false)

    // @ ------------------ States ------------------ @ //
    const [refreshing, setRefreshing] = useState(false);
    const [params, setParams] = useState<{ ticketTypePriceId?: string, startDate?: string, endDate?: string, agencyId?: string, isAgency?: boolean }>(
        {
            isAgency: true,
            agencyId: null,
            ticketTypePriceId: null,
            startDate: moment().startOf('month').toISOString(),
            endDate: moment().endOf('month').toISOString(),
        }
    );
    const [localParams, setLocalParams] = useState<{ ticketTypePriceId?: string, startDate?: string, endDate?: string }>({
        ticketTypePriceId: null,
        startDate: moment().startOf('month').toISOString(),
        endDate: moment().endOf('month').toISOString(),
    });
    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetCurrentUserAgencyQuery } = useAgency();
    const { data: currentAgency, isError: isCurrentAgencyError, error: userAgencyError, isSuccess: isCurrentAgencySuccess } = useGetCurrentUserAgencyQuery()
    const { useTicketTypeByIdQuery } = useTicketType();
    const { data: ticketTypePrices, isSuccess: isGetByTicketTypeIdSuccess, isLoading: isTicketTypeLoading, refetch: getTicketType } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');
    const { useGetTotalRewardReportByWeekAgency, useGetTotalRewardReportByMonthAgency, useGetTotalRewardReportByQuarterAgency, useGetTotalRewardReportByYearAgency } = useTicketRewardWorkOrder();
    // const { data: res, error, isLoading, isError, refetch, isSuccess: getReportSuccess } = useGetTotalRewardReportByWeekAgency(
    //     params,
    // );
    const { data: dataWeek, isLoading: isDataByWeekLoading, error: dataTicketPeriodErr, isError: isDataByWeekError, error: dataTicketPeriodError, isSuccess } = useGetTotalRewardReportByWeekAgency(filterWeek)
    const { data: dataMonthly, isLoading: isDataByMonthLoading, error: dataMonthlyErr, isError: isDataMonthlyError, error: dataMonthlyError } = useGetTotalRewardReportByMonthAgency(filterMonthlies)
    const { data: dataQuarter, isLoading: isDataByQuarterLoading, error: dataQuarterErr, isError: isDataQuarterError, error: dataQuarterError } = useGetTotalRewardReportByQuarterAgency(filterQuarters)
    const { data: dataYearly, isLoading: isDataByYearLoading, error: dataYearlyErr, isError: isDataByYearlyError, error: dataYearlyError } = useGetTotalRewardReportByYearAgency(filterYears)
    // @ ------------------ Queries & Mutations ------------------ @ //



    // @ ------------------ Hooks ------------------ @ //
    useEffect(() => {
        if (isCurrentAgencyError && userAgencyError.message.includes("lottery.userNotInAgency")) {
            setIsDialogOpenUserNotExistAgency(true);
        }
        if (isCurrentAgencySuccess && currentAgency) {
            setParams(prev => ({
                ...prev,
                agencyId: currentAgency.businessAgencyId
            }));
            filterWeek.agencyId = currentAgency.businessAgencyId;
            filterMonthlies.agencyId = currentAgency.businessAgencyId;
            filterQuarters.agencyId = currentAgency.businessAgencyId;
            filterYears.agencyId = currentAgency.businessAgencyId;
        }
    }, [isCurrentAgencyError, isCurrentAgencySuccess]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            //  await refetch();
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
        if (currentAgency && !isNullOrWhiteSpace(currentAgency.businessAgencyId)) {
            setParams(prev => ({
                ...prev,
                agencyId: currentAgency.businessAgencyId
            }))
            params.agencyId = currentAgency.businessAgencyId;
        }

    }, [currentAgency]);

    useEffect(() => {
        if (ticketTypePrices || isGetByTicketTypeIdSuccess) {
            setLocalParams((prev) => ({ ...prev, ticketTypePriceId: ticketTypePrices[0]?.ticketTypePriceId }));
            setParams((prev) => ({ ...prev, ticketTypePriceId: ticketTypePrices[0]?.ticketTypePriceId }));

        }
    }, [isGetByTicketTypeIdSuccess, ticketTypePrices])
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
    const calculateTotal = (reportData: PrizeStructureTotalRewardReportRes[], rewardScaleFn: (expense: number) => number) => {
        return reportData.reduce(
            (total, data) => {
                total.ticketAmount += data.ticketAmount || 0;
                total.ticketQuantity += data.ticketQuantity || 0;
                total.ticketExpenseAmount += data.ticketExpenseAmount || 0;
                total.ticketQuantityExpense += data.ticketQuantityExpense || 0;
                total.ticketNotEligableAmount += data.ticketNotEligableAmount || 0;
                total.ticketQuantityNotEligable += data.ticketQuantityNotEligable || 0;
                total.rewardScale += rewardScaleFn(data.ticketExpenseAmount || 0);
                total.winnerPersonalIncomeTax += data.winnerPersonalIncomeTax || 0;
                return total;
            },
            {
                rewardScale: 0,
                ticketAmount: 0,
                ticketExpenseAmount: 0,
                ticketNotEligableAmount: 0,
                ticketQuantity: 0,
                ticketQuantityExpense: 0,
                ticketQuantityNotEligable: 0,
                winnerPersonalIncomeTax: 0,
            }
        );
    };
    const totals = useMemo(() => calculateTotal(tableData, rewardScale), [tableData]);

    const onChangeYearMonth = (selectedYear: string, selectedMonth: string) => {
        if (!selectedYear || !selectedMonth || isNaN(Number(selectedYear)) || isNaN(Number(selectedMonth))) {
            return;
        }
        const year = parseInt(selectedYear, 10);
        const month = parseInt(selectedMonth, 10) - 1;
        setFilterMonthlies({
            agencyId: params.agencyId,
            isAgency: true,
            startDate: moment().year(year).month(month).startOf('month').toISOString(),
            endDate: moment().year(year).month(month).endOf('month').toISOString(),
        });
    }
    const onChangeYearQuarter = (selectedYear: string, selectedQuarter: string) => {
        if (!selectedYear || !selectedQuarter || isNaN(Number(selectedYear)) || isNaN(Number(selectedQuarter))) {
            return;
        }

        const year = parseInt(selectedYear, 10);
        const quarter = parseInt(selectedQuarter, 10);
        setFilterQuarters({
            agencyId: params.agencyId,
            isAgency: true,
            startDate: moment().year(year).quarter(quarter).startOf('quarter').toISOString(),
            endDate: moment().year(year).quarter(quarter).endOf('quarter').toISOString(),
        });
    }
    const onChangeYear = (selectedYear: string) => {
        if (!selectedYear || isNaN(Number(selectedYear))) {
            return;
        }
        const year = parseInt(selectedYear, 10);
        setFilterYears({
            agencyId: params.agencyId,
            isAgency: true,
            startDate: moment().year(year).startOf('year').toISOString(),
            endDate: moment().year(year).endOf('year').toISOString(),
        });
    }

    const renderSummaryItem = ({ item, index }: { item: PrizeStructureTotalRewardReportRes; index: number }) => (
        <VStack key={index} className="border border-border-300 rounded-lg m-2 px-4 py-2 justify-between gap-2" space="sm">
            {/* <Text className="text-slate-800 font-semibold text-lg"
            >
                {index + 1}. {item?.prizeName}
            </Text> */}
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
                    onChange={
                        (index) => {
                            setTabIndex(index);
                            const year = moment().year();   // Lấy năm hiện tại
                            const month = moment().month(); // Lấy tháng hiện tại (0-11, cần +1 nếu cần 1-12)
                            if (index == 1) {
                                setFilterMonthlies((prev) => ({
                                    ...prev,
                                    ticketTypePriceId: ticketTypePrices[0].ticketTypePriceId,
                                    startDate: moment().year(year).month(month).startOf('month').toISOString(),
                                    endDate: moment().year(year).month(month).endOf('month').toISOString(),
                                }));
                                return;
                            }
                            // if (index == 0 && ticketPeriods) {
                            //     setFilterTicketPeriods((prev) => ({
                            //         ...prev,
                            //         startDate: null,
                            //         endDate: null,
                            //     }));
                            //     return;
                            // }
                            if (index == 2) {
                                const currentQuarter = moment().quarter(); // quý hiện tại: 1, 2, 3, 4
                                const currentYear = moment().year();
                                setFilterQuarters((prev) => ({
                                    ...prev,
                                    startDate: moment().year(currentYear).quarter(currentQuarter).startOf('quarter').toISOString(),
                                    endDate: moment().year(currentYear).quarter(currentQuarter).endOf('quarter').toISOString(),
                                    ticketTypePriceId: ticketTypePrices[0].ticketTypePriceId
                                }));
                                return;
                            }
                            if (index == 3) {
                                setFilterYears((prev) => ({
                                    ...prev,
                                    startDate: moment().year(year).month(selectedQuarter).startOf('year').toISOString(),
                                    endDate: moment().year(year).month(selectedQuarter).endOf('year').toISOString(),
                                    ticketTypePriceId: ticketTypePrices[0].ticketTypePriceId
                                }));
                                return;
                            }
                        }}
                />


                {tabIndex == 0 && (isDataByWeekLoading ? <RotatingLogoLoading /> : isDataByWeekError ? <Refresh onPress={onRefresh} /> :
                    (
                        <VStack className="flex-1 gap-2">
                            <HStack className='w-full gap-2 px-2'>
                                {/* <CmInput
                                    className="flex-1"
                                    type="datepicker"
                                    inputText={localParams.startDate ?? ''}
                                    onInputChange={function (value: string): void {
                                        // localParams.startDate = value;
                                        setParams((prev) => ({ ...prev, startDate: value }));
                                        console.log(params);

                                    }}
                                />
                                <CmInput
                                    className="flex-1"
                                    inputText={localParams.endDate ?? ''}
                                    type="datepicker"
                                    placeholder={t("lottery.toDate")}
                                    onInputChange={function (value: string): void {
                                        // localParams.endDate = value;
                                        setParams((prev) => ({ ...prev, endDate: value }));
                                    }}
                                /> */}
                                <CmInput
                                    className="flex-1"
                                    type="daterangepicker"
                                    // defaultValue={`${moment().startOf('week').format('DD/MM/YYYY')} - ${moment().endOf('week').format('DD/MM/YYYY')}`}
                                    onInputRangeCalendarChange={function (fromDate: string, toDate: string): void {
                                        setFilterWeek((prev) => ({ ...prev, startDate: fromDate, endDate: toDate }));
                                    }}
                                />
                            </HStack>
                            <FlatList
                                data={dataWeek}
                                renderItem={renderSummaryItem}
                                keyExtractor={(item, index) => `${index}`}
                                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                            >

                            </FlatList>
                        </VStack>
                    )

                )}
                {tabIndex == 1 && (isDataByMonthLoading ? <RotatingLogoLoading /> : isDataMonthlyError ? <Refresh onPress={onRefresh} /> :
                    (
                        <VStack className="flex-1 gap-2">
                            <HStack className='w-full gap-2 px-2'>
                                <CmInput
                                    className="flex-1"
                                    type="select"
                                    inputText={selectedYear}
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
                                    inputText={selectedMonth}
                                    options={listMonths?.map((e) => ({
                                        label: e.name ?? "",
                                        value: e.id ?? "",
                                    }))}
                                    onInputChange={function (value: string): void {
                                        onChangeYearMonth(selectedYear, value);

                                    }}
                                />
                            </HStack>
                            <FlatList
                                data={dataMonthly}
                                renderItem={renderSummaryItem}
                                keyExtractor={(item, index) => `${index}`}
                                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                            />
                        </VStack>
                    )
                )}
                {tabIndex == 2 && (isDataByQuarterLoading ? <RotatingLogoLoading /> : isDataQuarterError ? <Refresh onPress={onRefresh} /> :
                    (
                        <VStack className="flex-1 gap-2">
                            <HStack className='w-full gap-2 px-2'>
                                <CmInput
                                    className="flex-1"
                                    type="select"
                                    inputText={selectedYear}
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
                                    inputText={selectedQuarter}
                                    options={listQuarters?.map((e) => ({
                                        label: e.name ?? "",
                                        value: e.id ?? "",
                                    }))}
                                    onInputChange={function (value: string): void {
                                        onChangeYearQuarter(selectedYear, value);
                                    }}
                                />
                            </HStack>
                            <FlatList
                                data={dataQuarter}
                                renderItem={renderSummaryItem}
                                keyExtractor={(item, index) => `${index}`}
                                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                            />
                        </VStack>
                    )

                )}
                {tabIndex == 3 && (isDataByYearLoading ? <RotatingLogoLoading /> : isDataByYearlyError ? <Refresh onPress={onRefresh} /> :
                    (
                        <VStack className="flex-1 gap-2">
                            <HStack className='w-full gap-2 px-2'>
                                <CmInput
                                    className="w-full"
                                    type="select"
                                    inputText={selectedYear}
                                    options={listYears?.map((e) => ({
                                        label: e.name ?? "",
                                        value: e.id ?? "",
                                    }))}
                                    onInputChange={function (value: string): void {
                                        onChangeYear(value);
                                    }}
                                />
                            </HStack>
                            <FlatList
                                data={dataYearly}
                                renderItem={renderSummaryItem}
                                keyExtractor={(item, index) => `${index}`}
                                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                            />
                        </VStack>
                    )

                )}
                {(tabIndex === 0 && dataWeek?.length > 0) ||
                    (tabIndex === 1 && dataMonthly?.length > 0) ||
                    (tabIndex === 2 && dataQuarter?.length > 0) ||
                    (tabIndex === 3 && dataYearly?.length > 0) && (
                        <Button
                            className="mx-5"
                            size="md"
                            variant="solid"
                            onPress={() => setShowTotal(true)}
                        >
                            <ButtonText>{t('lottery.total')}</ButtonText>
                        </Button>
                    )}


            </VStack>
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
                                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                </Pressable>
                                <Text className="text-slate-900 bold" size="xl">{t('com.filterKit')}</Text>
                            </HStack>
                            <Text onPress={() => {
                                setLocalParams((prevParams) => ({
                                    ...prevParams,
                                    startDate: moment().startOf('month').toISOString(),
                                    endDate: moment().endOf('month').toISOString(),
                                }));
                            }}>{t("lottery.reset")}</Text>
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
                                inputText={params.ticketTypePriceId}
                                options={ticketTypePrices?.map((e) => ({
                                    label: e.name ?? '',
                                    value: e.ticketTypePriceId ?? "",
                                }))} />
                        </HStack>

                    </VStack>
                    <Button
                        className="w-full mx-10 mt-10  "
                        size="md"
                        variant="solid"
                        onPress={handleFilter}
                    >
                        <ButtonText>{t('lottery.choose')}</ButtonText>
                    </Button>
                </ActionsheetContent>

            </Actionsheet>}
            <CommonActionSheet title={t('lottery.total')} isOpen={showTotal} onClose={handleClose} >
                <Text
                    className="font-medium text-slate-800"
                >
                    {t('lottery.winningTicketsAccordingToTheList')}
                </Text>
                <HStack>

                    <VStack className="flex-1 gap-1">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.totalTicket')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                            className='font-bold'
                        >
                            {totals.ticketQuantity ? toDotNumberUnit(totals.ticketQuantity) : '_'}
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
                            className='font-bold'
                        >
                            {totals.ticketAmount ? toDotNumberUnit(totals.ticketAmount) : '_'}
                        </Text>
                    </VStack>

                </HStack>
                <Text
                    className="font-medium text-slate-800"
                >
                    {t('lottery.winningTicketsAreNotEligibleForPayout')}
                </Text>
                <HStack className="gap-1 justify-end">
                    <VStack className="flex-1 gap-1">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.totalTicket')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                            className='font-bold'
                        >
                            {totals.ticketQuantityNotEligable ? toDotNumberUnit(totals.ticketQuantityNotEligable) : '_'}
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
                            className='font-bold'
                        >
                            {totals.ticketNotEligableAmount ? toDotNumberUnit(totals.ticketNotEligableAmount) : '_'}
                        </Text>
                    </VStack>
                </HStack>
                <Text
                    className="font-medium text-typography-900"
                >
                    {t('lottery.winningTicketsActuallyPayOut')}
                </Text>
                <HStack className="gap-1">
                    <VStack className="flex-1 gap-1">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.ratio')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                            className='font-bold'
                        >
                            {totals.ticketQuantityExpense ? toDotNumberUnit(totals.ticketQuantityExpense) : '_'}
                        </Text>
                    </VStack>
                    <VStack className="flex-1 gap-1">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.intoMoney')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                            className='font-bold'
                        >
                            {totals.ticketExpenseAmount ? toDotNumberUnit(totals.ticketExpenseAmount) : '_'}
                        </Text>
                    </VStack>
                </HStack>
                <Text
                    className="font-medium text-typography-900"
                >
                    {t('lottery.winningTicketsActuallyPayOut')}: {totals.rewardScale.toFixed(1)}
                </Text>
                <Text
                    className="font-medium text-typography-900"
                >
                    {t('lottery.personalIncomeTaxWinners')}: {toDotNumberUnit(totals.winnerPersonalIncomeTax)}
                </Text>
            </CommonActionSheet>

            <CustomAlertDialog
                isOpen={isDialogOpenUserNotExistAgency}
                onClose={() => setIsDialogOpenUserNotExistAgency(false)}
                title={t('lottery.userIsNotInTheAgent')}
                description={t('lottery.uerCurrentlyLoggedInIsNotInTheAgent')}
                cancelText={t('lottery.close')}
                onCancel={() => { setIsDialogOpenUserNotExistAgency(false) }}
            />
        </View>
    );
};

export default TotalRewardReportAgency;