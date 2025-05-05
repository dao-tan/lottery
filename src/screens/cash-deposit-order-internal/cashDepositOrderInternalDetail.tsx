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
    ShareIcon,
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
import { ActivityIndicator, RefreshControl } from "react-native";
import MobileHeader from "../../components/ui/header/header";

import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomSegmentedControl";
import { Footer } from "@expo/html-elements";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import * as Print from 'expo-print';
import { shareAsync } from 'expo-sharing';
import { Edit, PrinterIcon } from "lucide-react-native";
import moment from "moment/moment";
import { ReadingConfig, doReadNumber } from "../../common/read-vietnamese-number";
import { toDotNumberUnit } from "../../common/util/util";
import { CmActivity } from "../../components/system/activity/activity";
import { CmDocument } from "../../components/system/document/document";
import SystemApprovalListPopup from "../../components/system/system-approval-list/popup-approval-list";
import Refresh from "../../components/ui/error/error";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import * as SunmiPrinterLibrary from './../../../src/index';
import { useCashDepositOrderInternal } from "@/src/hooks/domain/cash-deposit-order-internal/useCashDepositOrderInternal";
import { CashDepositOrderInternalDetailItemRes, CashDepositOrderInternalStatusUpdateReq } from "@/src/hooks/domain/summary-cash-deposit-order-internal/types";
const DetailCashDepositOrderInternalScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailCashDepositOrderInternalScreen> }) => {
    const [tabIndex, setTabIndex] = React.useState(0);
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);
    const [isShare, setIsShare] = useState(false);
    const { useCashDepositOrderInternalByIdQuery, useExportHtmlForm } = useCashDepositOrderInternal();
    const { data: res, error, isLoading, isError, refetch, isSuccess } = useCashDepositOrderInternalByIdQuery(route.params.id);
    const { mutateAsync: exportHtmlFormAsync, } = useExportHtmlForm();
    const { useCashDepositOrderInternalUpdateStatusMutation, useDeleteCashDepositOrderInternal } = useCashDepositOrderInternal();
    const { mutateAsync: mutateUpdateStatusAsync } = useCashDepositOrderInternalUpdateStatusMutation();
    const { mutateAsync: mutateDeleteAsync } = useDeleteCashDepositOrderInternal();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.CreateCashDepositOrderInternalScreen, { action: Actions.Edit, id: id });
    };
    const toast = useToast()
    const [refreshing, setRefreshing] = React.useState(false);
    const [isDelete, setIsDelete] = React.useState(false);
    const [isRecall, setIsRecall] = React.useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    const [showActionsheet, setShowActionsheet] = React.useState(false)
    const handleClose = () => setShowActionsheet(false)

    const handleUpdateStatus = async (status: string) => {
        if (!res.cashDepositOrderInternalId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await mutateUpdateStatusAsync({ id: res.cashDepositOrderInternalId!, body: {statusId: status ?? 'CASH_DEPOSIT_ORDER_INTERNAL_STATUS_NEW'} });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
            console.log(e);
        }
    }

    const handleDelete = async () => {
        if (!res.cashDepositOrderInternalId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await mutateDeleteAsync({ id: res.cashDepositOrderInternalId! });

        navigation.goBack();
    }
    const totalQuantity = (listOfData: CashDepositOrderInternalDetailItemRes[]): number => {
        if (!listOfData)
        {
            return 0;
        } else {
            return listOfData.reduce(
                (total, data) => total + (data.moneyQuantity || 0),
                0
            );
        }
    }
    const exportHtmlForm = async (id: string) => {
        setIsShare(true);
        try {
            const HtmlOptions = { css: "@media print{.printable,.printable > *{display: block;visibility: visible}@page{size: a5;margin: 0px}}", cssType: "text/css" }
            var res = await exportHtmlFormAsync({ ids: [id] });
            const htmlContent = res.join("")
            const document = `<html><head><style style="${HtmlOptions.cssType}">${HtmlOptions.css}</style></head><body>${htmlContent}</body></html>`;
            const { uri } = await Print.printToFileAsync({
                html: document,
                base64: false,
            });
            await shareAsync(uri);
            setIsShare(false);
        } catch (e) {
            setIsShare(false);
        }
    }
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-3">
                <Box>
                    <MobileHeader
                        title={t('lottery.detailCashDepositOrderInternal')}
                        rightComponent={
                            res?.statusId === "CASH_DEPOSIT_ORDER_INTERNAL_STATUS_DONE"
                                ? null
                                :
                                res?.cashDepositOrderInternalId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res?.cashDepositOrderInternalId!)}>
                                        <Icon as={Edit} className="text-primary" size='xl' />
                                    </Pressable>
                                ) : null
                        }
                    />

                </Box>
                <CustomSegmentedControl
                    values={[
                        t('lottery.detail'),
                        t('lottery.cash'),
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
                                    <HStack className="justify-between">
                                        <Text className="text-slate-800 font-semibold text-lg"
                                        >
                                            {t('lottery.general')}
                                        </Text>
                                    </HStack>
                                    <Divider />
                                    <HStack className="gap-3">
                                        <VStack className="flex-1 gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.rewardedOrderId')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.cashDepositOrderInternalId}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-3">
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
                                                    res?.cashDepositOrderInternalDate ? moment(res?.cashDepositOrderInternalDate).format('DD/MM/YYYY') : '_'
                                                }
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-3">
                                        <VStack className="flex-1 gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.submitter')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.deliveryByFullName ?? '_'}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.position')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.deliveryByPosition ?? '_'}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-3">
                                        <VStack className="flex-1 gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.receiveBy')}
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {res?.receivedByFullName}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-3">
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
                                    <HStack className="gap-3">
                                        <VStack className="flex-1 gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.incomeExpenditureType')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.incomeExpenditureType ?? '_'}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.status')}
                                            </Text>
                                            <StatusMenu statusName={res.statusName} statusId={res.statusId} onStatusChange={handleUpdateStatus} />

                                        </VStack>
                                    </HStack>
                                    <VStack className="gap-3">
                                        <Text
                                            className="font-medium text-slate-500"
                                        >
                                            {t('lottery.description')}
                                        </Text>
                                        <Text
                                            numberOfLines={1}
                                            ellipsizeMode="tail"
                                        >
                                            {res?.remark ?? '_'}
                                        </Text>
                                    </VStack>
                                </VStack>
                            </ScrollView>
                        </VStack>
                    )
                )}
                {tabIndex == 1 && (
                    <VStack className="flex-1 gap-3">
                        <ScrollView className="flex-1" refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                        }>
                            <VStack className="border border-border-300 rounded-lg py-4 justify-between m-3" space="sm">
                                <Text className="text-slate-800 font-medium text-lg py-3 px-4">
                                    {t('lottery.cash')}
                                </Text>
                                <Divider />
                                {res?.cashDepositOrderInternalDetails.map((cash, index) => (
                                    <React.Fragment key={index}>
                                        <CashItem cash={cash} index={index} />
                                        <Divider />
                                    </React.Fragment>
                                ))}
                                <HStack className="text-lg justify-between py-3 px-4">
                                    <Text className="text-slate-800 text-base font-semibold">
                                        {t('lottery.odd')} ({t("lottery.vnd")})
                                    </Text>
                                    <Text className="text-slate-800 text-base font-semibold">
                                        {new Intl.NumberFormat('de-DE').format(res?.odd ?? 0)}
                                    </Text>
                                </HStack>
                                <Divider />
                                <Text className="text-slate-800 font-medium text-lg py-3 px-4">
                                    {t('lottery.total*')}
                                </Text>
                                <Divider />
                                <HStack className="text-lg justify-between py-3 px-4">
                                    <Text className="text-slate-800 text-base">
                                        {t('lottery.quantity*')}
                                    </Text>
                                    <Text className="text-slate-800 text-base font-semibold">
                                        {new Intl.NumberFormat('de-DE').format(totalQuantity(res.cashDepositOrderInternalDetails))}
                                    </Text>
                                </HStack>
                                <Divider />
                                <HStack className="text-lg justify-between py-3 px-4">
                                    <Text className="text-slate-800 text-base">
                                        {t('lottery.intoMoney')}
                                    </Text>
                                    <Text className="text-slate-800 text-base font-semibold">
                                        {new Intl.NumberFormat('de-DE').format(res?.cashDepositOrderInternalTotalAmount ?? 0)}
                                    </Text>
                                </HStack>
                            </VStack>
                        </ScrollView>
                    </VStack>
                )}



                {tabIndex == 2 &&
                    (
                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                            res?.cashDepositOrderInternalId ?
                                <CmDocument pageId='PAGE_COLUMN_CONFIG_CASH_DEPOSIT_ORDER_INTERNAL' pageKey={res?.cashDepositOrderInternalId ?? ''} />
                                : null
                        ))
                }

                {tabIndex == 3 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.cashDepositOrderInternalId ?
                            <CmActivity pageId={"PAGE_COLUMN_CONFIG_CASH_DEPOSIT_ORDER_INTERNAL"} pageKey={res?.cashDepositOrderInternalId ?? ''} />
                            : null
                    )

                )
                }

            </VStack>
            <Footer>
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : <View className="pt-4  bg-white border-t border-border-300">
                    {
                        <HStack className="justify-evenly items-center">
                            {/* {
                                res ? <Pressable disabled={isLoadingPrint}
                                    onPress={() => printTable(res)}
                                >
                                    {isLoadingPrint ? (
                                        <ActivityIndicator className="items-center" size="small" />
                                    ) : (
                                        <Pressable onPress={() => printTable(res)}>
                                            <VStack className="gap-2 items-center">
                                                <Icon as={PrinterIcon} className="text-gray-600" size='xl' />
                                                <Text>
                                                    {t('lottery.print')}
                                                </Text>
                                            </VStack>
                                        </Pressable>
                                    )}
                                </Pressable> : null
                            } */}
                            {/* Nút Delete */}
                            {
                                res?.statusId === "CASH_DEPOSIT_ORDER_INTERNAL_STATUS_APPROVED" || res?.statusId === "CASH_DEPOSIT_ORDER_INTERNAL_STATUS_DONE"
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
                            {res?.cashDepositOrderInternalId != null ? <Pressable onPress={() => exportHtmlForm(res.cashDepositOrderInternalId)}>
                                {!isShare ? <VStack className="gap-2 items-center">
                                    <Icon as={ShareIcon} size='md' />
                                    <Text className="text-sm">
                                        {t('lottery.share')}
                                    </Text>
                                </VStack> : <VStack className="gap-2 items-center">
                                    <ActivityIndicator className="items-center" size="small" />
                                    <Text className="text-sm">
                                        {t('lottery.loading')}
                                    </Text>
                                </VStack>}
                            </Pressable> : null}
                        </HStack>


                    }
                </View>
                }
            </Footer>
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
                    className={`border border-border-300 rounded-lg py-2 px-5 ${statusId === 'CASH_DEPOSIT_ORDER_INTERNAL_STATUS_NEW'
                        ? 'bg-gray-700'
                        : statusId === 'CASH_DEPOSIT_ORDER_INTERNAL_STATUS_APPROVED'
                            ? 'bg-cyan-700'
                            : statusId === 'CASH_DEPOSIT_ORDER_INTERNAL_STATUS_DONE'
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
                onPress={() => onStatusChange('CASH_DEPOSIT_ORDER_INTERNAL_STATUS_NEW')}
                key="CASH_DEPOSIT_ORDER_INTERNAL_STATUS_NEW"
            >
                <MenuItemLabel size="xl">{t('com.new')}</MenuItemLabel>
            </MenuItem>
            <MenuItem
                onPress={() => onStatusChange('CASH_DEPOSIT_ORDER_INTERNAL_STATUS_DONE')}
                key="CASH_DEPOSIT_ORDER_INTERNAL_STATUS_DONE"
            >
                <MenuItemLabel size="xl">{t('com.done')}</MenuItemLabel>
            </MenuItem>
        </Menu>
    );
};

const CashItem = ({ cash, index, }: { cash: CashDepositOrderInternalDetailItemRes, index: number }) => {
    return (
        <VStack className="gap-7 py-4 px-4">
            <HStack className="justify-between gap-4">
                <VStack className="gap-2">
                    <Text className="text-md font-medium text-typography-900">
                        {new Intl.NumberFormat('de-DE').format(cash.moneyValue ?? 0)}
                    </Text>
                    <Text className="text-sm">
                        {cash.moneyQuantity} {t("lottery.sheet")} X {new Intl.NumberFormat('de-DE').format(cash.moneyValue ?? 0)}
                    </Text>
                </VStack>
                <Text className="text-slate-500 font-medium text-typography-900">
                    {new Intl.NumberFormat('de-DE').format((cash.totalAmount ?? 0))}
                </Text>
            </HStack>
        </VStack>
    );
};
export default DetailCashDepositOrderInternalScreen;