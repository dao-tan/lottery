import {
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    ActionsheetItem,
    ActionsheetItemText,
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogBody,
    AlertDialogCloseButton,
    AlertDialogContent,
    AlertDialogFooter,
    AlertDialogHeader,
    Box,
    Button,
    ButtonText,
    CloseIcon,
    Divider,
    HStack,
    Heading,
    Icon,
    Menu,
    MenuItem,
    MenuItemLabel,
    Pressable,
    ScrollView,
    Text,
    Toast,
    ToastTitle,
    TrashIcon,
    VStack,
    View,
    useToast
} from "@common-ui";
import { t } from "i18next";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl } from "react-native";
import MobileHeader from "../../components/ui/header/header";

import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomerSegmentedControl";
import { Footer } from "@expo/html-elements";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Edit } from "lucide-react-native";
import moment from "moment/moment";
import { ReadingConfig, doReadNumber } from "../../common/read-vietnamese-number";
import { sampleImageBase64, toDotNumberUnit } from "../../common/util/util";
import { CmActivity } from "../../components/system/activity/activity";
import { CmDocument } from "../../components/system/document/document";
import SystemApprovalListPopup from "../../components/system/system-approval-list/popup-approval-list";
import Refresh from "../../components/ui/error/error";
import { TicketRewardedOrderDetailRes, TicketRewardedOrderRes } from "../../hooks/domain/ticket-reward-order/types";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import * as SunmiPrinterLibrary from '../../index';
import { useCashDepositOrder } from "../../hooks/domain/cash-deposit-order/useCashDepositOrder";
import { CashDepositOrderDetailRes, CashDepositOrderStatusUpdateReq } from "../../hooks/domain/cash-deposit-order/types";
const DetailCashDepositOrder = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailCashDepositOrder> }) => {
    const [tabIndex, setTabIndex] = useState(0);
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);
    const [isShare, setIsShare] = useState(false);
    const { useCashDepositOrderById, useUpdateStatusCashDepositOrder, useDeleteCashDepositOrder } = useCashDepositOrder();
    const { data: res, error, isLoading, isError, refetch, isSuccess } = useCashDepositOrderById(route.params.id);
    // const { mutateAsync: exportHtmlFormAsync, } = useExportHtmlForm();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { mutateAsync: updateStatusAsync } = useUpdateStatusCashDepositOrder();
    const { mutateAsync: deleteAsync } = useDeleteCashDepositOrder();
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.CreateCashDepositOrder, { action: Actions.Edit, id: id });
    };
    const toast = useToast()
    const [refreshing, setRefreshing] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const [isRecall, setIsRecall] = useState(false);

    const handleUpdateStatus = async (status: string) => {
        const req = res as CashDepositOrderStatusUpdateReq;
        req.statusId = status ?? 'CASH_DEPOSIT_ORDER_STATUS_NEW';
        if (!res.cashDepositOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await updateStatusAsync({ id: res.cashDepositOrderId!, body: req });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Lỗi khởi tạo quy trình duyệt, vui lòng thử lại sau');
            console.log(e);
        }
    }
    const handleDelete = async () => {
        if (!res.cashDepositOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await deleteAsync({ id: res.cashDepositOrderId! });
        navigation.goBack();
    }
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    const [showActionsheet, setShowActionsheet] = useState(false)
    const handleClose = () => setShowActionsheet(false)

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-2">
                <Box>
                    <MobileHeader
                        title={t('lottery.cashDepositOrder')}
                        rightComponent={
                            res?.statusId === "CASH_DEPOSIT_ORDER_STATUS_APPROVED" || res?.statusId === "CASH_DEPOSIT_ORDER_STATUS_DONE"
                                ? null
                                :
                                res?.cashDepositOrderId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res?.cashDepositOrderId!)}>
                                        <Icon as={Edit} className="text-primary" size='xl' />
                                    </Pressable>
                                ) : null
                        }
                    />

                </Box>
                <CustomSegmentedControl
                    values={[
                        t('lottery.detail'),
                        t('lottery.moneyType'),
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
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : !isSuccess ? null : (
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
                                                {t('lottery.rewardedOrderId')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.cashDepositOrderId}
                                            </Text>
                                        </VStack>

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
                                                    res?.cashDepositOrderDate ? moment(res?.cashDepositOrderDate).format('DD/MM/YYYY') : '_'
                                                }
                                            </Text>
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
                                                {res?.businessAgencyName ?? '_'}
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
                                                {res?.businessAgencyMemberName ?? '_'}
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
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {res?.receivedByName}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.position')}
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {res?.receivedByPosition}
                                            </Text>
                                        </VStack>

                                    </HStack>
                                    <HStack>
                                        <VStack className="flex-1 gap-2">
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
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.status')}
                                            </Text>
                                            <StatusMenu statusName={res.statusName} statusId={res.statusId} onStatusChange={handleUpdateStatus} />
                                        </VStack>
                                    </HStack>
                                </VStack>
                            </ScrollView>
                        </VStack>
                    )
                )}
                {tabIndex == 1 && (
                    <VStack className="flex-1 gap-2">
                        <FlatList
                            data={res.cashDepositOrderDetails}
                            renderItem={winningPrizeItem}
                            keyExtractor={(item, index) => `${index}`}
                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                        />
                        <HStack className="text-lg px-4 py-4 justify-between bg-white border-t border-border-300 fixed bottom-0 left-0 right-0">
                            <Text className="text-slate-800 font-semibold">
                                {t('lottery.total')}
                            </Text>
                            <Text className="text-slate-800 text-base font-semibold">
                                {res.cashDepositTotalAmount ? toDotNumberUnit(res.cashDepositTotalAmount) : '_'}
                            </Text>
                        </HStack>
                    </VStack>
                )}



                {tabIndex == 2 &&
                    (
                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                            res?.cashDepositOrderId ?
                                <CmDocument pageId='PAGE_COLUMN_CONFIG_CASH_DEPOSIT_ORDER' pageKey={res?.cashDepositOrderId ?? ''} />
                                : null
                        ))
                }

                {tabIndex == 3 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.cashDepositOrderId ?
                            <CmActivity pageId={"PAGE_COLUMN_CONFIG_CASH_DEPOSIT_ORDER"} pageKey={res?.cashDepositOrderId ?? ''} />
                            : null
                    )

                )
                }

            </VStack>
            {(res?.statusId === "CASH_DEPOSIT_ORDER_STATUS_APPROVED" || res?.statusId === "CASH_DEPOSIT_ORDER_STATUS_DONE") && <Footer>
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : <View className="pt-4  bg-white border-t border-border-300">
                    {
                        <HStack className="justify-evenly items-center">
                            {
                                res?.statusId === "CASH_DEPOSIT_ORDER_STATUS_APPROVED" || res?.statusId === "CASH_DEPOSIT_ORDER_STATUS_DONE"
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
                        </HStack>


                    }
                </View>
                }
            </Footer>}

            <AlertDialog isOpen={isDelete} onClose={() => setIsDelete(false)}>
                <AlertDialogBackdrop />
                <AlertDialogContent className="p-4">
                    <AlertDialogHeader>
                        <Heading>{t('lottery.delete')}</Heading>
                        <AlertDialogCloseButton>
                            <Icon as={CloseIcon} />
                        </AlertDialogCloseButton>
                    </AlertDialogHeader>
                    <AlertDialogBody className="" contentContainerClassName="">
                        <Text className="mb-6">{t('lottery.doYouWantToSaveChange')}</Text>
                    </AlertDialogBody>
                    <AlertDialogFooter>
                        <Button variant="outline" action="secondary" onPress={() => setIsDelete(false)}>
                            <ButtonText>{t('lottery.cancel')}</ButtonText>
                        </Button>
                        <Button action="negative" onPress={handleDelete}>
                            <ButtonText className="text-white">{t('lottery.save')}</ButtonText>
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            <Actionsheet isOpen={showActionsheet} onClose={handleClose}>
                <ActionsheetBackdrop />
                <ActionsheetContent>
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <ActionsheetItem onPress={handleClose}>
                        <ActionsheetItemText>Tải xuống</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={handleClose}>
                        <ActionsheetItemText>Chia sẻ</ActionsheetItemText>
                    </ActionsheetItem>
                </ActionsheetContent>
            </Actionsheet>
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
                    className={`border border-border-300 rounded-lg py-2 px-5 ${statusId === 'CASH_DEPOSIT_ORDER_STATUS_NEW'
                        ? 'bg-gray-700'
                        : statusId === 'CASH_DEPOSIT_ORDER_STATUS_APPROVED'
                            ? 'bg-cyan-700'
                            : statusId === 'CASH_DEPOSIT_ORDER_STATUS_DONE'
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
                onPress={() => onStatusChange('CASH_DEPOSIT_ORDER_STATUS_NEW')}
                key="CASH_DEPOSIT_ORDER_STATUS_NEW"
            >
                <MenuItemLabel size="xl">{t('com.new')}</MenuItemLabel>
            </MenuItem>
            <MenuItem
                onPress={() => onStatusChange('CASH_DEPOSIT_ORDER_STATUS_APPROVED')}
                key="CASH_DEPOSIT_ORDER_STATUS_APPROVED"
            >
                <MenuItemLabel size="xl">{t('com.approval')}</MenuItemLabel>
            </MenuItem>
        </Menu>
    );
};

const winningPrizeItem = ({ item, index, }: { item: CashDepositOrderDetailRes, index: number }) => {
    return (
        <VStack className="gap-7 px-4 py-3">
            <HStack className="justify-between gap-4">
                <VStack className="gap-2">
                    <Text className="text-md font-medium text-typography-900">
                        {item.moneyTypeName ?? '_'}
                    </Text>
                    <Text className="text-sm">
                        {item.moneyQuantity} {t("Tờ")} X {toDotNumberUnit(item.moneyValue ?? 0)}
                    </Text>
                </VStack>
                <Text className="text-slate-500 font-medium text-typography-900">
                    {new Intl.NumberFormat('de-DE').format((item.totalAmount ?? 0))}
                </Text>
            </HStack>
            <Divider />
        </VStack>
    );
};
export default DetailCashDepositOrder;
