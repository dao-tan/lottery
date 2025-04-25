import React, { useCallback, useEffect, useState } from 'react';
import { HStack, RefreshControl, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { FlatList } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import {
    useTicketReturnCountingScreen
} from "@/src/hooks/domain/return-ticket-counting-screen/useTicketReturnCountingScreen";
import { isNullOrWhiteSpace, toDotNumberUnit } from "@/src/common/util/util";
import CustomAlertDialog from '../../components/ui/custom_dialog/custom_dialog';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from 'expo-router';
import { RootStackParamList } from '../../navigation/types';
import { RotatingLogoLoading } from '../../components/ui/rotating-logo-loading/rotating-logo-loading';
import { useTicketType } from '../../hooks/domain/ticket-type/use-ticket-type';
import { useTicketReturnOrderCompany } from '@/src/hooks/domain/ticket-return-order-company/use-ticket-return-order-company';
import moment from 'moment';
import { CmSelectType } from '@/src/hooks/domain/common-code/types';
import CustomSegmentedControl from '@/src/components/ui/CustomSegmentedControl/CustomSegmentedControl';

const ConsumedReportAgency = () => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isLoading: isTicketPeriodLoading, isError: isTicketPeriodError, isSuccess: isTicketPeriodSuccess } = userGetAllTicketPeriod({ ticketPeriodStatusId: 'TICKET_PERIOD_STATUS_CONFIRMED' });
    const [selectedMonth] = useState<string>((moment().month() + 1).toString());
    const [selectedTicketPeriod, setSelectedTicketPeriod] = useState<string>(null);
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
    // @ ------------------ States ------------------ @ //

    const [refreshing, setRefreshing] = useState(false);
    const [params, setParams] = useState<{ ticketPeriodId: string, agencyId: string }>({ ticketPeriodId: null, agencyId: null });
    const [filterTicketPeriods, setFilterTicketPeriods] = useState<{ ticketPeriodId?: string, agencyId?: string, provinceId?: string, isAgency?: boolean }>({
        ticketPeriodId: null,
        agencyId: null,
        provinceId: null,
        isAgency: true
    })
    const [filterMonthlies, setFilterMonthlies] = useState<{ startDate?: string, endDate?: string, provinceId?: string, agencyId?: string, ticketTypePriceId?: string, isAgency?: boolean }>({
        startDate: null,
        endDate: null,
        provinceId: null,
        agencyId: null,
        ticketTypePriceId: null,
        isAgency: true
    })
    const [filterQuarters, setFilterQuarters] = useState<{ startDate?: string, endDate?: string, provinceId?: string, agencyId?: string, ticketTypePriceId?: string, isAgency?: boolean }>({
        startDate: null,
        endDate: null,
        provinceId: null,
        agencyId: null,
        ticketTypePriceId: null,
        isAgency: true
    })
    const [filterYears, setFilterYears] = useState<{ startDate?: string, endDate?: string, provinceId?: string, agencyId?: string, ticketTypePriceId?: string, isAgency?: boolean }>({
        startDate: null,
        endDate: null,
        provinceId: null,
        agencyId: null,
        ticketTypePriceId: null,
        isAgency: true
    })
    // @ ------------------ States ------------------ @ //


    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetTicketPeriodConsumedReport, useGetMonthlyConsumedReport, useGetConsumedReportByTimeFilter } = useTicketReturnOrderCompany();
    const { data: dataTicketPeriod, error: dataTicketPeriodErr, isError: isDataTicketPeriodError, error: dataTicketPeriodError, isSuccess } = useGetTicketPeriodConsumedReport(filterTicketPeriods)
    const { data: dataMonthly, error: dataMonthlyErr, isError: isDataMonthlyError, error: dataMonthlyError } = useGetMonthlyConsumedReport(filterMonthlies)
    const { data: dataQuarter, error: dataQuarterErr, isError: isDataQuarterError, error: dataQuarterError } = useGetConsumedReportByTimeFilter(filterQuarters)
    const { data: dataYearly, error: dataYearlyErr, isError: isYearlyError, error: dataYearlyError } = useGetConsumedReportByTimeFilter(filterYears)
    const { useGetCurrentUserAgencyQuery } = useAgency();
    const { data: currentAgency, error: currentAgencyErr, isError: isCurrentAgencyError, error: userAgencyError } = useGetCurrentUserAgencyQuery()
    const { useGetByCurrentAgencyReport } = useTicketReturnCountingScreen()
    const { data: res, error, isLoading, isError, refetch } = useGetByCurrentAgencyReport({ ticketPeriodId: params.ticketPeriodId, agencyId: params.agencyId });
    const [isDialogOpenUserNotExistAgency, setIsDialogOpenUserNotExistAgency] = useState(false);

    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useTicketTypeByIdQuery } = useTicketType();
    const { data: ticketTypePrices, isSuccess: isGetByTicketTypeIdSuccess, isLoading: isTicketTypeLoading } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');



    // @ ------------------ Hooks ------------------ @ //
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    useEffect(() => {
        if (ticketPeriods?.length > 0 && isTicketPeriodSuccess && currentAgency) {

            setFilterTicketPeriods(prev => {
                if (prev.ticketPeriodId !== ticketPeriods[0].ticketPeriodId) {
                    setSelectedTicketPeriod(ticketPeriods[0].ticketPeriodId)
                    return { ...prev, ticketPeriodId: ticketPeriods[0].ticketPeriodId, agencyId: currentAgency.businessAgencyId };
                }
                return prev;
            });
            console.log(filterTicketPeriods);

        }
    }, [ticketPeriods, isTicketPeriodSuccess, currentAgency]);

    useEffect(() => {
        if (currentAgency && !isNullOrWhiteSpace(currentAgency.businessAgencyId)) {
            setParams(prev => ({
                ...prev,
                agencyId: currentAgency.businessAgencyId
            }))
            filterTicketPeriods.agencyId = currentAgency.businessAgencyId;
            filterMonthlies.agencyId = currentAgency.businessAgencyId;
            filterQuarters.agencyId = currentAgency.businessAgencyId;
            filterYears.agencyId = currentAgency.businessAgencyId;
        }

    }, [currentAgency]);
    // @ ------------------ Hooks ------------------ @ //



    // @ ------------------ Functions & Callback functions ------------------ @ //

    const onChangeYearMonth = (selectedYear: string, selectedMonth: string) => {
        if (!selectedYear || !selectedMonth || isNaN(Number(selectedYear)) || isNaN(Number(selectedMonth))) {
            return;
        }
        const year = parseInt(selectedYear, 10);
        const month = parseInt(selectedMonth, 10) - 1; // Moment.js months are 0-based
        setFilterMonthlies({
            agencyId: params.agencyId,
            isAgency: true,
            provinceId: null,
            ticketTypePriceId: ticketTypePrices[0].ticketTypePriceId,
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
            provinceId: null,
            ticketTypePriceId: ticketTypePrices[0].ticketTypePriceId,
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
            provinceId: null,
            ticketTypePriceId: ticketTypePrices[0].ticketTypePriceId,
            startDate: moment().year(year).startOf('year').toISOString(),
            endDate: moment().year(year).endOf('year').toISOString(),
        });
    }


    // @ ------------------ Rendering ------------------ @ //
    useEffect(() => {
        if (isCurrentAgencyError && userAgencyError.message.includes("lottery.userNotInAgency")) {
            setIsDialogOpenUserNotExistAgency(true);
        }
    }, [isCurrentAgencyError]);

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-3">
                <MobileHeader title={t('lottery.consumedReportAgency')} />
                <CustomSegmentedControl
                    values={[t('lottery.byTicketPeriodId'), t('lottery.byMonth'), t('lottery.byQuarter'), t('lottery.byYear')]}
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
                            if (index == 0 && ticketPeriods) {
                                setFilterTicketPeriods((prev) => ({
                                    ...prev,
                                    startDate: null,
                                    endDate: null,
                                }));
                                return;
                            }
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
                <VStack className='w-full px-3'>
                    {tabIndex == 0 && (isLoading ? <RotatingLogoLoading /> : isError ? <Refresh onPress={onRefresh} /> : (
                        <VStack className="gap-2">
                            <CmInput
                                className="w-full"
                                // label={t("lottery.ticketPeriod")}
                                type="select"
                                inputText={filterTicketPeriods.ticketPeriodId}
                                options={ticketPeriods?.map((e) => ({
                                    label: e.ticketPeriodId ?? "",
                                    value: e.ticketPeriodId ?? "",
                                }))}
                                onInputChange={function (value: string): void {
                                    setFilterTicketPeriods((prev) => ({ ...prev, ticketPeriodId: value }));
                                }}
                            />
                            <FlatList
                                data={dataTicketPeriod}
                                renderItem={({ item, index }) => {
                                    return <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5" space="sm">
                                        <HStack className="gap-2">
                                            <Text
                                                className="font-bold text-lg"
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.thisPeriod')}
                                            </Text>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1">
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.releasedAmount')}
                                                </Text>
                                                <Text
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {toDotNumberUnit(item?.newStockOutQuantity) ?? '_'}
                                                </Text>
                                            </VStack>
                                            <VStack className="flex-1">
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.ticketReturnByNumberAmount')}
                                                </Text>
                                                <Text
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {toDotNumberUnit(item?.newReturnedQuantity) ?? '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1">
                                                <Text
                                                    className="font-semibold text-base"
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.consumed')}
                                                </Text>
                                                <HStack className="gap-2">
                                                    <VStack className="flex-1">
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {t('lottery.quantity(ticket)')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {toDotNumberUnit(item?.newConsumedQuantity) ?? '_'}
                                                        </Text>
                                                    </VStack>
                                                    <VStack className="flex-1">
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {t('lottery.intoMoney')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {toDotNumberUnit(item?.newConsumedAmount) ?? '_'}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1">
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.issuanceRatio')}
                                                </Text>
                                                <Text
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {item?.newConsumedPercent ?? '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <Text
                                                className="font-bold text-lg"
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.comparePreviousPeriod')} {t('lottery.increaseDecrease*')}
                                            </Text>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1">
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.quantity(ticket)')}
                                                </Text>
                                                <Text
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {toDotNumberUnit(item?.consumedDiffQuantity) ?? '_'}
                                                </Text>
                                            </VStack>
                                            <VStack className="flex-1">
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.ratio')} (%)
                                                </Text>
                                                <Text
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {item?.consumedDiffPercent ?? '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1">
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.intoMoney')}
                                                </Text>
                                                <Text
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {toDotNumberUnit(item?.consumedDiffAmount) ?? '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                    </VStack>
                                }}
                                keyExtractor={(item, index) => `${index}`}
                                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                            />
                        </VStack>
                    ))}
                    {tabIndex == 1 && (isLoading ? <RotatingLogoLoading /> : isError ? <Refresh onPress={onRefresh} /> : (
                        <VStack className="gap-2">
                            <HStack className='w-full gap-2'>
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
                                renderItem={({ item, index }) => {
                                    return <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5" space="sm">
                                        <HStack className="gap-2">
                                            <VStack className="flex-1">
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.releasedAmount')}
                                                </Text>
                                                <Text
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {toDotNumberUnit(item?.stockOutQuantity) ?? '_'}
                                                </Text>
                                            </VStack>
                                            <VStack className="flex-1">
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.ticketReturnByNumberAmount')}
                                                </Text>
                                                <Text
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {toDotNumberUnit(item?.returnedQuantity) ?? '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1">
                                                <Text
                                                    className="font-semibold text-base"
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.consumed')}
                                                </Text>
                                                <HStack className="gap-2">
                                                    <VStack className="flex-1">
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {t('lottery.quantity(ticket)')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {toDotNumberUnit(item?.consumedQuantity) ?? '_'}
                                                        </Text>
                                                    </VStack>
                                                    <VStack className="flex-1">
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {t('lottery.intoMoney')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {toDotNumberUnit(item?.consumedAmount) ?? '_'}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1">
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.issuanceRatio')}
                                                </Text>
                                                <Text
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {(item?.ticketIssuanceRate * 100).toFixed(2) ?? '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1">
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.totalAccumulatedFromBeginOfYear')} {moment(filterMonthlies.endDate).format('YYYY')}
                                                </Text>
                                                <Text
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {toDotNumberUnit(item?.totalAccumulatedFromBeginOfYear) ?? '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                    </VStack>
                                }}
                                keyExtractor={(item, index) => `${index}`}
                                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                            />
                        </VStack>
                    ))}
                    {tabIndex == 2 && (isLoading ? <RotatingLogoLoading /> : isError ? <Refresh onPress={onRefresh} /> : (
                        <VStack className="gap-2">
                            <HStack className='w-full gap-2'>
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
                                renderItem={({ item, index }) => {
                                    return <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5" space="sm">
                                        <HStack className="gap-2">
                                            <VStack className="flex-1">
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.releasedAmount')}
                                                </Text>
                                                <Text
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {toDotNumberUnit(item?.stockOutQuantity) ?? '_'}
                                                </Text>
                                            </VStack>
                                            <VStack className="flex-1">
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.ticketReturnByNumberAmount')}
                                                </Text>
                                                <Text
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {toDotNumberUnit(item?.returnedQuantity) ?? '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1">
                                                <Text
                                                    className="font-semibold text-base"
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.consumed')}
                                                </Text>
                                                <HStack className="gap-2">
                                                    <VStack className="flex-1">
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {t('lottery.quantity(ticket)')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {toDotNumberUnit(item?.consumedQuantity) ?? '_'}
                                                        </Text>
                                                    </VStack>
                                                    <VStack className="flex-1">
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {t('lottery.intoMoney')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {toDotNumberUnit(item?.consumedAmount) ?? '_'}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1">
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.issuanceRatio')}
                                                </Text>
                                                <Text
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {(item?.ticketIssuanceRate * 100).toFixed(2) ?? '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                    </VStack>
                                }}
                                keyExtractor={(item, index) => `${index}`}
                                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                            />
                        </VStack>
                    ))}
                    {tabIndex == 3 && (isLoading ? <RotatingLogoLoading /> : isError ? <Refresh onPress={onRefresh} /> : (
                        <VStack className="gap-2">
                            <HStack className='w-full gap-2'>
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
                                renderItem={({ item, index }) => {
                                    return <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5" space="sm">
                                        <HStack className="gap-2">
                                            <VStack className="flex-1">
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.releasedAmount')}
                                                </Text>
                                                <Text
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {toDotNumberUnit(item?.stockOutQuantity) ?? '_'}
                                                </Text>
                                            </VStack>
                                            <VStack className="flex-1">
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.ticketReturnByNumberAmount')}
                                                </Text>
                                                <Text
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {toDotNumberUnit(item?.returnedQuantity) ?? '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1">
                                                <Text
                                                    className="font-semibold text-base"
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.consumed')}
                                                </Text>
                                                <HStack className="gap-2">
                                                    <VStack className="flex-1">
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {t('lottery.quantity(ticket)')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {toDotNumberUnit(item?.consumedQuantity) ?? '_'}
                                                        </Text>
                                                    </VStack>
                                                    <VStack className="flex-1">
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {t('lottery.intoMoney')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {toDotNumberUnit(item?.consumedAmount) ?? '_'}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1">
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.issuanceRatio')}
                                                </Text>
                                                <Text
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {(item?.ticketIssuanceRate * 100).toFixed(2) ?? '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                    </VStack>
                                }}
                                keyExtractor={(item, index) => `${index}`}
                                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                            />
                        </VStack>
                    ))}
                </VStack>
            </VStack>
            <CustomAlertDialog
                isOpen={isDialogOpenUserNotExistAgency}
                onClose={() => setIsDialogOpenUserNotExistAgency(false)}
                title={t('lottery.userIsNotInTheAgent')}
                description={t('lottery.uerCurrentlyLoggedInIsNotInTheAgent')}
                cancelText={t('lottery.close')}
                onCancel={() => { setIsDialogOpenUserNotExistAgency(false); navigation.goBack(); }}
            />
        </View>
    );
};

export default ConsumedReportAgency;