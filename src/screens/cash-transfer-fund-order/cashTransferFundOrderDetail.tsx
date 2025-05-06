import {
    AddIcon,
    Box,
    Button,
    ButtonText,
    CheckIcon,
    Checkbox,
    CheckboxIcon,
    CheckboxIndicator,
    CheckboxLabel,
    Divider,
    Fab,
    FabIcon,
    FabLabel,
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

import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomSegmentedControl";
import { Footer } from "@expo/html-elements";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Edit, FileIcon } from "lucide-react-native";
import moment from "moment/moment";
import { toDotNumberUnit } from "../../common/util/util";
import { CmActivity } from "../../components/system/activity/activity";
import { CmDocument } from "../../components/system/document/document";
import Refresh from "../../components/ui/error/error";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import { useCashTransferFundOrder } from "../../hooks/domain/cash-transfer-fund-order/useCashTransferFundOrder";
import { CashTransferFundOrderDetailRes, CashTransferFundOrderUpdateReq, CashTransferFundOrderUpdateStatusReq } from "../../hooks/domain/cash-transfer-fund-order/types";
import CurrencyInput from "../../components/system/curency-input/curency-input";
import CmInput from "../../components/ui/cm-input/cm-input";
import { RotatingLogoLoading } from "../../components/ui/rotating-logo-loading/rotating-logo-loading";
import { CheckBox } from "react-native-web";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import { useCashDepositOrder } from "../../hooks/domain/cash-deposit-order/useCashDepositOrder";
const DetailCashTransferFundOrder = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailCashDepositOrder> }) => {
    const [isLoadingEdit, setIsLoading] = useState<boolean>(false);
    const [actualAmountPaidFund, setActualAmountPaidFund] = useState<number>(null);
    const [tabIndex, setTabIndex] = useState(0);
    const [isDialogOpenSuccess, setIsDialogOpenSuccess] = useState(false);
    const [ids, setIds] = useState<string[]>([]);
    const [cashTransferFundOrderDetail, setCashTransferFundOrderDetail] = useState<CashTransferFundOrderDetailRes[]>([]);
    const [isEdit, setIsEdit] = useState(false);
    const [isShare, setIsShare] = useState(false);
    const { useDeleteManyCashDepositOrder } = useCashDepositOrder()
    const { mutateAsync: deleteManyAsync } = useDeleteManyCashDepositOrder();
    const { useUpdateCashTransferFundOrder, useCashTransferFundOrderById, useUpdateStatusCashTransferFundOrder, useDeleteCashTransferFundOrder, useExportToPdfCashTransferFundOrder } = useCashTransferFundOrder();
    const { data: res, error, isLoading, isError, refetch, isSuccess } = useCashTransferFundOrderById(route.params.id);
    const { refetch: exportToFileAsync, isLoading: isExportLoading, isSuccess: isExportSuccess, isError: isExportError } = useExportToPdfCashTransferFundOrder(route.params.id);
    const {
        mutateAsync: updateAsync
    } = useUpdateCashTransferFundOrder();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { mutateAsync: updateStatusAsync } = useUpdateStatusCashTransferFundOrder();
    const { mutateAsync: deleteAsync } = useDeleteCashTransferFundOrder();
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.CreateCashTransferFundOrder, { action: Actions.Edit, id: id });
    };
    const toast = useToast()
    const [refreshing, setRefreshing] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const [isDeleteMany, setIsDeleteMany] = useState(false);
    const [isRecall, setIsRecall] = useState(false);
    useEffect(() => {
        if (isSuccess && res) {
            setCashTransferFundOrderDetail(res.details ?? []);
            setActualAmountPaidFund(res.actualAmountPaidFund)
        }
    }, [isSuccess, res]);
    const handleUpdateStatus = async (status: string) => {
        const req = res as CashTransferFundOrderUpdateStatusReq;
        req.statusId = status ?? 'CASH_TRANSFER_FUND_ORDER_STATUS_NEW';
        if (!res.cashTransferFundOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await updateStatusAsync({ id: res.cashTransferFundOrderId!, body: req });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Lỗi khởi tạo quy trình duyệt, vui lòng thử lại sau');
            console.log(e);
        }
    }
    const handleDelete = async () => {
        if (!res.cashTransferFundOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await deleteAsync({ id: res.cashTransferFundOrderId! });
        navigation.goBack();
    }
    const handleDeleteMany = async () => {
        try {
            if (ids.length === 0) {
                alert(t('lottery.pleaseSelect'));
                return;
            }
            setIsLoading(true);
            await deleteManyAsync({ ids: ids });
            setIds([]);
            setIsDeleteMany(false);
            setIsLoading(false);
            refetch();
        } catch (error) {
            setIsLoading(false);
            alert(t('message.pleaseTryAgain'));
        }
    };

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    const navigateToEditCashDepositOrder = (id: string) => {
        navigation.navigate(Paths.CreateCashDepositOrder, { action: Actions.Edit, id: id });
    };
    const navigateToCashDepositOder = (cashTransferFundOrderId: string) => {
        navigation.navigate(Paths.CreateCashDepositOrder, { action: Actions.New, type: 'ADD-DETAIL', cashTransferFundOrderId: cashTransferFundOrderId });
    };
    const handleUpdate = async () => {
        setIsLoading(true);
        res.details = [...cashTransferFundOrderDetail];
        res.actualAmountPaidFund = actualAmountPaidFundData;
        const req = res as CashTransferFundOrderUpdateReq;
        if (!req.cashTransferFundOrderId) { alert(t('Mã không tồn tại')); return; }
        try {
            await updateAsync({ id: req.cashTransferFundOrderId!, body: req })
            setIsLoading(false);
            setIsEdit(!isEdit)
        } catch (e) {
            setIsLoading(false);
            alert(t('message.pleaseTryAgain'));
        }

    }

    // Hàm tính tổng theo cột
    const sumColumn = (columnName: keyof CashTransferFundOrderDetailRes) => {
        if (!cashTransferFundOrderDetail.length) return 0;
        return cashTransferFundOrderDetail.reduce((total, item) => {
            const value = item[columnName];
            return typeof value !== 'number' || Number.isNaN(value) || value === undefined ? total : total + value;
        }, 0);
    };

    // Tính toán tổng số tiền và số tiền thực tế phải trả
    const totalAmount = useMemo(() => {
        if (!res) return 0; // Nếu res chưa có, trả về 0
        return sumColumn("cashDepositTotalAmount") + res.advanceAmount;
    }, [cashTransferFundOrderDetail, res]);

    const actualAmountPaidFundData = useMemo(() => {
        if (!res) return 0; // Nếu res chưa có, trả về 0
        return totalAmount - sumColumn("paymentOther");
    }, [res, cashTransferFundOrderDetail]);
    const navigateToFile = async () => {
        const res = await exportToFileAsync();
        if (res.data) {
            navigation.navigate(Paths.FileView, {
                url: res.data,
                title: t('lottery.ticketReturnByZoneReport')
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
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-2">
                <Box>
                    <MobileHeader
                        title={t('lottery.cashTransferFundOrder')}
                        rightComponent={
                            res?.statusId === "CASH_TRANSFER_FUND_ORDER_STATUS_APPROVED" || res?.statusId === "CASH_TRANSFER_FUND_ORDER_STATUS_DONE"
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
                        t('lottery.cashDepositOrder'),
                        t('lottery.document'),
                        t('lottery.diary'),
                    ]}
                    selectedIndex={tabIndex}
                    // tintColor="#0093D8" // Màu tab được chọn
                    // backgroundColor="#F3F4F6" // Màu nền cho toàn bộ
                    onChange={
                        setTabIndex}
                />
                {tabIndex == 0 && (
                    isLoading ? <RotatingLogoLoading /> : isError ? <Refresh onPress={refetch} /> : !isSuccess ? null : (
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
                                            <Text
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
                                            <Text
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {
                                                    res?.cashTransferFundOrderDate ? moment(res?.cashTransferFundOrderDate).format('DD/MM/YYYY') : '_'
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
                                            <Text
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
                                            <StatusMenu statusName={res?.statusName ?? ''} statusId={res?.statusId} onStatusChange={handleUpdateStatus} />
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.deliver')}
                                            </Text>
                                            <Text
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.deliveredUserName ?? '_'}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.position')}
                                            </Text>
                                            <Text
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.deliveredUserJobTitle ?? '_'}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.receiveBy')}
                                            </Text>
                                            <Text
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.receivedUserName ?? '_'}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.position')}
                                            </Text>
                                            <Text
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.receivedUserJobTitle ?? '_'}
                                            </Text>
                                        </VStack>
                                    </HStack>

                                    <HStack className="gap-2">
                                        <VStack>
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
                                    </HStack>
                                </VStack>
                                <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                                    <HStack className="justify-between items-center">
                                        <Text className="text-slate-800 font-semibold text-lg"
                                        >
                                            {t('lottery.handoverInformation*')}
                                        </Text>
                                        {/* {(cashTransferFundOrderDetail.length > 0 && res.statusId != 'CASH_TRANSFER_FUND_ORDER_STATUS_DONE') && <Button
                                            className="m-3 w-30"
                                            size="md"
                                            variant="solid"
                                            onPress={() =>
                                                isEdit ? handleUpdate() :
                                                    setIsEdit(!isEdit)
                                            }
                                            disabled={isLoadingEdit}
                                        >

                                            {<ButtonText>{isLoadingEdit ? <ActivityIndicator className="items-center" size="small" /> : isEdit ? t('lottery.save') : t('lottery.edit')}</ButtonText>}
                                        </Button>} */}
                                    </HStack>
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
                                                {cashTransferFundOrderDetail.map((item, index) => (
                                                    <VStack key={index} className="justify-between gap-5" space="sm">
                                                        <Text className="text-md font-medium text-typography-900">
                                                            {index + 1}. {t('lottery.rewardedOrder')}: {item.cashDepositOrderId ?? '_'}
                                                        </Text>

                                                        <HStack className="gap-2">
                                                            <VStack className="flex-1 gap-2">
                                                                <Text className="font-medium text-slate-500">
                                                                    {t('lottery.agencyName')}
                                                                </Text>
                                                                <Text numberOfLines={2} ellipsizeMode="tail">
                                                                    {item?.businessAgencyName ?? '_'}
                                                                </Text>
                                                            </VStack>
                                                            <VStack className="flex-1 gap-2">
                                                                <Text className="font-medium text-slate-500">
                                                                    {t('lottery.cash')}(1)
                                                                </Text>
                                                                <Text numberOfLines={2} ellipsizeMode="tail">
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
                                                                {!isEdit ? (
                                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                                        {item.paymentOtherReason ? item.paymentOtherReason : '_'}
                                                                    </Text>
                                                                ) : (
                                                                    <CmInput
                                                                        defaultValue={item.paymentOtherReason}
                                                                        // onInputChange={(value) => {
                                                                        //     setCashTransferFundOrderDetail(prev => prev.map((order, i) => i === index ? { ...order, paymentOtherReason: value } : order
                                                                        //     )
                                                                        //     );

                                                                        //     }}
                                                                        className={""} />
                                                                )}
                                                            </VStack>

                                                            <VStack className="flex-1 gap-2">
                                                                <Text className="font-medium text-slate-500">
                                                                    {t('lottery.moneyAmount')}(3)
                                                                </Text>
                                                                {!isEdit ? (
                                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                                        {item.paymentOther ? toDotNumberUnit(item.paymentOther) : '_'}
                                                                    </Text>
                                                                ) : (
                                                                    <CurrencyInput
                                                                        value={item.paymentOther}
                                                                        onChange={(value) => {
                                                                            // Tính lại tổng số tiền ngay lập tức
                                                                            //   const totalAmount = sumColumn("cashDepositTotalAmount") + res.advanceAmount;
                                                                            setCashTransferFundOrderDetail(prev =>
                                                                                prev.map((order, i) =>
                                                                                    i === index ? { ...order, paymentOther: value } : order
                                                                                )
                                                                            );

                                                                        }}
                                                                    />
                                                                )}
                                                            </VStack>
                                                        </HStack>
                                                        {index !== cashTransferFundOrderDetail.length - 1 && <Divider className="mb-5" />}
                                                    </VStack>
                                                ))}
                                            </ScrollView>
                                        </TouchableWithoutFeedback>
                                    </KeyboardAvoidingView>
                                    <Text className="text-slate-800 font-semibold text-md italic"
                                    >
                                        {t('lottery.actualAmountPaidFund')}(7=1-3): {actualAmountPaidFundData ? toDotNumberUnit(actualAmountPaidFundData) : '_'}
                                    </Text>
                                </VStack>
                            </ScrollView>

                        </VStack>
                    )
                )}
                {tabIndex == 1 && (
                    <VStack className="flex-1 gap-2">
                        {/* <Button
                            className="mx-3"
                            size="md"
                            variant="solid"
                            onPress={() => navigateToCashDepositOder(res.cashTransferFundOrderId)}
                        >
                            <ButtonText>{t('lottery.add')}</ButtonText>
                        </Button> */}
                        {res.statusId != 'CASH_TRANSFER_FUND_ORDER_STATUS_DONE' && <Fab
                            size="md"
                            className="bg-primary hover:bg-primary-700 active:bg-primary-800"
                            placement="bottom right"
                            onPress={() => navigateToCashDepositOder(res.cashTransferFundOrderId)}
                        >
                            <FabIcon as={AddIcon} className="h-4 w-4" />
                            <FabLabel>{t('lottery.addRewardedOrder')}</FabLabel>
                        </Fab>}
                        {ids.length > 0 && <HStack className="justify-end">
                            <Button
                                className="mx-3 bg-red-600 hover:bg-red-700 active:bg-red-800"
                                size="md"
                                variant="solid"
                                onPress={() => setIsDeleteMany(true)}
                                disabled={isLoadingEdit}
                            >
                                {!isLoadingEdit ? <ButtonText>{t('lottery.delete')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                            </Button>
                        </HStack>}
                        {ids.length > 0 && <Divider />}
                        <FlatList
                            data={res.details}
                            renderItem={({ item, index }) => (
                                winningPrizeItem({
                                    item,
                                    index,
                                    onNavigate: navigateToEditCashDepositOrder,
                                    onCheckboxChange: (value) => {
                                        setIds((prev) =>
                                            value
                                                ? [...prev, item.cashDepositOrderId]
                                                : prev.filter((id) => id !== item.cashDepositOrderId)
                                        );
                                    },
                                })
                            )}

                            keyExtractor={(item, index) => `${index}`}
                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                        />
                        <HStack className="text-lg px-4 py-4  bg-white border-t border-border-300 fixed bottom-0 left-0 right-0">
                            <Text className="text-slate-800 font-semibold">
                                {t('lottery.total')}: {res.totalAmount ? toDotNumberUnit(res.totalAmount) : '_'}
                            </Text>
                        </HStack>
                    </VStack>
                )}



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
            <Footer>
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : <View className="pt-4  bg-white border-t border-border-300">
                    {
                        <HStack className="justify-evenly items-center">
                            {
                                res?.statusId === "CASH_TRANSFER_FUND_ORDER_STATUS_APPROVED" || res?.statusId === "CASH_TRANSFER_FUND_ORDER_STATUS_DONE"
                                    ? null
                                    : (
                                        <VStack className="gap-2 items-center">
                                            <Pressable onPress={() => setIsDelete(true)}>
                                                <Icon as={TrashIcon} className="text-red-600" size='md' />
                                            </Pressable>
                                            <Text className="text-sm text-red-600">
                                                {t('lottery.delete')}
                                            </Text>
                                        </VStack>
                                    )
                            }
                            <VStack
                                className=" px-4 pt-3 justify-between gap-1"
                                space="sm">
                                <HStack className="justify-evenly items-center">
                                    <Pressable onPress={() => navigateToFile()}>
                                        {<VStack className="gap-2 items-center">
                                            {!isExportLoading || isExportError ? <Icon as={FileIcon} size='md' /> : <ActivityIndicator className="items-center" size="small" />}
                                            <Text className="text-md">
                                                {!isExportLoading || isExportError ? t('lottery.printForm') : t('lottery.theFileIsBeingCreated')}
                                            </Text>
                                        </VStack>}
                                    </Pressable>
                                </HStack>
                            </VStack>
                        </HStack>



                    }
                </View>
                }
            </Footer>
            <CustomAlertDialog
                isOpen={isDeleteMany}
                onClose={() => setIsDeleteMany(false)}
                title={t('lottery.delete')}
                description={t('lottery.doYouWantToSaveChange')}
                cancelText={t('lottery.close')}
                onCancel={() => setIsDeleteMany(false)}
                confirmText={t('lottery.save')}
                onConfirm={() => handleDeleteMany()}
            />
            <CustomAlertDialog
                isOpen={isDialogOpenSuccess}
                onClose={() => setIsDialogOpenSuccess(false)}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
                cancelText={t('lottery.close')}
                onCancel={() => setIsDialogOpenSuccess(false)}
            />
        </View>

    );

};
const StatusMenu = ({ statusName, statusId, onStatusChange }) => {
    return (
        <Menu
            key={statusId}
            placement="top"
            offset={5}
            disabledKeys={[statusId]}
            trigger={({ ...triggerProps }) => (
                <Button
                    className={`border border-border-300 rounded-lg py-2 px-5 ${statusId === 'CASH_TRANSFER_FUND_ORDER_STATUS_NEW'
                        ? 'bg-gray-700'
                        : statusId === 'CASH_TRANSFER_FUND_ORDER_STATUS_APPROVED'
                            ? 'bg-cyan-700'
                            : statusId === 'CASH_TRANSFER_FUND_ORDER_STATUS_DONE'
                                ? 'bg-green-600'
                                : ''
                        }`}
                    {...triggerProps}
                >
                    <ButtonText className="text-typography-0">{t(statusName)}</ButtonText>
                </Button>
            )}
        >
            <MenuItem
                onPress={() => onStatusChange('CASH_TRANSFER_FUND_ORDER_STATUS_NEW')}
                key="CASH_TRANSFER_FUND_ORDER_STATUS_NEW"
            >
                <MenuItemLabel size="xl">{t('com.new')}</MenuItemLabel>
            </MenuItem>
            <MenuItem
                onPress={() => onStatusChange('CASH_TRANSFER_FUND_ORDER_STATUS_DONE')}
                key="CASH_TRANSFER_FUND_ORDER_STATUS_DONE"
            >
                <MenuItemLabel size="xl">{t('com.done')}</MenuItemLabel>
            </MenuItem>
        </Menu>
    );
};
const winningPrizeItem = ({ item, index, onNavigate, onCheckboxChange }: {
    item: CashTransferFundOrderDetailRes,
    index: number,
    onNavigate: (id: string) => void
    onCheckboxChange?: (value: boolean) => void
}) => {
    return (
        <HStack
            className="border border-border-300 rounded-lg p-4 gap-5 m-3 items-center"
            space="sm"
        >
            {/* Checkbox nằm bên trái */}
            <Checkbox
                size="md"
                isInvalid={false}
                isDisabled={false}
                // isChecked={showSelected}
                onChange={onCheckboxChange}
                value=""
            >
                <CheckboxIndicator>
                    <CheckboxIcon as={CheckIcon} />
                </CheckboxIndicator>
            </Checkbox>

            {/* Nội dung bên phải checkbox */}
            <VStack className="flex-1 gap-2">
                <Text
                    onPress={() => onNavigate(item.cashDepositOrderId)}
                    className="text-md font-medium text-blue-500 underline"
                >
                    {index + 1}. {t('lottery.rewardedOrder')}: {item.cashDepositOrderId ?? '_'}
                </Text>

                <HStack className="gap-2 justify-between">
                    <Text numberOfLines={1} ellipsizeMode="tail">
                        {item?.businessAgencyName ?? '_'}
                    </Text>
                    <Text numberOfLines={1} ellipsizeMode="tail">
                        {item?.cashDepositOrderDate
                            ? moment(item?.cashDepositOrderDate).format('DD/MM/YYYY')
                            : '_'}
                    </Text>
                </HStack>

                <HStack className="gap-2 justify-between">
                    <Box
                        className={`items-center border border-border-300 rounded-lg py-2 px-5 ${item.statusId === 'CASH_DEPOSIT_ORDER_STATUS_NEW'
                            ? 'bg-gray-700'
                            : item.statusId === 'CASH_DEPOSIT_ORDER_STATUS_APPROVED'
                                ? 'bg-cyan-700'
                                : item.statusId === 'CASH_DEPOSIT_ORDER_STATUS_DONE'
                                    ? 'bg-green-600'
                                    : ''
                            }`}
                    >
                        <Text className="text-typography-0">{t(item.statusName)}</Text>
                    </Box>
                    <Text numberOfLines={1} ellipsizeMode="tail">
                        {toDotNumberUnit(item.cashDepositTotalAmount)}
                    </Text>
                </HStack>
            </VStack>
        </HStack>

    );
};
export default DetailCashTransferFundOrder;
