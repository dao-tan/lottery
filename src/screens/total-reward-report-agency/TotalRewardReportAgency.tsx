import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Button, ButtonText, ChevronLeftIcon, HStack, Icon, Pressable, RefreshControl, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { FlatList } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { FilterIcon } from 'lucide-react-native';
import { isNullOrWhiteSpace, toDotNumberUnit } from '../../common/util/util';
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
            startDate: moment().startOf('week').toISOString(),
            endDate: moment().endOf('week').toISOString(),
        }
    );
    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetCurrentUserAgencyQuery } = useAgency();
    const { data: currentAgency, isError: isCurrentAgencyError, error: userAgencyError, isSuccess: isCurrentAgencySuccess } = useGetCurrentUserAgencyQuery()
    const { useGetTotalRewardReportByWeekAgency, useGetTotalRewardReportByMonthAgency, useGetTotalRewardReportByQuarterAgency, useGetTotalRewardReportByYearAgency } = useTicketRewardWorkOrder();
    const { data: res, isLoading: isLoadingReport, error: dataTicketPeriodErr, isError: isErrorReport, error: dataTicketPeriodError, isSuccess } = useGetTotalRewardReportByWeekAgency(params)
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
        }
    }, [isCurrentAgencyError, isCurrentAgencySuccess]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            //  await refetch();
            // await getTicketType();
        }, 2000);
    }, []);


    // @ ------------------ Functions & Callback functions ------------------ @ //
    const handleFilter = () => {
        setShowActionsheet(false);
    };
    useEffect(() => {
        if (currentAgency && !isNullOrWhiteSpace(currentAgency.businessAgencyId)) {
            setParams(prev => ({
                ...prev,
                agencyId: currentAgency.businessAgencyId
            }))
            params.agencyId = currentAgency.businessAgencyId;
        }

    }, [currentAgency]);
    const totalPrice = () => {
        if (!res) return;
        return res.reduce(
            (total, data) => total + (data.ticketExpenseAmount || 0),
            0
        );
    }
    const rewardScale = (price: number): number => {
        let total = totalPrice();
        return (price * 100) / total;
    }
    const calculateTotal = (reportData: PrizeStructureTotalRewardReportRes[], rewardScaleFn: (expense: number) => number) => {
        if (!reportData || reportData.length === 0) {
            return {
                rewardScale: 0,
                ticketAmount: 0,
                ticketExpenseAmount: 0,
                ticketNotEligableAmount: 0,
                ticketQuantity: 0,
                ticketQuantityExpense: 0,
                ticketQuantityNotEligable: 0,
                winnerPersonalIncomeTax: 0,
            };
        }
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
    const totals = useMemo(() => calculateTotal(res, rewardScale), [res]);

    const onChangeYearMonth = (selectedYear: string, selectedMonth: string) => {
        if (!selectedYear || !selectedMonth || isNaN(Number(selectedYear)) || isNaN(Number(selectedMonth))) {
            return;
        }
        const year = parseInt(selectedYear, 10);
        const month = parseInt(selectedMonth, 10) - 1;
        setParams({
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
        setParams({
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
        setParams({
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
                />
                <CustomSegmentedControl
                    values={[t('lottery.byWeek'), t('lottery.byMonth'), t('lottery.byQuarter'), t('lottery.byYear')]}
                    selectedIndex={tabIndex}
                    onChange={
                        (index) => {
                            setTabIndex(index);
                            const year = moment().year();   // Lấy năm hiện tại
                            const month = moment().month(); // Lấy tháng hiện tại (0-11, cần +1 nếu cần 1-12)
                            if (index == 0) {
                                setParams((prev) => ({
                                    ...prev,
                                    startDate: moment().startOf('week').toISOString(),
                                    endDate: moment().endOf('week').toISOString(),
                                }));
                                return;
                            }
                            if (index == 1) {
                                setParams((prev) => ({
                                    ...prev,
                                    // ticketTypePriceId: ticketTypePrices[0].ticketTypePriceId,
                                    startDate: moment().year(year).month(month).startOf('month').toISOString(),
                                    endDate: moment().year(year).month(month).endOf('month').toISOString(),
                                }));
                                return;
                            }
                            if (index == 2) {
                                const currentQuarter = moment().quarter(); // quý hiện tại: 1, 2, 3, 4
                                const currentYear = moment().year();
                                setParams((prev) => ({
                                    ...prev,
                                    startDate: moment().year(currentYear).quarter(currentQuarter).startOf('quarter').toISOString(),
                                    endDate: moment().year(currentYear).quarter(currentQuarter).endOf('quarter').toISOString(),
                                    // ticketTypePriceId: ticketTypePrices[0].ticketTypePriceId
                                }));
                                return;
                            }
                            if (index == 3) {
                                setParams((prev) => ({
                                    ...prev,
                                    startDate: moment().year(year).month(selectedQuarter).startOf('year').toISOString(),
                                    endDate: moment().year(year).month(selectedQuarter).endOf('year').toISOString(),
                                    // ticketTypePriceId: ticketTypePrices[0].ticketTypePriceId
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
                            inputText={`${moment().startOf('week').format('DD/MM/YYYY')} - ${moment().endOf('week').format('DD/MM/YYYY')}`}
                            onInputRangeCalendarChange={function (fromDate: string, toDate: string): void {
                                setParams((prev) => ({ ...prev, startDate: fromDate, endDate: toDate }));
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
                                onChangeYearQuarter(value, selectedQuarter);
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
                {isLoadingReport ? <RotatingLogoLoading /> : (isErrorReport) ? <Refresh onPress={onRefresh} /> : (
                    res && <FlatList
                        data={res}
                        renderItem={renderSummaryItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                        showsVerticalScrollIndicator={false}
                    />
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
                            >
                                {<ButtonText>{t('lottery.total')}</ButtonText>}
                            </Button>
                        </VStack>
                    )}
                </Footer>
            </VStack>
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
                    {t('lottery.proportionComparedToValueDuringTheBonusPeriod')}: {totals.rewardScale.toFixed(1)}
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