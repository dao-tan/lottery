import React, { useCallback, useEffect, useState } from 'react';
import { Button, ButtonText, ChevronLeftIcon, Divider, HStack, Icon, Pressable, RefreshControl, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, FlatList } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { isNullOrWhiteSpace, toDotNumberUnit } from "@/src/common/util/util";
import { TicketReturnCountingByAgencyReportRes } from "@/src/hooks/domain/return-ticket-counting-screen/types";
import CustomAlertDialog from '../../components/ui/custom_dialog/custom_dialog';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from 'expo-router';
import { RootStackParamList } from '../../navigation/types';
import { useTicketDistributionPlan } from '../../hooks/domain/ticket-distribution-plan/use-ticket-distribution-plan';
import { RotatingLogoLoading } from '../../components/ui/rotating-logo-loading/rotating-logo-loading';
import moment from 'moment';
import { useTicketReturnCounting1StOrder } from '../../hooks/domain/ticket-return-counting-1st-order/useTicketReturnCounting1stOrder';
import { useTicketReturnOrderCompany } from '../../hooks/domain/ticket-return-order-company/use-ticket-return-order-company';
import CustomSegmentedControl from '../../components/ui/CustomSegmentedControl/CustomSegmentedControl';
import { Footer } from '@expo/html-elements';
import { CommonActionSheet } from '../../components/ui/common-action-sheet/common-action-sheet';

const AgencyTicketReturnAtZoneReport = () => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    // @ ------------------ States ------------------ @ //
    const [totals, setTotals] = useState({
        totalCurrentQuantity: 0,
        totalPreviousQuantity: 0,
        totalIncreaseDecreaseQuantity: 0,
        totalDistributedTicketIncreaseDecreaseQuantity: 0,
        numberTicketsCurrentSold: 0,
        numberTicketsPreviousSold: 0,
        totalNumberTicketsIncreaseDecreasePreviousSold: 0,
        consumptionCurrentRevenue: 0,
        consumptionPreviousRevenue: 0,
        totalConsumptionIncreaseDecreaseRevenue: 0,
    });
    const [refreshing, setRefreshing] = useState(false);
    const [isShowTotalZone, setIsShowTotalZone] = useState(false);
    const [tabIndex, setTabIndex] = useState(0);
    const [selectedPeriod, setSelectedPeriod] = useState<string | null>(null);
    const [params, setParams] = useState<{ ticketPeriodId: string, agencyId: string }>({ ticketPeriodId: null, agencyId: null });
    const [totalDistributedTicketQuantityCurrent, setTotalDistributedTicketQuantityCurrent] = useState<number>(0);
    const [totalDistributedTicketQuantityPrevious, setTotalDistributedTicketQuantityPrevious] = useState<number>(0);

    // @ ------------------ States ------------------ @ //


    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetCurrentUserAgencyQuery } = useAgency();
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isLoading: isTicketPeriodLoading, isError: isTicketPeriodError, isSuccess: isTicketPeriodSuccess, refetch: getTicketPeriod } = userGetAllTicketPeriod();
    const { data: currentAgency, isError: isCurrentAgencyError, error: userAgencyError, isSuccess: isCurrentAgencySuccess } = useGetCurrentUserAgencyQuery()
    const { useGetReturnedTicketZonePeriodAgencyReport } = useTicketReturnOrderCompany();
    const { data: returnTicketZonePeriodAgencyRes, isLoading: isReturnTicketZonePeriodAgencyLoading, isError: isReturnTicketZonePeriodAgencyError, refetch: getReturnTicketZonePeriod, isSuccess: isReturnTicketZonePeriodAgencySuccess } = useGetReturnedTicketZonePeriodAgencyReport(
        params,
    );
    const {
        useGetDataQuickReportByZoneAgency
    } = useTicketReturnCounting1StOrder();

    const {
        data: res,
        error,
        isLoading,
        isSuccess,
        isError,
        refetch
    } = useGetDataQuickReportByZoneAgency(params);
    const [isDialogOpenUserNotExistAgency, setIsDialogOpenUserNotExistAgency] = useState(false);

    // @ ------------------ Queries & Mutations ------------------ @ //



    // @ ------------------ Hooks ------------------ @ //
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await getTicketPeriod();
            await getReturnTicketZonePeriod();
            await refetch();
        }, 2000);
    }, []);


    useEffect(() => {
        if (currentAgency && !isNullOrWhiteSpace(currentAgency.businessAgencyId)) {

            setParams(prev => ({
                ...prev,
                agencyId: currentAgency.businessAgencyId
            }))
        }

    }, [currentAgency]);
    useEffect(() => {
        if (ticketPeriods?.length > 0 && isTicketPeriodSuccess) {
            setSelectedPeriod(ticketPeriods[0].ticketPeriodId)
            setParams(prev => {
                if (prev.ticketPeriodId !== ticketPeriods[0].ticketPeriodId) {
                    return { ...prev, ticketPeriodId: ticketPeriods[0].ticketPeriodId };
                }
                return prev; // Tránh re-render không cần thiết
            });
        }
    }, [ticketPeriods, isTicketPeriodSuccess]);



    // @ ------------------ Functions & Callback functions ------------------ @ //
    const totalTicketReturnQuantity = (listOfData: TicketReturnCountingByAgencyReportRes[]): number => {
        return listOfData.reduce(
            (total, data) => total + (data.ticketReturnQuantity || 0),
            0
        );
    }

    const totalSurplusQuantity = (listOfData: TicketReturnCountingByAgencyReportRes[]): number => {
        return listOfData.reduce(
            (total, data) => total + (data.surplusQuantity || 0),
            0
        );
    }

    const totalMissingQuantity = (listOfData: TicketReturnCountingByAgencyReportRes[]): number => {
        return listOfData.reduce(
            (total, data) => total + (data.missingQuantity || 0),
            0
        );
    }


    // @ ------------------ Functions & Callback functions ------------------ @ //




    // @ ------------------ Rendering ------------------ @ //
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


    useEffect(() => {
        if (res) {
            calculateTotals(res);
        }
    }, [res]); // Chạy lại khi `res` thay đổi

    const calculateTotals = (data) => {
        let newTotals = {
            totalCurrentQuantity: 0,
            totalPreviousQuantity: 0,
            totalIncreaseDecreaseQuantity: 0,
            totalDistributedTicketIncreaseDecreaseQuantity: 0,
            numberTicketsCurrentSold: 0,
            numberTicketsPreviousSold: 0,
            totalNumberTicketsIncreaseDecreasePreviousSold: 0,
            consumptionCurrentRevenue: 0,
            consumptionPreviousRevenue: 0,
            totalConsumptionIncreaseDecreaseRevenue: 0,
        };

        let ticketPrizePriceCurrent = 0;
        let ticketPrizePricePrevious = 0;
        let totalDistributedTicketQuantityCurrent = 0;
        let totalDistributedTicketQuantityPrevious = 0;

        data.forEach((item) => {
            newTotals.totalCurrentQuantity += item.ticketReturnCurrentQuantity || 0;
            newTotals.totalPreviousQuantity += item.ticketReturnPreviousQuantity || 0;
            newTotals.totalIncreaseDecreaseQuantity += item.increaseDecreaseQuantity || 0;

            ticketPrizePriceCurrent = item.ticketPrizePriceCurrent || 0;
            ticketPrizePricePrevious = item.ticketPrizePricePrevious || 0;
            totalDistributedTicketQuantityCurrent = item.totalDistributedTicketQuantityCurrent || 0;
            totalDistributedTicketQuantityPrevious = item.totalDistributedTicketQuantityPrevious || 0;

            newTotals.totalDistributedTicketIncreaseDecreaseQuantity =
                totalDistributedTicketQuantityCurrent - totalDistributedTicketQuantityPrevious;

            newTotals.numberTicketsCurrentSold =
                totalDistributedTicketQuantityCurrent - newTotals.totalCurrentQuantity;

            newTotals.numberTicketsPreviousSold =
                totalDistributedTicketQuantityPrevious - newTotals.totalPreviousQuantity;

            newTotals.totalNumberTicketsIncreaseDecreasePreviousSold =
                newTotals.numberTicketsCurrentSold - newTotals.numberTicketsPreviousSold;

            newTotals.consumptionCurrentRevenue =
                newTotals.numberTicketsCurrentSold * ticketPrizePriceCurrent;

            newTotals.consumptionPreviousRevenue =
                newTotals.numberTicketsPreviousSold * ticketPrizePricePrevious;

            newTotals.totalConsumptionIncreaseDecreaseRevenue =
                newTotals.consumptionCurrentRevenue - newTotals.consumptionPreviousRevenue;
        });
        setTotalDistributedTicketQuantityCurrent(totalDistributedTicketQuantityCurrent);
        setTotalDistributedTicketQuantityPrevious(totalDistributedTicketQuantityPrevious);
        setTotals(newTotals);
    };
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2 gap-3"
            >
                <MobileHeader title={t('lottery.quicklyReportReturnedAndRecalledTickets')} />
                {isTicketPeriodSuccess && <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        isReadOnly={isLoading}
                        className="flex-1"
                        type="select"
                        placeholder={t("lottery.chooseTicketPeriod")}
                        isRequired={true}
                        onInputChange={function (value: string): void {
                            setParams((prev) => ({ ...prev, ticketPeriodId: value }));
                        }}
                        options={ticketPeriods?.map((e) => ({
                            label: e.ticketPeriodId,
                            value: e.ticketPeriodId ?? "",
                        }))}
                        inputText={selectedPeriod ?? ""}
                    />
                </HStack>}
                <CustomSegmentedControl
                    values={[
                        t('lottery.byTicketPeriodId'),
                        t('lottery.byZone'),
                    ]}
                    selectedIndex={tabIndex}
                    onChange={
                        setTabIndex}
                />
                {tabIndex == 0 && (isReturnTicketZonePeriodAgencyLoading || isTicketPeriodLoading ? <RotatingLogoLoading /> : (isReturnTicketZonePeriodAgencyError || isTicketPeriodError) ? <Refresh onPress={onRefresh} /> : (
                    res && <FlatList
                        data={returnTicketZonePeriodAgencyRes}
                        renderItem={({ item }) => (

                            <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-2 m-3" space="sm">
                                <Text
                                    className="font-medium text-typography-900"
                                >
                                    {t('lottery.thisPeriod')}
                                </Text>
                                <HStack className="gap-2">
                                    <VStack className="flex-1 gap-2">
                                        <Text
                                            className="font-medium text-slate-500"
                                        >
                                            {t('lottery.releasedAmount')}
                                        </Text>
                                        <Text
                                            numberOfLines={1}
                                            ellipsizeMode="tail"
                                        >
                                            {item?.newStockOutQuantity ? toDotNumberUnit(item?.newStockOutQuantity) : '_'}
                                        </Text>
                                    </VStack>
                                    <VStack className="flex-1 gap-2">
                                        <Text
                                            className="font-medium text-slate-500"
                                        >
                                            {t('lottery.ticketReturnAmount')}
                                        </Text>
                                        <Text
                                            numberOfLines={1}
                                            ellipsizeMode="tail"
                                        >
                                            {item?.newReturnedQuantity ? toDotNumberUnit(item?.newReturnedQuantity) : '_'}
                                        </Text>
                                    </VStack>

                                </HStack>
                                <HStack className="gap-2">
                                    <VStack className="flex-1 gap-2">
                                        <Text
                                            className="font-medium text-slate-500"
                                        >
                                            {t('lottery.quantity(ticket)')}
                                        </Text>
                                        <Text
                                            numberOfLines={1}
                                            ellipsizeMode="tail"
                                        >
                                            {item?.newConsumedQuantity ? toDotNumberUnit(item?.newConsumedQuantity) : '_'}
                                        </Text>
                                    </VStack>
                                    <VStack className="flex-1 gap-2">
                                        <Text
                                            className="font-medium text-slate-500"
                                        >
                                            {t('lottery.intoMoney')}
                                        </Text>
                                        <Text
                                            numberOfLines={1}
                                            ellipsizeMode="tail"
                                        >
                                            {item?.newConsumedAmount ? toDotNumberUnit(item?.newConsumedAmount) : '_'}
                                        </Text>
                                    </VStack>
                                </HStack>
                                <VStack className="flex-1 gap-2">
                                    <Text
                                        className="font-medium text-slate-500"
                                    >
                                        {t('lottery.ticketCompareReleased')}
                                    </Text>
                                    <Text
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                    >
                                        {item?.consumedPercent ? item?.consumedPercent : '_'}
                                    </Text>
                                </VStack>
                                <Text
                                    className="font-medium text-typography-900"
                                >
                                    {t('lottery.prevPeriod')}
                                </Text>
                                <VStack className="flex-1 gap-2">
                                    <Text
                                        className="font-medium text-slate-500"
                                    >
                                        {t('lottery.consumedRevenue')}
                                    </Text>
                                    <Text
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                    >
                                        {item?.oldConsumedAmount ? toDotNumberUnit(item?.oldConsumedAmount) : '_'}
                                    </Text>
                                </VStack>
                                <VStack className="flex-1 gap-2">
                                    <Text
                                        className="font-medium text-slate-500"
                                    >
                                        {t('lottery.diffRevenueFromLastPeriod')}:
                                    </Text>
                                    <Text
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                    >
                                        {item?.diffAmount ? toDotNumberUnit(item?.diffAmount) : '_'}
                                    </Text>
                                </VStack>
                            </VStack>)}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    />
                ))}
                {tabIndex == 1 && (isLoading || isTicketPeriodLoading ? <RotatingLogoLoading /> : (isError || isTicketPeriodError) ? <Refresh onPress={onRefresh} /> : (
                    res && <FlatList
                        data={res}
                        renderItem={({ item, index }) => (

                            <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-2 m-3" space="sm">
                                <Text
                                    className="font-medium text-typography-900 italic text-lg"
                                >
                                    {index + 1}. {item?.zoneName}
                                </Text>
                                <Text
                                    className="font-medium text-typography-900"
                                >
                                    {t('lottery.ticketReturnAmount')}
                                </Text>
                                <HStack className="gap-2">
                                    <VStack className="flex-1 gap-2">
                                        <Text
                                            className="font-medium text-slate-500"
                                        >
                                            {t('lottery.thisPeriod')}({item.ticketCurrentPeriodId})
                                        </Text>
                                        <Text
                                            numberOfLines={1}
                                            ellipsizeMode="tail"
                                        >
                                            {item?.ticketReturnCurrentQuantity ? toDotNumberUnit(item?.ticketReturnCurrentQuantity) : '_'}
                                        </Text>
                                    </VStack>
                                    <VStack className="flex-1 gap-2">
                                        <Text
                                            className="font-medium text-slate-500"
                                        >
                                            {t('lottery.prevPeriod')}({item.ticketPreviousPeriodId})
                                        </Text>
                                        <Text
                                            numberOfLines={1}
                                            ellipsizeMode="tail"
                                        >
                                            {item?.ticketReturnPreviousQuantity ? toDotNumberUnit(item?.ticketReturnPreviousQuantity) : '_'}
                                        </Text>
                                    </VStack>
                                </HStack>
                                <VStack className="flex-1 gap-2">
                                    <Text
                                        className="font-medium text-typography-900"
                                    >
                                        {t('lottery.increaseDecreaseBetweenPeriods')}
                                    </Text>
                                    <Text
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                    >
                                        {item?.increaseDecreaseQuantity ? item?.increaseDecreaseQuantity : '_'}
                                    </Text>
                                </VStack>

                            </VStack>)}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    />
                ))}
                {tabIndex == 1 && <Footer>
                    <Button
                        className="mx-3  bg-primary"
                        size="md"
                        variant="solid"
                        onPress={() => setIsShowTotalZone(true)}
                        disabled={isLoading}
                    >
                        {!isLoading ? <ButtonText>{t('lottery.total')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                    </Button>
                </Footer>}
            </VStack>

            <CustomAlertDialog
                isOpen={isDialogOpenUserNotExistAgency}
                onClose={() => setIsDialogOpenUserNotExistAgency(false)}
                title={t('lottery.userIsNotInTheAgent')}
                description={t('lottery.uerCurrentlyLoggedInIsNotInTheAgent')}
                cancelText={t('lottery.close')}
                onCancel={() => { setIsDialogOpenUserNotExistAgency(false); navigation.goBack(); }}
            />
            {Array.isArray(res) && res.length > 0 && isSuccess && < CommonActionSheet isOpen={isShowTotalZone} onClose={() => setIsShowTotalZone(false)}>
                <VStack className="w-full">
                    <HStack
                        className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between"
                        space="md"
                    >
                        <HStack className="items-center" space="xl">
                            <Pressable
                                onPress={() => setIsShowTotalZone(false)}
                            >
                                <Icon as={ChevronLeftIcon} className="text-slate-900" />
                            </Pressable>
                        </HStack>

                    </HStack>
                </VStack>
                <VStack className='w-full items-start'>
                    <Text
                        className="font-medium text-typography-900"
                    >
                        I. {t('lottery.total')}
                    </Text>
                    <HStack className="gap-2">
                        <VStack className="flex-1 gap-2">
                            <Text
                                className="font-medium text-slate-500"
                            >
                                {t('lottery.thisPeriod')}({res[0].ticketCurrentPeriodId})
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {totals?.totalCurrentQuantity ? toDotNumberUnit(totals?.totalCurrentQuantity) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="flex-1 gap-2">
                            <Text
                                className="font-medium text-slate-500"
                            >
                                {t('lottery.prevPeriod')}({res[0].ticketPreviousPeriodId})
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {totals?.totalPreviousQuantity ? toDotNumberUnit(totals?.totalPreviousQuantity) : '_'}
                            </Text>
                        </VStack>
                    </HStack>
                    <VStack className="py-2">
                        <Text
                            className="font-medium text-slate-500"
                        >
                            {t('lottery.increaseDecreaseBetweenPeriods')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {totals?.totalIncreaseDecreaseQuantity ? totals?.totalIncreaseDecreaseQuantity : '_'}
                        </Text>
                    </VStack>
                    <Text
                        className="font-medium text-typography-900 py-2"
                    >
                        {t('lottery.summaryByConsumedTickets')}
                    </Text>
                    <Text
                        className="font-medium text-typography-900"
                    >
                        II. {t('lottery.releasedTicketsAmount')}
                    </Text>
                    <HStack className="gap-2">
                        <VStack className="flex-1 gap-2">
                            <Text
                                className="font-medium text-slate-500"
                            >
                                {t('lottery.thisPeriod')}({res[0].ticketCurrentPeriodId})
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {totalDistributedTicketQuantityCurrent ? toDotNumberUnit(totalDistributedTicketQuantityCurrent) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="flex-1 gap-2">
                            <Text
                                className="font-medium text-slate-500"
                            >
                                {t('lottery.prevPeriod')}({res[0].ticketPreviousPeriodId})
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {totalDistributedTicketQuantityPrevious ? toDotNumberUnit(totalDistributedTicketQuantityPrevious) : '_'}
                            </Text>
                        </VStack>
                    </HStack>
                    <VStack className="py-2">
                        <Text
                            className="font-medium text-slate-500"
                        >
                            {t('lottery.increaseDecreaseBetweenPeriods')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {totals?.totalDistributedTicketIncreaseDecreaseQuantity ? totals?.totalDistributedTicketIncreaseDecreaseQuantity : '_'}
                        </Text>
                    </VStack>
                    <Text
                        className="font-medium text-typography-900"
                    >
                        III. {t('lottery.ticketConsumedAmount')}
                    </Text>
                    <HStack className="gap-2">
                        <VStack className="flex-1 gap-2">
                            <Text
                                className="font-medium text-slate-500"
                            >
                                {t('lottery.thisPeriod')}({res[0].ticketCurrentPeriodId})
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {totals?.numberTicketsCurrentSold ? toDotNumberUnit(totals?.numberTicketsCurrentSold) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="flex-1 gap-2">
                            <Text
                                className="font-medium text-slate-500"
                            >
                                {t('lottery.prevPeriod')}({res[0].ticketPreviousPeriodId})
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {totals?.numberTicketsPreviousSold ? toDotNumberUnit(totals?.numberTicketsPreviousSold) : '_'}
                            </Text>
                        </VStack>
                    </HStack>
                    <VStack className="py-2">
                        <Text
                            className="font-medium text-slate-500"
                        >
                            {t('lottery.increaseDecreaseBetweenPeriods')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {totals?.totalNumberTicketsIncreaseDecreasePreviousSold ? totals?.totalNumberTicketsIncreaseDecreasePreviousSold : '_'}
                        </Text>
                    </VStack>
                    <Text
                        className="font-medium text-typography-900"
                    >
                        IV. {t('lottery.consumedRevenue')}
                    </Text>
                    <HStack className="gap-2">
                        <VStack className="flex-1 gap-2">
                            <Text
                                className="font-medium text-slate-500"
                            >
                                {t('lottery.thisPeriod')}({res[0].ticketCurrentPeriodId})
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {totals?.consumptionCurrentRevenue ? toDotNumberUnit(totals?.consumptionCurrentRevenue) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="flex-1 gap-2">
                            <Text
                                className="font-medium text-slate-500"
                            >
                                {t('lottery.prevPeriod')}({res[0].ticketPreviousPeriodId})
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {totals?.consumptionPreviousRevenue ? toDotNumberUnit(totals?.consumptionPreviousRevenue) : '_'}
                            </Text>
                        </VStack>
                    </HStack>
                    <VStack className="py-2">
                        <Text
                            className="font-medium text-slate-500"
                        >
                            {t('lottery.increaseDecreaseBetweenPeriods')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {totals?.totalConsumptionIncreaseDecreaseRevenue ? totals?.totalConsumptionIncreaseDecreaseRevenue : '_'}
                        </Text>
                    </VStack>
                </VStack>

                <Button
                    className="w-full mx-10 mt-10  "
                    size="md"
                    variant="solid"
                    onPress={() => setIsShowTotalZone(false)}
                >
                    <ButtonText>{t('lottery.close')}</ButtonText>
                </Button>
            </CommonActionSheet>}
        </View >
    );
};

export default AgencyTicketReturnAtZoneReport;