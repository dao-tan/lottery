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
const TicketRewardTransferAppriseReport = () => {
    const { startOfMonth, endOfMonth } = getDefaultDates();
    const [showActionsheet, setShowActionsheet] = useState(false)
    const [showDetail, setShowDetail] = useState(false)

    const handleClose = () => {
        setShowActionsheet(false);
        setShowDetail(false)
    };
    // @ ------------------ States ------------------ @ //
    const [refreshing, setRefreshing] = useState(false);
    const [params, setParams] = useState<{ start?: string, end?: string, ticketTypePriceId?: string }>(
        {
            ticketTypePriceId: null,
            start: startOfMonth,
            end: endOfMonth,
        }
    );
    const [localParams, setLocalParams] = useState<{ start?: string, end?: string, ticketTypePriceId?: string }>({
        ticketTypePriceId: null,
        start: startOfMonth,
        end: endOfMonth,
    });
    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetTransferExpertiseReports } = useTicketTransferExpertise();
    const { data: res, error, isLoading, isError, refetch, isSuccess: getReportSuccess } = useGetTransferExpertiseReports(
        params,
    );
    const { useTicketTypeByIdQuery } = useTicketType();
    const { data: ticketTypePrices, isSuccess: isGetByTicketTypeIdSuccess, isLoading: isTicketTypeLoading } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');

    const [selected, setSelected] = useState<StubsCompareReportRes>(null)
    const [result, setResult] = useState<{
        data: StubsCompareReportRes[];
        total: number;
        dynamicColumns: { prizeStructureDetailId: string, name: string, prizePrice: number }[];
        colSpanCount: number;
    }>(null);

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
    useEffect(() => {
        if (ticketTypePrices || isGetByTicketTypeIdSuccess) {
            setLocalParams((prev) => ({ ...prev, ticketTypePriceId: ticketTypePrices[0]?.ticketTypePriceId }));
            setParams((prev) => ({ ...prev, ticketTypePriceId: ticketTypePrices[0]?.ticketTypePriceId }));

        }
    }, [isGetByTicketTypeIdSuccess, ticketTypePrices])
    const totalPriceReward = (): number => {
        return result.data.reduce(
            (total, data) => total + (data.totalPrice || 0),
            0
        );
    }
    const rewardScale = (price: number): number => {
        let total = totalPriceReward();
        return (price * 100) / total;
    }
    const generateDynamicColumns = (data: StubsCompareReportRes[]) => {
        let total = 0;
        let dynamicColumns = [];
        const columnsSet = new Set();

        data.forEach((kyVe) => {
            total += kyVe.totalPrice;

            kyVe.quantityByRewardType.forEach((type) => {
                const columnKey = `${type.prizeStructureName}-${type.prizeStructureValue}`;
                if (!columnsSet.has(columnKey)) {
                    columnsSet.add(columnKey);
                    dynamicColumns.push({
                        prizeStructureDetailId: type.prizeStructureDetailId,
                        name: type.prizeStructureName,
                        prizePrice: type.prizeStructureValue,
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
    const renderSummaryItem = ({ item, index }: { item: StubsCompareReportRes; index: number }) => (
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
                        {item?.totalPrice ? toDotNumberUnit(item.totalPrice) : '_'}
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
                        {item?.totalTicket ? toDotNumberUnit(item.totalTicket) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <Text className="font-medium text-slate-800"
            >
                {t('lottery.proportionComparedToValueDuringTheBonusPeriod')}: {rewardScale(item?.totalPrice).toFixed(1)}%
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
                <MobileHeader title={t('lottery.ticketRewardTransferAppriseReport')}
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
                        type="datepicker"
                        inputText={localParams.start ?? ''}
                        onInputChange={function (value: string): void {
                            // localParams.startDate = value;
                            setParams((prev) => ({ ...prev, start: value }));
                        }}
                    />
                    <CmInput
                        className="flex-1"
                        inputText={localParams.end ?? ''}
                        type="datepicker"
                        placeholder={t("lottery.toDate")}
                        onInputChange={function (value: string): void {
                            // localParams.endDate = value;
                            setParams((prev) => ({ ...prev, end: value }));
                        }}
                    />
                </HStack>

                {isLoading || isTicketTypeLoading ? (
                    <RotatingLogoLoading />
                ) : isError ? (
                    <Refresh onPress={refetch} />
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
                                    startDate: startOfMonth,
                                    endDate: endOfMonth,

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
                            // data={selected.quantityByRewardType}
                            renderItem={({ item, index }) => (<HStack key={index} className="gap-2 py-5 justify-between">
                                <VStack className="gap-2">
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

export default TicketRewardTransferAppriseReport;