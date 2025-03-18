import {
    Box,
    Button,
    ButtonText,
    Divider,
    Fab,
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
import { CashFlowStatementAgencyDataRes, CashFlowStatementDepositOrderDetailRes, CashFlowStatementInternalDataRes, CashFlowStatementReq, CashFlowStatementWorkflowUpdateReq } from "@/src/hooks/domain/cash-summary-order/types";
import { useCashSummaryOrder } from "@/src/hooks/domain/cash-summary-order/useCashSummaryOrder";
import CustomSegmentedControl from "../../components/ui/CustomSegmentedControl/CustomSegmentedControl";
import { CashDepositOrderInternalRes } from "../../hooks/domain/summary-cash-deposit-order-internal/types";
import { RotatingLogoLoading } from "../../components/ui/rotating-logo-loading/rotating-logo-loading";
import SystemApprovalListPopup from "../../components/system/system-approval-list/popup-approval-list";
import CmProcess from "../../components/system/system-approval-list/cm-process";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";

interface AgencyTable {
    index: string;
    category: string;
    amount: number;
}

interface InternalTable {
    index: string;
    category: string;
    amount: number;
}
const DetailCashSummaryOrder = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailCashDepositOrder> }) => {
    const [isLoadingEdit, setIsLoading] = useState<boolean>(false);
    const [startDate, setStartDate] = useState<string>(null);
    const [endDate, setEndDate] = useState<string>(null);
    const [tabIndex, setTabIndex] = useState(0);//CashFlowStatementAgencyDataRes
    const [agencyData, setAgencyData] = useState<CashFlowStatementAgencyDataRes>(null)
    const [internalDataOld, setInternalDataOld] = useState<CashFlowStatementInternalDataRes>(null)//CashFlowStatementInternalDataRes
    const [agencyDatas, setAgencyDatas] = useState<AgencyTable[]>([]);
    const [internalData, setInternalData] = useState<InternalTable[]>([]);
    const [isShare, setIsShare] = useState(false);
    const { useCashSummaryOrderByIdQuery, useUpdateWorkflowRequestMutation, useCashSummaryOrderUpdateMutation, useDeleteCashSummaryOrder, useGetAgencyCashSummaryOrderQuery, useInternalCashSummaryOrderQuery } = useCashSummaryOrder();
    const { data: res, error, isLoading, isError, refetch, isSuccess } = useCashSummaryOrderByIdQuery(route.params.id);
    const { isLoading: isAgencyCashSummaryOrderLoading, isError: isAgencyCashSummaryOrderError, refetch: getAgencyCashSummaryOrder } = useGetAgencyCashSummaryOrderQuery(route.params.id, startDate, endDate);
    const { isLoading: isInternalCashSummaryOrderLoading, isError: isInternalCashSummaryOrderError, refetch: getInternalCashSummaryOrder } = useInternalCashSummaryOrderQuery(route.params.id, startDate, endDate);
    const { mutateAsync: updateProcess } = useUpdateWorkflowRequestMutation();
    const { mutateAsync: updateAsync } = useCashSummaryOrderUpdateMutation();

    // const {
    //     mutateAsync: updateAsync
    // } = useUpdateCashTransferFundOrder();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    // const { mutateAsync: updateStatusAsync } = useUpdateStatusCashTransferFundOrder();
    // const { mutateAsync: deleteAsync } = useDeleteCashTransferFundOrder();
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.CreateCashTransferFundOrder, { action: Actions.Edit, id: id });
    };
    const toast = useToast()
    const [refreshing, setRefreshing] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const [isRecall, setIsRecall] = useState(false);
    useEffect(() => {
        if (isSuccess && res) {
            setStartDate(res.summaryStartDate);
            setEndDate(res.summaryEndDate);
        }
    }, [isSuccess, res]);
    const handleUpdateStatus = async (status: string) => {
        // const req = res as CashTransferFundOrderUpdateStatusReq;
        // req.statusId = status ?? 'CASH_TRANSFER_FUND_ORDER_STATUS_NEW';
        // if (!res.cashTransferFundOrderId) {
        //     alert('Lỗi dữ liệu, vui lòng thử lại sau');
        // }
        // try {
        //     await updateStatusAsync({ id: res.cashTransferFundOrderId!, body: req });
        //     setIsDialogOpen(false);
        //     if (isRecall) setIsRecall(false)
        // } catch (e) {
        //     alert('Lỗi khởi tạo quy trình duyệt, vui lòng thử lại sau');
        //     console.log(e);
        // }
    }
    const handleDelete = async () => {
        // if (!res.cashTransferFundOrderId) {
        //     alert('Lỗi dữ liệu, vui lòng thử lại sau');
        // }
        // await deleteAsync({ id: res.cashTransferFundOrderId! });
        // navigation.goBack();
    }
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
        // setIsLoading(true);
        // res.details = [...cashTransferFundOrderDetail];
        // res.actualAmountPaidFund = actualAmountPaidFundData;
        // const req = res as CashTransferFundOrderUpdateReq;
        // if (!req.cashTransferFundOrderId) { alert(t('Mã không tồn tại')); return; }
        // try {
        //     await updateAsync({ id: req.cashTransferFundOrderId!, body: req })
        //     setIsLoading(false);
        //     setIsEdit(!isEdit)
        // } catch (e) {
        //     setIsLoading(false);
        //     alert(t('message.pleaseTryAgain'));
        // }

    }
    const getAgencyData = async () => {
        // var res = await getAgencyCashSummaryOrder();
        // setAgencyCashSummaryOrder(res.data);
        try {
            // Giả lập API fetch data (thay bằng API thật)
            const response = await getAgencyCashSummaryOrder();
            const data = response.data;
            const agencyList = [
                { index: "1", category: "Tồn đầu tuần", amount: data.beginningCashBalance },
                { index: "2", category: "Ứng chi trả thưởng", amount: data.totalCashPrePaymentAmount },
                { index: "3", category: "Thu tiền vào theo tổng bảng kê (L.Tô + T.Thống)", amount: data.totalCashDepositTotalAmount },
                { index: "", category: "+ Thu tiền vé Truyền thống tại Bình Phước", amount: data.totalIncomeVttBP },
                { index: "", category: "+ Thu tiền vé Lô tô tại Bình Phước", amount: data.totalIncomeLttcBP },
                { index: "4", category: "Mượn chi cho người khác", amount: data.totalCashPaymentTotalAmount },
                { index: "5", category: "Tạm ứng thừa còn lại", amount: data.totalCashPaymentRemainingAmount }
            ];

            setAgencyDatas(agencyList);
            setAgencyData(data)
            // setTotalBalanceAgency(data.totalAgencyAmount);
        } catch (error) {
            console.error("Lỗi khi lấy dữ liệu:", error);
        }
    }
    const getInternalData = async () => {
        try {
            const { data } = await getInternalCashSummaryOrder();

            let newInternalData = [
                { index: "1", category: "Tồn quỹ theo sổ", amount: data.totalAgencyAmount },
                { index: "2", category: "Thu nội bộ", amount: data.totalInternalIncomeAmount },
                { index: "3", category: "Thu ký quỹ", amount: data.totalDepositAmount },
                { index: "4", category: "Chi nội bộ", amount: data.totalInternalOutcomeAmount },
            ];

            let currentIndex = 5;
            data.details.forEach((detail) => {
                newInternalData.push({
                    index: currentIndex.toString(),
                    category: detail.remark,
                    amount: detail.cashDepositOrderInternalTotalAmount,
                });
                currentIndex++;
            });

            // Thêm 3 dòng cuối cố định
            // newInternalData.push(
            //     { index: currentIndex.toString(), category: "Tiền đại lý thừa", amount: data.totalAgencyMissing },
            //     { index: (currentIndex + 1).toString(), category: "Tiền đại lý thiếu", amount: data.totalAgencySurplus },
            //     { index: (currentIndex + 2).toString(), category: "Rút tiền gửi ngân hàng", amount: data.totalWithdrawSendToBank }
            // );
            newInternalData.push(
                { index: currentIndex.toString(), category: 'Tiền đại lý thừa', amount: data.totalAgencySurplus },
                { index: (currentIndex + 1).toString(), category: 'Tiền đại lý thiếu', amount: data.totalAgencyMissing, },
                // { index: (currentIndex+2).toString(), category: 'Rút tiền gửi ngân hàng', amount: data.totalWithdrawSendToBank },
                { index: (currentIndex + 2).toString(), category: 'Rút tiền gửi ngân hàng TP.Hồ Chí Minh', amount: data.totalWithdrawSendToBank },
                { index: (currentIndex + 3).toString(), category: 'Nộp tiền gửi ngân hàng TP.Hồ Chí Minh', amount: data.totalCashSendToBank }
            );
            setInternalData(newInternalData);
            setInternalDataOld(data);
            //setTotalBalanceInternal(data.totalInternalAmount);
        } catch (error) {
            console.error("Error fetching internal data:", error);
        }
    };
    const handleUpdateWorkflow = async (requestId?: string) => {
        const req = {
            requestId
        } as CashFlowStatementWorkflowUpdateReq;
        if (!res?.cashFlowStatementId) {
            alert('Mã phiếu chưa hợp lệ');
            return;
        };
        try {
            await updateProcess({ id: res?.cashFlowStatementId!, req: req });
            setIsDialogOpen(false);
        } catch (e) {
            console.log(e);
        }
    }
    const handleRecall = async () => {
        const req = res as CashFlowStatementReq;
        req.requestId = null;
        req.statusId = 'CASH_FLOW_STATEMENTS_STATUS_NEW';
        if (!req.cashFlowStatementId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await updateAsync({ id: req.cashFlowStatementId!, body: req });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Vui lòng thử lại sau');
            console.log(e);
        }
    }
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-2">
                <Box>
                    <MobileHeader
                        title={t('lottery.cashDepositOrderInternal')}
                    // rightComponent={
                    //     res?.statusId === "CASH_FLOW_STATEMENTS_STATUS_APPROVED" || res?.statusId === "CASH_FLOW_STATEMENTS_STATUS_DONE"
                    //         ? null
                    //         :
                    //         res?.cashFlowStatementId != null ? (
                    //             <Pressable onPress={() => navigateToEdit(res?.cashFlowStatementId!)}>
                    //                 <Icon as={Edit} className="text-primary" size='xl' />
                    //             </Pressable>
                    //         ) : null
                    // }
                    />

                </Box>
                <CustomSegmentedControl
                    values={[
                        t('lottery.detail'),
                        t('lottery.summaryTicketReward'),
                        t('lottery.agency&Internal'),
                        t('lottery.document'),
                        t('lottery.diary'),
                    ]}
                    selectedIndex={tabIndex}
                    // tintColor="#0093D8" // Màu tab được chọn
                    // backgroundColor="#F3F4F6" // Màu nền cho toàn bộ
                    onChange={
                        (value) => {
                            setTabIndex(value);
                            if (value === 2) {
                                getAgencyData();
                                getInternalData();
                            }
                        }
                    }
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
                                                    handleUpdateStatus('CASH_FLOW_STATEMENTS_STATUS_DONE');
                                                    return;
                                                }
                                                if (value == 'RETURN') {
                                                    handleUpdateStatus('CASH_FLOW_STATEMENTS_STATUS_NEW');
                                                    return;
                                                }
                                                console.log(value, 'QUY TRINH')
                                            }} /> : null}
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
                                                {res?.cashFlowStatementId}
                                            </Text>
                                        </VStack>
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.status')}
                                            </Text>
                                            <Box className="items-center border border-border-300 rounded-lg py-2 px-5" style={{ backgroundColor: res.statusColor }}>
                                                <Text className="text-white">{t(res.statusName)}</Text>
                                            </Box>

                                        </VStack>
                                    </HStack>
                                    <HStack space="md" reversed={false} >
                                        <VStack className='gap-1 flex-1'>
                                            <Text className="font-medium text-slate-500">
                                                {t('lottery.dateFounded')}
                                            </Text>
                                            <Text
                                                numberOfLines={2}
                                                ellipsizeMode="tail">
                                                {res.cashFlowStatementDate ? moment(res.cashFlowStatementDate).format('DD/MM/YYYY') : '_'}
                                            </Text>
                                        </VStack>
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.weekSummary')}
                                            </Text>
                                            <Text
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res.summaryStartDate ? moment(res.summaryStartDate).format('DD/MM/YYYY') : '_'} -  {res.summaryEndDate ? moment(res.summaryEndDate).format('DD/MM/YYYY') : '_'}

                                            </Text>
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
                        <FlatList
                            data={res.details ?? []}
                            renderItem={({ item, index }) => winningPrizeItem({ item, index })}
                            keyExtractor={(item, index) => `${index}`}
                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                        />
                        <HStack className="text-lg px-4 py-4  bg-white border-t border-border-300 fixed bottom-0 left-0 right-0">
                            <Text className="text-slate-800 font-semibold">
                                {t('lottery.total')}: {res.endingCashBalance ? toDotNumberUnit(res.endingCashBalance) : '_'}
                            </Text>
                        </HStack>
                    </VStack>
                )}

                {tabIndex == 2 && (
                    <VStack className="h-full flex-1">
                        <ScrollView refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                        }>
                            <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                                <Text className="text-slate-800 font-semibold text-lg"
                                >
                                    {t('lottery.agency')}
                                </Text>
                                <Divider />
                                <HStack className="justify-between" space="md">
                                    <Text className="font-medium text-slate-900">
                                        {t('lottery.category')}
                                    </Text>
                                    <Text className="font-medium text-slate-900">
                                        {t('lottery.moneyAmount')}
                                    </Text>
                                </HStack>
                                {isAgencyCashSummaryOrderLoading ? <RotatingLogoLoading /> : isAgencyCashSummaryOrderError ? <Refresh onPress={getAgencyCashSummaryOrder} /> : !isSuccess ? null : (
                                    <VStack>
                                        <FlatList
                                            scrollEnabled={false}
                                            data={agencyDatas}
                                            renderItem={({ item, index }) => (
                                                <HStack className="gap-2  py-2 items-center">
                                                    <Text className="text-typography-800 flex-1">
                                                        {item.index}{item.index ? '.' : ''} {item.category}:
                                                    </Text>
                                                    <Text
                                                        className="text-right"
                                                        style={{ flex: 1, textAlign: 'right' }} // Đặt flex:1 và textAlign: 'right'
                                                        numberOfLines={2}
                                                        ellipsizeMode="tail"
                                                    >
                                                        {item.amount ? toDotNumberUnit(item.amount) : '_'}
                                                    </Text>
                                                </HStack>
                                            )}
                                            keyExtractor={(item, index) => `${index}`}
                                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                                        />
                                        <HStack className="justify-between">
                                            <Text className="text-slate-800 font-semibold">
                                                II. Tồn quỹ = (1-2+3-4+5):
                                            </Text>
                                            <Text className="text-slate-800 font-semibold">
                                                {agencyData?.totalAgencyAmount ? toDotNumberUnit(agencyData.totalAgencyAmount) : '_'}
                                            </Text>
                                        </HStack>

                                    </VStack>
                                )}

                            </VStack>
                            <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                                <Text className="text-slate-800 font-semibold text-lg"
                                >
                                    {t('lottery.internal')}
                                </Text>
                                <Divider />
                                <HStack className="justify-between" space="md">
                                    <Text className="font-medium text-slate-900">
                                        {t('lottery.category')}
                                    </Text>
                                    <Text className="font-medium text-slate-900">
                                        {t('lottery.moneyAmount')}
                                    </Text>
                                </HStack>
                                {isInternalCashSummaryOrderLoading ? <RotatingLogoLoading /> : isInternalCashSummaryOrderError ? <Refresh onPress={getInternalCashSummaryOrder} /> : !isSuccess ? null : (
                                    <VStack>
                                        <FlatList
                                            scrollEnabled={false}
                                            data={internalData}
                                            renderItem={({ item, index }) => (
                                                <HStack className="gap-2  py-2 items-center">
                                                    <Text className="text-typography-800 flex-1">
                                                        {item.index}{item.index ? '.' : ''} {item.category}:
                                                    </Text>
                                                    <Text
                                                        className="text-right"
                                                        style={{ flex: 1, textAlign: 'right' }} // Đặt flex:1 và textAlign: 'right'
                                                        numberOfLines={2}
                                                        ellipsizeMode="tail"
                                                    >
                                                        {item.amount ? toDotNumberUnit(item.amount) : '_'}
                                                    </Text>
                                                </HStack>
                                            )}
                                            keyExtractor={(item, index) => `${index}`}
                                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                                        />
                                        <HStack className="justify-between">
                                            <Text className="text-slate-800 font-semibold">
                                                II.	Tổng nội bộ:
                                            </Text>
                                            <Text className="text-slate-800 font-semibold">
                                                {agencyData?.totalAgencyAmount ? toDotNumberUnit(agencyData.totalAgencyAmount) : '_'}
                                            </Text>
                                        </HStack>

                                    </VStack>
                                )}
                            </VStack>
                        </ScrollView>
                    </VStack>
                )}

                {tabIndex == 3 &&
                    (
                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                            res?.cashFlowStatementId ?
                                <CmDocument pageId='PAGE_COLUMN_CONFIG_CASH_FLOW_STATEMENT' pageKey={res?.cashFlowStatementId ?? ''} />
                                : null
                        ))
                }

                {tabIndex == 4 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.cashFlowStatementId ?
                            <CmActivity pageId={"PAGE_COLUMN_CONFIG_CASH_FLOW_STATEMENT"} pageKey={res?.cashFlowStatementId ?? ''} />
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
                                res?.statusId === "CASH_FLOW_STATEMENTS_STATUS_APPROVED" || res?.statusId === "CASH_FLOW_STATEMENTS_STATUS_DONE"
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
                                        <Pressable onPress={() => setIsRecall(true)}>
                                            <VStack className="gap-2 items-center">
                                                <Icon as={SendIcon} className="text-gray-600" size='xl' />
                                                <Text>
                                                    {t('lottery.recallRequest')}
                                                </Text>
                                            </VStack>
                                        </Pressable>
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
                processTypeId={'PAGE_COLUMN_CONFIG_CASH_FLOW_STATEMENT'} />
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
                        : statusId === 'CASH_FLOW_STATEMENTS_STATUS_APPROVED'
                            ? 'bg-cyan-700'
                            : statusId === 'CASH_FLOW_STATEMENTS_STATUS_DONE'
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
                onPress={() => onStatusChange('CASH_FLOW_STATEMENTS_STATUS_DONE')}
                key="CASH_FLOW_STATEMENTS_STATUS_DONE"
            >
                <MenuItemLabel size="xl">{t('com.done')}</MenuItemLabel>
            </MenuItem>
        </Menu>
    );
};
const winningPrizeItem = ({ item, index }: {
    item: CashFlowStatementDepositOrderDetailRes,
    index: number,
}) => {
    return (
        <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-3 m-3" space="sm">
            <Text
                className="text-md font-medium underline text-typography-900">
                {index + 1}. {t('lottery.agency')}: {item.businessAgencyName ?? '_'}({t('com.code')}:{item.businessAgencyId ?? '_'})
            </Text>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.cashAccordingToStatement')}
                    </Text>
                    <Text
                        numberOfLines={2} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {item?.cashDepositTotalAmount ? toDotNumberUnit(item.cashDepositTotalAmount) : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.payForOther')}
                    </Text>
                    <Text
                        numberOfLines={2} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {item?.cashPaymentTotalAmount ? toDotNumberUnit(item.cashPaymentTotalAmount) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.actualFundedCash')}
                    </Text>
                    <Text
                        numberOfLines={2} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {item?.actualTotalAmount ? toDotNumberUnit(item.actualTotalAmount) : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.vttCollected')}
                    </Text>
                    <Text
                        numberOfLines={2} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {item?.incomeVtt ? toDotNumberUnit(item.incomeVtt) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.vltCollected')}
                    </Text>
                    <Text
                        numberOfLines={2} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {item?.incomeLttc ? toDotNumberUnit(item.incomeLttc) : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.description')}
                    </Text>
                    <Text
                        numberOfLines={5} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {item?.remark ?? '_'}
                    </Text>
                </VStack>
            </HStack>
        </VStack>
    );
};
export default DetailCashSummaryOrder;