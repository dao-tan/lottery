import {
    Box,
    Button,
    ButtonText,
    Divider,
    HStack,
    Icon,
    Menu,
    Pressable,
    ScrollView,
    Text,
    TrashIcon,
    VStack,
    View,
    useToast
} from "@common-ui";
import { t } from "i18next";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, Keyboard, KeyboardAvoidingView, Platform, RefreshControl, TouchableWithoutFeedback } from "react-native";
import MobileHeader from "../../components/ui/header/header";

import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomSegmentedControl";
import { Footer } from "@expo/html-elements";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Edit } from "lucide-react-native";
import moment from "moment/moment";
import { handleMoney, isNullOrWhiteSpace, toDotNumberUnit } from "../../common/util/util";
import { CmActivity } from "../../components/system/activity/activity";
import { CmDocument } from "../../components/system/document/document";
import Refresh from "../../components/ui/error/error";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import { useCashCountingOrder } from "../../hooks/domain/cash-counting-order/useCashCountingOrder";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import { RotatingLogoLoading } from "../../components/ui/rotating-logo-loading/rotating-logo-loading";
const DetailCashCountingOrder = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailCashDepositOrder> }) => {
    const [tabIndex, setTabIndex] = useState(0);
    const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
    const { useCashCountingOrderById, useCashCountingOrderDetail, useDeleteCashCountingOrderDetail } = useCashCountingOrder();
    const { data: res, error, isLoading, isError, refetch, isSuccess } = useCashCountingOrderById(route.params.id);
    const {
        data: cashCountingOrderDetailRes,
        error: isCashCountingOrderDetailError,
        isLoading: isCashCountingOrderDetailLoading,
        refetch: getCashCountingOrderDetail
    } = useCashCountingOrderDetail(route.params.id, tabIndex === 1);
    const { mutateAsync: deleteAsync } = useDeleteCashCountingOrderDetail();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const navigateToEdit = (id: string) => {
        console.log(id);

        navigation.navigate(Paths.CreateCashCountingOrder, { action: Actions.Edit, id: route.params.id });
    };
    const toast = useToast()
    const [refreshing, setRefreshing] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        navigation.goBack();
    }
    const navigateToCashCountingOrderDetailAgency = (id: string) => {
        navigation.navigate(Paths.DetailCashCountingOrderAgency, { id: id });
    };
    const deleteCashCounting = async () => {
        await deleteAsync({ cashCountingOrderDetailId: route.params.id }).then(() => {
            console.log(true);

        }).catch((e) => {
            console.log(e);
        });
    };

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-2">
                <Box>
                    <MobileHeader
                        title={t('lottery.cashCountingOrder')}
                        rightComponent={
                            res?.statusId === "CASH_COUNTING_ORDER_STATUS_APPROVED" || res?.statusId === "CASH_COUNTING_ORDER_STATUS_DONE"
                                ? null
                                :
                                res?.cashTransferFundOrderId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res?.cashTransferFundOrderId!)}>
                                        <Icon as={Edit} className="text-primary" size='xl' />
                                    </Pressable>
                                ) : null
                        }
                    />

                </Box>
                <CustomSegmentedControl
                    values={[
                        t('lottery.detail'),
                        t('lottery.countingDetails'),
                        t('lottery.document'),
                        t('lottery.diary'),
                    ]}
                    selectedIndex={tabIndex}
                    onChange={
                        setTabIndex}
                />
                {tabIndex == 0 && (
                    isLoading ? <RotatingLogoLoading /> : isError ? <Refresh onPress={onRefresh} /> : !isSuccess ? null : (
                        <VStack className="h-full flex-1">
                            <ScrollView refreshControl={
                                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                            }>
                                <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                                    <Text className="text-slate-800 font-semibold text-lg"
                                    >
                                        {t('lottery.general')}
                                    </Text>
                                    <Divider />
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.recordCode')}
                                            </Text>
                                            <Text className="text-typography-800"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.cashTransferFundOrderId}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.recordDate')}
                                            </Text>
                                            <Text className="text-typography-800"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {
                                                    res?.cashCountingOrderDate ? moment(res?.cashCountingOrderDate).format('DD/MM/YYYY HH:mm') : '_'
                                                }
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.region')}
                                            </Text>
                                            <Text className="text-typography-800"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.zoneName}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.status')}
                                            </Text>
                                            <StatusMenu statusName={res?.statusName} statusId={res?.statusId} onStatusChange={null} />
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.totalNumberOfStatements')}
                                            </Text>
                                            <Text className="text-typography-800"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.cashDepositOrderQuantity ?? '_'}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
                                            <Text numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.totalAmountAccordingToTheStatement')}
                                            </Text>
                                            <Text
                                                className="text-typography-800"
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.cashDepositTotalAmount ? toDotNumberUnit(res?.cashDepositTotalAmount) : '_'}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <VStack className="gap-2">
                                        <Text
                                            className="font-medium text-slate-500"
                                        >
                                            {t('lottery.transferFundOrderShort')}
                                        </Text>
                                        <Text numberOfLines={1}
                                            ellipsizeMode="tail"
                                            className="text-blue-500 underline"
                                        >
                                            {res?.cashCountingOrderId ?? ''}
                                        </Text>
                                    </VStack>
                                    <VStack className="gap-2">
                                        <Text
                                            className="font-medium text-slate-500"
                                        >
                                            {t('lottery.description')}
                                        </Text>
                                        <Text
                                        >
                                            {res?.remark ?? '_'}
                                        </Text>
                                    </VStack>

                                    <Text className="text-slate-800 font-semibold text-lg"
                                    >
                                        {t('lottery.companyRepresentative')}
                                    </Text>
                                    <Divider />
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.mr(ms)')}
                                            </Text>

                                        </VStack>

                                        <VStack className="flex-1 gap-2">
                                            <Text numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.position')}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <FlatList
                                        scrollEnabled={false}
                                        data={res.members}
                                        renderItem={({ item, index }) => {
                                            return <HStack key={index} className="gap-2 pb-2">
                                                <VStack className="flex-1 gap-2">
                                                    <Text
                                                        className="text-typography-800"
                                                        numberOfLines={2} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {item?.userName ?? '_'}
                                                    </Text>
                                                </VStack>
                                                <VStack className="flex-1 gap-2">
                                                    <Text
                                                        className="text-typography-800"
                                                        numberOfLines={2} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {item?.jobTitleName ?? '_'}
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                        }}
                                        keyExtractor={(item, index) => `${index}`}
                                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                                    />
                                </VStack>

                                <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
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

                                                        {index !== res.details.length - 1 && <Divider className="mb-5" />}
                                                    </VStack>
                                                ))}
                                            </ScrollView>

                                        </TouchableWithoutFeedback>
                                    </KeyboardAvoidingView>
                                    <Text className="text-slate-800 font-semibold text-md italic"
                                    >
                                        {t('lottery.actualAmountPaidFund')}(7=1-3): {res.actualAmountPaidFund ? toDotNumberUnit(res.actualAmountPaidFund) : '_'}({res.actualAmountPaidFund ? handleMoney(res.actualAmountPaidFund).charAt(0).toUpperCase() + handleMoney(res.actualAmountPaidFund).slice(1) : '_'})
                                    </Text>
                                </VStack>
                            </ScrollView>
                        </VStack>
                    )
                )}
                {tabIndex == 1 && (isLoading ? <RotatingLogoLoading /> : isError ? <Refresh onPress={onRefresh} /> : !isSuccess ? null : (
                    <VStack className="flex-1 gap-2">
                        {/* <CmInput className={"px-4 justify-between"} onInputChange={(value) => { }} /> */}
                        <FlatList
                            data={cashCountingOrderDetailRes}
                            renderItem={({ item, index }) => {
                                return <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                                    <HStack className="gap-2 justify-between">
                                        <Text className="font-bold"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            [{item.agencyId}] {item?.agencyName ?? '_'}
                                        </Text>
                                        <Text
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            #{item?.cashDepositOrderId ?? '_'}
                                        </Text>
                                    </HStack>
                                    <HStack className="gap-2 justify-between">
                                        <Text
                                            numberOfLines={1} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.actualCashCount')}
                                        </Text>
                                        {item.actualCashCounted && <Box className={`items-center border border-border-300 rounded-lg py-2 px-5 ${(item.actualCashCounted + item.paymentOther) !== item.cashDepositTotalAmount ? 'bg-red-500' : 'bg-green-500'
                                            }`}>
                                            <Text className="text-typography-0">{item.actualCashCounted ? toDotNumberUnit(item.actualCashCounted) : '_'}</Text>
                                        </Box>}
                                        {
                                            !item.actualCashCounted && <Text>_</Text>
                                        }
                                    </HStack>
                                    <Text onPress={() => navigateToCashCountingOrderDetailAgency(item.cashCountingOrderDetailId)} className="text-blue-500 underline">
                                        {t('lottery.detailView')}
                                    </Text>
                                </VStack>
                            }}
                            keyExtractor={(item, index) => `${index}`}
                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                        />
                    </VStack>
                ))}
                {tabIndex == 2 &&
                    (
                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                            res?.cashTransferFundOrderId ?
                                <CmDocument pageId='PAGE_COLUMN_CONFIG_CASH_TRANSFER_FUND_ORDER' pageKey={res?.cashTransferFundOrderId ?? ''} />
                                : null
                        ))
                }

                {tabIndex == 3 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.cashTransferFundOrderId ?
                            <CmActivity pageId={"PAGE_COLUMN_CONFIG_CASH_TRANSFER_FUND_ORDER"} pageKey={res?.cashTransferFundOrderId ?? ''} />
                            : null
                    )

                )
                }

            </VStack>
            {(res?.statusId === "CASH_COUNTING_ORDER_STATUS_NEW") && <Footer>
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : <View className="pt-4  bg-white border-t border-border-300">

                    <Pressable onPress={() => setIsDelete(true)}>
                        <VStack className="gap-2 items-center">
                            <Icon as={TrashIcon} className="text-red-600" size='md' />
                            <Text className="text-sm text-red-600">
                                {t('lottery.delete')}
                            </Text>
                        </VStack>
                    </Pressable>
                </View>
                }
            </Footer>}
            <CustomAlertDialog
                isOpen={isDelete}
                onClose={() => setIsDelete(false)}
                title={t('lottery.delete')}
                description={t('lottery.doYouWantToSaveChange')}
                cancelText={t('lottery.close')}
                onCancel={() => setIsDelete(false)}
                confirmText={t('lottery.save')}
                onConfirm={() => deleteCashCounting()}
            />
            <CustomAlertDialog
                isOpen={isDialogOpen}
                onClose={handleCloseDialog}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
                cancelText={t('lottery.close')}
                onCancel={handleCloseDialog}
            />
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
export default DetailCashCountingOrder;
