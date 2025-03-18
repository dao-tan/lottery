import { getDefaultDates } from "@/src/common/time/time";
import { toDotNumberUnit } from "@/src/common/util/util";
import { VStack, HStack, Text } from "@/src/components/ui";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { useTicketReward } from "@/src/hooks/domain/ticket-reward/use-ticket-reward";
import { useTicketType } from "@/src/hooks/domain/ticket-type/use-ticket-type";
import { RootStackParamList } from "@/src/navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "expo-router";
import { t } from "i18next";
import moment from "moment";
import React, { useCallback, useEffect, useState } from "react";
import { View, ActivityIndicator, RefreshControl } from "react-native";
import { FlatList } from "react-native-gesture-handler";

const TicketRewardDetailReportScreen = () => {
    const { startOfMonth, endOfMonth } = getDefaultDates();
    const { useGetRewardDetailReport } = useTicketReward();
    const { useTicketTypeByIdQuery } = useTicketType();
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
    const { data: res, error, isLoading, isError, refetch } = useGetRewardDetailReport(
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
        <VStack key={index} className="gap-5 px-4 py-2">
            <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                <VStack className="border-b pb-2" space="md" reversed={false}>
                    <Text
                        className="font-medium text-typography-900 italic text-lg"
                    >
                        {index + 1}. {item.customerTypeId === 'CUSTOMER' ? "Khách lẻ" : "Đại lý"}: {item?.agencyName}({t('com.code')}: {item?.agencyId})
                    </Text>
                </VStack>

                {/* Tổng số theo bảng kê */}
                <VStack className="gap-2">
                    <Text
                        className="text-typography-900 text-base font-semibold text-md"
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {t('com.totalByOrder')}
                    </Text>
                    <HStack space="md" className="gap-2">
                        <VStack className="justify-between flex-1 gap-2">
                            <Text className="text-md text-secondary-400 font-medium">
                                {t('lottery.quantity(ticket)')}:
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {item.ticketQuantity ? toDotNumberUnit(item.ticketQuantity) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="justify-between flex-1 gap-2">
                            <Text className="text-md text-secondary-400 font-medium">
                                {t('lottery.value(d)')}:
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {item.prizePrice ? toDotNumberUnit(item.prizePrice) : '_'}
                            </Text>
                        </VStack>
                    </HStack>
                </VStack>

                {/* Vé SKT */}
                <VStack className="gap-2">
                    <Text
                        className="text-typography-900 text-base font-semibold text-md pb-2"
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {t('lottery.technicalErrorTicket*')}
                    </Text>
                    <HStack space="md" reversed={false} >
                        <VStack className="justify-between flex-1 gap-2">
                            <Text className="text-md text-secondary-400 font-medium">
                                {t('lottery.quantity(ticket)')}:
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {item.invalidTicketQuantity ? toDotNumberUnit(item.invalidTicketQuantity) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="justify-between flex-1 gap-2">
                            <Text className="text-md text-secondary-400 font-medium">
                                {t('lottery.value(d)')}:
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {item.invalidPrizePrice ? toDotNumberUnit(item.invalidPrizePrice) : '_'}
                            </Text>
                        </VStack>
                    </HStack>
                </VStack>

                {/* Trả thưởng trừ SKT */}
                <VStack className="gap-2">
                    <Text
                        className="text-typography-900 text-base font-semibold text-md"
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {t('lottery.rewardExceptSKT')}
                    </Text>
                    <HStack space="md" reversed={false} >
                        <VStack className="justify-between flex-1 gap-2">
                            <Text className="text-md text-secondary-400 font-medium">
                                {t('lottery.quantity(ticket)')}:
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {(item.invalidTicketQuantity && item.ticketQuantity) ? toDotNumberUnit(item.ticketQuantity - item.invalidTicketQuantity) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="justify-between flex-1 gap-2">
                            <Text className="text-md text-secondary-400 font-medium">
                                {t('lottery.value(d)')}:
                            </Text>
                            <Text className="text-md text-black font-semibold">
                                {(item.prizePrice && item.invalidPrizePrice) ? toDotNumberUnit(item.prizePrice - item.invalidPrizePrice) : '_'}
                            </Text>
                        </VStack>
                    </HStack>
                </VStack>
            </VStack>
        </VStack>
    );

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.detailRewardReport')} />

                <CmInput
                    isReadOnly={isLoading}
                    className="w-full ios:pb-20 android:pb-10 px-4"
                    type="select"
                    placeholder={t("lottery.chooseTicketPeriod")}
                    isRequired={true}
                    inputText={typeName}
                    isShowNotSelectedOption={false}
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

                <CmInput
                    className="flex-1 px-4"
                    type="daterangepicker"
                    inputText={`${moment(params.start).format('DD/MM/YYY')} - ${moment(params.end).format('DD/MM/YYY')}`}
                    onInputRangeCalendarChange={function (fromDate: string, toDate: string): void {
                        setParams((prev) => ({ ...prev, start: fromDate, end: toDate }));
                    }}
                />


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