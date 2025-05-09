import { isNullOrWhiteSpace, toDotNumberUnit } from "@/src/common/util/util";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import { PaymentReductionAdjustmentOrderReportAgencyRes } from "@/src/hooks/domain/payment-reduction-adjustment-order/types";
import { usePaymentReductionAdjustMentOrder } from "@/src/hooks/domain/payment-reduction-adjustment-order/usePaymentReductionAdjustmentOrder";
import moment from "moment";
import React, { useCallback, useEffect, useState } from 'react';
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Button, ButtonText, ChevronLeftIcon, HStack, Icon, Pressable, RefreshControl, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, FlatList } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { FilterIcon } from 'lucide-react-native';
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import { useNavigation } from "expo-router";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { RotatingLogoLoading } from "../../components/ui/rotating-logo-loading/rotating-logo-loading";
import { Footer } from "@expo/html-elements";

const PaymentReductionAdjustmentReportAgency = () => {
    const [isDialogOpenUserNotExistAgency, setIsDialogOpenUserNotExistAgency] = useState(false);
    // @ ------------------ States ------------------ @ //
    const [refreshing, setRefreshing] = useState(false);
    const [params, setParams] = useState<{ agencyId?: string, startDate?: string, endDate?: string }>(
        {
            agencyId: null,
            startDate: moment().startOf('month').toISOString(),
            endDate: moment().endOf('month').toISOString(),
        }
    );
    const [localParams, setLocalParams] = useState<{ agencyId?: string, startDate?: string, endDate?: string }>({
        agencyId: null,
        startDate: moment().startOf('month').toISOString(),
        endDate: moment().endOf('month').toISOString(),
    });

    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetCurrentUserAgencyQuery } = useAgency();
    const { data: currentAgency, isError: isCurrentAgencyError, error: userAgencyError, isSuccess: isCurrentAgencySuccess } = useGetCurrentUserAgencyQuery()

    const { useGetReportByAgency } = usePaymentReductionAdjustMentOrder();
    const { data: res, error, isLoading, isError, refetch, isSuccess: getReportSuccess } = useGetReportByAgency(
        params,
    );

    // @ ------------------ Hooks ------------------ @ //
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);

    // @ ------------------ Functions & Callback functions ------------------ @ //


    useEffect(() => {
        if (currentAgency && !isNullOrWhiteSpace(currentAgency.businessAgencyId)) {
            setParams(prev => ({
                ...prev,
                agencyId: currentAgency.businessAgencyId
            }))
            params.agencyId = currentAgency.businessAgencyId;
        }

    }, [currentAgency]);
    const totalPrice = () => {
        if (!res) return;
        return res.reduce(
            (total, data) => total + (data.totalAmount || 0),
            0
        );
    }
    const totalQuantity = () => {
        if (!res) return;
        return res.reduce(
            (total, data) => total + (data.ticketQuantity || 0),
            0
        );
    }
    useEffect(() => {
        if (isCurrentAgencyError && userAgencyError.message.includes("lottery.userNotInAgency")) {
            setIsDialogOpenUserNotExistAgency(true);
        }
        if (isCurrentAgencySuccess && currentAgency) {
            setParams(prev => ({
                ...prev,
                agencyId: currentAgency.businessAgencyId
            }));
        }
    }, [isCurrentAgencyError, isCurrentAgencySuccess]);

    const renderSummaryItem = ({ item, index }: { item: PaymentReductionAdjustmentOrderReportAgencyRes; index: number }) => (
        <VStack key={index} className="border border-border-300 rounded-lg m-2 px-4 py-2 justify-between gap-2" space="sm">
            {/* <Text className="text-slate-800 font-semibold text-lg"
            >
                {index + 1}. {item?.prizeName}
            </Text> */}
            <Text
                className="font-medium text-typography-900 text-lg"
            >
                {t('lottery.prizeStructureDetail')}
            </Text>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.prize')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        className='text-typography-900 font-bold italic underline'
                    >
                        {item?.prizeName ?? '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.value(d)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.prizePrice ? toDotNumberUnit(item?.prizePrice) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <Text
                className="font-medium text-typography-900 text-lg"
            >
                {t('lottery.ticketRewardNotMeetCondition')}
            </Text>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.quantity(ticket)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        className='text-typography-900 font-bold'
                    >
                        {item?.ticketQuantity ? toDotNumberUnit(item?.ticketQuantity) : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.value(d)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.totalAmount ? toDotNumberUnit(item?.totalAmount) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <Text
                className="font-medium text-typography-900 text-lg"
            >
                {t('lottery.remark')}
            </Text>
            <Text
                numberOfLines={1}
                ellipsizeMode="tail"
            >
                {item?.errorTicketTypeName ?? '_'}
            </Text>
        </VStack>
    )

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.paymentAdjustmentOrderReport')}
                />
                <HStack space="md" className="items-center w-full px-4">
                    {/* <CmInput
                        className="flex-1"
                        type="datepicker"
                        inputText={localParams.startDate ?? ''}
                        onInputChange={function (value: string): void {
                            // localParams.startDate = value;
                            setParams((prev) => ({ ...prev, startDate: value }));
                            console.log(params);

                        }}
                    />
                    <CmInput
                        className="flex-1"
                        inputText={localParams.endDate ?? ''}
                        type="datepicker"
                        placeholder={t("lottery.toDate")}
                        onInputChange={function (value: string): void {
                            // localParams.endDate = value;
                            setParams((prev) => ({ ...prev, endDate: value }));
                        }}
                    /> */}
                    <CmInput
                        className="flex-1"
                        type="daterangepicker"
                        inputText={`${moment(localParams.startDate).format('DD/MM/YYYY')} - ${moment(localParams.endDate).format('DD/MM/YYYY')}`}
                        onInputRangeCalendarChange={function (fromDate: string, toDate: string): void {
                            setParams((prev) => ({ ...prev, startDate: fromDate, endDate: toDate }));
                        }}
                    />
                </HStack>
                {isLoading ? <RotatingLogoLoading /> : (isError) ? <Refresh onPress={onRefresh} /> : (
                    res && <FlatList
                        data={res}
                        renderItem={renderSummaryItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                        showsVerticalScrollIndicator={false}
                    />
                )}
                <Footer>
                    {(Array.isArray(res)) && (
                        res.length > 0 && <VStack
                            className="border-t border-border-300 rounded-lg px-4 pt-3 justify-between gap-1"
                            space="sm">
                            <HStack className="justify-between">
                                <VStack>
                                    <Text>
                                        {t('lottery.quantity(ticket)')}
                                    </Text>
                                    <Text className="text-lg text-black">
                                        {toDotNumberUnit(totalQuantity())}
                                    </Text>
                                </VStack>
                                <VStack className="items-end">
                                    <Text>
                                        {t('lottery.value(d)')}.quicklyReportReturnedAndRecalledTickets
                                    </Text>
                                    <Text className="text-lg text-black">
                                        {toDotNumberUnit(totalPrice())}
                                    </Text>
                                </VStack>
                            </HStack>

                        </VStack>
                    )}
                </Footer>
            </VStack>

            <CustomAlertDialog
                isOpen={isDialogOpenUserNotExistAgency}
                onClose={() => {
                    setIsDialogOpenUserNotExistAgency(false);
                }}
                title={t('lottery.userIsNotInTheAgent')}
                description={t('lottery.uerCurrentlyLoggedInIsNotInTheAgent')}
                cancelText={t('lottery.close')}
                onCancel={() => {
                    setIsDialogOpenUserNotExistAgency(false);
                }}
            />
        </View>
    );
};

export default PaymentReductionAdjustmentReportAgency;