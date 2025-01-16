import {
    Text,
    VStack,
    ScrollView,
    Box,
    HStack,
    View,
    Divider,
    Heading,
    Icon,
    Pressable,
    Button,
    ButtonText,
    TrashIcon,
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogBody,
    AlertDialogCloseButton,
    AlertDialogContent,
    AlertDialogFooter,
    AlertDialogHeader,
    CloseIcon,
    useToast,
    Toast,
    ToastTitle,
    Menu,
    MenuItem,
    MenuItemLabel
} from "../../components/ui";
import moment from "moment/moment";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, RefreshControl } from "react-native";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { RouteProp, useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import { Edit, PrinterIcon, SendIcon } from "lucide-react-native";
import { StackNavigationProp } from "@react-navigation/stack";
import CmProcess from "../../components/system/system-approval-list/cm-process";
import Refresh from "../../components/ui/error/error";
import SystemApprovalListPopup from "../../components/system/system-approval-list/popup-approval-list";
import { CmDocument } from "../../components/system/document/document";
import { CmActivity } from "../../components/system/activity/activity";
import SegmentedControl from '@react-native-segmented-control/segmented-control';
import * as SunmiPrinterLibrary from '../../index'
import { PaymentOrderDetailRes, PaymentOrderRes, PaymentOrderUpdateReq, PaymentOrderUpdateWorkflowRequestReq } from "../../hooks/domain/paymen-order/types";
import { sampleImageBase64 } from "../../common/util/util";
import { useTicketRewardWorkOrder } from "../../hooks/domain/ticket-reward-work-order/use-ticket-reward-work-order";
import { TicketRewardedWorkOrderDetailItemRes, TicketRewardedWorkOrderDetailRes, TicketRewardedWorkOrderUpdateReq, TicketRewardedWorkOrderUpdateStatusReq } from "../../hooks/domain/ticket-reward-work-order/types";

const DetailTicketRewardWordOrderScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailTicketRewardOrderScreen> }) => {
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);
    const Tab = createMaterialTopTabNavigator();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { useTicketRewardWordOrderByIdQuery, useUpdateTicketRewardWorkOrderMutation, useUpdateWorkflowRequestMutation, useUpdateStatusMutation } = useTicketRewardWorkOrder();
    const { data: res, error, isLoading, isError, refetch } = useTicketRewardWordOrderByIdQuery(route.params.id);
    const { mutateAsync } = useUpdateTicketRewardWorkOrderMutation();
    const { mutateAsync: updateStatus } = useUpdateStatusMutation();
    const { mutateAsync: updateProcess } = useUpdateWorkflowRequestMutation();

    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.CreateTicketRewardWordOrderScreen, { action: Actions.Edit, id: id });
    };

    const toast = useToast()
    const [refreshing, setRefreshing] = React.useState(false);
    const [isDelete, setIsDelete] = React.useState(false);
    const [isRecall, setIsRecall] = React.useState(false);
    const handleUpdateWorkflow = async (requestId?: string) => {
        const req = {
            requestId
        } as PaymentOrderUpdateWorkflowRequestReq;
        if (!res?.ticketRewardedWorkOrderId) {
            alert('Mã phiếu chưa hợp lệ');
            return;
        };
        console.log(res?.ticketRewardedWorkOrderId);

        try {
            await updateProcess({ id: res?.ticketRewardedWorkOrderId!, request: req });
            setIsDialogOpen(false);
        } catch (e) {
            alert('Quy trình duyệt chưa được cập nhật');
            console.log(e);
        }
    }
    const handleRecall = async () => {
        const req = res as TicketRewardedWorkOrderUpdateReq;
        req.requestId = null;
        req.statusId = 'TICKET_REWARDED_WORK_ORDER_STATUS_NEW';
        console.log(req);
        if (!req.ticketRewardedWorkOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await mutateAsync({ id: req.ticketRewardedWorkOrderId!, req: req });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Vui lòng thử lại sau');
            console.log(e);
        }
    }
    const handleUpdateStatus = async (status: string) => {
        const req = {
            statusId: status
        } as TicketRewardedWorkOrderUpdateStatusReq;
        console.log(req);
        if (!res?.ticketRewardedWorkOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await updateStatus({ id: res?.ticketRewardedWorkOrderId!, req: req });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Vui lòng thử lại sau');
            console.log(e);
        }
    }
    const handleDelete = async () => {
        const req = res as TicketRewardedWorkOrderUpdateReq;
        req.isUsed = false;
        if (!req.ticketRewardedWorkOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await mutateAsync({ id: req.ticketRewardedWorkOrderId!, req: req });
        navigation.goBack();
    }
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    const calculateTotals = (ticketRewardedOrderDetails: TicketRewardedWorkOrderDetailItemRes[]) => {
        return ticketRewardedOrderDetails.reduce(
            (totals, item) => {
                totals.totalQuantity += item.totalTicketQuantity || 0;
                totals.spareTicketCount += item.spareTicketCount || 0;
                totals.missingTicketCount += item.missingTicketCount || 0;
                totals.defectiveQuantity += item.defectiveQuantity || 0;
                totals.checkedTicketCount += item.totalCheckedTicketCount || 0;
                return totals;
            },
            {
                totalQuantity: 0,
                spareTicketCount: 0,
                missingTicketCount: 0,
                defectiveQuantity: 0,
                checkedTicketCount: 0,
            }
        );
    };
    const totals = calculateTotals(res?.details ?? []);

    const onPressPrintTable = useCallback(async (res: TicketRewardedWorkOrderDetailRes) => {
        try {
            setIsLoadingPrint(true);
            await onPressPrepare();
            SunmiPrinterLibrary.setAlignment('center');
            SunmiPrinterLibrary.printImage(sampleImageBase64, 100, 'grayscale');
            SunmiPrinterLibrary.lineWrap(1);
            SunmiPrinterLibrary.setTextStyle('bold', true);
            SunmiPrinterLibrary.printText('Công ty XSKT Bình Phước\n');
            SunmiPrinterLibrary.setTextStyle('bold', true);
            await SunmiPrinterLibrary.printHR('line')
            SunmiPrinterLibrary.printText('PHIẾU THANH TOÁN');
            await SunmiPrinterLibrary.printHR('line')
            SunmiPrinterLibrary.setFontSize(25);
            SunmiPrinterLibrary.setTextStyle('bold', false);
            const widths = [30, 27]
            SunmiPrinterLibrary.printColumnsString(
                ['Mã phiếu:', res?.ticketRewardedWorkOrderId ?? '',],
                widths,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['Ngày bảng kê:', !res?.ticketRewardedWorkOrderDate ? '' : new Date(res?.ticketRewardedWorkOrderDate!).toLocaleDateString('vi-VN'),],
                widths,
                ['left', 'right'],

            )

            // SunmiPrinterLibrary.printColumnsString(
            //     ['Khách hàng:', res. ?? '',],
            //     widths,
            //     ['left', 'right'],

            // )
            // SunmiPrinterLibrary.printColumnsString(
            //     ['NV ủy quyền:', res?.businessAgencyMemberName ?? '_',],
            //     widths,
            //     ['left', 'right'],

            // )
            SunmiPrinterLibrary.lineWrap(1)
            SunmiPrinterLibrary.printQRCode(res?.ticketRewardedWorkOrderId ?? '', 8, 'middle')
            await SunmiPrinterLibrary.printHR('line');
            SunmiPrinterLibrary.printColumnsString(
                [moment().format('DD/MM/yyyy'), moment().format('HH:mm')],
                widths,
                ['left', 'left',],

            )
            SunmiPrinterLibrary.lineWrap(3)
            SunmiPrinterLibrary.cutPaper()
            setIsLoadingPrint(false);
        } catch (error) {
            setIsLoadingPrint(false);
            console.warn(error)
        }
    }, [toast])


    const onPressPrepare = async () => {
        const isPrepared: boolean = await SunmiPrinterLibrary.prepare()
        toast.show({
            placement: "top right",
            render: ({ id }) => {
                return (
                    <Toast nativeID={id}>
                        <ToastTitle>{`Vui lòng chờ!`}</ToastTitle>
                    </Toast>
                );
            },
        });
        console.log(`isPrepared is ${isPrepared}`)
        const {
            serialNumber,
            printerVersion,
            serviceVersion,
            printerModal,
            paperWidth,
            pixelWidth,
        } = await SunmiPrinterLibrary.getPrinterInfo()
        console.log(`serialNumber is ${serialNumber}`)
        console.log(`printerVersion is ${printerVersion}`)
        console.log(`serviceVersion is ${serviceVersion}`)
        console.log(`printerModal is ${printerModal}`)
        console.log(`paperWidth is ${paperWidth}`)
        console.log(`pixelWidth is ${pixelWidth}`)

        const printedLength = await SunmiPrinterLibrary.getPrintedLength()
        console.log(`printedLength is ${printedLength}`)

        const { value, description } = await SunmiPrinterLibrary.getPrinterState()
        console.log(`getPrinterState is (${value}, ${description}).`)

    }
    const [tabIndex, setTabIndex] = React.useState(0);

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-3">
                <Box className="md:hidden">
                    <MobileHeader
                        title={t('lottery.ticketRewardedWorkOrder')}
                        rightComponent={
                            res?.statusId === "TICKET_REWARDED_WORK_ORDER_STATUS_APPROVED" || res?.statusId === "TICKET_REWARDED_WORK_ORDER_STATUS_DONE" || res?.statusId === "TICKET_REWARDED_WORK_ORDER_STATUS_PROCESSING"
                                ? null
                                :
                                res?.ticketRewardedWorkOrderId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res?.ticketRewardedWorkOrderId!)}>
                                        <Icon as={Edit} className="text-primary" size='xl' />
                                    </Pressable>
                                ) : null
                        }
                    />

                </Box>

                <SegmentedControl
                    values={[t('lottery.detail'), t('lottery.handoverInformation'), t('lottery.document'), t('lottery.diary')]}
                    selectedIndex={tabIndex}
                    onChange={(event) => {
                        console.log(event.nativeEvent.selectedSegmentIndex);

                        setTabIndex(event.nativeEvent.selectedSegmentIndex)
                    }}
                    style={{
                        height: 40,
                        margin: 10,
                    }}
                />

                {/* <Tab.Screen
                        name={t('lottery.detail')}
                        children={() => ( */}
                {
                    tabIndex == 0 &&

                    <VStack>
                        {isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                            <VStack className="h-full">
                                <ScrollView className="flex-1" refreshControl={
                                    <RefreshControl refreshing={refreshing} onRefresh={onPressPrepare} />
                                }>
                                    <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                                        <HStack className="justify-between">
                                            <Text className="text-slate-800 font-semibold text-lg"
                                            >
                                                {t('lottery.general')}
                                            </Text>
                                            {res ? <Pressable disabled={isLoadingPrint} onPress={() => onPressPrintTable(res!)}>
                                                {isLoadingPrint ? (
                                                    <ActivityIndicator className="items-center" size="small" />
                                                ) : (
                                                    <Icon as={PrinterIcon} size="xl" />
                                                )}
                                            </Pressable> : null}
                                        </HStack>
                                        <Divider />
                                        {/* {
                                                    res?.requestId != null ?
                                                        <CmProcess requestId={res?.requestId!} modelChange={function (value: string): void {
                                                            if (value == 'DONE') {
                                                                handleUpdateStatus('TICKET_REWARDED_WORK_ORDER_STATUS_APPROVED');
                                                                return;
                                                            }
                                                            if (value == 'RETURN') {
                                                                handleUpdateStatus('TICKET_REWARDED_WORK_ORDER_STATUS_NEW');
                                                                return;
                                                            }
                                                            console.log(value, 'QUY TRINH');

                                                        }} /> : null} */}
                                        <HStack className="gap-3">

                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.ticketRewardedWorkOrderCode')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.ticketRewardedWorkOrderId}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.dateFounded')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {new Date(res?.ticketRewardedWorkOrderDate!).toLocaleDateString('vi-VN')}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-3">
                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.region')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {res?.zoneName ?? '_'}
                                                </Text>
                                            </VStack>
                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.status')}
                                                </Text>
                                                {/* <HStack space="md" reversed={false} >
                                                            <Box
                                                                className={`border border-border-300 rounded-lg  py-2 px-5 ${res?.statusId === 'TICKET_REWARDED_WORK_ORDER_STATUS_NEW'
                                                                    ? "bg-primary-500" : res?.statusId === 'TICKET_REWARDED_WORK_ORDER_STATUS_APPROVED' ? "bg-cyan-700" : res?.statusId === 'TICKET_REWARDED_WORK_ORDER_STATUS_PROCESSING' ? "bg-yellow-600" : res?.statusId === 'TICKET_REWARDED_WORK_ORDER_STATUS_DONE' ? "bg-green-600"
                                                                        : ""
                                                                    }`}
                                                            >
                                                                <Text className='text-typography-0'>
                                                                    {t(res?.statusName)}
                                                                </Text>
                                                            </Box>
                                                        </HStack> */}
                                                <Menu
                                                    placement="top"
                                                    offset={5}
                                                    //  disabledKeys={[...res?.statusId ?? '']}
                                                    trigger={({ ...triggerProps }) => {
                                                        return (
                                                            <Button className={`border border-border-300 rounded-lg py-2 px-5 ${res?.statusId === 'TICKET_REWARDED_WORK_ORDER_STATUS_NEW'
                                                                ? 'bg-gray-700'
                                                                : res?.statusId === 'TICKET_REWARDED_WORK_ORDER_STATUS_APPROVED'
                                                                    ? 'bg-cyan-700'
                                                                    : res?.statusId === 'TICKET_REWARDED_WORK_ORDER_STATUS_PROCESSING'
                                                                        ? 'bg-yellow-600' : res?.statusId === 'TICKET_REWARDED_WORK_ORDER_STATUS_DONE'
                                                                            ? 'bg-green-600'
                                                                            : ''
                                                                }`} {...triggerProps}>
                                                                <ButtonText className='text-typography-0'>{t(res?.statusName)}</ButtonText>
                                                            </Button>
                                                        );
                                                    }}
                                                >
                                                    <MenuItem onPress={() => res?.statusId === 'TICKET_REWARDED_WORK_ORDER_STATUS_APPROVED' ? null : handleUpdateStatus("TICKET_REWARDED_WORK_ORDER_STATUS_APPROVED")} key="TICKET_REWARDED_WORK_ORDER_STATUS_APPROVED" textValue="TICKET_REWARDED_WORK_ORDER_STATUS_APPROVED">
                                                        <MenuItemLabel size="xl">{t('com.approval')}</MenuItemLabel>
                                                    </MenuItem>
                                                    <MenuItem onPress={() => res?.statusId === 'TICKET_REWARDED_WORK_ORDER_STATUS_PROCESSING' ? null : handleUpdateStatus("TICKET_REWARDED_WORK_ORDER_STATUS_PROCESSING")} key="TICKET_REWARDED_WORK_ORDER_STATUS_PROCESSING" textValue="TICKET_REWARDED_WORK_ORDER_STATUS_PROCESSING">
                                                        <MenuItemLabel size="xl">{t('com.processing')}</MenuItemLabel>
                                                    </MenuItem>
                                                </Menu>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-3">

                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.startDate')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {new Date(res?.startDate!).toLocaleDateString('vi-VN')}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.dueDate')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {new Date(res?.dueDate!).toLocaleDateString('vi-VN')}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-3">
                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.ticketRewardedOrderDelivery')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.ticketRewardedOrderDeliveryId ?? '_'}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.deliver')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.deliveryByUserFullName}
                                                </Text>
                                            </VStack>
                                        </HStack>

                                        <HStack className="gap-3">
                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.numberOfStatements')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.totalTicketRewardedOrder ?? '_'}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.amountReceived')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.totalReceived}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <VStack className="gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.description')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.description ?? '_'}
                                            </Text>
                                        </VStack>

                                    </VStack>

                                </ScrollView>
                                {
                                    <View className="pt-4  bg-white border-t border-border-300">
                                        {
                                            <HStack className="justify-evenly items-center">
                                                {
                                                    res?.statusId === "TICKET_REWARDED_WORK_ORDER_STATUS_NEW"
                                                        ? (
                                                            <VStack className="gap-2 items-center">
                                                                <Pressable onPress={() => setIsDelete(true)}>
                                                                    <Icon as={TrashIcon} className="text-red-600" size='md' />
                                                                </Pressable>
                                                                <Text className="text-sm text-red-600">
                                                                    {t('lottery.delete')}
                                                                </Text>
                                                            </VStack>
                                                        ) : null
                                                }
                                                {/* {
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
                                                                    res.statusId != "TICKET_REWARDED_WORK_ORDER_STATUS_DONE" ? <Pressable onPress={() => setIsRecall(true)}>
                                                                        <VStack className="gap-2 items-center">
                                                                            <Icon as={SendIcon} className="text-gray-600" size='xl' />
                                                                            <Text>
                                                                                {t('lottery.recallRequest')}
                                                                            </Text>
                                                                        </VStack>
                                                                    </Pressable> : null
                                                                )
                                                        } */}
                                            </HStack>


                                        }
                                    </View>
                                }
                            </VStack>
                        )}

                    </VStack>
                }

                {tabIndex == 1 &&
                    <VStack className="flex-1 gap-3">
                        <ScrollView className="flex-1" refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                        }>
                            {isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                                <VStack className="flex-1 gap-3">
                                    <ScrollView className="flex-1" refreshControl={
                                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                    }>
                                        <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between m-3" space="sm">
                                            <Text className="text-slate-800 font-medium text-lg">
                                                {t('lottery.handoverInformation*')}
                                            </Text>
                                            <Divider />
                                            {res?.details.map((ticket, index) => (
                                                <React.Fragment key={index}>
                                                    <WinningPrizeItem ticket={ticket} index={index} />
                                                    <Divider />
                                                </React.Fragment>
                                            ))}
                                        </VStack>
                                    </ScrollView>

                                </VStack>
                            )}
                        </ScrollView>
                        <HStack className="text-lg px-4 pt-4 justify-between bg-white border-t border-border-300 fixed bottom-0 left-0 right-0">
                            <Text className="text-slate-800 font-semibold">
                                {t('lottery.total')}
                            </Text>
                        </HStack>
                        <HStack className="text-lg px-4 justify-between">
                            <Text className="text-slate-800 font-semibold">
                                {t('lottery.amountReceived')}
                            </Text>
                            <Text className="text-slate-800 text-base font-semibold">
                                {new Intl.NumberFormat('de-DE').format(totals.totalQuantity)}
                            </Text>
                        </HStack>
                        <HStack className="text-lg px-4 justify-between">
                            <Text className="text-slate-800 font-semibold">
                                {t('lottery.amountHasChecked')}
                            </Text>
                            <Text className="text-slate-800 text-base font-semibold ">
                                {new Intl.NumberFormat('de-DE').format(totals.checkedTicketCount)}
                            </Text>
                        </HStack>
                        <HStack className="text-lg px-4 justify-between">
                            <Text className="text-slate-800 font-semibold">
                                {t('lottery.redundant')}
                            </Text>
                            <Text className="text-green-500 text-base font-semibold">
                                {new Intl.NumberFormat('de-DE').format(totals.spareTicketCount)}
                            </Text>
                        </HStack>
                        <HStack className="text-lg px-4 justify-between">
                            <Text className="text-slate-800 font-semibold">
                                {t('lottery.lack')}
                            </Text>
                            <Text className="text-red-500 text-base font-semibold">
                                {new Intl.NumberFormat('de-DE').format(totals.missingTicketCount)}
                            </Text>
                        </HStack>
                        <HStack className="text-lg px-4 pb-3 justify-between">
                            <Text className="text-slate-800 font-semibold">
                                {t('lottery.failQuantity')}
                            </Text>
                            <Text className="text-red-500 text-base font-semibold">
                                {new Intl.NumberFormat('de-DE').format(totals.defectiveQuantity)}
                            </Text>
                        </HStack>

                    </VStack>
                }



                {
                    tabIndex == 2 && (
                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                            res?.ticketRewardedWorkOrderId ?
                                <CmDocument pageId='PAGE_COLUMN_CONFIG_TICKET_REWARDED_WORK_ORDER' pageKey={res?.ticketRewardedWorkOrderId ?? ''} />
                                : null
                        )
                    )
                }

                {tabIndex == 3 &&
                    (
                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                            res?.ticketRewardedWorkOrderId ?
                                <CmActivity pageId={"PAGE_COLUMN_CONFIG_TICKET_REWARDED_WORK_ORDER"} pageKey={res?.ticketRewardedWorkOrderId ?? ''} />
                                : null
                        )

                    )
                }
            </VStack >

            < SystemApprovalListPopup
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                title={t('lottery.resend')}
                description={t('lottery.pleaseTryAgainLater')}
                cancelText={t('lottery.close')}
                onRequestIdReceived={async (requestId: string) => {
                    console.log("Received Request ID:", requestId);
                    if (requestId) {
                        // await  getPrizeStructure();
                        await handleUpdateWorkflow(requestId);
                    }
                }}
                processTypeId={'PAGE_COLUMN_CONFIG_TICKET_REWARDED_WORK_ORDER'} />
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
            <AlertDialog isOpen={isRecall} onClose={() => setIsRecall(false)}>
                <AlertDialogBackdrop />
                <AlertDialogContent className="p-4">
                    <AlertDialogHeader>
                        <Heading>{t('lottery.recallRequest')}</Heading>
                        <AlertDialogCloseButton>
                            <Icon as={CloseIcon} />
                        </AlertDialogCloseButton>
                    </AlertDialogHeader>
                    <AlertDialogBody className="" contentContainerClassName="">
                        <Text className="mb-6">{t('lottery.doYouWantToSaveChange')}</Text>
                    </AlertDialogBody>
                    <AlertDialogFooter>
                        <Button variant="outline" action="secondary" onPress={() => setIsRecall(false)}>
                            <ButtonText>{t('lottery.cancel')}</ButtonText>
                        </Button>
                        <Button action="negative" onPress={() => handleRecall()}>
                            <ButtonText className="text-white">{t('lottery.save')}</ButtonText>
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </View >

    );

};
const WinningPrizeItem = ({ ticket, index, }: { ticket: TicketRewardedWorkOrderDetailItemRes, index: number }) => {
    return (
        <VStack className="gap-3 py-4">
            <HStack className="justify-between ">
                <VStack className="gap-2">
                    <Text className="text-md font-medium text-typography-900">
                        {ticket.ticketRewardedWorkOrderId}
                    </Text>
                    <Text className="text-md">
                        {ticket.agencyName}
                    </Text>
                </VStack>
                <VStack className="gap-2 items-end">
                    <Text className="text-md font-medium text-typography-900">
                        {ticket.createdByUserFullName}
                    </Text>
                    <Text className="text-md">
                        {new Date(ticket?.performDate!).toLocaleDateString('vi-VN')}
                    </Text>
                </VStack>
            </HStack>
            <HStack className="justify-between ">
                <VStack className="gap-2">
                    <Text className="text-md font-medium text-typography-900">
                        {t('lottery.amountHasChecked')}
                    </Text>
                    <Text className="text-md ">
                        {new Intl.NumberFormat('de-DE').format(ticket.totalCheckedTicketCount ?? 0)}
                    </Text>
                </VStack>
                <VStack className="gap-2 items-end">
                    <Text className="text-md font-medium text-typography-900">
                        {t('lottery.redundant')}
                    </Text>
                    <Text className="text-md text-green-500" >
                        {new Intl.NumberFormat('de-DE').format(ticket.spareTicketCount ?? 0)}

                    </Text>
                </VStack>
            </HStack>
            <HStack className="justify-between">
                <VStack className="gap-2">
                    <Text className="text-md font-medium text-typography-900">
                        {t('lottery.lack')}
                    </Text>
                    <Text className="text-md text-red-500">
                        {new Intl.NumberFormat('de-DE').format(ticket.missingTicketCount ?? 0)}
                    </Text>
                </VStack>
                <VStack className="gap-2 items-end">
                    <Text className="text-md font-medium text-typography-900">
                        {t('lottery.failQuantity')}
                    </Text>
                    <Text className="text-md">
                        {new Intl.NumberFormat('de-DE').format(ticket.defectiveQuantity ?? 0)}

                    </Text>
                </VStack>
            </HStack>
            <VStack className="gap-2 items-end">
                <Text className="text-md font-medium text-typography-900">
                    {t('lottery.amountReceived')}
                </Text>
                <Text className="text-md">
                    {new Intl.NumberFormat('de-DE').format(ticket.totalTicketQuantity ?? 0)}

                </Text>
            </VStack>
        </VStack>
    );
};
export default DetailTicketRewardWordOrderScreen;
