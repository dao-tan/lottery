import React, { useCallback, useEffect, useState } from 'react';
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, ActionsheetItem, ActionsheetItemText, Box, Button, ButtonText, ChevronLeftIcon, ChevronRightIcon, Divider, HStack, Icon, Pressable, RefreshControl, ScrollView, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, FlatList } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import { PrizeStructureDetailRes } from "@/src/hooks/domain/prize-structure/types";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { formatCurrency } from "@/src/common/util/currency-format";
import {
    useTicketReturnCountingScreen
} from "@/src/hooks/domain/return-ticket-counting-screen/useTicketReturnCountingScreen";
import { TicketReturnCounting2stOrderDetailReturnCountingScreenRes, TicketReturnCountingByAgencyReportRes } from "@/src/hooks/domain/return-ticket-counting-screen/types";
import CustomAlertDialog from '../../components/ui/custom_dialog/custom_dialog';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from 'expo-router';
import { RootStackParamList } from '../../navigation/types';
import { Footer } from '@expo/html-elements';
import { FilterIcon } from 'lucide-react-native';
import { getDefaultDates } from '../../common/time/time';
import moment from 'moment';

const DetailedReportTallyingReturnedTickets = () => {
    const [showActionsheet, setShowActionsheet] = useState(false)
    const [showActionsheetStatus, setShowActionsheetStatus] = useState(false)
    const handleClose = () => setShowActionsheet(false);
    const handleCloseStatus = () => setShowActionsheetStatus(false); const { useGetAllAgencyQuery } = useAgency();
    const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading, isError: isAgencyError } = useGetAllAgencyQuery({ isUsed: true });
    // @ ------------------ States ------------------ @ //

    const [refreshing, setRefreshing] = useState(false);
    const [params, setParams] = useState<{ codeNumber?: string, ticketPeriodId?: string, statusId?: string, performerId?: string }>(
        {
            codeNumber: null,
            ticketPeriodId: null,
            statusId: null,
            performerId: null,
        }
    );
    const [localParams, setLocalParams] = useState<{ codeNumber?: string, ticketPeriodId?: string, statusId?: string, performerId?: string }>({
        codeNumber: null,
        ticketPeriodId: null,
        statusId: null,
        performerId: null,
    });
    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetDetailedReportTallyingReturnedTickets } = useTicketReturnCountingScreen()
    const { data: res, error, isLoading, isError, refetch } = useGetDetailedReportTallyingReturnedTickets(params);
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isLoading: isTicketPeriodLoading, isError: isTicketPeriodError, isSuccess: getTicket } = userGetAllTicketPeriod();
    // @ ------------------ Queries & Mutations ------------------ @ //



    // @ ------------------ Hooks ------------------ @ //
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        // setTimeout(async () => {
        //     setRefreshing(false);
        //     await refetch();
        // }, 2000);
    }, []);


    // @ ------------------ Functions & Callback functions ------------------ @ //
    const totalTicketReturnQuantity = (listOfData: TicketReturnCounting2stOrderDetailReturnCountingScreenRes[]): number => {
        return listOfData.reduce(
            (total, data) => total + (data.ticketReturnQuantity || 0),
            0
        );
    }

    const totalSurplusQuantity = (listOfData: TicketReturnCounting2stOrderDetailReturnCountingScreenRes[]): number => {
        return listOfData.reduce(
            (total, data) => total + (data.surplusQuantity || 0),
            0
        );
    }

    const totalMissingQuantity = (listOfData: TicketReturnCounting2stOrderDetailReturnCountingScreenRes[]): number => {
        return listOfData.reduce(
            (total, data) => total + (data.missingQuantity || 0),
            0
        );
    }
    const handleFilter = () => {
        console.log(localParams);
        setParams(localParams);
        setShowActionsheet(false);
    };
    const renderSummaryItem = ({ item, index }: { item: TicketReturnCounting2stOrderDetailReturnCountingScreenRes; index: number }) => (
        <VStack key={index} className="border border-border-300 rounded-lg m-2 px-4 py-2 justify-between gap-3" space="sm">
            <Text className="text-slate-800 font-semibold text-lg"
            >
                {t('lottery.general')}
            </Text>
            <HStack className="gap-3">
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.rewardedOrderId')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.codeNumber}
                    </Text>
                </VStack>

                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.status')}
                    </Text>
                    <HStack space="md" reversed={false} >
                        <Box
                            style={{ backgroundColor: item.statusColor }}
                            className={`border border-border-300 rounded-lg  py-2 px-5`}
                        >
                            <Text className='text-typography-0'>
                                {t(item.statusName)}
                            </Text>
                        </Box>
                    </HStack>
                </VStack>
            </HStack>
            <HStack className="gap-3">
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.ticketRewardOrderDate')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {moment(item?.performDate).format('DD/MM/YYYY hh:mm')}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('com.performer')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.performFullName}
                    </Text>
                </VStack>
            </HStack>
            <HStack className="gap-3">
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.actualQuantity*')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        style={{ color: item.isFulfill ? 'green' : 'red' }}
                        className='text-green-500 text-ellipsis truncate font-semibold'
                    >
                        {formatCurrency(item.countedQuantity)}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.redundant')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {!item.countedQuantity ? '_' : formatCurrency(item.countedQuantity)}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.lack')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {formatCurrency(item.countedQuantity)}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('com.countingTime')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {formatCurrency(item.countedQuantity)}
                    </Text>
                </VStack>
            </HStack>
        </VStack>
    )

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.detailedReportTallyingReturnedTickets')}
                //     rightComponent={
                //     <Pressable onPress={() => setShowActionsheet(true)
                //     }>
                //         <Icon as={FilterIcon} className="text-primary" size='xl' />
                //     </Pressable>
                // }
                />
                {/* <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        label={t("lottery.ticketPeriod")}
                        type="select"
                        onInputChange={function (value: string): void {
                            setParams(prev => ({
                                ...prev,
                                ticketPeriodId: value
                            }));
                        }}
                        options={ticketPeriods?.map((e) => ({
                            label: e.ticketPeriodId ?? '',
                            value: e.ticketPeriodId ?? "",
                        }))} />
                    <CmInput
                        className="flex-1"
                        label={t("lottery.agency")}
                        type="select"
                        options={agencies?.map((e) => ({
                            label: e.name ?? '',
                            value: e.businessAgencyId ?? "",
                        }))}
                        onInputChange={function (value: string): void {
                            setParams(prev => ({
                                ...prev,
                                agencyId: value
                            }));
                        }}
                    />
                </HStack> */}
                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        placeholder={t("lottery.searchDescription")}
                        onInputChange={function (value: string): void {
                            setParams(prev => ({
                                ...prev,
                                codeNumber: value
                            }));
                        }}
                    />
                </HStack>
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
                    res && <FlatList
                        data={res}
                        renderItem={renderSummaryItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    >

                    </FlatList>
                )}
                {/* <Footer>
                    {(res && res.length) && <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                        <Text className="text-slate-800 font-semibold text-lg"
                        >
                            {t('lottery.total')}
                        </Text>

                        <Text
                            className="text-typography-900 text-base font-medium"
                            numberOfLines={2}
                            ellipsizeMode="tail"
                        >
                            {t('lottery.accordingRewardOrder')}: {formatCurrency(totalTicketReturnQuantity(res))}
                        </Text>

                        <Text
                            className="text-typography-900 text-base font-medium"
                            numberOfLines={2}
                            ellipsizeMode="tail"
                        >
                            {t('com.redundant')}: {totalSurplusQuantity(res) ? formatCurrency(totalSurplusQuantity(res)) : '_'}
                        </Text>
                        <Text
                            className="text-typography-900 text-base font-medium"
                            numberOfLines={2}
                            ellipsizeMode="tail"
                        >
                            {t('com.lack')}: {totalMissingQuantity(res) ? formatCurrency(totalMissingQuantity(res)) : '_'}
                        </Text>
                    </VStack>
                    }
                </Footer> */}
            </VStack>
            {showActionsheet && <Actionsheet isOpen={showActionsheet} onClose={handleClose}>
                <ActionsheetBackdrop />
                <ActionsheetContent className="w-full ios:pb-20 android:pb-10">
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <Box className=" w-full">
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
                                {/* <Text onPress={() => {
                                    console.log(params);

                                }} className="text-slate-900 bold" size="xl">{t('lottery.filter')}</Text> */}
                            </HStack>
                            <Text onPress={() => {
                                setLocalParams((prevParams) => ({
                                    ...prevParams,
                                    statusId: null,
                                }));
                            }}>{t("lottery.reset")}</Text>
                        </HStack>
                    </Box>
                    <VStack className="py-5 gap-3">
                        <HStack className="w-full justify-between gap-5 pb-3">
                            <CmInput
                                className="flex-1"

                                label={t("lottery.fromDate")}
                                type="datepicker"
                                //  inputText={localParams.startDate ?? ''}
                                onInputChange={function (value: string): void {
                                    //   localParams.startDate = value;
                                }}
                            />
                            <CmInput
                                className="flex-1"
                                //  inputText={localParams.endDate ?? ''}
                                label={t("lottery.toDate")}
                                type="datepicker"
                                onInputChange={function (value: string): void {
                                    //  localParams.endDate = value;
                                }}
                            />
                        </HStack>
                        <VStack className="gap-5">
                            <Divider />
                            <Pressable onPress={() => setShowActionsheetStatus(true)}>
                                <HStack className="w-full justify-between gap-2">
                                    <Text>{t('lottery.status')}</Text>
                                    <HStack className="gap-3">
                                        <Text>{localParams.statusId == "TICKET_REWARD_ORDER_STATUS_NEW" ? t("lottery.new") : localParams.statusId == "TICKET_REWARD_ORDER_STATUS_APPROVED" ? t("lottery.approval") : localParams.statusId == "TICKET_REWARD_ORDER_STATUS_DONE" ? t("lottery.done") : t("lottery.all")}</Text>
                                        <Icon as={ChevronRightIcon} className="text-slate-900" />

                                    </HStack>
                                </HStack>
                            </Pressable>

                            <Divider />
                        </VStack>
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
            {showActionsheetStatus && <Actionsheet isOpen={showActionsheetStatus} onClose={handleCloseStatus}>
                <ActionsheetBackdrop />
                <ActionsheetContent className="w-full ios:pb-20 android:pb-10">
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <Box className=" w-full">
                        <HStack
                            className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between"
                            space="md"
                        >
                            <HStack className="items-center" space="xl">
                                <Pressable
                                    onPress={() => {

                                        setShowActionsheetStatus(false)
                                    }}
                                >
                                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                </Pressable>
                                <Text onPress={() => {
                                    console.log(params);

                                }} className="text-slate-900 bold" size="xl">{t('lottery.status')}</Text>
                            </HStack>
                        </HStack>
                    </Box>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            statusId: null,
                        }));

                    }}>
                        <ActionsheetItemText className="text-base text-primary">-- {t('lottery.doNotSelect')} --</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            statusId: 'TICKET_REWARD_ORDER_STATUS_NEW',
                        }));

                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.new')}</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus()
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            statusId: 'TICKET_REWARD_ORDER_STATUS_APPROVED',
                        }));
                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.approval')}</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            statusId: 'TICKET_REWARD_ORDER_STATUS_DONE',
                        }));
                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.done')}</ActionsheetItemText>
                    </ActionsheetItem>
                </ActionsheetContent>
            </Actionsheet>}

        </View>
    );
};

export default DetailedReportTallyingReturnedTickets;