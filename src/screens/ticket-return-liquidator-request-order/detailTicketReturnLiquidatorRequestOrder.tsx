import {
    Box,
    Button,
    ButtonText,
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
import React, { useCallback, useState } from "react";
import { ActivityIndicator, RefreshControl } from "react-native";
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
import { CashTransferFundOrderDetailRes } from "../../hooks/domain/cash-transfer-fund-order/types";
import { RotatingLogoLoading } from "../../components/ui/rotating-logo-loading/rotating-logo-loading";
import { useTicketReturnLiquidatorRequestOrder } from "../../hooks/domain/ticket-return-liquidator-request-order/use-ticket-return-liquidator-request-order";
import { TicketReturnLiquidatorRequestOrderDetail1Res, TicketReturnLiquidatorRequestOrderDetail2Res, TicketReturnLiquidatorRequestOrderStatusReq } from "../../hooks/domain/ticket-return-liquidator-request-order/type";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
const DetailTicketReturnLiquidatorRequestOrder = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailCashDepositOrder> }) => {
    const [isLoadingEdit, setIsLoading] = useState<boolean>(false);
    const [actualAmountPaidFund, setActualAmountPaidFund] = useState<number>(null);
    const [tabIndex, setTabIndex] = useState(0);
    const [isEdit, setIsEdit] = useState(false);
    const [isShare, setIsShare] = useState(false);
    const { useGetTicketReturnLiquidatorRequestOrderById, useDeleteTicketReturnLiquidatorRequestOrder, useUpdateStatusTicketReturnLiquidatorRequestOrder } = useTicketReturnLiquidatorRequestOrder();
    const { data: res, error, isLoading, isError, refetch, isSuccess } = useGetTicketReturnLiquidatorRequestOrderById(route.params.id);

    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { mutateAsync: updateStatusAsync } = useUpdateStatusTicketReturnLiquidatorRequestOrder();
    const { mutateAsync: deleteAsync } = useDeleteTicketReturnLiquidatorRequestOrder();
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.CreateTicketReturnLiquidatorRequestOrder, { action: Actions.Edit, id: id });
    };
    const toast = useToast()
    const [refreshing, setRefreshing] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const [isRecall, setIsRecall] = useState(false);

    const handleUpdateStatus = async (status: string) => {
        const req = res as TicketReturnLiquidatorRequestOrderStatusReq;
        req.statusId = status ?? 'TICKET_RETURN_LIQUIDATOR_REQUEST_ORDERS_STATUS_NEW';
        if (!res.ticketReturnLiquidatorRequestOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await updateStatusAsync({ ticketReturnLiquidatorRequestOrderId: res.ticketReturnLiquidatorRequestOrderId!, req: req });
            setIsDialogOpen(true);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Lỗi khởi tạo quy trình duyệt, vui lòng thử lại sau');
            console.log(e);
        }
    }
    const handleDelete = async () => {
        if (!res.ticketReturnLiquidatorRequestOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await deleteAsync({ ticketReturnLiquidatorRequestOrderId: res.ticketReturnLiquidatorRequestOrderId! });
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
    const sumColumn1 = (columnName: keyof TicketReturnLiquidatorRequestOrderDetail1Res) => {
        if (!res.detail1s.length) {
            return 0;
        }
        return res.detail1s.reduce(
            (previousValue, currentValue, currentIndex, array) => {
                if (Number.isNaN(currentValue[columnName])) {
                    return previousValue;
                }

                return previousValue + (currentValue[columnName] as number);
            },
            0
        );
    }
    const sumColumn2 = (columnName: keyof TicketReturnLiquidatorRequestOrderDetail2Res) => {
        if (!res.detail2s.length) {
            return 0;
        }
        return res.detail2s.reduce(
            (previousValue, currentValue, currentIndex, array) => {
                if (Number.isNaN(currentValue[columnName])) {
                    return previousValue;
                }

                return previousValue + (currentValue[columnName] as number);
            },
            0
        );
    }
    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        if (isDelete) navigation.goBack();
    }
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-2">
                <Box>
                    <MobileHeader
                        title={t('lottery.ticketReturnLiquidatorRequestOrder')}
                        rightComponent={
                            res?.statusId === "TICKET_RETURN_LIQUIDATOR_REQUEST_ORDERS_STATUS_APPROVED" || res?.statusId === "TICKET_RETURN_LIQUIDATOR_REQUEST_ORDERS_STATUS_DONE"
                                ? null
                                :
                                res?.ticketReturnLiquidatorRequestOrderId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res?.ticketReturnLiquidatorRequestOrderId!)}>
                                        <Icon as={Edit} className="text-primary" size='xl' />
                                    </Pressable>
                                ) : null
                        }
                    />

                </Box>
                <CustomSegmentedControl
                    values={[
                        t('lottery.detail'),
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
                                                {t('lottery.numberOfSubmissions')}
                                            </Text>
                                            <Text
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.ticketReturnLiquidatorRequestOrderId}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.dateOfCancellation')}
                                            </Text>
                                            <Text
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {
                                                    res?.ticketReturnLiquidatorRequestOrderDate ? moment(res?.ticketReturnLiquidatorRequestOrderDate).format('DD/MM/YYYY') : '_'
                                                }
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.methodOfDestruction')}
                                            </Text>
                                            <Text
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.liquidationMethod ?? '_'}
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
                                                {t('lottery.creator')}
                                            </Text>
                                            <Text
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.userName ?? '_'}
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
                                                {res?.userJobTitle ?? '_'}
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
                                            {t('lottery.traditionalLotteryTicketsAreNotSoldOut')}
                                        </Text>
                                    </HStack>
                                    <Divider />
                                    {res.detail1s.map((item, index) => (
                                        <VStack key={index} className="justify-between gap-5" space="sm">
                                            <Text className="text-md font-medium text-typography-900">
                                                {t('com.stt')}(1): {index + 1}
                                            </Text>

                                            <HStack className="gap-2">
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.symbol')}(2)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.ticketPeriodId ?? '_'}
                                                    </Text>
                                                </VStack>
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.rewardDate')}(3)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.rewardDate ? moment(item.rewardDate).format('DD/MM/YYYY') : '_'}
                                                    </Text>
                                                </VStack>
                                            </HStack>

                                            <HStack className="gap-2">
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.revocationDate')}(4)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.returnDate ? moment(item.returnDate).format('DD/MM/YYYY') : '_'}
                                                    </Text>
                                                </VStack>
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.storageExpirationDate')}(5)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.storageExpirationDate ? moment(item.storageExpirationDate).format('DD/MM/YYYY') : '_'}
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                            <HStack className="gap-2">
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.numberOfDaysOfStorage')}(6)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.numberOfDaysStorage ? toDotNumberUnit(item.numberOfDaysStorage) : '_'}
                                                    </Text>
                                                </VStack>
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.theNumberOfTicketsIsNotSoldOut')}(7)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.ticketReturnQuantity ? toDotNumberUnit(item.ticketReturnQuantity) : '_'}
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                            <HStack className="gap-2">
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.totalNumberOfDestroyedTickets')}(8)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.liquidationQuantity ? toDotNumberUnit(item.liquidationQuantity) : '_'}
                                                    </Text>
                                                </VStack>
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.valueOfDestroyedLotteryTickets')}(đồng)(9)=(8)*10.000
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.liquidationAmount ? toDotNumberUnit(item.liquidationAmount) : '_'}
                                                    </Text>
                                                </VStack>
                                            </HStack>

                                            {index !== res.detail2s.length - 1 && <Divider className="mb-5" />}
                                        </VStack>
                                    ))}
                                    <Text className="text-slate-800 font-semibold text-md italic">
                                        {t('lottery.total')}
                                    </Text>
                                    <HStack className="justify-between">
                                        <Text className="text-slate-800 font-semibold text-md italic">
                                            (7): {sumColumn1('ticketReturnQuantity') ? toDotNumberUnit(sumColumn1('ticketReturnQuantity')) : '_'}
                                        </Text>
                                        <Text className="text-slate-800 font-semibold text-md italic">
                                            (8): {sumColumn1('liquidationQuantity') ? toDotNumberUnit(sumColumn1('liquidationQuantity')) : '_'}
                                        </Text>
                                        <Text className="text-slate-800 font-semibold text-md italic">
                                            (9): {sumColumn1('liquidationAmount') ? toDotNumberUnit(sumColumn1('liquidationAmount')) : '_'}
                                        </Text>
                                    </HStack>
                                </VStack>
                                <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                                    <HStack className="justify-between items-center">
                                        <Text className="text-slate-800 font-semibold text-lg"
                                        >
                                            {t('lottery.traditionalLotteryTicketsDoNotWinPrizes')}
                                        </Text>
                                    </HStack>
                                    <Divider />
                                    {res.detail2s.map((item, index) => (
                                        <VStack key={index} className="justify-between gap-5" space="sm">
                                            <Text className="text-md font-medium text-typography-900">
                                                {t('com.stt')}(1): {index + 1}
                                            </Text>

                                            <HStack className="gap-2">
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.symbol')}(2)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.ticketPeriodId ?? '_'}
                                                    </Text>
                                                </VStack>
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.rewardDate')}(3)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.rewardDate ? moment(item.rewardDate).format('DD/MM/YYYY') : '_'}
                                                    </Text>
                                                </VStack>
                                            </HStack>

                                            <HStack className="gap-2">
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.repositoryEntryDate')}(4)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.storageDate ? moment(item.storageDate).format('DD/MM/YYYY') : '_'}
                                                    </Text>
                                                </VStack>
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.storageExpirationDate')}(5)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.storageExpirationDate ? moment(item.storageExpirationDate).format('DD/MM/YYYY') : '_'}
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                            <HStack className="gap-2">
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.numberOfDaysOfStorage')}(6)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.numberOfDaysStorage ? toDotNumberUnit(item.numberOfDaysStorage) : '_'}
                                                    </Text>
                                                </VStack>
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.storageExpirationDate')}(7)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.liquidationQuantity ? toDotNumberUnit(item.liquidationQuantity) : '_'}
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                            {index !== res.detail2s.length - 1 && <Divider className="mb-5" />}
                                        </VStack>
                                    ))}
                                    <Text className="text-slate-800 font-semibold text-md italic">
                                        {t('lottery.total')}(7): {toDotNumberUnit(sumColumn2('liquidationQuantity'))}
                                    </Text>
                                </VStack>
                                <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                                    <HStack className="justify-between items-center">
                                        <Text className="text-slate-800 font-semibold text-lg"
                                        >
                                            {t('lottery.theTraditionalLotteryTicketWonAPrizeButTheCustomerDidNotReceiveThePrize')}
                                        </Text>
                                    </HStack>
                                    <Divider />
                                    {res.detail3s.map((item, index) => (
                                        <VStack key={index} className="justify-between gap-5" space="sm">
                                            <Text className="text-md font-medium text-typography-900">
                                                {t('com.stt')}(1): {index + 1}
                                            </Text>

                                            <HStack className="gap-2">
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.symbol')}(2)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.ticketPeriodId ?? '_'}
                                                    </Text>
                                                </VStack>
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.rewardDate')}(3)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.rewardDate ? moment(item.rewardDate).format('DD/MM/YYYY') : '_'}
                                                    </Text>
                                                </VStack>
                                            </HStack>

                                            <HStack className="gap-2">
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.repositoryEntryDate')}(4)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.storageDate ? moment(item.storageDate).format('DD/MM/YYYY') : '_'}
                                                    </Text>
                                                </VStack>
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.storageExpirationDate')}(5)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.storageExpirationDate ? moment(item.storageExpirationDate).format('DD/MM/YYYY') : '_'}
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                            <HStack className="gap-2">
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.numberOfDaysOfStorage')}(6)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.numberOfDaysStorage ? toDotNumberUnit(item.numberOfDaysStorage) : '_'}
                                                    </Text>
                                                </VStack>
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.storageExpirationDate')}(7)
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.liquidationQuantity ? toDotNumberUnit(item.liquidationQuantity) : '_'}
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                            {index !== res.detail2s.length - 1 && <Divider className="mb-5" />}
                                        </VStack>
                                    ))}
                                    <Text className="text-slate-800 font-semibold text-md italic">
                                        {t('lottery.total')}(7): {toDotNumberUnit(sumColumn2('liquidationQuantity'))}
                                    </Text>
                                </VStack>
                            </ScrollView>

                        </VStack>
                    )
                )}

                {tabIndex == 1 &&
                    (
                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                            res?.ticketReturnLiquidatorRequestOrderId ?
                                <CmDocument pageId='PAGE_COLUMN_CONFIG_TICKET_RETURN_LIQUIDATOR_REQUEST_ORDER' pageKey={res?.ticketReturnLiquidatorRequestOrderId ?? ''} />
                                : null
                        ))
                }

                {tabIndex == 2 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.ticketReturnLiquidatorRequestOrderId ?
                            <CmActivity pageId={"PAGE_COLUMN_CONFIG_TICKET_RETURN_LIQUIDATOR_REQUEST_ORDER"} pageKey={res?.ticketReturnLiquidatorRequestOrderId ?? ''} />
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
                                res?.statusId === "TICKET_RETURN_LIQUIDATOR_REQUEST_ORDERS_STATUS_APPROVED" || res?.statusId === "TICKET_RETURN_LIQUIDATOR_REQUEST_ORDERS_STATUS_DONE"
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
                onCancel={() => setIsDelete(false)}
                confirmText={t('lottery.save')}
                onConfirm={() => handleDelete()}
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
            key={statusId}
            placement="top"
            offset={5}
            disabledKeys={[statusId]}
            trigger={({ ...triggerProps }) => (
                <Button
                    className={`border border-border-300 rounded-lg py-2 px-5 ${statusId === 'TICKET_RETURN_LIQUIDATOR_REQUEST_ORDERS_STATUS_NEW'
                        ? 'bg-gray-700'
                        : statusId === 'TICKET_RETURN_LIQUIDATOR_REQUEST_ORDERS_STATUS_APPROVED'
                            ? 'bg-cyan-700'
                            : statusId === 'TICKET_RETURN_LIQUIDATOR_REQUEST_ORDERS_STATUS_DONE'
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
                onPress={() => onStatusChange('TICKET_RETURN_LIQUIDATOR_REQUEST_ORDERS_STATUS_NEW')}
                key="TICKET_RETURN_LIQUIDATOR_REQUEST_ORDERS_STATUS_NEW"
            >
                <MenuItemLabel size="xl">{t('com.new')}</MenuItemLabel>
            </MenuItem>
            <MenuItem
                onPress={() => onStatusChange('TICKET_RETURN_LIQUIDATOR_REQUEST_ORDERS_STATUS_DONE')}
                key="TICKET_RETURN_LIQUIDATOR_REQUEST_ORDERS_STATUS_DONE"
            >
                <MenuItemLabel size="xl">{t('com.done')}</MenuItemLabel>
            </MenuItem>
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

export default DetailTicketReturnLiquidatorRequestOrder;
