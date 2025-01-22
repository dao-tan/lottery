import { getDefaultDates } from "@/src/common/time/time";
import { toDotNumberUnit } from "@/src/common/util/util";
import { VStack, HStack, Text } from "@/src/components/ui";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { useTicketReturnOrderCompany } from "@/src/hooks/domain/ticket-return-order-company/use-ticket-return-order-company";
import { RootStackParamList } from "@/src/navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "expo-router";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { View, ActivityIndicator, ScrollView, RefreshControl, Pressable } from "react-native";

const TicketConsumptionResultSummaryReportScreen = () => {
    const { startOfMonth, endOfMonth } = getDefaultDates();
    const { useGetTicketConsumptionResultSummaryReport } = useTicketReturnOrderCompany();
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isSuccess: isGetAllTicketPeriodSuccess, isLoading: isTicketPeriodLoading } = userGetAllTicketPeriod({ ticketPeriodStatusId: "TICKET_PERIOD_STATUS_CONFIRMED" });
    const [localParams, setLocalParams] = useState<{ ticketPeriodId: string }>({
        ticketPeriodId: null,
    });
    const [params, setParams] = useState<{ ticketPeriodId: string }>({
        ticketPeriodId: null,

    });
    const { data: res, error, isLoading, isError, refetch } = useGetTicketConsumptionResultSummaryReport(
        localParams,
    );
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [refreshing, setRefreshing] = React.useState(false);

    const handleSearch = async () => {
        await refetch();
    };

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);



    useEffect(() => {
        if (isGetAllTicketPeriodSuccess && ticketPeriods && ticketPeriods.length > 0) {
            setLocalParams((prev) => ({ ...prev, ticketPeriodId: ticketPeriods[0].ticketPeriodId.toString() }));
            setParams((prev) => ({ ...prev, ticketPeriodId: ticketPeriods[0].ticketPeriodId.toString() }));
        }
    }, [isGetAllTicketPeriodSuccess]);
    // const calculateTotalCounted = (res: TicketReturnCounting2stOrderReportRes[] | undefined) => {
    //     if (!res || res.length === 0) {
    //         return 0;
    //     }
    //     return res.reduce((total, item) => total + (item.countedQuantity || 0), 0);
    // };

    // const totalCounted = calculateTotalCounted(res);


    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.ticketReturnCountingOrderReport')} />

                <VStack space="md" className="items-center w-full px-4">
                    <CmInput
                        isReadOnly={isLoading}
                        className="w-full ios:pb-20 android:pb-10"
                        type="select"
                        placeholder={t("lottery.chooseTicketPeriod")}
                        isRequired={true}
                        onInputChange={function (value: string): void {
                            // localParams.ticketPeriodId = value;
                            setLocalParams((prev) => ({ ...prev, ticketPeriodId: value }));
                            handleSearch();
                        }}
                        defaultValue={localParams.ticketPeriodId}
                        options={ticketPeriods?.map((e) => ({
                            label: e.ticketPeriodId.toString(),
                            value: e.ticketPeriodId ?? "",
                        }))}
                    />
                </VStack>


                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
                    res && <ScrollView refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>
                        <VStack className="gap-5 px-4">
                            <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                <VStack>
                                    <Text
                                        className="text-typography-900 text-base font-semibold text-md"
                                        numberOfLines={2}
                                        ellipsizeMode="tail"
                                    >
                                        Số lượng vé in ấn
                                    </Text>
                                    <VStack className="justify-between" space="md" reversed={false} >
                                        <HStack className="items-center flex-wrap">
                                            <Text className="text-base text-secondary-400 font-medium">
                                                {t('lottery.amount(ticket)')}:
                                            </Text>
                                            <Text className="text-base text-black font-medium">
                                                {toDotNumberUnit(res.totalPrintedQuantity)}
                                            </Text>
                                        </HStack>

                                        <HStack className="items-center flex-wrap">
                                            <Text className="text-base text-secondary-400 font-medium">
                                                {t('lottery.price(tax)(vnd)')}:
                                            </Text>
                                            <Text className="text-base text-black font-medium">
                                                {toDotNumberUnit(res.totalPrintedAmount)}
                                            </Text>
                                        </HStack>
                                    </VStack>
                                </VStack>
                            </VStack>

                            {/* Số lượng vé chưa đưa vào lưu thông (vé tồn kho) */}
                            <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                <VStack>
                                    <Text
                                        className="text-typography-900 text-base font-semibold text-md"
                                        numberOfLines={2}
                                        ellipsizeMode="tail"
                                    >
                                        Số lượng vé chưa đưa vào lưu thông (vé tồn kho)
                                    </Text>
                                    <VStack className="justify-between" space="md" reversed={false} >
                                        <HStack className="items-center flex-wrap">
                                            <Text className="text-base text-secondary-400 font-medium">
                                                {t('lottery.amount(ticket)')}:
                                            </Text>
                                            <Text className="text-base text-black font-medium">
                                                {toDotNumberUnit(res.totalStockQuantity)}
                                            </Text>
                                        </HStack>

                                        <HStack className="items-center flex-wrap">
                                            <Text className="text-base text-secondary-400 font-medium">
                                                {t('lottery.price(tax)(vnd)')}:
                                            </Text>
                                            <Text className="text-base text-black font-medium">
                                                {toDotNumberUnit(res.totalStockAmount)}
                                            </Text>
                                        </HStack>
                                    </VStack>
                                </VStack>
                            </VStack>

                            {/* Số lượng vé đưa vào lưu thông (vé phát hành) */}
                            <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                <VStack>
                                    <Text
                                        className="text-typography-900 text-base font-semibold text-md"
                                        numberOfLines={2}
                                        ellipsizeMode="tail"
                                    >
                                        Số lượng vé đưa vào lưu thông (vé phát hành)
                                    </Text>
                                    <VStack className="justify-between" space="md" reversed={false} >
                                        <HStack className="items-center flex-wrap">
                                            <Text className="text-base text-secondary-400 font-medium">
                                                {t('lottery.amount(ticket)')}:
                                            </Text>
                                            <Text className="text-base text-black font-medium">
                                                {toDotNumberUnit(res.totalStockOutQuantity)}
                                            </Text>
                                        </HStack>

                                        <HStack className="items-center flex-wrap">
                                            <Text className="text-base text-secondary-400 font-medium">
                                                {t('lottery.price(tax)(vnd)')}:
                                            </Text>
                                            <Text className="text-base text-black font-medium">
                                                {toDotNumberUnit(res.totalStockOutAmount)}
                                            </Text>
                                        </HStack>
                                    </VStack>
                                </VStack>
                            </VStack>

                            {/* Số lượng vé đã phát hành không tiêu thụ hết (vé ế) */}
                            <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                <VStack>
                                    <Text
                                        className="text-typography-900 text-base font-semibold text-md"
                                        numberOfLines={2}
                                        ellipsizeMode="tail"
                                    >
                                        Số lượng vé đã phát hành không tiêu thụ hết (vé ế)
                                    </Text>
                                    <VStack className="justify-between" space="md" reversed={false} >
                                        <HStack className="items-center flex-wrap">
                                            <Text className="text-base text-secondary-400 font-medium">
                                                {t('lottery.amount(ticket)')}:
                                            </Text>
                                            <Text className="text-base text-black font-medium">
                                                {toDotNumberUnit(res.totalReturnedQuantity)}
                                            </Text>
                                        </HStack>

                                        <HStack className="items-center flex-wrap">
                                            <Text className="text-base text-secondary-400 font-medium">
                                                {t('lottery.price(tax)(vnd)')}:
                                            </Text>
                                            <Text className="text-base text-black font-medium">
                                                {toDotNumberUnit(res.totalReturnedAmount)}
                                            </Text>
                                        </HStack>
                                    </VStack>
                                </VStack>
                            </VStack>

                            {/* Số lượng vé tiêu thụ */}
                            <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                <VStack>
                                    <Text
                                        className="text-typography-900 text-base font-semibold text-md"
                                        numberOfLines={2}
                                        ellipsizeMode="tail"
                                    >
                                        Số lượng vé tiêu thụ
                                    </Text>
                                    <VStack className="justify-between" space="md" reversed={false} >
                                        <HStack className="items-center flex-wrap">
                                            <Text className="text-base text-secondary-400 font-medium">
                                                {t('lottery.amount(ticket)')}:
                                            </Text>
                                            <Text className="text-base text-black font-medium">
                                                {toDotNumberUnit(res.totalConsumedQuantity)}
                                            </Text>
                                        </HStack>

                                        <HStack className="items-center flex-wrap">
                                            <Text className="text-base text-secondary-400 font-medium">
                                                {t('lottery.price(tax)(vnd)')} :
                                            </Text>
                                            <Text className="text-base text-black font-medium">
                                                {toDotNumberUnit(res.totalConsumedAmount)}
                                            </Text>
                                        </HStack>
                                    </VStack>
                                </VStack>
                            </VStack>
                        </VStack>
                    </ScrollView>
                )
                }
            </VStack>

        </View>

    );

};



export default TicketConsumptionResultSummaryReportScreen;