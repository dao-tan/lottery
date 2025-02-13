import React, { useCallback, useState } from 'react';
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Box, Button, ButtonText, ChevronLeftIcon, HStack, Icon, Pressable, RefreshControl, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, FlatList } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { formatCurrency } from "@/src/common/util/currency-format";
import {
    useTicketReturnCountingScreen
} from "@/src/hooks/domain/return-ticket-counting-screen/useTicketReturnCountingScreen";
import { TicketReturnCounting2stOrderDetailReturnCountingScreenRes } from "@/src/hooks/domain/return-ticket-counting-screen/types";
import { Footer } from '@expo/html-elements';
import { FilterIcon } from 'lucide-react-native';
import moment from 'moment';
import { useUser } from '../../hooks';
import { useCommonCode } from '../../hooks/domain/common-code/use-common-code';
import { debounce } from 'lodash';

const DetailedReportTallyingReturnedTickets = () => {
    const [showActionsheet, setShowActionsheet] = useState(false)
    const { useCommonCodeById } = useCommonCode();
    const { data: statuses, refetch: getZone } = useCommonCodeById('CODE_NUMBER_STATUS')
    const handleClose = () => setShowActionsheet(false);
    const { useGetAllUserQuery } = useUser();
    const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: userError, refetch: getAllUser } = useGetAllUserQuery();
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
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);


    // @ ------------------ Functions & Callback functions ------------------ @ //
    const handleFilter = () => {
        setParams(localParams);
        setShowActionsheet(false);
    };
    const sumColumn = (
        data: TicketReturnCounting2stOrderDetailReturnCountingScreenRes[],
        columnName: keyof TicketReturnCounting2stOrderDetailReturnCountingScreenRes
    ): number => {
        if (!data?.length) {
            return 0;
        }

        return data.reduce((sum, item) => {
            const value = item[columnName];
            return Number.isNaN(value) ? sum : sum + (value as number);
        }, 0);
    };
    const debouncedSetTextSearch = useCallback(
        debounce((value) => {
            setParams(prev => ({
                ...prev,
                codeNumber: value
            }));
        }, 300), // 300ms debounce
        []
    );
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
                        {t('lottery.codeNumber')}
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
                        {t('com.performer')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.performFullName}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.performDate')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.performDate ? moment(item?.performDate).format('DD/MM/YYYY hh:mm') : '_'}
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
                <HStack>

                </HStack>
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
                        {!item.surplusQuantity ? '_' : formatCurrency(item.surplusQuantity)}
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
                        {!item.missingQuantity ? '_' : formatCurrency(item.missingQuantity)}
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
                        {item.currentTime == -1 ? '3' : item.currentTime}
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
                    rightComponent={
                        <Pressable onPress={() => setShowActionsheet(true)
                        }>
                            <Icon as={FilterIcon} className="text-primary" size='xl' />
                        </Pressable>
                    }
                />
                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        placeholder={t("placeholder.enterEncodedBallotCountForCounting")}
                        onInputChange={function (value: string): void {
                            debouncedSetTextSearch(value);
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
                <Footer>
                    {(res && res.length) && <VStack className="border-t border-border-300 rounded-lg px-4 pt-3 pb-0 justify-between gap-1" space="sm">

                        <Text className="text-slate-800 font-bold text-lg"
                        >
                            {t('lottery.total')}
                        </Text>
                        <HStack>
                            <VStack className="flex-1 gap-1">
                                <Text
                                    className="font-medium text-slate-500"
                                >
                                    {t('lottery.accordingRewardOrder')}
                                </Text>
                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                    className='font-bold'
                                >
                                    {formatCurrency(sumColumn(res, "countedQuantity"))}                                    </Text>
                            </VStack>
                            <VStack className="flex-1 gap-1">
                                <Text
                                    className="font-medium text-slate-500"
                                >
                                    {t('com.redundant')}
                                </Text>
                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                    className='font-bold'
                                >
                                    {formatCurrency(sumColumn(res, "surplusQuantity"))}                                    </Text>
                            </VStack>
                            <VStack className="flex-1 gap-1">
                                <Text
                                    className="font-medium text-slate-500"
                                >
                                    {t('com.lack')}
                                </Text>
                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                    className='font-bold'
                                >
                                    {formatCurrency(sumColumn(res, "missingQuantity"))}                                    </Text>
                            </VStack>
                        </HStack>
                    </VStack>
                    }
                </Footer>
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
                                    statusId: null,
                                    performerId: null,
                                    ticketPeriodId: null
                                }));
                            }}>{t("lottery.reset")}</Text>
                        </HStack>
                    </VStack>
                    <VStack className="py-5 gap-3">
                        <HStack className="w-full justify-between gap-5 pb-3">
                            <CmInput
                                className="flex-1"
                                label={t("lottery.ticketPeriod")}
                                type="select"
                                onInputChange={function (value: string): void {
                                    setLocalParams(prev => ({
                                        ...prev,
                                        ticketPeriodId: value
                                    }));
                                }}
                                defaultValue={localParams.ticketPeriodId}
                                options={ticketPeriods?.map((e) => ({
                                    label: e.ticketPeriodId ?? '',
                                    value: e.ticketPeriodId ?? "",
                                }))} />
                            <CmInput
                                className="flex-1"
                                label={t("lottery.status")}
                                defaultValue={localParams.statusId}
                                type="select"
                                options={statuses?.map((e) => ({
                                    label: e.name ?? '',
                                    value: e.id ?? "",
                                }))}
                                onInputChange={function (value: string): void {
                                    setLocalParams(prev => ({
                                        ...prev,
                                        statusId: value
                                    }));
                                }}
                            />
                        </HStack>
                        <HStack>
                            <CmInput
                                className="flex-1"
                                label={t("com.performer")}
                                type="select"
                                defaultValue={localParams.performerId}
                                options={users?.map((e) => ({
                                    label: e.fullName ?? '',
                                    value: e.id ?? "",
                                }))}
                                onInputChange={function (value: string): void {
                                    setLocalParams(prev => ({
                                        ...prev,
                                        performerId: value
                                    }));
                                }}
                            />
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

        </View>
    );
};

export default DetailedReportTallyingReturnedTickets;