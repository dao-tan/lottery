import React, { Fragment, useEffect, useState } from 'react';
import { getDefaultDates } from "@/src/common/time/time";
import { PrizeStructureDetailRes } from "@/src/hooks/domain/prize-structure/types";
import { usePrizeStructure } from "@/src/hooks/domain/prize-structure/use-prize-structure";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { useDepartment } from "@/src/hooks/domain/department/useDepartment";
import { orderBy } from "lodash";
import { QuantityByPrizeStructureDetailRes, } from "@/src/hooks/domain/ticket-comparison/types";
import {
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    Box,
    Button,
    ButtonText,
    ChevronLeftIcon,
    Divider,
    HStack,
    Icon,
    RefreshControl,
    ScrollView,
    Text,
    View,
    VStack
} from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, Pressable } from "react-native";
import { FilterIcon } from "lucide-react-native";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import Refresh from "@/src/components/ui/error/error";
import moment from "moment";
import { formatCurrency } from "@/src/common/util/currency-format";
import {
    useTicketRewardCountingScreen
} from "@/src/hooks/domain/ticket-reward-counting-screen/useTicketRewardCountingScreen";
import {
    TicketCountingStatisticBigPrizeScreenRes,
    TicketCountingStatisticSmallPrizeScreenRes
} from "@/src/hooks/domain/ticket-reward-counting-screen/types";

const TicketCountingScreenReportScreen = () => {
    // @ ------------------ States ------------------ @ //
    const { startOfMonth, endOfMonth } = getDefaultDates();

    const [showActionSheet, setShowActionSheet] = useState(false)

    const [localParams, setLocalParams] = useState<{ startDate?: string, endDate?: string }>({
        startDate: startOfMonth,
        endDate: endOfMonth,
    });

    const [viewStrategy, setViewStrategy] = useState<'small' | 'big'>();

    const [params, setParams] = useState<{ ticketPeriodId?: string, startDate?: string, endDate?: string }>({
        ticketPeriodId: null,
        startDate: startOfMonth,
        endDate: endOfMonth,
    });
    const [refreshing, setRefreshing] = React.useState(false);

    const [prizeStructureDetail, setPrizeStructureDetail] = useState<PrizeStructureDetailRes[]>([]);
    // @ ------------------ States ------------------ @ //


    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetBigScreenStatistics, useGetSmallScreenStatistics } = useTicketRewardCountingScreen()
    const { data: res, error, isLoading, isError, refetch } = useGetBigScreenStatistics(params);

    const { data: smallRes, isLoading: isSmallLoading, isError: isSmallError, refetch: smallRefetch } = useGetSmallScreenStatistics(params);


    const { useGetAllPrizeStructureQuery } = usePrizeStructure()
    const { data: prizeStructure, isLoading: isPrizeStructureLoading } = useGetAllPrizeStructureQuery(null, true, 'PRIZE_STRUCTURE_STATUS_APPROVED')

    const { useGetAllAgencyQuery } = useAgency()

    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { useGetUserOfDepartmentQuery } = useDepartment();
    const { data: users } = useGetUserOfDepartmentQuery("06");
    const { data: ticketPeriods, isLoading: isTicketPeriodLoading, isError: isTicketPeriodError, isSuccess: getTicket } = userGetAllTicketPeriod();
    // @ ------------------ Queries & Mutations ------------------ @ //





    // @ ------------------ Hooks ------------------ @ //
    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);

    const onSmallRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await smallRefetch();
        }, 2000);
    }, []);


    useEffect(() => {

        const data = orderBy(prizeStructure, "appliedDate", "desc");

        if (!data.length) {
            return;
        }

        setPrizeStructureDetail([...data[0].prizeStructureDetails])
    }, [prizeStructure]);
    // @ ------------------ Hooks ------------------ @ //


    // @ ------------------ Functions & Callback functions ------------------ @ //
    const handleClose = () => {
        setShowActionSheet(false);
    };

    const handleFilter = () => {
        setParams(localParams);
        setShowActionSheet(false);
    };


    const findQuantityByPrizeStructureDetailId = (
        prizeStructureDetailId: string,
        list: QuantityByPrizeStructureDetailRes[]
    ): number | null => {
        const foundReward = list.find(
            (reward) => reward.prizeStructureDetailId === prizeStructureDetailId
        );

        if (!foundReward) {
            return 0;
        }

        return foundReward.quantity;
    }

    const rewardScale = (price: number, totalPrice: number): number => {
        return (price * 100) / totalPrice;
    }

    const totalTicket = (listOfData: TicketCountingStatisticBigPrizeScreenRes[]): number => {
        return listOfData.reduce(
            (total, data) => total + (data.totalTicket || 0),
            0
        );

    }

    const totalSmallTicket = (listOfData: TicketCountingStatisticSmallPrizeScreenRes[]): number => {
        return listOfData.reduce(
            (total, data) => total + (data.quantity || 0),
            0
        );

    }


    const calculateTotalByRewardType = (prizeStructureDetailId: string, listOfData: TicketCountingStatisticBigPrizeScreenRes[]): number => {
        return listOfData.reduce((total, data) => {
            const quantity = findQuantityByPrizeStructureDetailId(
                prizeStructureDetailId,
                data.quantityByRewardType
            );
            return total + (quantity || 0);
        }, 0);
    }


    // @ ------------------ Functions & Callback functions ------------------ @ //





    // @ ------------------ Rendering ------------------ @ //
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <Box>
                    <MobileHeader title={t('lottery.ticketCountingScreenReport')} rightComponent={
                        <Pressable onPress={() => setShowActionSheet(true)
                        }>
                            <Icon as={FilterIcon} className="text-blue-500" size='xl' />
                        </Pressable>
                    } />
                </Box>

                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        label={t("lottery.winningPrize")}
                        type="select"
                        options={[
                            {
                                label: '100.000 đồng',
                                value: 'small'
                            },
                            {
                                label: 'Từ 200.000 đồng trở lên',
                                value: 'big'
                            }
                        ]}
                        onInputChange={function (value: 'small' | 'big'): void {
                            setViewStrategy(value);

                            if (value === 'small') {
                                setParams(prev => ({
                                    ...prev,
                                    ticketPeriodId: null
                                }))

                                smallRefetch();
                            } else {
                                refetch();
                            }

                        }}
                    />
                </HStack>

                {viewStrategy === 'big' ? (
                    <HStack space="md" className="items-center w-full px-4">
                        <CmInput
                            className="flex-1"
                            label={t("lottery.ticketPeriod")}
                            type="select"
                            options={ticketPeriods?.map((e) => ({
                                label: e.ticketPeriodId ?? '',
                                value: e.ticketPeriodId ?? "",
                            }))}
                            onInputChange={function (value: string): void {
                                setParams(prev => ({
                                    ...prev,
                                    ticketPeriodId: value
                                }))
                            }}
                        />
                    </HStack>
                ) : (<></>)}

                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        label={t("com.performer")}
                        type="select"
                        options={users?.map((e) => ({
                            value: e.id ?? "",
                            label: e.fullName ?? '',
                        }))}
                        onInputChange={function (value: string): void {
                            setParams(prev => ({
                                ...prev,
                                userId: value
                            }))
                        }}
                    />
                </HStack>

                {viewStrategy === 'big' ? (
                    <Fragment>
                        {isPrizeStructureLoading || isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
                            <ScrollView className="px-4" refreshControl={
                                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                            }>
                                <VStack className="gap-5" style={{ flex: 3 }}>
                                    {res?.map((item, index) => {
                                        return (
                                            <VStack key={index} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                                <Text className="text-slate-800 font-semibold text-lg"
                                                >
                                                    {t('lottery.general')}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('com.stt')}: {index + 1}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.ticketPeriod')}: {item.ticketPeriodId}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.rewardDate')}: {item?.rewardDate ? moment(item?.rewardDate).format('DD/MM/yyyy') : '_'}
                                                </Text>

                                                <Divider />

                                                <HStack className="justify-between">
                                                    <Text className="text-slate-800 font-semibold text-lg"
                                                    >
                                                        {t('com.winPrize')}
                                                    </Text>

                                                    <Text className="text-slate-800 font-semibold text-lg"
                                                    >
                                                        {t('lottery.quantity(ticket)')}
                                                    </Text>
                                                </HStack>


                                                {prizeStructureDetail.map((pDetail) => (
                                                    <Fragment key={pDetail.prizeStructureDetailId}>
                                                        <HStack className="justify-between">
                                                            <Text
                                                                className="text-typography-900 text-base font-medium"
                                                                numberOfLines={2} // Limit to 2 lines
                                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                            >
                                                                {formatCurrency(pDetail.prizePrice)}
                                                            </Text>
                                                            <Text
                                                                className="text-typography-900 text-base font-medium"
                                                                numberOfLines={2} // Limit to 2 lines
                                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                            >
                                                                {findQuantityByPrizeStructureDetailId(pDetail.prizeStructureDetailId, item.quantityByRewardType)}
                                                            </Text>
                                                        </HStack>

                                                        <Divider />
                                                    </Fragment>
                                                ))}

                                                <Divider />
                                                <Text className="text-slate-800 font-semibold text-lg"
                                                >
                                                    {t('lottery.numberOfReward')}: {formatCurrency(item.totalTicket)}
                                                </Text>
                                            </VStack>
                                        );
                                    })}

                                    {res?.length ? (
                                        <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                            <Text className="text-slate-800 font-semibold text-lg"
                                            >
                                                {t('lottery.total')}
                                            </Text>

                                            <Divider />

                                            <HStack className="justify-between">
                                                <Text className="text-slate-800 font-semibold text-lg"
                                                >
                                                    {t('com.winPrize')}
                                                </Text>

                                                <Text className="text-slate-800 font-semibold text-lg"
                                                >
                                                    {t('lottery.quantity(ticket)')}
                                                </Text>
                                            </HStack>


                                            {prizeStructureDetail.map((pDetail) => (
                                                <Fragment key={pDetail.prizeStructureDetailId}>
                                                    <HStack className="justify-between">
                                                        <Text
                                                            className="text-typography-900 text-base font-medium"
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {formatCurrency(pDetail.prizePrice)}
                                                        </Text>
                                                        <Text
                                                            className="text-typography-900 text-base font-medium"
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {calculateTotalByRewardType(pDetail.prizeStructureDetailId, res)}
                                                        </Text>
                                                    </HStack>

                                                    <Divider />
                                                </Fragment>
                                            ))}

                                            <Divider />
                                            <Text className="text-slate-800 font-semibold text-lg"
                                            >
                                                {t('lottery.numberOfReward')}: {formatCurrency(totalTicket(res))}
                                            </Text>

                                            <Divider />
                                            <Text className="text-slate-800 font-semibold text-lg"
                                            >
                                                {t('lottery.proportionComparedToValueDuringTheBonusPeriod')}: 100
                                            </Text>
                                        </VStack>

                                    ) : <></>}

                                </VStack>
                            </ScrollView>
                        )
                        }
                    </Fragment>
                ) : viewStrategy === 'small' ? (<Fragment>
                    {isSmallLoading ? <ActivityIndicator className="items-center" size="small" /> : (isSmallError) ? <Refresh onPress={smallRefetch} /> : (
                        <ScrollView className="px-4" refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onSmallRefresh} />
                        }>
                            <VStack className="gap-5" style={{ flex: 3 }}>
                                {smallRes?.map((smallItem, index) => {
                                    return (
                                        <VStack key={index} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                            <Text className="text-slate-800 font-semibold text-lg"
                                            >
                                                {t('lottery.general')}
                                            </Text>

                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('com.stt')}: {index + 1}
                                            </Text>

                                            <Divider />

                                            <HStack className="justify-between">
                                                <Text className="text-slate-800 font-semibold text-lg"
                                                >
                                                    {t('lottery.countingDate')}
                                                </Text>

                                                <Text className="text-slate-800 font-semibold text-lg"
                                                >
                                                    {t('lottery.quantity(ticket)')}
                                                </Text>
                                            </HStack>

                                            <HStack className="justify-between">
                                                <Text className="text-slate-800 font-semibold text-lg"
                                                >
                                                    {smallItem.performDate ? moment(smallItem.performDate).format('DD/MM/yyyy') : '_'}
                                                </Text>

                                                <Text className="text-slate-800 font-semibold text-lg"
                                                >
                                                    {smallItem.quantity ? formatCurrency(smallItem.quantity) : '_'}
                                                </Text>
                                            </HStack>
                                        </VStack>
                                    );
                                })}

                                {smallRes?.length ? (
                                    <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                        <Text className="text-slate-800 font-semibold text-lg"
                                        >
                                            {t('lottery.total')}
                                        </Text>

                                        <Divider />

                                        <HStack className="justify-between">
                                            <Text className="text-slate-800 font-semibold text-lg"
                                            >
                                                {t('com.winPrize')}
                                            </Text>

                                            <Text className="text-slate-800 font-semibold text-lg"
                                            >
                                                {t('lottery.quantity(ticket)')}
                                            </Text>
                                        </HStack>

                                        <Divider />
                                        <Text className="text-slate-800 font-semibold text-lg"
                                        >
                                            {t('lottery.numberOfReward')}: {formatCurrency(totalSmallTicket(smallRes))}
                                        </Text>
                                    </VStack>

                                ) : <></>}

                            </VStack>
                        </ScrollView>
                    )
                    }
                </Fragment>) : (<Fragment></Fragment>)}


            </VStack>
            {showActionSheet && <Actionsheet isOpen={showActionSheet} onClose={handleClose}>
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

                                        setShowActionSheet(false)
                                    }}
                                >
                                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                </Pressable>
                                <Text onPress={() => {

                                }} className="text-slate-900 bold" size="xl">{t('com.filterKit')}</Text>
                            </HStack>
                            <Text className="text-blue-500 text-md" onPress={() => {
                                console.log({ currentState: localParams })

                                setLocalParams((prevParams) => ({
                                    startDate: startOfMonth,
                                    endDate: endOfMonth,
                                }));
                            }}>{t("lottery.reset")}</Text>
                        </HStack>
                    </Box>
                    <VStack className="py-5 gap-3">
                        <HStack className="w-full justify-between gap-5 pb-3">
                            <CmInput
                                className="flex-1"
                                placeholder={t("lottery.fromDate")}
                                label={t("lottery.fromDate")}
                                type="datepicker"
                                inputText={localParams.startDate ?? ''}
                                onInputChange={function (value: string): void {
                                    setLocalParams(prev => ({
                                        ...prev,
                                        startDate: value
                                    }))
                                }}
                            />
                            <CmInput
                                className="flex-1"
                                inputText={localParams.endDate ?? ''}
                                label={t("lottery.toDate")}
                                type="datepicker"
                                onInputChange={function (value: string): void {
                                    setLocalParams(prev => ({
                                        ...prev,
                                        endDate: value
                                    }))
                                }}
                            />
                        </HStack>
                    </VStack>

                    <Button
                        className="w-full mx-10 mt-10  bg-blue-600"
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

export default TicketCountingScreenReportScreen;