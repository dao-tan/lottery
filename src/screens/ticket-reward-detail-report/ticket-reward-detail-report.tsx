import { getDefaultDates } from "@/src/common/time/time";
import { toDotNumberUnit } from "@/src/common/util/util";
import { VStack, HStack, Text } from "@/src/components/ui";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { useTicketReward } from "@/src/hooks/domain/ticket-reward/use-ticket-reward";
import { useTicketType } from "@/src/hooks/domain/ticket-type/use-ticket-type";
import { RootStackParamList } from "@/src/navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "expo-router";
import { t } from "i18next";
import React, { useCallback, useEffect, useState } from "react";
import { View, ActivityIndicator, ScrollView, RefreshControl, Pressable } from "react-native";
import { FlatList } from "react-native-gesture-handler";

const TicketRewardDetailReportScreen = () => {
    const { startOfMonth, endOfMonth } = getDefaultDates();
    const { useGetRewarDetailReport } = useTicketReward();
    const { useTicketTypeByIdQuery } = useTicketType();
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isSuccess: isGetAllTicketPeriodSuccess, isLoading: isTicketPeriodLoading } = userGetAllTicketPeriod({ ticketPeriodStatusId: "TICKET_PERIOD_STATUS_CONFIRMED" });
    const { data: ticketTypePrices, isSuccess: isGetByTicketTypeIdSuccess, isLoading: isTicketTypeLoading } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');
    const [localParams, setLocalParams] = useState<{ start: string, end: string, ticketTypePriceId: string }>({
        start: startOfMonth,
        end: endOfMonth,
        ticketTypePriceId: null,
    });
    const [params, setParams] = useState<{ start: string, end: string, ticketTypePriceId: string }>({
        start: startOfMonth,
        end: endOfMonth,
        ticketTypePriceId: null,
    });
    const { data: res, error, isLoading, isError, refetch } = useGetRewarDetailReport(
        localParams,
    );
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [refreshing, setRefreshing] = useState(false);

    const handleSearch = async () => {
        await refetch();
    };

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);

    useEffect(() => {
        if (isGetByTicketTypeIdSuccess && ticketTypePrices?.length > 0) {
            const firstTicketTypePriceId = ticketTypePrices[0]?.ticketTypePriceId ?? null;
            setLocalParams((prev) => ({ ...prev, ticketTypePriceId: firstTicketTypePriceId }));
        }
    }, [isGetByTicketTypeIdSuccess, ticketTypePrices]);

    const typeName = ticketTypePrices?.find(
        (e) => e.ticketTypePriceId === localParams.ticketTypePriceId
    )?.name ?? '';

    const renderSummaryItem = ({ item, index }: { item: any; index: number }) => (
        <VStack className="gap-5 px-4 py-2">
            <Pressable key={index}>
                <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                    <VStack className="border-b pb-2" space="md" reversed={false}>
                        <HStack className="justify-between">
                            <Text className="text-md text-black font-semibold">
                                {t('com.code')}: {item.agencyId ?? ''}
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {t('com.type')}: {item.customerTypeId === 'CUSTOMER' ? "Khách lẻ" : "Đại lý"}
                            </Text>
                        </HStack>
                        <Text
                            className="text-typography-900 text-base font-medium"
                            numberOfLines={2}
                            ellipsizeMode="tail"
                        >
                            {t('lottery.fullName')}: {item.agencyName ?? item.customerName}
                        </Text>
                    </VStack>

                    {/* Tổng số theo bảng kê */}
                    <VStack className="border-b pb-2">
                        <Text
                            className="text-typography-900 text-base font-semibold text-md pb-2"
                            numberOfLines={2}
                            ellipsizeMode="tail"
                        >
                            {t('com.totalByOrder')}
                        </Text>
                        <VStack space="md" reversed={false} >
                            <HStack className="justify-between flex-wrap">
                                <Text className="text-md text-secondary-400 font-medium">
                                    {t('lottery.quantity(ticket)')}:
                                </Text>
                                <Text className="text-md text-black font-semibold">
                                    {toDotNumberUnit(item.ticketQuantity)}
                                </Text>
                            </HStack>
                            <HStack className="justify-between flex-wrap">
                                <Text className="text-md text-secondary-400 font-medium">
                                    {t('lottery.value(d)')}:
                                </Text>
                                <Text className="text-md text-black font-semibold">
                                    {toDotNumberUnit(item.prizePrice)}
                                </Text>
                            </HStack>
                        </VStack>
                    </VStack>

                    {/* Vé SKT */}
                    <VStack className="border-b pb-2">
                        <Text
                            className="text-typography-900 text-base font-semibold text-md pb-2"
                            numberOfLines={2}
                            ellipsizeMode="tail"
                        >
                            {t('lottery.technicalErrorTicket*')}
                        </Text>
                        <VStack space="md" reversed={false} >
                            <HStack className="justify-between flex-wrap">
                                <Text className="text-md text-secondary-400 font-medium">
                                    {t('lottery.quantity(ticket)')}:
                                </Text>
                                <Text className="text-md text-black font-semibold">
                                    {toDotNumberUnit(item.invalidTicketQuantity)}
                                </Text>
                            </HStack>
                            <HStack className="justify-between flex-wrap">
                                <Text className="text-md text-secondary-400 font-medium">
                                    {t('lottery.value(d)')}:
                                </Text>
                                <Text className="text-md text-black font-semibold">
                                    {toDotNumberUnit(item.invalidPrizePrice)}
                                </Text>
                            </HStack>
                        </VStack>
                    </VStack>

                    {/* Trả thưởng trừ SKT */}
                    <VStack>
                        <Text
                            className="text-typography-900 text-base font-semibold text-md pb-2"
                            numberOfLines={2}
                            ellipsizeMode="tail"
                        >
                            {t('lottery.rewardExceptSKT')}
                        </Text>
                        <VStack space="md" reversed={false} >
                            <HStack className="justify-between flex-wrap">
                                <Text className="text-md text-secondary-400 font-medium">
                                    {t('lottery.quantity(ticket)')}:
                                </Text>
                                <Text className="text-md text-black font-semibold">
                                    {toDotNumberUnit(item.ticketQuantity - item.invalidTicketQuantity)}
                                </Text>
                            </HStack>
                            <HStack className="justify-between flex-wrap">
                                <Text className="text-md text-secondary-400 font-medium">
                                    {t('lottery.value(d)')}:
                                </Text>
                                <Text className="text-md text-black font-semibold">
                                    {toDotNumberUnit(item.prizePrice - item.invalidPrizePrice)}
                                </Text>
                            </HStack>
                        </VStack>
                    </VStack>
                </VStack>
            </Pressable>
        </VStack>
    );


    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.detailRewardReport')} />

                <VStack space="md" className="items-center w-full px-4">
                    <CmInput
                        isReadOnly={isLoading}
                        className="w-full ios:pb-20 android:pb-10"
                        type="select"
                        placeholder={t("lottery.chooseTicketPeriod")}
                        isRequired={true}
                        inputText={typeName}
                        onInputChange={function (value: string): void {
                            // localParams.ticketPeriodId = value;
                            setLocalParams((prev) => ({ ...prev, ticketTypePriceId: value }));
                            handleSearch();
                        }}
                        options={ticketTypePrices?.map((e) => ({
                            label: e.name,
                            value: e.ticketTypePriceId ?? "",
                        }))}
                    />
                </VStack>

                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        type="datepicker"
                        inputText={localParams.start ?? ''}
                        onInputChange={function (value: string): void {
                            // localParams.startDate = value;
                            setLocalParams((prev) => ({ ...prev, startDate: value }));
                            handleSearch();
                        }}
                    />
                    <CmInput
                        className="flex-1"
                        inputText={localParams.end ?? ''}
                        type="datepicker"
                        placeholder={t("lottery.toDate")}
                        onInputChange={function (value: string): void {
                            // localParams.endDate = value;
                            setLocalParams((prev) => ({ ...prev, endDate: value }));
                            handleSearch();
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
            </VStack>

        </View>

    );

};



export default TicketRewardDetailReportScreen;