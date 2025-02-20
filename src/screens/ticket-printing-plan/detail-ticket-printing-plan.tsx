import { t } from "i18next";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, RefreshControl } from "react-native";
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
    Heading,
    HStack,
    Icon,
    Image,
    Pressable,
    ScrollView,
    Text,
    Toast,
    ToastTitle,
    TrashIcon,
    useToast,
    View,
    VStack
} from "../../components/ui";
import MobileHeader from "../../components/ui/header/header";

import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomerSegmentedControl";
import { TicketPrintingPlanUpdateReq, TicketPrintingPlanUpdateWorkflowRequestReq } from "@/src/hooks/domain/ticket-printing-plan/types";
import { useTicketPrintingPlan } from "@/src/hooks/domain/ticket-printing-plan/useTicketPrintingPlan";
import { API_URL } from "@/src/services/instance";
import { Footer } from "@expo/html-elements";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Edit, SendIcon } from "lucide-react-native";
import moment from "moment";
import { CmActivity } from "../../components/system/activity/activity";
import { CmDocument } from "../../components/system/document/document";
import CmProcess from "../../components/system/system-approval-list/cm-process";
import SystemApprovalListPopup from "../../components/system/system-approval-list/popup-approval-list";
import Refresh from "../../components/ui/error/error";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import * as SunmiPrinterLibrary from './../../../src/index';

const DetailTicketPrintingPlanScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailTicketPrintingPlanScreen> }) => {
    const { useTicketPrintingPlanByIdQuery, useTicketPrintingPlanUpdateMutation, useUpdateWorkflowRequestMutation } = useTicketPrintingPlan();
    const { data: res, error, isLoading, isError, refetch } = useTicketPrintingPlanByIdQuery(route.params.id);

    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { mutateAsync } = useTicketPrintingPlanUpdateMutation();
    const [isRecall, setIsRecall] = React.useState(false);
    const { mutateAsync: updateProcess } = useUpdateWorkflowRequestMutation();
    const [tabIndex, setTabIndex] = React.useState(0);
    const navigateToEdit = (id: string) => {

        navigation.navigate(Paths.CreateTicketPrintingPlanScreen, { action: Actions.Edit, id: id });


    };
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);
    const [refreshing, setRefreshing] = React.useState(false);
    const toast = useToast()
    const [showActionsheet, setShowActionsheet] = React.useState(false)
    const handleClose = () => setShowActionsheet(false)
    const handleUpdateWorkflow = async (requestId?: string) => {
        const req = {
            requestId
        } as TicketPrintingPlanUpdateWorkflowRequestReq;
        if (!res?.ticketPrintingPlanId) {
            alert('Mã phiếu chưa hợp lệ');
            return;
        };

        try {
            await updateProcess({ id: res?.ticketPrintingPlanId!, request: req });
            // if (!requestId) handleUpdateStatus('TICKET_PRINTING_PLAN_STATUS_NEW');
            setIsDialogOpen(false);
            setIsRecall(false);
        } catch (e) {
            //  alert('Quy trình duyệt chưa được cập nhật');
            console.log(e);
        }
    }
    const handleDelete = async () => {
        const ticketPrintingPlanUpdateReq = res as TicketPrintingPlanUpdateReq;
        ticketPrintingPlanUpdateReq.isUsed = false;
        if (!ticketPrintingPlanUpdateReq.ticketPrintingPlanId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await mutateAsync({ id: ticketPrintingPlanUpdateReq.ticketPrintingPlanId!, body: ticketPrintingPlanUpdateReq });
        navigation.goBack();
    }
    const [isDelete, setIsDelete] = React.useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    const onPressPrepare = useCallback(async () => {
        try {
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
            const isPrepared: boolean = await SunmiPrinterLibrary.prepare()
        } catch (error) {
            console.warn(error)
            toast.show({
                placement: "top right",
                render: ({ id }) => {
                    return (
                        <Toast nativeID={id} action="error">
                            <ToastTitle>{`Vui lòng thử lại`}</ToastTitle>
                        </Toast>
                    );
                },
            });
        }
    }, [toast])
    // const onPressPrintTable = useCallback(async (res: CompanyTicketReturnOrderRes) => {
    //     try {
    //         setIsLoadingPrint(true);
    //         await onPressPrepare();
    //         SunmiPrinterLibrary.setAlignment('center');
    //         SunmiPrinterLibrary.printImage(sampleImageBase64, 100, 'grayscale');
    //         SunmiPrinterLibrary.lineWrap(1);
    //         SunmiPrinterLibrary.setTextStyle('bold', true);
    //         SunmiPrinterLibrary.printText('Công ty XSKT Bình Phước\n');
    //         SunmiPrinterLibrary.setTextStyle('bold', true);
    //         await SunmiPrinterLibrary.printHR('line')
    //         SunmiPrinterLibrary.printText('BẢNG KÊ VÉ Ế');
    //         await SunmiPrinterLibrary.printHR('line')
    //         SunmiPrinterLibrary.setFontSize(25);
    //         SunmiPrinterLibrary.setTextStyle('bold', false);
    //         // const {
    //         //     serialNumber,
    //         //     printerVersion,
    //         //     serviceVersion,
    //         //     printerModal,
    //         //     paperWidth,
    //         //     pixelWidth,
    //         // } = await SunmiPrinterLibrary.getPrinterInfo()

    //         const widths = [30, 27]
    //         SunmiPrinterLibrary.printColumnsString(
    //             ['Mã bảng kê:', res?.ticketReturnOrderId ?? '',],
    //             widths,
    //             ['left', 'right'],

    //         )
    //         SunmiPrinterLibrary.printColumnsString(
    //             ['Ngày bảng kê:', !res?.ticketReturnOrderDate ? '' : new Date(res?.ticketReturnOrderDate!).toLocaleDateString('vi-VN'),],
    //             widths,
    //             ['left', 'right'],

    //         )
    //         SunmiPrinterLibrary.printColumnsString(
    //             ['Ngày mở thưởng:', !res?.ticketPeriod.rewardDate ? '' : new Date(res?.ticketPeriod.rewardDate!).toLocaleDateString('vi-VN'),],
    //             widths,
    //             ['left', 'right'],

    //         )
    //         SunmiPrinterLibrary.printColumnsString(
    //             ['Khách hàng:', res?.agencyName ?? '',],
    //             widths,
    //             ['left', 'right'],

    //         )
    //         SunmiPrinterLibrary.printColumnsString(
    //             ['Người trả:', res?.businessAgencyMemberName ?? '',],
    //             widths,
    //             ['left', 'right'],

    //         )
    //         SunmiPrinterLibrary.printColumnsString(
    //             ['Mệnh giá:', res?.ticketPeriod.ticketTypePriceName ?? '_'],
    //             widths,
    //             ['left', 'right']
    //         )
    //         SunmiPrinterLibrary.setFontSize(23);
    //         SunmiPrinterLibrary.setTextStyle('bold', true);
    //         SunmiPrinterLibrary.printColumnsString(
    //             ['Số lượng(vé):', !res?.quantity ? '' : new Intl.NumberFormat('vi-VN').format(res.quantity ?? 0)],
    //             widths,
    //             ['left', 'right']
    //         )
    //         SunmiPrinterLibrary.printColumnsString(
    //             ['Tổng tiền(đồng):', new Intl.NumberFormat('vi-VN').format(res.totalAmount ?? 0)],
    //             widths,
    //             ['left', 'right']
    //         )
    //         SunmiPrinterLibrary.setFontSize(25);
    //         SunmiPrinterLibrary.setTextStyle('bold', false);
    //         SunmiPrinterLibrary.lineWrap(1)
    //         SunmiPrinterLibrary.printQRCode(res?.ticketReturnOrderId ?? '', 8, 'middle')
    //         await SunmiPrinterLibrary.printHR('line');
    //         SunmiPrinterLibrary.printColumnsString(
    //             [new Date(new Date().toISOString()).toLocaleDateString('vi-VN'), new Date(new Date().toISOString()).toLocaleTimeString('vi-VN', {
    //                 hour: '2-digit',
    //                 minute: '2-digit',
    //             }),],
    //             widths,
    //             ['left', 'left',],

    //         )
    //         SunmiPrinterLibrary.lineWrap(3)
    //         SunmiPrinterLibrary.cutPaper()
    //         setIsLoadingPrint(false);
    //         setIsLoadingPrint(false);
    //     } catch (error) {
    //         setIsLoadingPrint(false);
    //         console.warn(error)
    //     }
    // }, [toast])
    const handleUpdateStatus = async (status: string) => {
        const req = res as TicketPrintingPlanUpdateReq;
        req.statusId = status ?? 'TICKET_PRINTING_PLAN_STATUS_NEW';
        console.log(req);
        if (!req.ticketPrintingPlanId) {
            alert('Mã kế hoạch chưa có');
        }
        try {
            console.log(req);

            await mutateAsync({ id: req.ticketPrintingPlanId!, body: req });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Vui lòng thử lại sau');
            console.log(e);
        }
    }
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-3">
                <Box>
                    <MobileHeader
                        title={t('lottery.ticketPrintingPlanDetail')}
                        rightComponent={
                            res?.statusId === "TICKET_PRINTING_PLAN_STATUS_DONE"
                                ? null
                                :
                                res?.ticketPrintingPlanId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res.ticketPrintingPlanId)}>
                                        <Icon as={Edit} className="text-primary" size='xl' />
                                    </Pressable>
                                ) : null
                        }
                    />

                </Box>
                <CustomSegmentedControl
                    values={[t('lottery.detail'), t('lottery.rewardDateShort'), t('lottery.document'), t('lottery.diary')]}
                    selectedIndex={tabIndex}
                    onChange={
                        setTabIndex}
                />
                {tabIndex == 0 && (
                    <VStack className="flex-1">
                        {isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                            <VStack className="h-full">
                                <ScrollView refreshControl={
                                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                }>
                                    <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3" space="sm">
                                        <HStack className="justify-between">
                                            <Text className="text-slate-800 font-semibold text-lg"
                                            >
                                                {t('lottery.general')}
                                            </Text>
                                            {/* {
                                                res ?
                                                    <Pressable disabled={isLoadingPrint} onPress={() => onPressPrintTable(res!)}>
                                                        {isLoadingPrint ? (
                                                            <ActivityIndicator className="items-center" size="small" />
                                                        ) : (
                                                            <Icon as={PrinterIcon} size="xl" />
                                                        )}
                                                    </Pressable> : null
                                            } */}
                                        </HStack>
                                        <Divider />
                                        {
                                            res?.requestId != null ?
                                                <CmProcess requestId={res?.requestId!} modelChange={function (value: string): void {
                                                    if (value == 'DONE') {
                                                        handleUpdateStatus('TICKET_PRINTING_PLAN_STATUS_DONE');
                                                        return;
                                                    }
                                                    if (value == 'RETURN') {
                                                        handleUpdateStatus('TICKET_PRINTING_PLAN_STATUS_NEW');
                                                        return;
                                                    }
                                                }} /> : null}
                                        <HStack className="gap-3">
                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.planCode')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.ticketPrintingPlanId}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.planDate')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.ticketPrintingPlanDate ? new Date(res?.ticketPrintingPlanDate!).toLocaleDateString('vi-VN') : null}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-3">
                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.monthPrinting')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res.month ? moment(res.month).format('MM/YYYY') : '_'}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.status')}
                                                </Text>
                                                <HStack space="md" reversed={false} >
                                                    <Box
                                                        className={`border border-border-300 rounded-lg  py-2 px-5 ${res?.statusId === 'TICKET_PRINTING_PLAN_STATUS_NEW'
                                                            ? "bg-primary-500" : res?.statusId === 'TICKET_PRINTING_PLAN_STATUS_DONE' ? "bg-green-600"
                                                                : ""
                                                            }`}
                                                    >
                                                        <Text className='text-typography-0'>
                                                            {
                                                                res?.statusId === 'TICKET_PRINTING_PLAN_STATUS_NEW' ? t('lottery.new') : res?.statusId === 'TICKET_PRINTING_PLAN_STATUS_DONE' ? t('lottery.done') : ''
                                                            }
                                                        </Text>
                                                    </Box>
                                                </HStack>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-3">
                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.contractNumber')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.contractNumber ?? '_'}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.contractAddendumNumber')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.contractAppendixNumber ?? '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-3">
                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.vendorCode')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {res?.businessVendorId ?? '_'}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.vendorName')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {res?.businessVendorName ?? '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-3">
                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('com.itemType')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.ticketTypeName ?? '_'}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('com.parValue')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.ticketTypePriceName ?? '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-3">
                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.ticketPeriodNumber')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.ticketPeriodQuantity ? `${res.ticketPeriodQuantity} ${t('lottery.period')}` : '_'}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.totalNumberOfPrintedTicket')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {new Intl.NumberFormat('de-DE').format(res?.totalTicketQuantity ?? 0)}
                                                </Text>
                                            </VStack>
                                        </HStack>

                                        <VStack className="gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.note')}
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {res?.remark ?? '_'}
                                            </Text>
                                        </VStack>
                                    </VStack>

                                </ScrollView >

                            </VStack>
                        )}

                    </VStack>
                )}
                {tabIndex == 1 && (
                    <VStack className="flex-1">
                        {isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                            <ScrollView className="flex-1" refreshControl={
                                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                            }>
                                <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3" space="sm">
                                    <HStack className="justify-between">
                                        <Text className="text-slate-800 font-semibold text-lg"
                                        >
                                            {t('lottery.prizeOpeningDateAsPlanned')}
                                        </Text>
                                    </HStack>
                                    <Divider />
                                    <VStack className="gap-5">
                                        {res?.details.map((item, index) => {
                                            return (
                                                <VStack key={index} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                                    <Text
                                                        className="text-md"
                                                        numberOfLines={1} // Single line with ellipses
                                                        ellipsizeMode="tail"
                                                    >
                                                        {t('lottery.rewardDate')}: {new Date(item?.rewardDate!).toLocaleDateString('vi-VN')}
                                                    </Text>
                                                    <Text
                                                        className="text-md"
                                                        numberOfLines={1} // Single line with ellipses
                                                        ellipsizeMode="tail"
                                                    >
                                                        {t('lottery.ticketPeriodId')}: {item.ticketPeriodId}
                                                    </Text>
                                                    <Text
                                                        className="text-md"
                                                        numberOfLines={1} // Single line with ellipses
                                                        ellipsizeMode="tail"
                                                    >
                                                        {t('lottery.ticketDeliveryDate')}: {new Date(item?.deliveryDate!).toLocaleDateString('vi-VN')}
                                                    </Text>
                                                    {item?.sampleTicketImage && <Text
                                                        className="text-md"
                                                        numberOfLines={1} // Single line with ellipses
                                                        ellipsizeMode="tail"
                                                    >
                                                        <Image
                                                            className="w-40 h-40 object-contain"
                                                            size="xl"
                                                            source={{
                                                                uri: API_URL! + item?.sampleTicketImage,
                                                            }}
                                                            alt="image"
                                                        />
                                                    </Text>}
                                                    <Text
                                                        className="text-md"
                                                        numberOfLines={1} // Single line with ellipses
                                                        ellipsizeMode="tail"
                                                    >
                                                        {t('lottery.setOfPrintedNumber')}: {item.setOfPrintedNumberName}
                                                    </Text>
                                                    <Text
                                                        className="text-md"
                                                        numberOfLines={1} // Single line with ellipses
                                                        ellipsizeMode="tail"
                                                    >
                                                        {t('lottery.numberOfPrintingOrders')}: {new Intl.NumberFormat('de-DE').format(item.ticketQuantity ?? 0)}
                                                    </Text>
                                                    <HStack className="justify-between" space="md" reversed={false} >
                                                        <Box
                                                            className={`border border-border-300 rounded-lg  py-2 px-5 ${item.statusId === 'TICKET_PRINTING_PLAN_DETAIL_STOCK_IN_STATUS_NEW'
                                                                ? "bg-gray-700" : item.statusId === 'TICKET_PRINTING_PLAN_DETAIL_STOCK_IN_STATUS_DONE' ? "bg-green-600"
                                                                    : ""
                                                                }`}
                                                        >
                                                            <Text className='text-typography-0'>
                                                                {
                                                                    item?.statusId === 'TICKET_PRINTING_PLAN_DETAIL_STOCK_IN_STATUS_NEW' ? t('lottery.new') : item?.statusId === 'TICKET_PRINTING_PLAN_DETAIL_STOCK_IN_STATUS_DONE' ? t('lottery.done') : ''
                                                                }
                                                            </Text>
                                                        </Box>
                                                    </HStack>
                                                </VStack>
                                            );
                                        })}
                                    </VStack>
                                </VStack>
                            </ScrollView >
                        )}

                    </VStack>
                )}
                {tabIndex == 2 && (

                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.ticketPrintingPlanId ?
                            <CmDocument pageId='PAGE_COLUMN_CONFIG_TICKET_PRINTING_PLAN' pageKey={res?.ticketPrintingPlanId ?? ''} />
                            : null
                    )
                )
                }
                {tabIndex == 3 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.ticketPrintingPlanId ?
                            <CmActivity pageId={"PAGE_COLUMN_CONFIG_TICKET_PRINTING_PLAN"} pageKey={res?.ticketPrintingPlanId ?? ''} />
                            : null
                    )

                )
                }

            </VStack>
            <Footer>
                {
                    res?.statusId === "TICKET_PRINTING_PLAN_STATUS_DONE"
                        ? null
                        : <View className="pt-4  bg-white border-t border-border-300">
                            {
                                <HStack className="justify-evenly items-center">
                                    {/* Nút Delete */}
                                    {
                                        (
                                            <Pressable onPress={() => setIsDelete(true)} className=''>
                                                <VStack className="gap-2 items-center" >

                                                    <Pressable >
                                                        <Icon as={TrashIcon} className="text-red-600"
                                                            size='md' />
                                                    </Pressable>
                                                    <Text onPress={() => setIsDelete(true)} className="text-sm text-red-600">
                                                        {t('lottery.delete')}
                                                    </Text>

                                                </VStack>
                                            </Pressable>
                                        )
                                    }

                                    {/* Nút Send for Approval hoặc Recall Request */}
                                    {
                                        !res?.requestId
                                            ? (
                                                <VStack className="gap-2 items-center">
                                                    <Pressable onPress={() => setIsDialogOpen(true)}>
                                                        <Icon as={SendIcon} className="text-gray-600" size='xl' />
                                                    </Pressable>
                                                    <Text>
                                                        {t('lottery.sendForApproval')}
                                                    </Text>
                                                </VStack>
                                            )
                                            : (
                                                <VStack className="gap-2 items-center">
                                                    <Pressable onPress={() => setIsRecall(true)}>
                                                        <Icon as={SendIcon} className="text-gray-600" size='xl' />
                                                    </Pressable>
                                                    <Text>
                                                        {t('lottery.recallRequest')}
                                                    </Text>
                                                </VStack>
                                            )
                                    }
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
                        await handleUpdateWorkflow(requestId);
                    }
                }}
                processTypeId={'PAGE_COLUMN_CONFIG_TICKET_PRINTING_PLAN'} />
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
                        <Button action="negative" onPress={() => handleUpdateWorkflow()}>
                            <ButtonText className="text-white">{t('lottery.save')}</ButtonText>
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            <AlertDialog isOpen={isDelete} onClose={() => setIsDelete(false)}>
                <AlertDialogBackdrop />
                <AlertDialogContent className="p-4">
                    <AlertDialogHeader>
                        <Heading>{t('lottery.deleteRecord')}</Heading>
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
                        <Button action="negative" onPress={() => handleDelete()}>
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

export default DetailTicketPrintingPlanScreen;