import { getDefaultDates } from "@/src/common/time/time";
import { VStack, HStack, Text, Icon } from "@/src/components/ui";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { RootStackParamList } from "@/src/navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "expo-router";
import { t } from "i18next";
import React, { useCallback, useState } from "react";
import { View, Pressable, ActivityIndicator, ScrollView, RefreshControl } from "react-native";
import { ReturnOrderReportParams, TicketReturnCounting2stOrderReportRes } from "../../hooks/domain/ticket-return-counting-2st-order/types";
import { useTicketReturnCounting2stOrder } from "../../hooks/domain/ticket-return-counting-2st-order/useTicketReturnCounting2stOrder";
import { Paths } from "@/src/navigation/paths";
import { Footer } from "@expo/html-elements";
import { FileIcon } from "lucide-react-native";

const TicketReturnCounting2ndOrderScreen = () => {
    const { startOfMonth, endOfMonth } = getDefaultDates();
    const { useGetReportDetailQuery, useExportExcelTicketReturnCounting2StOrderQuery } = useTicketReturnCounting2stOrder();
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isSuccess: isGetAllTicketPeriodSuccess, isLoading: isTicketPeriodLoading } = userGetAllTicketPeriod({ ticketPeriodStatusId: "TICKET_PERIOD_STATUS_CONFIRMED" });
    const [localParams, setLocalParams] = useState<ReturnOrderReportParams>({
        ticketPeriodId: null,
        startDate: startOfMonth,
        endDate: endOfMonth,
    });
    const [params, setParams] = useState<ReturnOrderReportParams>({
        ticketPeriodId: null,
        startDate: startOfMonth,
        endDate: endOfMonth,
    });
    const { data: res, error, isLoading, isError, refetch } = useGetReportDetailQuery(
        localParams,
    );
    const { refetch: exportExcel, isLoading: isExportLoading, isSuccess: isExportSuccess, isError: isExportError } = useExportExcelTicketReturnCounting2StOrderQuery(
        localParams,
    );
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

    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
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

    const calculateTotalCounted = (res: TicketReturnCounting2stOrderReportRes[] | undefined) => {
        if (!res || res.length === 0) {
            return 0;
        }
        return res.reduce((total, item) => total + (item.countedQuantity || 0), 0);
    };

    const totalCounted = calculateTotalCounted(res);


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
                        options={ticketPeriods?.map((e) => ({
                            label: e.ticketPeriodId.toString(),
                            value: e.ticketPeriodId ?? "",
                        }))}
                    />
                </VStack>

                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        type="datepicker"
                        inputText={localParams.startDate ?? ''}
                        onInputChange={function (value: string): void {
                            // localParams.startDate = value;
                            setLocalParams((prev) => ({ ...prev, startDate: value }));
                            handleSearch();
                        }}
                    />
                    <CmInput
                        className="flex-1"
                        inputText={localParams.endDate ?? ''}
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
                    res && <ScrollView refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>
                        <VStack className="gap-5 px-4">
                            {res.map((item, index) => {
                                return (
                                    <Pressable key={index}>
                                        <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                            <HStack className="items-center">
                                                <Text
                                                    className="text-typography-900 text-base font-medium text-md"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.ticketCounter')}: {item.performName}
                                                </Text>
                                            </HStack>

                                            <HStack className="justify-between" space="md" reversed={false} >
                                                <Text className="text-md text-black font-semibold">
                                                    {t('lottery.ticketActualCountedAmount')}:  {new Intl.NumberFormat('de-DE').format(item.countedQuantity ?? 0)}
                                                </Text>
                                            </HStack>

                                        </VStack>
                                    </Pressable>
                                );
                            })}
                        </VStack>
                    </ScrollView>
                )
                }
                {res && res.length > 0 && (<HStack className="justify-between items-center px-4" space="md">
                    <Text className="text-md text-black font-semibold">
                        {t('lottery.total')}:  {new Intl.NumberFormat('de-DE').format(totalCounted ?? 0)}
                    </Text>
                </HStack>)}
                {(res && res.length > 0) && <Footer>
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
                </Footer>}
            </VStack>
            {/* <Fab
                size="lg"
                className="bg-primary hover:bg-primary-700 active:bg-primary-800"
                placement="bottom right"
                onPress={navigate}
            >
                <FabIcon onPress={navigate} as={AddIcon} className="h-4 w-4" />
            </Fab> */}



        </View>

    );

};



export default TicketReturnCounting2ndOrderScreen;