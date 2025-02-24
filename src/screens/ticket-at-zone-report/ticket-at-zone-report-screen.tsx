import { toDotNumberUnit } from "@/src/common/util/util";
import { HStack, Text, VStack, Icon } from "@/src/components/ui";
import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomerSegmentedControl";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { TicketReturnQuickReportByZoneRes } from "@/src/hooks/domain/ticket-return-counting-1st-order/types";
import { useTicketReturnCounting1StOrder } from "@/src/hooks/domain/ticket-return-counting-1st-order/useTicketReturnCounting1stOrder";
import { Paths } from '../../navigation/paths';
import { RootStackParamList } from "@/src/navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "expo-router";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { Footer } from '@expo/html-elements';
import { FileIcon, FilterIcon, ViewIcon } from 'lucide-react-native';

export interface Totals {
    totalCurrentQuantity: number;
    totalPreviousQuantity: number;
    totalIncreaseDecreaseQuantity: number;
    totalDistributedTicketIncreaseDecreaseQuantity?: number;
    numberTicketsCurrentSold?: number;
    numberTicketsPreviousSold?: number;
    totalNumberTicketsIncreaseDecreasePreviousSold?: number;
    consumptionCurrentRevenue?: number;
    consumptionPreviousRevenue?: number;
    totalConsumptionIncreaseDecreaseRevenue?: number;
}

const TicketReturnAtZoneReportScreen = () => {
    const [totals, setTotals] = useState<Totals>({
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
    })
    const [ticketCurrentPeriodId, setTicketCurrentPeriodId] = useState<string | null>(null);
    const [ticketPreviousPeriodId, setTicketPreviousPeriodId] = useState<string | null>(null);
    const [totalDistributedTicketQuantityCurrent, setTotalDistributedTicketQuantityCurrent] = useState<number | null>(null);
    const [totalDistributedTicketQuantityPrevious, setTotalDistributedTicketQuantityPrevious] = useState<number | null>(null);


    const { useGetDataQuickReportByZone, useExportReportExcelTicketReturnCounting1StOrderQuery } = useTicketReturnCounting1StOrder();
    const { refetch: exportExcel, isLoading: isExportLoading, isSuccess: isExportSuccess, isError: isExportError } = useExportReportExcelTicketReturnCounting1StOrderQuery();
    const { data: res, error, isLoading, isError, refetch } = useGetDataQuickReportByZone();
    const [refreshing, setRefreshing] = React.useState(false);
    const [tabIndex, setTabIndex] = React.useState(0);

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    useEffect(() => {
        if (res) {
            calculateTotals(res);
        }
    }, [res]);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

    const calculateTotals = (data: TicketReturnQuickReportByZoneRes[]) => {
        totals.totalCurrentQuantity = 0;
        totals.totalPreviousQuantity = 0;
        totals.totalIncreaseDecreaseQuantity = 0;
        totals.totalDistributedTicketIncreaseDecreaseQuantity = 0;
        totals.numberTicketsCurrentSold = 0;
        totals.numberTicketsPreviousSold = 0;
        totals.totalNumberTicketsIncreaseDecreasePreviousSold = 0;
        totals.consumptionCurrentRevenue = 0;
        totals.consumptionPreviousRevenue = 0;
        totals.totalConsumptionIncreaseDecreaseRevenue = 0;

        data.forEach(item => {
            totals.totalCurrentQuantity += item.ticketReturnCurrentQuantity || 0;
            totals.totalPreviousQuantity += item.ticketReturnPreviousQuantity || 0;
            totals.totalIncreaseDecreaseQuantity += item.increaseDecreaseQuantity || 0;

            if (item.ticketCurrentPeriodId) {
                setTicketCurrentPeriodId(item.ticketCurrentPeriodId);
            }
            if (item.ticketPreviousPeriodId) {
                setTicketPreviousPeriodId(item.ticketPreviousPeriodId);
            }
            if (item.totalDistributedTicketQuantityCurrent) {
                setTotalDistributedTicketQuantityCurrent(item.totalDistributedTicketQuantityCurrent);
            }
            if (item.totalDistributedTicketQuantityPrevious) {
                setTotalDistributedTicketQuantityPrevious(item.totalDistributedTicketQuantityPrevious);
            }
            totals.totalDistributedTicketIncreaseDecreaseQuantity = item.totalDistributedTicketQuantityCurrent - item.totalDistributedTicketQuantityPrevious;


            totals.numberTicketsCurrentSold = item.totalDistributedTicketQuantityCurrent - totals.totalCurrentQuantity;
            totals.numberTicketsPreviousSold = item.totalDistributedTicketQuantityPrevious - totals.totalPreviousQuantity;
            totals.totalNumberTicketsIncreaseDecreasePreviousSold = totals.numberTicketsCurrentSold - totals.numberTicketsPreviousSold;

            totals.consumptionCurrentRevenue = (item.totalDistributedTicketQuantityCurrent - totals.totalCurrentQuantity) * item.ticketPrizePriceCurrent;
            totals.consumptionPreviousRevenue = (item.totalDistributedTicketQuantityPrevious - totals.totalPreviousQuantity) * item.ticketPrizePricePrevious;
            totals.totalConsumptionIncreaseDecreaseRevenue = totals.consumptionCurrentRevenue - totals.consumptionPreviousRevenue;

        });
    }

    const navigateToFile = async () => {
        const res = await exportExcel();
        if (res.data) {
            navigation.navigate(Paths.FileView, {
                url: res.data,
                title: t('lottery.ticketReturnCountingOrderReport')
            });
            return;
        }
        // Bắt lỗi từ res.error hoặc res.failureReason
        const errorKey = (res.error || res.failureReason) as unknown as String;
        if (errorKey) {
            switch (errorKey) {
                case "error.failedFindingTemplate":
                    alert(t('message.failedFindingTemplate'));
                    break;
                case "error.noData":
                    alert(t('message.noData'));
                    break;
                default:
                    alert(t('message.unknownError'));
                    break;
            }
        }
    };

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 w-full flex-1 self-center mb-2 md:mb-2"
            >
                <MobileHeader title={t('lottery.ticketAtZoneReport')} />
                <CustomSegmentedControl
                    values={[
                        t('lottery.detail'),
                        t('lottery.summary'),
                    ]}
                    selectedIndex={tabIndex}
                    // tintColor="#0093D8" // Màu tab được chọn
                    // backgroundColor="#F3F4F6" // Màu nền cho toàn bộ
                    onChange={
                        setTabIndex}
                />
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
                    res && <ScrollView refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>

                        {tabIndex == 1 && (
                            <VStack className="gap-5 px-4 ">
                                <VStack className=" border border-border-300 rounded-lg px-4 py-2 justify-between gap-3">
                                    <Text className="text-md text-black font-semibold">
                                        {t('lottery.total')}
                                    </Text>
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-800"
                                            >
                                                {t('lottery.thisPeriod')}({ticketCurrentPeriodId})

                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {totals.totalCurrentQuantity ? toDotNumberUnit(totals.totalCurrentQuantity) : '_'}
                                            </Text>
                                        </VStack>
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-800"
                                            >
                                                {t('lottery.prevPeriod')}({ticketPreviousPeriodId})
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {totals.totalPreviousQuantity ? toDotNumberUnit(totals.totalPreviousQuantity) : '_'}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <Text
                                        className="font-medium text-slate-800"
                                        numberOfLines={2}
                                        ellipsizeMode="tail"
                                    >
                                        {t('lottery.differences')}: {totals.totalIncreaseDecreaseQuantity ? toDotNumberUnit(totals.totalIncreaseDecreaseQuantity) : '_'}
                                    </Text>
                                </VStack>
                                <VStack className=" border border-border-300 rounded-lg px-4 py-2 justify-between gap-3">
                                    <Text className="text-md text-black font-semibold">
                                        {t('lottery.releasedTicketsAmount')}
                                    </Text>
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-800"
                                            >
                                                {t('lottery.thisPeriod')}({ticketCurrentPeriodId})

                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {totalDistributedTicketQuantityCurrent ? toDotNumberUnit(totalDistributedTicketQuantityCurrent) : "_"}
                                            </Text>
                                        </VStack>
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-800"
                                            >
                                                {t('lottery.prevPeriod')}({ticketPreviousPeriodId})
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {totalDistributedTicketQuantityPrevious ? toDotNumberUnit(totalDistributedTicketQuantityPrevious) : "_"}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <Text
                                        className="font-medium text-slate-800"
                                        numberOfLines={2}
                                        ellipsizeMode="tail"
                                    >
                                        {t('lottery.differences')}: {totals.totalDistributedTicketIncreaseDecreaseQuantity ? toDotNumberUnit(totals.totalDistributedTicketIncreaseDecreaseQuantity) : "_"}
                                    </Text>
                                </VStack>

                                <VStack className=" border border-border-300 rounded-lg px-4 py-2 justify-between gap-3">
                                    <Text className="text-md text-black font-semibold">
                                        {t('lottery.ticketConsumedAmount')}
                                    </Text>
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-800"
                                            >
                                                {t('lottery.thisPeriod')}({ticketCurrentPeriodId})

                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {totals.numberTicketsCurrentSold ? toDotNumberUnit(totals.numberTicketsCurrentSold) : "_"}
                                            </Text>
                                        </VStack>
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-800"
                                            >
                                                {t('lottery.prevPeriod')}({ticketPreviousPeriodId})
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {totals.numberTicketsPreviousSold ? toDotNumberUnit(totals.numberTicketsPreviousSold) : "_"}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <Text
                                        className="font-medium text-slate-800"
                                        numberOfLines={2}
                                        ellipsizeMode="tail"
                                    >
                                        {t('lottery.differences')}: {totals.totalNumberTicketsIncreaseDecreasePreviousSold ? toDotNumberUnit(totals.totalNumberTicketsIncreaseDecreasePreviousSold) : "_"}
                                    </Text>
                                </VStack>
                                <VStack className=" border border-border-300 rounded-lg px-4 py-2 justify-between gap-3">
                                    <Text className="text-md text-black font-semibold">
                                        {t('lottery.consumedRevenue')}
                                    </Text>

                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-800"
                                            >
                                                {t('lottery.thisPeriod')}({ticketCurrentPeriodId})

                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {totals.consumptionCurrentRevenue ? toDotNumberUnit(totals.consumptionCurrentRevenue) : "_"}
                                            </Text>
                                        </VStack>
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-800"
                                            >
                                                {t('lottery.prevPeriod')}({ticketPreviousPeriodId})
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {totals.consumptionPreviousRevenue ? toDotNumberUnit(totals.consumptionPreviousRevenue) : "_"}
                                            </Text>
                                        </VStack>

                                    </HStack>
                                    <Text
                                        className="font-medium text-slate-800"
                                        numberOfLines={2}
                                        ellipsizeMode="tail"
                                    >
                                        {t('lottery.differences')}: {totals.totalConsumptionIncreaseDecreaseRevenue ? toDotNumberUnit(totals.totalConsumptionIncreaseDecreaseRevenue) : "_"}
                                    </Text>
                                </VStack>
                                <VStack className=" border border-border-300 rounded-lg px-4 py-2 justify-between gap-3">
                                    <Text className="text-md text-black font-semibold">
                                        {t('lottery.consumedRevenue')}
                                    </Text>

                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-800"
                                            >
                                                {t('lottery.thisPeriod')}({ticketCurrentPeriodId})

                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {totals.consumptionCurrentRevenue ? toDotNumberUnit(totals.consumptionCurrentRevenue) : "_"}
                                            </Text>
                                        </VStack>
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-800"
                                            >
                                                {t('lottery.prevPeriod')}({ticketPreviousPeriodId})
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {totals.consumptionPreviousRevenue ? toDotNumberUnit(totals.consumptionPreviousRevenue) : "_"}
                                            </Text>
                                        </VStack>

                                    </HStack>
                                    <Text
                                        className="font-medium text-slate-800"
                                        numberOfLines={2}
                                        ellipsizeMode="tail"
                                    >
                                        {t('lottery.differences')}: {totals.totalConsumptionIncreaseDecreaseRevenue ? toDotNumberUnit(totals.totalConsumptionIncreaseDecreaseRevenue) : "_"}
                                    </Text>
                                </VStack>
                            </VStack>
                        )}
                        {tabIndex == 0 && (
                            <VStack className="gap-5 px-4">
                                {res.map((item, index) => {
                                    return (
                                        <Pressable key={index}>
                                            <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.zone')}: {item.zoneName}
                                                </Text>
                                                <HStack className="gap-2">
                                                    <VStack className="flex-1 gap-2">
                                                        <Text
                                                            className="font-medium text-slate-800"
                                                        >
                                                            {t('lottery.thisPeriod')}({ticketCurrentPeriodId})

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
                                                            className="font-medium text-slate-800"
                                                        >
                                                            {t('lottery.prevPeriod')}({ticketPreviousPeriodId})
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1}
                                                            ellipsizeMode="tail"
                                                        >
                                                            {item?.ticketReturnPreviousQuantity ? toDotNumberUnit(item?.ticketReturnPreviousQuantity) : '_'}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                <HStack className="items-center gap-2">
                                                    <Text
                                                        className="font-medium text-slate-800"
                                                    >
                                                        {t('lottery.increaseDecreaseBetweenPeriods')}:

                                                    </Text>
                                                    <Text
                                                        numberOfLines={2}
                                                        ellipsizeMode="tail"
                                                    >
                                                        {item?.increaseDecreaseQuantity ? toDotNumberUnit(item?.increaseDecreaseQuantity) : '_'}
                                                    </Text>
                                                </HStack>
                                            </VStack>
                                        </Pressable>
                                    );
                                })}
                            </VStack>
                        )}

                    </ScrollView>
                )
                }
                <Footer>
                    {(res && res.length) && (
                        <VStack
                            className="border-t border-border-300 rounded-lg px-4 pt-3 justify-between gap-1"
                            space="sm">
                            <HStack className="justify-evenly items-center">
                                <Pressable onPress={() => navigateToFile()}>
                                    {<VStack className="gap-2 items-center">
                                        {!isExportLoading || isExportError ? <Icon as={FileIcon} size='md' /> : <ActivityIndicator className="items-center" size="small" />}
                                        <Text className="text-md">
                                            {!isExportLoading || isExportError ? t('lottery.exportExcel') : t('lottery.theFileIsBeingCreated')}
                                        </Text>
                                    </VStack>}
                                </Pressable>
                            </HStack>
                        </VStack>
                    )}
                </Footer>
            </VStack>

        </View>

    );

};



export default TicketReturnAtZoneReportScreen;