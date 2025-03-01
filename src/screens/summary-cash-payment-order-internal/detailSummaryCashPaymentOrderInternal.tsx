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
import React, { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl } from "react-native";
import MobileHeader from "../../components/ui/header/header";

import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomSegmentedControl";
import { Footer } from "@expo/html-elements";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Edit } from "lucide-react-native";
import moment from "moment/moment";
import { toDotNumberUnit } from "../../common/util/util";
import { CmActivity } from "../../components/system/activity/activity";
import { CmDocument } from "../../components/system/document/document";
import Refresh from "../../components/ui/error/error";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import { RotatingLogoLoading } from "../../components/ui/rotating-logo-loading/rotating-logo-loading";
import { useSummaryCashPaymentOrderInternal } from "../../hooks/domain/summary-cash-payment-order-internal/useSummaryCashPaymentOrderInternal";
import { CashPaymentOrderInternalRes, SummaryCashPaymentOrderInternalPatchStatusReq } from "../../hooks/domain/summary-cash-payment-order-internal/types";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
const DetailSummaryCashPaymentOrderInternal = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailSummaryCashPaymentOrderInternal> }) => {
    const [tabIndex, setTabIndex] = useState(0);
    const { useUpdateSummaryCashPaymentOrderInternal, useUpdateStatusSummaryCashPaymentOrderInternal, useSummaryCashPaymentOrderInternalById, useDeleteSummaryCashPaymentOrderInternal, useSummaryCashPaymentOrderInternalGetOrders } = useSummaryCashPaymentOrderInternal();
    const { data: res, isLoading, isError, refetch, isSuccess } = useSummaryCashPaymentOrderInternalById(route.params.id);
    const {
        data: cashDepositOrderInternalGetOrderRes,
        refetch: getCashDepositOrderInternalGetOrder
    } = useSummaryCashPaymentOrderInternalGetOrders(route.params.id, tabIndex === 1);
    const {
        mutateAsync: updateAsync
    } = useUpdateSummaryCashPaymentOrderInternal();
    const {
        mutateAsync: updateStatusAsync
    } = useUpdateStatusSummaryCashPaymentOrderInternal();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { mutateAsync: deleteAsync } = useDeleteSummaryCashPaymentOrderInternal();
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.CreateSummaryCashPaymentOrderInternal, { action: Actions.Edit, id: id });
    };
    const [refreshing, setRefreshing] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const [isRecall, setIsRecall] = useState(false);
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
        navigation.navigate(Paths.CreateSummaryCashPaymentOrderInternalDetail, { action: Actions.Edit, id: cashDepositOrderInternalId, summaryCashPaymentOrderInternalId: route.params.id });
    };
    const navigateToCreateCashDepositOrderInternal = () => {
        navigation.navigate(Paths.CreateSummaryCashPaymentOrderInternalDetail, { action: Actions.New, summaryCashPaymentOrderInternalId: route.params.id });
    };
    const handleUpdateStatus = async (status: string) => {
        try {
            await updateStatusAsync({
                summaryCashPaymentOrderInternalId: route.params.id,
                req: { statusId: status } as SummaryCashPaymentOrderInternalPatchStatusReq,
            });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            console.log(e);
            alert(t('lottery.pleaseTryAgain'));
        }
    }
    const handleDelete = async () => {
        if (!res.summaryCashPaymentOrderInternalId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await deleteAsync({ id: res.summaryCashPaymentOrderInternalId! });
        navigation.goBack();
    }
    const sumColumn = (columnName: keyof CashPaymentOrderInternalRes): number => {
        if (!cashDepositOrderInternalGetOrderRes) {
            return 0;
        }
        return cashDepositOrderInternalGetOrderRes.reduce((previousValue, currentValue) => {
            const value = currentValue[columnName];
            return Number.isNaN(value) || value === undefined || value === null ? previousValue : previousValue + (value as number);
        }, 0);
    };

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-2">
                <Box>
                    <MobileHeader
                        title={t('lottery.cashPaymentOrderInternal')}
                        rightComponent={
                            res?.statusId === "SUMMARY_CASH_PAYMENT_ORDER_INTERNAL_STATUS_APPROVED" || res?.statusId === "SUMMARY_CASH_PAYMENT_ORDER_INTERNAL_STATUS_DONE"
                                ? null
                                :
                                res?.summaryCashPaymentOrderInternalId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res?.summaryCashPaymentOrderInternalId!)}>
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
                                            <Text
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.summaryCashPaymentOrderInternalId}
                                            </Text>
                                        </VStack>
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.status')}
                                            </Text>
                                            <StatusMenu statusName={res.statusName} statusId={res.statusId} onStatusChange={handleUpdateStatus} statusColor={res.statusColor} />
                                        </VStack>
                                        {/* <VStack className="flex-1 gap-2">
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
                                                    res?.summaryCashPaymentOrderInternalDate ? moment(res?.summaryCashPaymentOrderInternalDate).format('DD/MM/YYYY') : '_'
                                                }
                                            </Text>
                                        </VStack> */}
                                    </HStack>
                                    <HStack>
                                        <VStack className='gap-1 flex-1'>
                                            <Text className="font-medium text-slate-500">
                                                {t('lottery.dateFounded')}
                                            </Text>
                                            <Text
                                                numberOfLines={2}
                                                ellipsizeMode="tail">
                                                {res.summaryCashPaymentOrderInternalDate ? moment(res.summaryCashPaymentOrderInternalDate).format('DD/MM/YYYY') : '_'}
                                            </Text>
                                        </VStack>
                                        <VStack className='gap-1 flex-1'>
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
                            onPress={() => navigateToCashDepositOder(res.summaryCashPaymentOrderInternalId)}
                        >
                            <ButtonText>{t('lottery.add')}</ButtonText>
                        </Button> */}
                        {res.statusId != 'SUMMARY_CASH_PAYMENT_ORDER_INTERNAL_STATUS_DONE' && <Fab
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
                                {t('lottery.total')}: {sumColumn('cashPaymentOrderInternalTotalAmount') ? toDotNumberUnit(sumColumn('cashPaymentOrderInternalTotalAmount')) : '_'}
                            </Text>
                        </HStack>
                    </VStack>
                )}



                {tabIndex == 2 &&
                    (
                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                            res?.summaryCashPaymentOrderInternalId ?
                                <CmDocument pageId='PAGE_COLUMN_CONFIG_SUMMARY_CASH_DEPOSIT_ORDER_INTERNAL' pageKey={res?.summaryCashPaymentOrderInternalId ?? ''} />
                                : null
                        ))
                }

                {tabIndex == 3 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.summaryCashPaymentOrderInternalId ?
                            <CmActivity pageId={"PAGE_COLUMN_CONFIG_SUMMARY_CASH_DEPOSIT_ORDER_INTERNAL"} pageKey={res?.summaryCashPaymentOrderInternalId ?? ''} />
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
                                res?.statusId === "SUMMARY_CASH_PAYMENT_ORDER_INTERNAL_STATUS_APPROVED" || res?.statusId === "SUMMARY_CASH_PAYMENT_ORDER_INTERNAL_STATUS_DONE"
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
            <CustomAlertDialog
                isOpen={isDelete}
                onClose={() => setIsDelete(false)}
                title={t('lottery.delete')}
                description={t('lottery.doYouWantToSaveChange')}
                cancelText={t('lottery.close')}
                confirmText={t('lottery.save')}
                onConfirm={handleDelete}
                onCancel={() => setIsDelete(false)}
            />
        </View>
    );

};

const StatusMenu = ({ statusName, statusColor, statusId, onStatusChange }) => {
    return (
        <Menu
            key={statusId}
            placement="top"
            offset={5}
            defaultIsOpen={false}
            disabledKeys={[statusId]}
            trigger={({ ...triggerProps }) => (
                <Button
                    className="border border-border-300 rounded-lg py-2 px-5" style={{ backgroundColor: statusColor }}
                    {...triggerProps}
                >
                    <ButtonText className="text-typography-0">{t(statusName)}</ButtonText>
                </Button>
            )}
        >
            <MenuItem
                onPress={() => onStatusChange('SUMMARY_CASH_PAYMENT_ORDER_INTERNAL_STATUS_NEW')}
                key="SUMMARY_CASH_PAYMENT_ORDER_INTERNAL_STATUS_NEW"
            >
                <MenuItemLabel size="xl">{t('com.new')}</MenuItemLabel>
            </MenuItem>
            <MenuItem
                onPress={() => onStatusChange('SUMMARY_CASH_PAYMENT_ORDER_INTERNAL_STATUS_DONE')}
                key="SUMMARY_CASH_PAYMENT_ORDER_INTERNAL_STATUS_DONE"
            >
                <MenuItemLabel size="xl">{t('com.done')}</MenuItemLabel>
            </MenuItem>
            <MenuItem
                onPress={() => onStatusChange('CASH_PAYMENT_ORDER_INTERNAL_STATUS_APPROVED')}
                key="CASH_PAYMENT_ORDER_INTERNAL_STATUS_APPROVED"
            >
                <MenuItemLabel size="xl">{t('com.approval')}</MenuItemLabel>
            </MenuItem>
        </Menu>
    );
};
const winningPrizeItem = ({ item, index, onNavigate }: {
    item: CashPaymentOrderInternalRes,
    index: number,
    onNavigate: (id: string) => void
}) => {
    return (
        <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
            <Text onPress={() => onNavigate(item.cashPaymentOrderInternalId)}
                className="text-md font-medium text-blue-500 underline">
                {index + 1}. {t('lottery.rewardedOrder')}: {item.cashPaymentOrderInternalId ?? '_'}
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
                            item?.cashPaymentOrderInternalDate ? moment(item?.cashPaymentOrderInternalDate).format('DD/MM/YYYY') : '_'
                        }
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.status')}
                    </Text>
                    <Box className="items-center border border-border-300 rounded-lg py-2 px-5" style={{ backgroundColor: item.statusColor }}>
                        <Text className="text-white">{t(item.statusName)}</Text>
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
                    {item?.cashPaymentOrderInternalTotalAmount ? toDotNumberUnit(item?.cashPaymentOrderInternalTotalAmount) : '_'}
                </Text>
            </VStack>
        </VStack>
    );
};
export default DetailSummaryCashPaymentOrderInternal;
