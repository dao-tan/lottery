import {
    Box,
    Button,
    ButtonText,
    Center,
    Divider,
    HStack,
    Icon,
    Menu,
    MenuItem,
    MenuItemLabel,
    Pressable,
    ScrollView,
    Text,
    TrashIcon,
    VStack,
    View,
    useToast
} from "@common-ui";
import { t } from "i18next";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Keyboard, KeyboardAvoidingView, Platform, RefreshControl, TouchableWithoutFeedback } from "react-native";
import MobileHeader from "../../components/ui/header/header";

import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomerSegmentedControl";
import { Footer } from "@expo/html-elements";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Edit } from "lucide-react-native";
import moment from "moment/moment";
import { handleMoney, toDotNumberUnit } from "../../common/util/util";
import { CmActivity } from "../../components/system/activity/activity";
import { CmDocument } from "../../components/system/document/document";
import Refresh from "../../components/ui/error/error";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import { AgencyCashDepositOrderDetailRes, CashDepositOrderStatusUpdateReq } from "../../hooks/domain/cash-deposit-order/types";
import { useCashTransferFundOrder } from "../../hooks/domain/cash-transfer-fund-order/useCashTransferFundOrder";
import { CashTransferFundOrderDetailRes, CashTransferFundOrderUpdateReq, CashTransferFundOrderUpdateStatusReq } from "../../hooks/domain/cash-transfer-fund-order/types";
import CurrencyInput from "../../components/system/curency-input/curency-input";
import CmInput from "../../components/ui/cm-input/cm-input";
import { useCashCountingOrder } from "../../hooks/domain/cash-counting-order/useCashCountingOrder";
import { CashCountingOrderDetailPerformReq } from "../../hooks/domain/cash-counting-order/types";
import { uploadAsync } from "expo-file-system";
const DetailCashCountingOrderAgency = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailCashDepositOrder> }) => {
    const [isLoadingEdit, setIsLoading] = useState<boolean>(false);
    const [tabIndex, setTabIndex] = useState(0);
    const [isEdit, setIsEdit] = useState(false);
    const [isLoadingPerform, setIsLoadingPerform] = useState(false);
    const { useCashCountingOrderDetailByIdAgency, useUpdateDetailStatusCashCountingOrder, useUpdateCashCountingOrderDetail } = useCashCountingOrder();
    const { data: res, error, isLoading, isError, refetch, isSuccess } = useCashCountingOrderDetailByIdAgency(route.params.id);
    const {
        mutateAsync: updateStatusAsync,
        isPending: isUpdatePending,
        isSuccess: isUpdateSuccess
    } = useUpdateDetailStatusCashCountingOrder();
    // const {
    //     mutateAsync: updateCashCountingOrderDetailAsync,
    //     isPending: isUpdatePending,
    //     isSuccess: isUpdateSuccess
    // } = useUpdateDetailStatusCashCountingOrder();
    let performReq: CashCountingOrderDetailPerformReq
        = {
        performerId: null,
        performDate: moment().toISOString(),
    }
    const toast = useToast()
    const [refreshing, setRefreshing] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    const updateDetailStatus = async () => {
        try {
            setIsLoadingPerform(true);
            performReq.statusId = "CASH_COUNTING_ORDER_DETAILS_STATUS_NEW";
            performReq.performDate = null;
            await updateStatusAsync({ cashCountingOrderDetailId: route.params.id!, req: performReq });
            setIsLoadingPerform(false);
        } catch (e) {
            setIsLoadingPerform(false);
        }
    }
    const performCounting = async () => {
        try {
            setIsLoadingPerform(true);
            performReq.performerId = "CASH_COUNTING_ORDER_DETAILS_STATUS_NEW";
            await updateStatusAsync({ cashCountingOrderDetailId: route.params.id!, req: performReq });
            setIsLoadingPerform(false);
        } catch (e) {
            setIsLoadingPerform(false);
        }
    }
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-2">
                <Box>
                    <MobileHeader
                        title={t('lottery.tallyInformation')}

                    />

                </Box>
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={onRefresh} /> : !isSuccess ? null : (
                    <VStack className="h-full flex-1">
                        <ScrollView refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                        }>
                            <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                                <Text className="text-slate-800 font-semibold text-lg"
                                >
                                    {t('lottery.general')}
                                </Text>
                                <HStack>
                                    {(res.statusId === 'CASH_COUNTING_ORDER_DETAILS_STATUS_NEW' || res.statusId === 'CASH_COUNTING_ORDER_DETAILS_STATUS_REJECTED') && <Button
                                        className="mx-3"
                                        size="md"
                                        variant="solid"
                                        onPress={updateDetailStatus}
                                        disabled={isLoadingPerform}
                                    >
                                        {isLoadingPerform ? <ActivityIndicator className="items-center" size="small" /> : <ButtonText>{t('lottery.performCounting')}</ButtonText>}
                                    </Button>}
                                    {(res.statusId === 'CASH_COUNTING_ORDER_DETAILS_STATUS_NEW' || res.statusId === 'CASH_COUNTING_ORDER_DETAILS_STATUS_REJECTED') && <Button
                                        className="mx-3"
                                        size="md"
                                        variant="solid"
                                        onPress={performCounting}
                                        disabled={isLoadingPerform}
                                    >
                                        {isLoadingPerform ? <ActivityIndicator className="items-center" size="small" /> : <ButtonText>{t('lottery.performCounting')}</ButtonText>}
                                    </Button>}
                                </HStack>
                                <Divider />
                                {res.cashCountingOrderCountingDetails && <FlatList
                                    scrollEnabled={false}
                                    data={res.cashCountingOrderCountingDetails}
                                    renderItem={({ item, index }) => {
                                        return <VStack className="gap-2 py-2">
                                            <Text className="text-slate-800 font-semibold text-md">
                                                {index + 1}. {t('lottery.moneyTypeCashCountingOrder')}: {item?.moneyTypeName ?? '_'}
                                            </Text>
                                            <Text className="text-slate-800 font-semibold text-md italic">
                                                {t('lottery.accordingRewardOrder')}
                                            </Text>
                                            <HStack>
                                                <VStack className="flex-1 gap-2">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.moneyQuantity')}
                                                    </Text>
                                                    <Text className="text-typography-800"
                                                        numberOfLines={2} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {item?.moneyQuantity ?? '_'}
                                                    </Text>
                                                </VStack>
                                                <VStack className="flex-1 gap-2">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.amount(d)')}
                                                    </Text>
                                                    <Text className="text-typography-800"
                                                        numberOfLines={2} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {item?.totalAmount ? toDotNumberUnit(item?.totalAmount) : '_'}
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                            <Text className="text-slate-800 font-semibold text-md italic">
                                                {t('lottery.getAnAgent')}
                                            </Text>
                                            <HStack>
                                                <VStack className="flex-1 gap-2">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.moneyQuantity')}
                                                    </Text>
                                                    <Text className="text-typography-800"
                                                        numberOfLines={2} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {item?.cashPaymentQuantity ?? '_'}
                                                    </Text>
                                                </VStack>
                                                <VStack className="flex-1 gap-2">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.amount(d)')}
                                                    </Text>
                                                    <Text className="text-typography-800"
                                                        numberOfLines={2} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {item?.cashPaymentQuantity ? toDotNumberUnit((item.cashPaymentQuantity ?? 0) * item.moneyTypeValue) : '_'}
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                            <Text className="text-slate-800 font-semibold text-md italic">
                                                {t('lottery.actualTally')}
                                            </Text>
                                            <HStack>
                                                <VStack className="flex-1 gap-2">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.moneyQuantity')}
                                                    </Text>
                                                    <Text className="text-typography-800"
                                                        numberOfLines={2} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {item.actualQuantity ?? '0'}
                                                        {/* {item?.moneyQuantity ? toDotNumberUnit((item.moneyQuantity ?? 0) - (item.cashPaymentQuantity ?? 0)) : '_'} */}
                                                    </Text>
                                                </VStack>
                                                <VStack className="flex-1 gap-2">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.amount(d)')}
                                                    </Text>
                                                    <Text className="text-typography-800"
                                                        numberOfLines={2} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {item.actualTotalAmount ? toDotNumberUnit(item.actualTotalAmount) : '0'}
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                            <Divider />
                                        </VStack>
                                    }}
                                    keyExtractor={(item, index) => `${index}`}
                                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                                />}



                            </VStack>

                            {/* <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                            <Text className="text-slate-800 font-semibold text-lg"
                            >
                                {t('lottery.ticketHandoverInformationLacking')}
                            </Text>
                            <Divider />
                            <KeyboardAvoidingView
                                behavior={Platform.OS === "ios" ? "padding" : "height"}
                                style={{ flex: 1 }}
                            >
                                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                                    <ScrollView
                                        style={{ flex: 1 }}
                                        contentContainerStyle={{ paddingBottom: 20 }} // Tránh nội dung bị cắt khi bàn phím mở lên
                                        keyboardShouldPersistTaps="handled"
                                    >
                                        {res.details.map((item, index) => (
                                            <VStack key={index} className="justify-between gap-5" space="sm">
                                                <Text className="text-md font-medium text-typography-900">
                                                    {index + 1}. {t('lottery.rewardedOrder')}: {item.cashDepositOrderId ?? '_'}
                                                </Text>

                                                <HStack className="gap-2">
                                                    <VStack className="flex-1 gap-2">
                                                        <Text className="font-medium text-slate-500">
                                                            {t('lottery.agencyName')}
                                                        </Text>
                                                        <Text className="text-typography-800" numberOfLines={2} ellipsizeMode="tail">
                                                            [{item.agencyId}] {item?.agencyName ?? '_'}
                                                        </Text>
                                                    </VStack>
                                                    <VStack className="flex-1 gap-2">
                                                        <Text className="font-medium text-slate-500">
                                                            {t('lottery.cash')}(1)
                                                        </Text>
                                                        <Text className="text-typography-800" numberOfLines={2} ellipsizeMode="tail">
                                                            {item.cashDepositTotalAmount ? toDotNumberUnit(item.cashDepositTotalAmount) : '_'}
                                                        </Text>
                                                    </VStack>
                                                </HStack>

                                                <Text className="text-slate-800 font-semibold text-md italic">
                                                    {t('lottery.recordAccordingToCashStatement')}
                                                </Text>

                                                <HStack className="gap-2">
                                                    <VStack className="flex-1 gap-2">
                                                        <Text className="font-medium text-slate-500">
                                                            {t('lottery.payForAgency')}(2)
                                                        </Text>

                                                        <Text className="text-typography-800" numberOfLines={2} ellipsizeMode="tail">
                                                            {item.paymentOtherReason ? item.paymentOtherReason : '_'}
                                                        </Text>
                                                    </VStack>
                                                    <VStack className="flex-1 gap-2">
                                                        <Text className="font-medium text-slate-500">
                                                            {t('lottery.moneyAmount')}(3)
                                                        </Text>

                                                        <Text className="text-typography-800" numberOfLines={2} ellipsizeMode="tail">
                                                            {item.paymentOther ? toDotNumberUnit(item.paymentOther) : '_'}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                <HStack className="gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.moneyAmount')}:
                                                    </Text>
                                                    <Text className="font-medium text-typography-800">
                                                        {item.actualCashCounted ? toDotNumberUnit(item.actualCashCounted) : '_'}
                                                    </Text>
                                                </HStack>
                                                <Text className="text-slate-800 font-semibold text-md italic">
                                                    {t('lottery.compareRewardOrder')}:
                                                </Text>
                                                <HStack className="gap-2">
                                                    <VStack className="flex-1 gap-2">
                                                        <Text className="font-medium text-slate-500">
                                                            {t('lottery.redundant')}
                                                        </Text>

                                                        <Text className="text-typography-800" numberOfLines={2} ellipsizeMode="tail">
                                                            {item.surplusCash ? toDotNumberUnit(item.surplusCash) : '_'}
                                                        </Text>
                                                    </VStack>
                                                    <VStack className="flex-1 gap-2">
                                                        <Text className="font-medium text-slate-00">
                                                            {t('lottery.lack')}
                                                        </Text>

                                                        <Text className="text-typography-800" numberOfLines={2} ellipsizeMode="tail">
                                                            {!item.missingCash || !item.counterfeitCash ? '_' : toDotNumberUnit((item.missingCash ?? 0) + (item.counterfeitCash ?? 0))}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                <HStack className="gap-2">
                                                    <VStack className="flex-1 gap-2">
                                                        <Text className="font-medium text-slate-500">
                                                            {t('lottery.ticketCounter')}
                                                        </Text>

                                                        <Text className="text-typography-800" numberOfLines={2} ellipsizeMode="tail">
                                                            {item.performerName ?? '_'}
                                                        </Text>
                                                    </VStack>
                                                    <VStack className="flex-1 gap-2">
                                                        <Text className="font-medium text-slate-500">
                                                            {t('lottery.performDate')}
                                                        </Text>

                                                        <Text className="text-typography-800" numberOfLines={2} ellipsizeMode="tail">
                                                            {item.performDate ? moment(item.performDate).format('DD/MM/YYYY') : '_'}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                <VStack className="gap-2">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.description')}
                                                    </Text>
                                                    <Text
                                                    >
                                                        {item?.remark ?? '_'}
                                                    </Text>
                                                </VStack>
                                                <Text className="text-slate-800 font-semibold text-md italic"
                                                >
                                                    {t('lottery.actualAmountPaidFund')}(7=1-3): {res.actualAmountPaidFund ? toDotNumberUnit(res.actualAmountPaidFund) : '_'}({res.actualAmountPaidFund ? handleMoney(res.actualAmountPaidFund).charAt(0).toUpperCase() + handleMoney(res.actualAmountPaidFund).slice(1) : '_'})
                                                </Text>
                                                {index !== res.details.length - 1 && <Divider className="mb-5" />}
                                            </VStack>
                                        ))}
                                    </ScrollView>
                                </TouchableWithoutFeedback>
                            </KeyboardAvoidingView>
                        </VStack> */}
                        </ScrollView>
                    </VStack>
                )
                }
            </VStack>

        </View>

    );

};
const StatusMenu = ({ statusName, statusId, onStatusChange }) => {
    return (
        <Menu
            isOpen={false}
            key={statusId}
            placement="top"
            offset={5}
            defaultIsOpen={false}
            disabledKeys={[statusId]}
            trigger={({ ...triggerProps }) => (
                <Button
                    className={`border border-border-300 rounded-lg py-2 px-5 ${statusId === 'CASH_COUNTING_ORDER_STATUS_NEW'
                        ? 'bg-gray-700'
                        : statusId === 'CASH_COUNTING_ORDER_STATUS_APPROVED'
                            ? 'bg-cyan-700'
                            : statusId === 'CASH_COUNTING_ORDER_STATUS_DONE'
                                ? 'bg-green-600' : statusId === 'CASH_COUNTING_ORDER_STATUS_INPROGRESS'
                                    ? 'bg-yellow-600'
                                    : ''
                        }`}
                    {...triggerProps}
                >
                    <ButtonText className="text-typography-0">{t(statusName)}</ButtonText>
                </Button>
            )}
        >

        </Menu>
    );
};
const winningPrizeItem = ({ item, index, onNavigate }: {
    item: CashTransferFundOrderDetailRes,
    index: number,
    onNavigate: (id: string) => void
}) => {
    return (
        <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
            <Text onPress={() => onNavigate(item.cashDepositOrderId)}
                className="text-md font-medium text-blue-500 underline">
                {index + 1}. {t('lottery.rewardedOrder')}: {item.cashDepositOrderId ?? '_'}
            </Text>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.ticketRewardOrderDate')}
                    </Text>
                    <Text
                        numberOfLines={1} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {
                            item?.cashDepositOrderDate ? moment(item?.cashDepositOrderDate).format('DD/MM/YYYY') : '_'
                        }
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.status')}
                    </Text>
                    {/* <StatusMenu statusName={item.statusName} statusId={item.statusId} onStatusChange={null} /> */}
                    <Box className={`items-center border border-border-300 rounded-lg py-2 px-5 ${item.statusId === 'CASH_DEPOSIT_ORDER_STATUS_NEW'
                        ? 'bg-gray-700'
                        : item.statusId === 'CASH_DEPOSIT_ORDER_STATUS_APPROVED'
                            ? 'bg-cyan-700'
                            : item.statusId === 'CASH_DEPOSIT_ORDER_STATUS_DONE'
                                ? 'bg-green-600'
                                : ''
                        }`}>
                        <Text className="text-typography-0">{t(item.statusName)}</Text>
                    </Box>
                </VStack>
            </HStack>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.customer')}
                    </Text>
                    <Text
                        numberOfLines={1} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {item?.businessAgencyName ?? '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.submitter')}
                    </Text>
                    <Text
                        numberOfLines={1} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {item?.businessAgencyMemberName ?? '_'}
                    </Text>
                </VStack>
            </HStack>
        </VStack>
    );
};
export default DetailCashCountingOrderAgency;
