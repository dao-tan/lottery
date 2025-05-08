import React, { useCallback, useEffect, useState } from 'react';
import { AddIcon, Box, Fab, FabIcon, HStack, Icon, Pressable, RefreshControl, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { FlatList } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { FilterIcon } from 'lucide-react-native';
import moment from 'moment';
import { RotatingLogoLoading } from '../../components/ui/rotating-logo-loading/rotating-logo-loading';
import { useCommonCode } from '../../hooks/domain/common-code/use-common-code';
import { useTicketReturnLiquidatorRequestOrder } from '../../hooks/domain/ticket-return-liquidator-request-order/use-ticket-return-liquidator-request-order';
import { TicketReturnLiquidatorRequestOrderRes } from '../../hooks/domain/ticket-return-liquidator-request-order/type';
import { Actions, RootStackParamList } from '../../navigation/types';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from 'expo-router';
import { Paths } from '../../navigation/paths';
import CommonActionSheet from '../../components/ui/common-action-sheet/common-action-sheet';

const TicketReturnLiquidatorRequestOrder = () => {

    const [showActionsheet, setShowActionsheet] = useState(false)
    const [searchTerm, setSearchTerm] = useState(null);
    const handleClose = () => {
        setShowActionsheet(false);

    };
    // @ ------------------ States ------------------ @ //
    const [refreshing, setRefreshing] = useState(false);
    const [tabIndex, setTabIndex] = useState(0);
    const [params, setParams] = useState<{ startDate?: string, endDate?: string, status?: string, textSearch?: string, isUsed?: boolean, hasTicketReturnLiquidatorOrder?: boolean }>(
        {
            startDate: moment().startOf('month').toISOString(),
            endDate: moment().endOf('month').toISOString(),
            textSearch: null,
            isUsed: true,
            status: null,
        }
    );

    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetAllTicketReturnLiquidatorRequestOrder } = useTicketReturnLiquidatorRequestOrder();
    const { data: res, error, isLoading, isError, refetch, isSuccess: isTicketReturnLiquidatorRequestOrderSuccess } = useGetAllTicketReturnLiquidatorRequestOrder(
        params,
    );
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const {
        useCommonCodeById
    } = useCommonCode();
    const { data: status } = useCommonCodeById('TICKET_RETURN_LIQUIDATOR_REQUEST_ORDERS_STATUS')

    // @ ------------------ Hooks ------------------ @ //
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);

    useEffect(() => {
        const delayDebounce = setTimeout(() => {
            setParams((prev) => ({ ...prev, textSearch: searchTerm }));
        }, 500);

        return () => clearTimeout(delayDebounce);
    }, [searchTerm]);
    const navigateDetail = (id: string) => {
        navigation.navigate(Paths.DetailTicketReturnLiquidatorRequestOrder, { id });
    };
    const navigate = () => {
        navigation.navigate(Paths.CreateTicketReturnLiquidatorRequestOrder, { action: Actions.New });
    };
    const renderSummaryItem = ({ item, index }: { item: TicketReturnLiquidatorRequestOrderRes; index: number }) => (
        <Pressable onPress={() => navigateDetail(item.ticketReturnLiquidatorRequestOrderId)}>
            <VStack key={index} className="border border-border-300 rounded-lg m-2 px-4 py-2 justify-between gap-2" space="sm">
                <HStack className="gap-2">
                    <VStack className="flex-1 gap-2">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.numberOfSubmissions')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                            className='text-typography-900 font-bold italic underline'
                        >
                            {item?.ticketReturnLiquidatorRequestOrderId ?? '_'}
                        </Text>
                    </VStack>
                    <VStack className="flex-1 gap-2">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.dateOfCancellation')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {item?.ticketReturnLiquidatorRequestOrderDate ? moment(item.ticketReturnLiquidatorRequestOrderDate).format('DD/MM/YYYY') : '_'}
                        </Text>
                    </VStack>
                </HStack>
                <HStack className="gap-2">
                    <VStack className="flex-1 gap-2">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.methodOfDestruction')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {item?.liquidationMethod ?? '_'}
                        </Text>
                    </VStack>
                    <VStack className="flex-1 gap-2">
                        <HStack className="justify-between" space="md" reversed={false} >
                            <Box
                                // className="border border-border-300 rounded-lg bg-primary-500 py-2 px-5"
                                className={`border border-border-300 rounded-lg  py-2 px-5 ${item.statusId === 'TICKET_RETURN_LIQUIDATOR_REQUEST_ORDERS_STATUS_NEW'
                                    ? "bg-gray-700" : item.statusId === 'TICKET_RETURN_LIQUIDATOR_REQUEST_ORDERS_STATUS_APPROVED' ? "bg-cyan-700" : item.statusId === 'TICKET_RETURN_LIQUIDATOR_REQUEST_ORDERS_STATUS_DONE' ? "bg-green-600"
                                        : ""
                                    }`}
                            >
                                <Text className='text-typography-0'>
                                    {t(item.statusName ?? '_')}
                                </Text>
                            </Box>
                        </HStack>
                    </VStack>
                </HStack>
                <HStack className="gap-2">
                    <VStack className="flex-1 gap-2">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.creator')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {item?.userName ?? '_'}
                        </Text>
                    </VStack>
                    <VStack className="flex-1 gap-2">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.position')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {item?.userJobTitle ?? '_'}
                        </Text>
                    </VStack>
                </HStack>
            </VStack>
        </Pressable>
    )

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center"
                space="xl">
                <MobileHeader title={t('lottery.ticketReturnLiquidatorRequestOrder')}
                    rightComponent={
                        <Pressable onPress={() => setShowActionsheet(true)
                        }>
                            <Icon as={FilterIcon} className="text-primary" size='xl' />
                        </Pressable>
                    }
                />

                <HStack className='w-full px-3'>
                    {/* {tabIndex == 0 && <CmInput
                        className="flex-1"
                        type="daterangepicker"
                        inputText={`${moment(params.startDate).format('DD/MM/YYYY')} - ${moment(params.endDate).format('DD/MM/YYYY')}`}
                        onInputRangeCalendarChange={function (fromDate: string, toDate: string): void {
                            setParams((prev) => ({ ...prev, start: fromDate, end: toDate }));
                        }}
                    />} */}
                    <CmInput placeholder={t('placeholder.searchByNumberOfSubmissions')} className={'flex-1'} onInputChange={(value) => {
                        setSearchTerm(value);
                    }} />
                </HStack>
                {isLoading ? (
                    <RotatingLogoLoading />
                ) : isError ? (
                    <Refresh onPress={refetch} />
                ) : Array.isArray(res) && isTicketReturnLiquidatorRequestOrderSuccess ? ( // Kiểm tra result trước
                    <FlatList
                        data={res}
                        renderItem={renderSummaryItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    />
                ) : null}
                <Fab
                    size="lg"
                    className="bg-primary hover:bg-primary-700 active:bg-primary-800"
                    placement="bottom right"
                    onPress={navigate}
                >
                    <FabIcon onPress={navigate} as={AddIcon} className="h-4 w-4" />
                </Fab>
            </VStack>

            {showActionsheet &&
                <CommonActionSheet isShowReset={true} isOpen={showActionsheet} onClose={handleClose} title={t('com.filterKit')} onReset={() => {
                    setParams(prev => ({
                        ...prev,
                        status: null
                    }));
                }}>
                    <CmInput
                        className="flex-1"
                        label={t("lottery.status")}
                        type="select"
                        onInputChange={function (value: string): void {
                            setParams(prev => ({
                                ...prev,
                                status: value
                            }));
                        }}
                        defaultValue={params.status}
                        options={status?.map((e) => ({
                            label: e.name ?? '',
                            value: e.id ?? "",
                        }))} />
                </CommonActionSheet>}


        </View>
    );
};

export default TicketReturnLiquidatorRequestOrder;