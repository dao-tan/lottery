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
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl } from "react-native";
import MobileHeader from "../../components/ui/header/header";

import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomSegmentedControl";
import { Footer } from "@expo/html-elements";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Edit, SendIcon } from "lucide-react-native";
import moment from "moment/moment";
import { toDotNumberUnit } from "../../common/util/util";
import { CmActivity } from "../../components/system/activity/activity";
import { CmDocument } from "../../components/system/document/document";
import Refresh from "../../components/ui/error/error";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import { RotatingLogoLoading } from "../../components/ui/rotating-logo-loading/rotating-logo-loading";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import { useRequestDestroyTicketOrder } from "../../hooks/domain/request-destroy-ticket-order/useRequestDestroyTicketOrder";
import { RequestDestroyTicketOrderDetailRes, RequestDestroyTicketOrderStatusUpdateReq, RequestDestroyTicketOrderUpdateReq, RequestDestroyTicketOrderWorkflowUpdateReq, RequestDestroyTicketTypePriceRes } from "../../hooks/domain/request-destroy-ticket-order/type";
import CmProcess from "../../components/system/system-approval-list/cm-process";
import SystemApprovalListPopup from "../../components/system/system-approval-list/popup-approval-list";
import CommonActionSheet from "../../components/ui/common-action-sheet/common-action-sheet";
const DetailRequestDestroyTicketOrder = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailCashDepositOrder> }) => {
    const [yearId, setYearId] = useState<string>(null);
    const [tabIndex, setTabIndex] = useState(0);
    const [tableData, setTableData] = useState([]);
    const [tableData2, setTableData2] = useState<RequestDestroyTicketTypePriceRes[]>([]);
    const [isShowDetail, setIsShowDetail] = useState<boolean>(false);
    const [detail, SetDetail] = useState<RequestDestroyTicketOrderDetailRes[]>([]);
    const { useGetDetailInformation, useUpdateWorkflowRequestMutation, useUpdateRequestDestroyTicketOrder, useGetRequestDestroyTicketOrderById, useDeleteRequestDestroyTicketOrder, useUpdateStatusRequestDestroyTicketOrder } = useRequestDestroyTicketOrder();
    const { data: res, error, isLoading, isError, refetch, isSuccess } = useGetRequestDestroyTicketOrderById(route.params.id);
    const { data: details, isSuccess: isGetDetailSuccess, isLoading: isGetDetailLoading, isError: isGetDetailError, refetch: getDetail } = useGetDetailInformation(route.params?.id, yearId); // use query to retrieve users

    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { mutateAsync: updateStatusAsync } = useUpdateStatusRequestDestroyTicketOrder();
    const { mutateAsync: deleteAsync } = useDeleteRequestDestroyTicketOrder();
    const { mutateAsync: updateProcess } = useUpdateWorkflowRequestMutation();
    const { mutateAsync: updateAsync } = useUpdateRequestDestroyTicketOrder();

    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.CreateRequestDestroyTicketOrder, { action: Actions.Edit, id: id });
    };
    const toast = useToast()
    const [refreshing, setRefreshing] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const [isRecall, setIsRecall] = useState(false);

    const handleUpdateStatus = async (status: string) => {
        const req = res as RequestDestroyTicketOrderStatusUpdateReq;
        req.statusId = status ?? 'REQUEST_DESTROY_TICKET_ORDER_STATUS_NEW';
        if (!res.requestDestroyTicketOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            console.log(req);
            await updateStatusAsync({ requestDestroyTicketOrderId: res.requestDestroyTicketOrderId!, req: req });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Lỗi khởi tạo quy trình duyệt, vui lòng thử lại sau');
            console.log(e);
        }
    }
    const handleDelete = async () => {
        if (!res.requestDestroyTicketOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await deleteAsync({ requestDestroyTicketOrderId: res.requestDestroyTicketOrderId! });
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

    const handleUpdate = async () => {
        // setIsLoading(true);
        // res.details = [...cashTransferFundOrderDetail];
        // res.actualAmountPaidFund = actualAmountPaidFundData;
        // const req = res as CashTransferFundOrderUpdateReq;
        // if (!req.RequestDestroyTicketOrderId) { alert(t('Mã không tồn tại')); return; }
        // try {
        //     await updateAsync({ id: req.RequestDestroyTicketOrderId!, body: req })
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
    // const sumColumn1 = (columnName: keyof RequestDestroyTicketOrderDetail1Res) => {
    //     if (!res.detail1s.length) {
    //         return 0;
    //     }
    //     return res.detail1s.reduce(
    //         (previousValue, currentValue, currentIndex, array) => {
    //             if (Number.isNaN(currentValue[columnName])) {
    //                 return previousValue;
    //             }

    //             return previousValue + (currentValue[columnName] as number);
    //         },
    //         0
    //     );
    // }
    // const sumColumn2 = (columnName: keyof RequestDestroyTicketOrderDetail2Res) => {
    //     if (!res.detail2s.length) {
    //         return 0;
    //     }
    //     return res.detail2s.reduce(
    //         (previousValue, currentValue, currentIndex, array) => {
    //             if (Number.isNaN(currentValue[columnName])) {
    //                 return previousValue;
    //             }

    //             return previousValue + (currentValue[columnName] as number);
    //         },
    //         0
    //     );
    // }
    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        if (isDelete) navigation.goBack();
    }
    const handleUpdateWorkflow = async (requestId?: string) => {
        const req = {
            requestId
        } as RequestDestroyTicketOrderWorkflowUpdateReq;
        if (!res?.requestDestroyTicketOrderId) {
            alert('Mã phiếu chưa hợp lệ');
            return;
        };
        try {
            await updateProcess({ requestDestroyTicketOrderId: res?.requestDestroyTicketOrderId!, req: req });
            setIsDialogOpen(false);
        } catch (e) {
            console.log(e);
        }
    }
    const handleRecall = async () => {
        const req = res as RequestDestroyTicketOrderUpdateReq;
        req.requestId = null;
        req.statusId = 'REQUEST_DESTROY_TICKET_ORDER_STATUS_NEW';
        console.log(req);
        if (!req.requestDestroyTicketOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await updateAsync({ requestDestroyTicketOrderId: req.requestDestroyTicketOrderId!, req: req });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Vui lòng thử lại sau');
            console.log(e);
        }
    }
    useEffect(() => {
        if (isSuccess) {
            setYearId(res.yearId)
        }
    }, [res, isSuccess])
    useEffect(() => {
        if (Array.isArray(details)) {
            mapDataToTable(details);
        }
    }, [details]);
    useEffect(() => {
        if (Array.isArray(tableData)) {
            var res = mapDataToRequest();
            setTableData2(res);
        }
    }, [tableData]);

    const mapDataToRequest = () => {
        return tableData.map((element) => ({
            ticketTypePriceId: element.ticketTypePriceId,
            ticketTypePriceName: element.ticketTypePriceName,
            totalQuantity: element.totalQuantity,
            totalAmount: element.totalOfTotals,
            requestDestroyTicketOrderDetails: element.data.map((item) => ({
                prizeStructureDetailId: item.prizeId,
                prizePrice: item.prizePrice,
                ticketPeriodId: item.ticketPeriodId,
                requestDestroyTicketTypePriceId: element.requestDestroyTicketTypePriceId,
                quantity: item.total
            })),
            requestDestroyTicketOrderId: route.params.id,
            requestDestroyTicketTypePriceId: element.requestDestroyTicketTypePriceId
        }));
    };
    const mapDataToTable = (data) => {
        const tableMap = new Map();
        data.forEach((ticketType) => {
            const { ticketTypePriceId, ticketTypePriceName } = ticketType;

            if (!tableMap.has(ticketTypePriceId)) {
                tableMap.set(ticketTypePriceId, {
                    ticketTypePriceName,
                    ticketTypePriceId,
                    data: [],
                    headers: new Set(),
                    periodTotals: new Map(),
                    totalOfTotals: 0,
                    totalQuantity: 0,
                    requestDestroyTicketTypePriceId: ticketTypePriceId || null
                });
            }

            ticketType.requestDestroyTicketOrderGeneralDetailRes.forEach((ticketPeriod) => {
                const { ticketPeriodId, rewardDate } = ticketPeriod;
                tableMap.get(ticketTypePriceId).headers.add({ ticketPeriodId, rewardDate });

                const periodTotals = tableMap.get(ticketTypePriceId).periodTotals;
                if (!periodTotals.has(ticketPeriodId)) {
                    periodTotals.set(ticketPeriodId, 0);
                }

                ticketPeriod.prizeStructureDetails.forEach((prize) => {
                    const { prizeStructureDetailId, prizePrice, quantity } = prize;

                    let row = tableMap.get(ticketTypePriceId).data.find((r) => r.prizeId === prizeStructureDetailId);
                    if (!row) {
                        row = {
                            ticketPeriodId,
                            prizeId: prizeStructureDetailId,
                            prizePrice,
                            values: {},
                            total: 0
                        };
                        tableMap.get(ticketTypePriceId).data.push(row);
                    }

                    row.values[ticketPeriodId] = (row.values[ticketPeriodId] || 0) + quantity;
                    row.total += quantity;
                    periodTotals.set(ticketPeriodId, periodTotals.get(ticketPeriodId) + quantity);
                    tableMap.get(ticketTypePriceId).totalOfTotals += quantity * prizePrice;
                    tableMap.get(ticketTypePriceId).totalQuantity += quantity;
                });
            });
        });

        const formattedData = Array.from(tableMap.values());
        setTableData(formattedData);
        // mapDataToRequest();
    };
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-2">
                <Box>
                    <MobileHeader
                        title={t('lottery.requestDestroyTicketOrder')}
                        rightComponent={
                            res?.statusId === "REQUEST_DESTROY_TICKET_ORDER_STATUS_APPROVED" || res?.statusId === "REQUEST_DESTROY_TICKET_ORDER_STATUS_DONE"
                                ? null
                                :
                                res?.requestDestroyTicketOrderId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res?.requestDestroyTicketOrderId!)}>
                                        <Icon as={Edit} className="text-primary" size='xl' />
                                    </Pressable>
                                ) : null
                        }
                    />

                </Box>
                <CustomSegmentedControl
                    values={[
                        t('lottery.general'),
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
                                    {
                                        res?.requestId != null ?
                                            <CmProcess requestId={res?.requestId!} modelChange={function (value: string): void {
                                                if (value == 'DONE') {
                                                    handleUpdateStatus('REQUEST_DESTROY_TICKET_ORDER_STATUS_DONE');
                                                    return;
                                                }
                                                if (value == 'RETURN') {
                                                    handleUpdateStatus('REQUEST_DESTROY_TICKET_ORDER_STATUS_NEW');
                                                    return;
                                                }
                                                console.log(value, 'QUY TRINH')
                                            }} /> : null}
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.voteNumber')}
                                            </Text>
                                            <Text
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.requestDestroyTicketOrderId}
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
                                                    res?.requestDestroyTicketOrderDate ? moment(res?.requestDestroyTicketOrderDate).format('DD/MM/YYYY') : '_'
                                                }
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-800"
                                            >
                                                {t('lottery.creator')}
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {res?.requestByName ?? '_'}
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
                                                className="font-medium text-slate-800"
                                            >
                                                {t('lottery.ticketType')}
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {res?.ticketTypeName ?? '_'}
                                            </Text>
                                        </VStack>
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-800"
                                            >
                                                {t('lottery.yearSession')}
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {res?.yearId ?? '_'}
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
                {
                    tabIndex === 1 && (
                        isGetDetailLoading ? <RotatingLogoLoading /> : (isGetDetailError) ? <Refresh onPress={onRefresh} /> : (
                            <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                                <HStack className="justify-between items-center">
                                    <Text className="text-slate-800 font-semibold text-lg"
                                    >
                                        {t('lottery.vttByYearSession')}
                                    </Text>
                                </HStack>
                                <Divider />
                                {tableData2.map((item, index) => (
                                    <VStack key={index} className="justify-between gap-5" space="sm">
                                        <Text className="text-md font-medium text-typography-900">
                                            {t('com.stt')}: {index + 1}
                                        </Text>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1 gap-2">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.parValueTicket')}
                                                </Text>
                                                <Text numberOfLines={2} ellipsizeMode="tail">
                                                    {item?.ticketTypePriceName ?? '_'}
                                                </Text>
                                            </VStack>
                                            <VStack className="flex-1 gap-2">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.totalTicket')}
                                                </Text>
                                                <Text numberOfLines={2} ellipsizeMode="tail">
                                                    {item?.totalQuantity ? toDotNumberUnit(item?.totalQuantity) : '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <VStack className="flex-1 gap-2">
                                            <Text className="font-medium text-slate-500">
                                                {t('lottery.value(d)')}
                                            </Text>
                                            <Text numberOfLines={2} ellipsizeMode="tail">
                                                {item?.totalAmount ? toDotNumberUnit(item?.totalAmount) : '_'}
                                            </Text>
                                        </VStack>
                                        <Text onPress={() => { SetDetail(item.requestDestroyTicketOrderDetails); setIsShowDetail(true); }} className="text-blue-500 underline">
                                            {t('lottery.detailView')}
                                        </Text>
                                        {index !== res.requestDestroyTicketTypePrices.length - 1 && <Divider className="mb-5" />}
                                    </VStack>
                                ))}
                                {/* <Text className="text-slate-800 font-semibold text-md italic">
                                        {t('lottery.total')}
                                    </Text> */}
                            </VStack>
                        )

                    )
                }
                {tabIndex == 2 &&
                    (
                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                            res?.requestDestroyTicketOrderId ?
                                <CmDocument pageId='PAGE_COLUMN_CONFIG_REQUEST_DESTROY_TICKET_ORDER' pageKey={res?.requestDestroyTicketOrderId ?? ''} />
                                : null
                        ))
                }
                {tabIndex == 3 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.requestDestroyTicketOrderId ?
                            <CmActivity pageId={"PAGE_COLUMN_CONFIG_REQUEST_DESTROY_TICKET_ORDER"} pageKey={res?.requestDestroyTicketOrderId ?? ''} />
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
                                res?.statusId === "REQUEST_DESTROY_TICKET_ORDER_STATUS_APPROVED" || res?.statusId === "REQUEST_DESTROY_TICKET_ORDER_STATUS_DONE"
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
                            {
                                !res?.requestId
                                    ? (
                                        <Pressable onPress={() => setIsDialogOpen(true)}>
                                            <VStack className="gap-2 items-center">
                                                <Icon as={SendIcon} className="text-gray-600" size='xl' />
                                                <Text>
                                                    {t('lottery.sendForApproval')}
                                                </Text>
                                            </VStack>
                                        </Pressable>

                                    )
                                    : (
                                        res.statusId != "PAYMENT_ORDER_STATUS_DONE" ? <Pressable onPress={() => setIsRecall(true)}>
                                            <VStack className="gap-2 items-center">
                                                <Icon as={SendIcon} className="text-gray-600" size='xl' />
                                                <Text>
                                                    {t('lottery.recallRequest')}
                                                </Text>
                                            </VStack>
                                        </Pressable> : null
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
            < SystemApprovalListPopup
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                title={t('lottery.resend')}
                description={t('message.pleaseTryAgainLater')}
                cancelText={t('lottery.close')}
                onRequestIdReceived={async (requestId: string) => {
                    console.log("Received Request ID:", requestId);
                    if (requestId) {
                        // await  getPrizeStructure();
                        await handleUpdateWorkflow(requestId);
                    }
                }}
                processTypeId={'PAGE_COLUMN_CONFIG_REQUEST_DESTROY_TICKET_ORDER'} />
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
                isOpen={isRecall}
                onClose={() => setIsRecall(false)}
                title={t('lottery.recallRequest')}
                description={t('lottery.doYouWantToSaveChange')}
                cancelText={t('lottery.close')}
                onCancel={() => setIsRecall(false)}
                confirmText={t('lottery.save')}
                onConfirm={() => handleRecall()}
            />

            <CommonActionSheet isOpen={isShowDetail} onClose={() => setIsShowDetail(false)}>
                <VStack className="w-full gap-3 my-3">
                    <FlatList
                        data={detail}
                        scrollEnabled={false}
                        // data={selected.quantityByRewardType}
                        renderItem={({ item, index }) => (
                            <VStack key={index} className="gap-2 justify-between">
                                <HStack className="gap-2">
                                    <VStack className="flex-1 gap-2">
                                        <Text className="font-medium text-slate-800">
                                            {t('lottery.prize')}
                                        </Text>
                                        <Text numberOfLines={2} ellipsizeMode="tail">
                                            {item?.prizePrice ? toDotNumberUnit(item?.prizePrice) : '_'}
                                        </Text>
                                    </VStack>
                                    <VStack className="flex-1 gap-2 items-end">
                                        <Text className="font-medium text-slate-800">
                                            {t('lottery.ticketPeriod')}
                                        </Text>
                                        <Text numberOfLines={2} ellipsizeMode="tail">
                                            {item?.ticketPeriodId ?? '_'}
                                        </Text>
                                    </VStack>
                                </HStack>
                                <HStack className="gap-2">
                                    <VStack className="flex-1 gap-2">
                                        <Text
                                            className="font-medium text-slate-800"
                                        >
                                            {t('lottery.quantity')}
                                        </Text>
                                        <Text
                                            numberOfLines={1}
                                            ellipsizeMode="tail"
                                        >
                                            {item.quantity ? toDotNumberUnit(item.quantity) : '_'}
                                        </Text>
                                    </VStack>
                                    <VStack className="flex-1 gap-2 items-end">
                                        <Text
                                            className="font-medium text-slate-800"
                                        >
                                            {t('lottery.intoMoney')}
                                        </Text>
                                        <Text
                                            numberOfLines={1}
                                            ellipsizeMode="tail"
                                        >
                                            {toDotNumberUnit(item.quantity * item.prizePrice)}
                                        </Text>
                                    </VStack>
                                </HStack>
                                {index !== detail.length - 1 && <Divider className="mb-5" />}

                            </VStack>)}
                        keyExtractor={(item, index) => `${index}`}
                    />
                </VStack>
            </CommonActionSheet>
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
            disabledKeys={[statusId]}
            trigger={({ ...triggerProps }) => (
                <Button
                    className={`border border-border-300 rounded-lg py-2 px-5 ${statusId === 'REQUEST_DESTROY_TICKET_ORDER_STATUS_NEW'
                        ? 'bg-gray-700'
                        : statusId === 'REQUEST_DESTROY_TICKET_ORDER_STATUS_APPROVED'
                            ? 'bg-cyan-700'
                            : statusId === 'REQUEST_DESTROY_TICKET_ORDER_STATUS_DONE'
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
                onPress={() => onStatusChange('REQUEST_DESTROY_TICKET_ORDER_STATUS_NEW')}
                key="REQUEST_DESTROY_TICKET_ORDER_STATUS_NEW"
            >
                <MenuItemLabel size="xl">{t('com.new')}</MenuItemLabel>
            </MenuItem>
            <MenuItem
                onPress={() => onStatusChange('REQUEST_DESTROY_TICKET_ORDER_STATUS_DONE')}
                key="REQUEST_DESTROY_TICKET_ORDER_STATUS_DONE"
            >
                <MenuItemLabel size="xl">{t('com.done')}</MenuItemLabel>
            </MenuItem>
        </Menu>
    );
};

export default DetailRequestDestroyTicketOrder;
