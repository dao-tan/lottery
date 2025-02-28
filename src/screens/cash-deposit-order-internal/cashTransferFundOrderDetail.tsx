import {
    AddIcon,
    Box,
    Button,
    ButtonText,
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
import { AgencyCashDepositOrderDetailRes, CashDepositOrderStatusUpdateReq } from "../../hooks/domain/cash-deposit-order/types";
import { useCashTransferFundOrder } from "../../hooks/domain/cash-transfer-fund-order/useCashTransferFundOrder";
import { CashTransferFundOrderDetailRes, CashTransferFundOrderUpdateReq, CashTransferFundOrderUpdateStatusReq } from "../../hooks/domain/cash-transfer-fund-order/types";
import CurrencyInput from "../../components/system/curency-input/curency-input";
import CmInput from "../../components/ui/cm-input/cm-input";
import { useCashDepositOrderInternal } from "../../hooks/domain/cash-deposit-order-internal/useCashDepositOrderInternal";
import { CashDepositOrderInternalRes } from "../../hooks/domain/cash-deposit-order-internal/types";
const DetailCashDepositOrderInternal = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailCashDepositOrder> }) => {
    const [isLoadingEdit, setIsLoading] = useState<boolean>(false);
    const [tabIndex, setTabIndex] = useState(0);
    const { useUpdateCashDepositOrderInternal, useCashDepositOrderInternalById, useDeleteCashDepositOrderInternal, useCashDepositOrderInternalGetOrders } = useCashDepositOrderInternal();
    const { data: res, error, isLoading, isError, refetch, isSuccess } = useCashDepositOrderInternalById(route.params.id);
    const {
        data: cashDepositOrderInternalGetOrderRes,
        error: isCashDepositOrderInternalGetOrderError,
        isLoading: isCashDepositOrderInternalGetOrderLoading,
        refetch: getCashDepositOrderInternalGetOrder
    } = useCashDepositOrderInternalGetOrders(route.params.id, tabIndex === 1);
    const {
        mutateAsync: updateAsync
    } = useUpdateCashDepositOrderInternal();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { mutateAsync: deleteAsync } = useDeleteCashDepositOrderInternal();
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.CreateCashDepositOrderInternal, { action: Actions.Edit, id: id });
    };
    const toast = useToast()
    const [refreshing, setRefreshing] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const [isRecall, setIsRecall] = useState(false);
    const handleUpdateStatus = async (status: string) => {
        // const req = res as CashTransferFundOrderUpdateStatusReq;
        // req.statusId = status ?? 'CASH_TRANSFER_FUND_ORDER_STATUS_NEW';
        // if (!res.summaryCashDepositOrderInternalId) {
        //     alert('Lỗi dữ liệu, vui lòng thử lại sau');
        // }
        // try {
        //     await updateStatusAsync({ id: res.summaryCashDepositOrderInternalId!, body: req });
        //     setIsDialogOpen(false);
        //     if (isRecall) setIsRecall(false)
        // } catch (e) {
        //     alert('Lỗi khởi tạo quy trình duyệt, vui lòng thử lại sau');
        //     console.log(e);
        // }
    }
    const handleDelete = async () => {
        // if (!res.summaryCashDepositOrderInternalId) {
        //     alert('Lỗi dữ liệu, vui lòng thử lại sau');
        // }
        // await deleteAsync({ id: res.summaryCashDepositOrderInternalId! });
        // navigation.goBack();
    }
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
            if (tabIndex == 1) await getCashDepositOrderInternalGetOrder();
        }, 2000);
    }, []);
    const navigateToEditCashDepositOrderInternal = (cashDepositOrderInternalId: string) => {
        navigation.navigate(Paths.CreateCashDepositOrderInternalDetail, { action: Actions.Edit, id: cashDepositOrderInternalId, summaryCashDepositOrderInternalId: route.params.id });
    };
    const navigateToCreateCashDepositOrderInternal = () => {
        navigation.navigate(Paths.CreateCashDepositOrderInternalDetail, { action: Actions.New, summaryCashDepositOrderInternalId: route.params.id });
    };
    const navigateToCashDepositOder = (cashTransferFundOrderId: string) => {
        navigation.navigate(Paths.CreateCashDepositOrder, { action: Actions.New, type: 'ADD-DETAIL', cashTransferFundOrderId: cashTransferFundOrderId });
    };
    const handleUpdate = async () => {
        setIsLoading(true);
        // res.details = [...cashTransferFundOrderDetail];
        // res.actualAmountPaidFund = actualAmountPaidFundData;
        // const req = res as CashTransferFundOrderUpdateReq;
        // if (!req.summaryCashDepositOrderInternalId) { alert(t('Mã không tồn tại')); return; }
        // try {
        //     await updateAsync({ id: req.summaryCashDepositOrderInternalId!, body: req })
        //     setIsLoading(false);
        //     setIsEdit(!isEdit)
        // } catch (e) {
        //     setIsLoading(false);
        //     alert(t('message.pleaseTryAgain'));
        // }

    }

    const navigateToFile = async () => {
        // const res = await exportToFileAsync();
        // if (res.data) {
        //     navigation.navigate(Paths.FileView, {
        //         url: res.data,
        //         title: t('lottery.ticketReturnByZoneReport')
        //     });
        //     return;
        // }
        // // Bắt lỗi từ res.error hoặc res.failureReason
        // const errorKey = (res.error || res.failureReason) as unknown as String;
        // if (errorKey) {
        //     switch (errorKey) {
        //         case "error.failedFindingTemplate":
        //             alert(t('message.failedFindingTemplate'));
        //             break;
        //         case "error.noData":
        //             alert(t('message.noData'));
        //             break;
        //         default:
        //             alert(t('message.unknownError'));
        //             break;
        //     }
        // }
    };
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-2">
                <Box>
                    <MobileHeader
                        title={t('lottery.cashDepositOrderInternal')}
                        rightComponent={
                            res?.statusId === "CASH_TRANSFER_FUND_ORDER_STATUS_APPROVED" || res?.statusId === "CASH_TRANSFER_FUND_ORDER_STATUS_DONE"
                                ? null
                                :
                                res?.summaryCashDepositOrderInternalId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res?.summaryCashDepositOrderInternalId!)}>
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
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={onRefresh} /> : !isSuccess ? null : (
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
                                                {res?.summaryCashDepositOrderInternalId}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.dateFounded')}
                                            </Text>
                                            <Text
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {
                                                    res?.summaryCashDepositOrderInternalDate ? moment(res?.summaryCashDepositOrderInternalDate).format('DD/MM/YYYY') : '_'
                                                }
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <HStack className="justify-between" space="md" reversed={false} >
                                        <VStack className='gap-1'>
                                            <Text className="font-medium text-slate-500">
                                                {t('lottery.dateFounded')}
                                            </Text>
                                            <Text
                                                numberOfLines={2}
                                                ellipsizeMode="tail">
                                                {res.summaryCashDepositOrderInternalDate ? moment(res.summaryCashDepositOrderInternalDate).format('DD/MM/YYYY') : '_'}
                                            </Text>
                                        </VStack>
                                        <VStack className='gap-1 items-end'>
                                            <Text className="font-medium text-slate-500">
                                                {t('lottery.summaryDate')}
                                            </Text>
                                            <Text
                                                numberOfLines={2}
                                                ellipsizeMode="tail">
                                                {res.summaryStartDate ? moment(res.summaryStartDate).format('DD/MM/YYYY') : '_'} -  {res.summaryEndDate ? moment(res.summaryEndDate).format('DD/MM/YYYY') : '_'}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.totalNumberOfStatements')}
                                            </Text>
                                            <Text
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.totalOrderQuantity ?? '_'}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.totalAmountAccordingToTheStatement')}
                                            </Text>
                                            <Text
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.totalAmount ? toDotNumberUnit(res?.totalAmount) : '_'}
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
                            onPress={() => navigateToCashDepositOder(res.summaryCashDepositOrderInternalId)}
                        >
                            <ButtonText>{t('lottery.add')}</ButtonText>
                        </Button> */}
                        {res.statusId != 'CASH_TRANSFER_FUND_ORDER_STATUS_DONE' && <Fab
                            size="md"
                            className="bg-primary hover:bg-primary-700 active:bg-primary-800"
                            placement="bottom right"
                            onPress={() => navigateToCreateCashDepositOrderInternal()}
                        >
                            <FabIcon as={AddIcon} className="h-4 w-4" />
                            <FabLabel>{t('lottery.addRewardedOrder')}</FabLabel>
                        </Fab>}
                        <FlatList
                            data={cashDepositOrderInternalGetOrderRes}
                            renderItem={({ item, index }) => winningPrizeItem({ item, index, onNavigate: navigateToEditCashDepositOrderInternal })}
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
                            res?.summaryCashDepositOrderInternalId ?
                                <CmDocument pageId='PAGE_COLUMN_CONFIG_SUMMARY_CASH_DEPOSIT_ORDER_INTERNAL' pageKey={res?.summaryCashDepositOrderInternalId ?? ''} />
                                : null
                        ))
                }

                {tabIndex == 3 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.summaryCashDepositOrderInternalId ?
                            <CmActivity pageId={"PAGE_COLUMN_CONFIG_SUMMARY_CASH_DEPOSIT_ORDER_INTERNAL"} pageKey={res?.summaryCashDepositOrderInternalId ?? ''} />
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
                            {/* <VStack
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
                            </VStack> */}
                        </HStack>



                    }
                </View>
                }
            </Footer>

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
const winningPrizeItem = ({ item, index, onNavigate }: {
    item: CashDepositOrderInternalRes,
    index: number,
    onNavigate: (id: string) => void
}) => {
    return (
        <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
            <Text onPress={() => onNavigate(item.cashDepositOrderInternalId)}
                className="text-md font-medium text-blue-500 underline">
                {index + 1}. {t('lottery.rewardedOrder')}: {item.cashDepositOrderInternalId ?? '_'}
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
                            item?.cashDepositOrderInternalDate ? moment(item?.cashDepositOrderInternalDate).format('DD/MM/YYYY') : '_'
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
                    <Box className={`items-center border border-border-300 rounded-lg py-2 px-5 ${item.statusId === 'CASH_DEPOSIT_ORDER_INTERNAL_STATUS_NEW'
                        ? 'bg-gray-700'
                        : item.statusId === 'CASH_DEPOSIT_ORDER_INTERNAL_STATUS_APPROVED'
                            ? 'bg-cyan-700'
                            : item.statusId === 'CASH_DEPOSIT_ORDER_INTERNAL_STATUS_DONE'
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
                        {t('lottery.depositor')}
                    </Text>
                    <Text
                        numberOfLines={1} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {item?.deliveryByFullName ?? '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.position')}
                    </Text>
                    <Text
                        numberOfLines={1} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {item?.deliveryByPosition ?? '_'}
                    </Text>
                </VStack>
            </HStack>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.receiverMoney')}
                    </Text>
                    <Text
                        numberOfLines={1} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {item?.receivedByFullName ?? '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.position')}
                    </Text>
                    <Text
                        numberOfLines={1} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {item?.receivedByPosition ?? '_'}
                    </Text>
                </VStack>
            </HStack>
            <VStack className="flex-1 gap-2">
                <Text
                    className="font-medium text-slate-500"
                >
                    {t('lottery.amount(d)')}
                </Text>
                <Text
                    numberOfLines={1} // Limit to 2 lines
                    ellipsizeMode="tail" // Add "..." at the end if truncated
                >
                    {item?.cashDepositOrderInternalTotalAmount ? toDotNumberUnit(item?.cashDepositOrderInternalTotalAmount) : '_'}
                </Text>
            </VStack>
        </VStack>
    );
};
export default DetailCashDepositOrderInternal;
