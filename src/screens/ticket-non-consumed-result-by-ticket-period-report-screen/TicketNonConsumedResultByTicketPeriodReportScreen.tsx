import React, { useEffect, useState } from 'react';
import { Box, Divider, HStack, RefreshControl, ScrollView, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { formatCurrency } from "@/src/common/util/currency-format";
import {
    useTicketReturnCounting2stOrder
} from "@/src/hooks/domain/ticket-return-counting-2st-order/useTicketReturnCounting2stOrder";
import { getDefaultDates } from "@/src/common/time/time";
import moment from "moment";
import { NonConsumedResultReportRes } from "@/src/hooks/domain/ticket-return-counting-2st-order/types";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import CustomAlertDialog from "@/src/components/ui/custom_dialog/custom_dialog";
import { useNavigation } from "expo-router";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "@/src/navigation/types";

const TicketNonConsumedResultByTicketPeriodReportScreen = () => {
    const { startOfMonth, endOfMonth } = getDefaultDates();

    // @ ------------------ States ------------------ @ //

    const [refreshing, setRefreshing] = React.useState(false);
    const [params, setParams] = useState<{ startDate?: string, endDate?: string }>({ startDate: startOfMonth, endDate: endOfMonth });
    const [isDialogOpenUserNotExistAgency, setIsDialogOpenUserNotExistAgency] = useState(false);

    // @ ------------------ States ------------------ @ //


    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetNonConsumedResultByTicketPeriodReport } = useTicketReturnCounting2stOrder()
    const { data: res, error, isLoading, isError, refetch } = useGetNonConsumedResultByTicketPeriodReport({ ...params });
    const { useGetCurrentUserAgencyQuery } = useAgency();
    const { data: currentAgency, isError: isCurrentAgencyError, error: userAgencyError } = useGetCurrentUserAgencyQuery()

    // @ ------------------ Queries & Mutations ------------------ @ //



    // @ ------------------ Hooks ------------------ @ //
    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);

    useEffect(() => {
        if (isCurrentAgencyError && userAgencyError.message.includes("lottery.userNotInAgency")) {
            setIsDialogOpenUserNotExistAgency(true);
        }
    }, [isCurrentAgencyError]);

    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();


    // @ ------------------ Hooks ------------------ @ //


    // @ ------------------ Functions & Callback functions ------------------ @ //
    const totalTicketReturnQuantity = (listOfData: NonConsumedResultReportRes[]): number => {
        return listOfData.reduce(
            (total, data) => total + (data.ticketReturnQuantity || 0),
            0
        );
    }

    const totalSurplusQuantity = (listOfData: NonConsumedResultReportRes[]): number => {
        return listOfData.reduce(
            (total, data) => total + (data.surplusQuantity || 0),
            0
        );
    }

    const totalMissingQuantity = (listOfData: NonConsumedResultReportRes[]): number => {
        return listOfData.reduce(
            (total, data) => total + (data.missingQuantity || 0),
            0
        );
    }

    const totalCountedQuantity = (listOfData: NonConsumedResultReportRes[]): number => {
        return listOfData.reduce(
            (total, data) => total + (data.countedQuantity || 0),
            0
        );
    }


    // @ ------------------ Functions & Callback functions ------------------ @ //




    // @ ------------------ Rendering ------------------ @ //
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <Box className="md:hidden">
                    <MobileHeader title={t('lottery.agencyTraditionalTicketNonConsumedResultReport')} />
                </Box>

                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        label={t("lottery.fromDate")}
                        type="datepicker"
                        inputText={params.startDate ?? ''}
                        onInputChange={function (value: string): void {
                            setParams((prev) => ({
                                ...prev,
                                startDate: value
                            }))
                        }}
                    />
                    <CmInput
                        className="flex-1"
                        inputText={params.endDate ?? ''}
                        label={t("lottery.toDate")}
                        type="datepicker"
                        onInputChange={function (value: string): void {
                            setParams((prev) => ({
                                ...prev,
                                endDate: value
                            }))
                        }}
                    />
                </HStack>
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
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
                                            {t('lottery.ticketPeriod')}: {item.ticketPeriodId}
                                        </Text>

                                        <Divider />

                                        <Text
                                            className="text-typography-900 text-base font-medium"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.rewardDate')}: {item.rewardDate ? moment(item.rewardDate).format('DD/MM/yyyy') : '_'}
                                        </Text>

                                        <Divider />

                                        <Text
                                            className="text-typography-900 text-base font-medium"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.ticketReturnOrderQuantity')}: {item.ticketReturnQuantity ? formatCurrency(item.ticketReturnQuantity) : '_'}
                                        </Text>

                                        <Divider />

                                        <Text
                                            className="text-typography-900 font-medium text-lg"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.numberOfTicketsActuallyChecked')}
                                        </Text>

                                        <Text
                                            className="text-typography-900 text-base font-medium"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.realCheck')}: {item.countedQuantity ? formatCurrency(item.countedQuantity) : '_'}
                                        </Text>

                                        <Divider />

                                        <Text
                                            className="text-typography-900 text-base font-medium"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.disproportionComparedToOrder')}
                                        </Text>

                                        <Text
                                            className="text-typography-900 text-base font-medium"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('com.redundant')}: {item.surplusQuantity ? formatCurrency(item.surplusQuantity) : '_'}
                                        </Text>

                                        <Text
                                            className="text-typography-900 text-base font-medium"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('com.lack')}: {item.missingQuantity ? formatCurrency(item.missingQuantity) : '_'}
                                        </Text>

                                    </VStack>
                                );
                            })}

                            {res && res.length ? (
                                <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                    <Text className="text-slate-800 font-semibold text-lg"
                                    >
                                        {t('lottery.total')}
                                    </Text>


                                    <Text
                                        className="text-typography-900 text-base font-medium"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('lottery.ticketReturnOrderQuantity')}: {formatCurrency(totalTicketReturnQuantity(res))}
                                    </Text>

                                    <Text
                                        className="text-typography-900 text-base font-medium"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('lottery.realCheck')}: {totalCountedQuantity(res) ? formatCurrency(totalCountedQuantity(res)) : '_'}
                                    </Text>

                                    <Text
                                        className="text-typography-900 text-base font-medium"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('com.redundant')}: {totalSurplusQuantity(res) ? formatCurrency(totalSurplusQuantity(res)) : '_'}
                                    </Text>
                                    <Text
                                        className="text-typography-900 text-base font-medium"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('com.lack')}: {totalMissingQuantity(res) ? formatCurrency(totalMissingQuantity(res)) : '_'}
                                    </Text>
                                </VStack>
                            ) : <></>}
                        </VStack>
                    </ScrollView>
                )
                }
            </VStack>

            <CustomAlertDialog
                isOpen={isDialogOpenUserNotExistAgency}
                onClose={() => setIsDialogOpenUserNotExistAgency(false)}
                title={t('lottery.userIsNotInTheAgent')}
                description={t('lottery.uerCurrentlyLoggedInIsNotInTheAgent')}
                cancelText={t('lottery.close')}
                onCancel={() => { setIsDialogOpenUserNotExistAgency(false); navigation.goBack(); }}
            />
        </View>
    );
};

export default TicketNonConsumedResultByTicketPeriodReportScreen;