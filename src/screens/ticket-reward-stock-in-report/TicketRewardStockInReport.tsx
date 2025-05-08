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
import { getDefaultDates } from '../../common/time/time';
import { useTicketTransferExpertise } from '../../hooks/domain/ticket-transfer-expertise-order/use-ticket-transfer-expertise-order';
import { QuantityByPrizeStructureDetailRes, StubsCompareReportRes } from '../../hooks/domain/ticket-comparison/types';
import moment from 'moment';
import { orderBy } from 'lodash';
import { useTicketTransferStorageOrder } from '../../hooks/domain/ticket-transfer-storage-order/use-ticket-transfer-storage-order';
import { TicketRewardedTransferStorageReportRes } from '../../hooks/domain/ticket-transfer-storage-order/types';
import { RotatingLogoLoading } from '../../components/ui/rotating-logo-loading/rotating-logo-loading';

const TicketRewardStockInReport = () => {
    const [showActionsheet, setShowActionsheet] = useState(false)
    const [showDetail, setShowDetail] = useState(false)

    const handleClose = () => {
        setShowActionsheet(false);
        setShowDetail(false)
    };
    // @ ------------------ States ------------------ @ //
    const [refreshing, setRefreshing] = useState(false);
    const [params, setParams] = useState<{ startDate?: string, endDate?: string, ticketTypePriceId?: string }>(
        {
            ticketTypePriceId: null,
            startDate: moment().startOf('month').toISOString(),
            endDate: moment().endOf('month').toISOString(),
        }
    );
    const [localParams, setLocalParams] = useState<{ startDate?: string, endDate?: string, ticketTypePriceId?: string }>({
        ticketTypePriceId: null,
        startDate: moment().startOf('month').toISOString(),
        endDate: moment().endOf('month').toISOString(),
    });
    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetTicketRewardStockInReport } = useTicketTransferStorageOrder();
    const { data: res, error, isLoading, isError, refetch, isSuccess: getReportSuccess } = useGetTicketRewardStockInReport(
        params,
    );
    const { useTicketTypeByIdQuery } = useTicketType();
    const { data: ticketTypePrices, isSuccess: isGetByTicketTypeIdSuccess, isLoading: isTicketTypeLoading, refetch: getAllTicketPeriod } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');

    const [selected, setSelected] = useState<TicketRewardedTransferStorageReportRes>(null)
    const [result, setResult] = useState<{
        data: TicketRewardedTransferStorageReportRes[];
        total: number;
        dynamicColumns: { prizeStructureDetailId: string, name: string, prizePrice: number }[];
        colSpanCount: number;
    }>(null);

    // @ ------------------ Hooks ------------------ @ //
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await getAllTicketPeriod();
            await refetch();
        }, 2000);
    }, []);


    // @ ------------------ Functions & Callback functions ------------------ @ //
    const handleFilter = () => {
        setParams(localParams);
        setShowActionsheet(false);
    };
    useEffect(() => {
        if (ticketTypePrices || isGetByTicketTypeIdSuccess) {
            setLocalParams((prev) => ({ ...prev, ticketTypePriceId: ticketTypePrices[0]?.ticketTypePriceId }));
            setParams((prev) => ({ ...prev, ticketTypePriceId: ticketTypePrices[0]?.ticketTypePriceId }));

        }
    }, [isGetByTicketTypeIdSuccess, ticketTypePrices])
    const totalPriceReward = (): number => {
        return result.data.reduce(
            (total, data) => total + (data.totalAmount || 0),
            0
        );
    }
    const rewardScale = (price: number): number => {
        let total = totalPriceReward();
        return (price * 100) / total;
    }
    const generateDynamicColumns = (data: TicketRewardedTransferStorageReportRes[]) => {
        let total = 0;
        let dynamicColumns = [];
        const columnsSet = new Set();

        data.forEach((kyVe) => {
            // total += kyVe.totalPrice;

            kyVe.quantityByRewardType.forEach((type) => {
                const columnKey = `${type.prizeName}-${type.prizePrice}`;
                if (!columnsSet.has(columnKey)) {
                    columnsSet.add(columnKey);
                    dynamicColumns.push({
                        prizeStructureDetailId: type.prizeStructureDetailId,
                        name: type.prizeName,
                        prizePrice: type.prizePrice,
                    });
                }
            });
        });

        const colSpanCount = dynamicColumns.length;

        return { data, total, dynamicColumns, colSpanCount };
    };
    useEffect(() => {
        if (res && getReportSuccess) {
            let data = generateDynamicColumns(res);
            console.log('data', data);
            setResult(data);
        }
    }, [getReportSuccess, res])
    const findQuantityByPrizeStructureDetailId = (
        prizeStructureDetailId: string,
        list: QuantityByPrizeStructureDetailRes[]
    ) => {
        const foundReward = list.find(
            (reward) => reward.prizeStructureDetailId === prizeStructureDetailId
        );

        if (!foundReward) {
            return 0;
        }

        return foundReward.quantity;
    }
    const renderSummaryItem = ({ item, index }: { item: TicketRewardedTransferStorageReportRes; index: number }) => (
        <VStack key={index} className="border border-border-300 rounded-lg m-2 px-4 py-2 justify-between gap-2" space="sm">
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.ticketPeriod')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        className='text-typography-900 font-bold italic underline'
                    >
                        {item?.ticketPeriodId ?? '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.rewardDate')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.rewardDate ? moment(item.rewardDate).format('DD/MM/YYYY') : '_'}
                    </Text>
                </VStack>
            </HStack>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.value(d)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        className='text-typography-900'
                    >
                        {item?.totalAmount ? toDotNumberUnit(item.totalAmount) : '_'}
                    </Text>
                </VStack>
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
                        {item?.quantity ? toDotNumberUnit(item.quantity) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <Text className="font-medium text-slate-800"
            >
                {t('lottery.proportionComparedToValueDuringTheBonusPeriod')}: {rewardScale(item?.totalAmount).toFixed(1)}%
            </Text>
            <Text onPress={() => {
                setSelected(item);
                console.log(item.quantityByRewardType);

                setShowDetail(true)
            }} className="font-medium text-primary underline text-sm"
            >
                {t('com.winPrize')}
            </Text>
        </VStack>
    )

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center"
                space="xl">
                <MobileHeader title={t('lottery.ticketRewardStockInReport')}
                    rightComponent={
                        <Pressable onPress={() => setShowActionsheet(true)
                        }>
                            <Icon as={FilterIcon} className="text-primary" size='xl' />
                        </Pressable>
                    }
                />
                {/* <CmInput
                    className="flex-1"
                    type="daterangepicker"
                    inputText={`${moment(params.startDate).format('DD/MM/YYYY')} - ${moment(params.endDate).format('DD/MM/YYYY')}`}
                    onInputRangeCalendarChange={function (fromDate: string, toDate: string): void {
                        // localParams.startDate = value;
                        console.log(fromDate, toDate);

                        setParams((prev) => ({ ...prev, startDate: fromDate, endDate: toDate }));
                    }}

                /> */}
                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        type="daterangepicker"
                        inputText={`${moment(params.startDate).format('DD/MM/YYYY')} - ${moment(params.endDate).format('DD/MM/YYYY')}`}
                        onInputRangeCalendarChange={function (fromDate: string, toDate: string): void {
                            // localParams.startDate = value;
                            console.log('fromDate', fromDate, 'toDate', toDate);

                            setParams((prev) => ({ ...prev, startDate: fromDate, endDate: toDate }));
                        }}
                    />
                    {/* <CmInput
                        className="flex-1"
                        inputText={localParams.endDate ?? ''}
                        type="datepicker"
                        placeholder={t("lottery.toDate")}
                        onInputRangeCalendarChange={function (value: string): void {
                            // localParams.endDate = value;
                            setParams((prev) => ({ ...prev, endDate: value }));
                        }}
                    /> */}
                </HStack>

                {isLoading || isTicketTypeLoading ? (
                    <RotatingLogoLoading />
                ) : isError ? (
                    <Refresh onPress={onRefresh} />
                ) : result && result.data && getReportSuccess ? ( // Kiểm tra result trước
                    <FlatList
                        data={result.data}
                        renderItem={renderSummaryItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    />
                ) : null}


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
                                className="flex-1"
                                label={t("lottery.faceValue")}
                                type="select"
                                isShowNotSelectedOption={false}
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
            {showDetail && <Actionsheet isOpen={showDetail} onClose={handleClose}>
                <ActionsheetBackdrop />
                <ActionsheetContent className="max-h-[90vh] min-h-[90vh] overflow-y-auto text-black text-xl">
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <VStack className="w-full">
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
                                <Text className="text-slate-900 bold" size="xl">{t('com.winPrize')}</Text>
                            </HStack>

                        </HStack>
                    </VStack>

                    <VStack className="py-5 gap-2 w-full flex-1">
                        <HStack className="gap-2 justify-between">
                            <VStack className="gap-2">
                                <Text
                                    className="font-medium text-typography-900"
                                >
                                    {t('lottery.prize')}
                                </Text>
                            </VStack>
                            <VStack className=" gap-2">
                                <Text
                                    className="font-medium text-typography-900"
                                >
                                    {t('lottery.quantity(ticket)')}
                                </Text>
                            </VStack>
                        </HStack>
                        <FlatList
                            data={orderBy(result.dynamicColumns, 'prizePrice', 'asc')}
                            renderItem={({ item, index }) => (<HStack key={index} className="gap-2 py-5 justify-between">
                                <VStack className="gap-1">
                                    <Text
                                        className="font-medium "
                                    >
                                        {item.name ?? '_'}
                                    </Text>
                                    <Text
                                        className="font-medium "
                                    >
                                        {item.prizePrice ? toDotNumberUnit(item.prizePrice) : '_'}
                                    </Text>
                                </VStack>
                                <VStack className="gap-2">
                                    <Text
                                        className="font-medium"
                                    >
                                        {/* {item.quantity ? toDotNumberUnit(item.quantity) : '_'} */}
                                        {
                                            findQuantityByPrizeStructureDetailId(item.prizeStructureDetailId,
                                                selected.quantityByRewardType) ? (toDotNumberUnit(findQuantityByPrizeStructureDetailId(item.prizeStructureDetailId,
                                                    selected.quantityByRewardType))) : "-"}
                                    </Text>
                                </VStack>
                            </HStack>)}
                            keyExtractor={(item, index) => `${index}`}
                        >

                        </FlatList>

                    </VStack>
                    <Button
                        className="w-full mx-10 mt-10  "
                        size="md"
                        variant="solid"
                        onPress={handleClose}
                    >
                        <ButtonText>{t('lottery.close')}</ButtonText>
                    </Button>
                </ActionsheetContent>
            </Actionsheet>}

        </View>
    );
};

export default TicketRewardStockInReport;