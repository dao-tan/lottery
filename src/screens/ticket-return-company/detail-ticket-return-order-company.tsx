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
    ArrowRightIcon,
    Pressable,
    Button,
    ButtonText,
    TrashIcon,
    useToast,
    Toast,
    ToastTitle,
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogBody,
    AlertDialogCloseButton,
    AlertDialogContent,
    AlertDialogFooter,
    AlertDialogHeader,
    CloseIcon,
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    ActionsheetItem,
    ActionsheetItemText
} from "../../components/ui";

import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl } from "react-native";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { RouteProp, useNavigation } from "@react-navigation/native";
import { useTicketRewardOrder } from "../../hooks/domain/ticket-reward-order/use-ticket-reward-order";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import { Edit, PrinterIcon, SendHorizonalIcon, SendIcon } from "lucide-react-native";
import { StackNavigationProp } from "@react-navigation/stack";
import { TicketRewardedOrderDetailReq, TicketRewardedOrderDetailRes, TicketRewardedOrderReq } from "../../hooks/domain/ticket-reward-order/types";
import CmProcess from "../../components/system/system-approval-list/cm-process";
import Refresh from "../../components/ui/error/error";
import SystemApprovalListPopup from "../../components/system/system-approval-list/popup-approval-list";
import { CmDocument } from "../../components/system/document/document";
import { CmActivity } from "../../components/system/activity/activity";
import { useTicketReturnOrderAgency } from "../../hooks/domain/ticket-return-order-agency/use-ticket-return-order-agency";
import { AgencyTicketReturnOrderUpdateReq } from "../../hooks/domain/ticket-return-order-agency/types";
import { CompanyTicketReturnOrderRes, CompanyTicketReturnOrderUpdateReq } from "../../hooks/domain/ticket-return-order-company/types";
import { useTicketReturnOrderCompany } from "../../hooks/domain/ticket-return-order-company/use-ticket-return-order-company";
import * as SunmiPrinterLibrary from './../../../src/index'
import { PaymentOrderUpdateWorkflowRequestReq } from "../../hooks/domain/paymen-order/types";
import { sampleImageBase64 } from "../../common/util/util";


const DetailTicketReturnOrderCompanyScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailTicketRewardOrderScreen> }) => {
    const { useTicketReturnOrderCompanyByIdQuery, useTickerReturnOrderCompanyUpdateMutation, useUpdateWorkflowRequestCompanyMutation } = useTicketReturnOrderCompany();
    const { data: res, error, isLoading, isError, refetch } = useTicketReturnOrderCompanyByIdQuery(route.params.id);
    const Tab = createMaterialTopTabNavigator();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { mutateAsync } = useTickerReturnOrderCompanyUpdateMutation();
    const [isRecall, setIsRecall] = React.useState(false);
    const { mutateAsync: updateProcess } = useUpdateWorkflowRequestCompanyMutation();

    const navigateToEdit = (id: string) => {

        navigation.navigate(Paths.CreateTicketReturnOrderCompanyScreen, { action: Actions.Edit, id: id });


    };
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);
    const [refreshing, setRefreshing] = React.useState(false);
    const toast = useToast()
    const [showActionsheet, setShowActionsheet] = React.useState(false)
    const handleClose = () => setShowActionsheet(false)
    const handleUpdateWorkflow = async (requestId?: string) => {
        const req = {
            requestId
        } as PaymentOrderUpdateWorkflowRequestReq;
        if (!res?.ticketReturnOrderId) {
            alert('Mã phiếu chưa hợp lệ');
            return;
        };

        try {
            await updateProcess({ id: res?.ticketReturnOrderId!, request: req });
            if (!requestId) handleUpdateStatus('TICKET_RETURN_ORDERS_STATUS_NEW');
            setIsDialogOpen(false);
            setIsRecall(false);
        } catch (e) {
            //  alert('Quy trình duyệt chưa được cập nhật');
            console.log(e);
        }
    }
    const handleDelete = async () => {
        const agencyTicketReturnOrderUpdateReq = res as CompanyTicketReturnOrderUpdateReq;
        agencyTicketReturnOrderUpdateReq.isUsed = false;
        if (!agencyTicketReturnOrderUpdateReq.ticketReturnOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await mutateAsync({ id: agencyTicketReturnOrderUpdateReq.ticketReturnOrderId!, body: agencyTicketReturnOrderUpdateReq });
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
            // console.log(`isPrepared is ${isPrepared}`)
            // const {
            //     serialNumber,
            //     printerVersion,
            //     serviceVersion,
            //     printerModal,
            //     paperWidth,
            //     pixelWidth,
            // } = await SunmiPrinterLibrary.getPrinterInfo()
            // console.log(`serialNumber is ${serialNumber}`)
            // console.log(`printerVersion is ${printerVersion}`)
            // console.log(`serviceVersion is ${serviceVersion}`)
            // console.log(`printerModal is ${printerModal}`)
            // console.log(`paperWidth is ${paperWidth}`)
            // console.log(`pixelWidth is ${pixelWidth}`)

            // const printedLength = await SunmiPrinterLibrary.getPrintedLength()
            // console.log(`printedLength is ${printedLength}`)

            // const { value, description } = await SunmiPrinterLibrary.getPrinterState()
            // console.log(`getPrinterState is (${value}, ${description}).`)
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
    const onPressPrintTable = useCallback(async (res: CompanyTicketReturnOrderRes) => {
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
            SunmiPrinterLibrary.printText('BẢNG KÊ VÉ Ế');
            await SunmiPrinterLibrary.printHR('line')
            SunmiPrinterLibrary.setFontSize(25);
            SunmiPrinterLibrary.setTextStyle('bold', false);
            // const {
            //     serialNumber,
            //     printerVersion,
            //     serviceVersion,
            //     printerModal,
            //     paperWidth,
            //     pixelWidth,
            // } = await SunmiPrinterLibrary.getPrinterInfo()

            const widths = [30, 27]
            SunmiPrinterLibrary.printColumnsString(
                ['Mã bảng kê:', res?.ticketReturnOrderId ?? '',],
                widths,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['Ngày bảng kê:', !res?.ticketReturnOrderDate ? '' : new Date(res?.ticketReturnOrderDate!).toLocaleDateString('vi-VN'),],
                widths,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['Ngày mở thưởng:', !res?.ticketPeriod.rewardDate ? '' : new Date(res?.ticketPeriod.rewardDate!).toLocaleDateString('vi-VN'),],
                widths,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['Khách hàng:', res?.agencyName ?? '',],
                widths,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['Người trả:', res?.businessAgencyMemberName ?? '',],
                widths,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['Mệnh giá:', res?.ticketPeriod.ticketTypePriceName ?? '_'],
                widths,
                ['left', 'right']
            )
            SunmiPrinterLibrary.setFontSize(23);
            SunmiPrinterLibrary.setTextStyle('bold', true);
            SunmiPrinterLibrary.printColumnsString(
                ['Số lượng(vé):', !res?.quantity ? '' : new Intl.NumberFormat('vi-VN').format(res.quantity ?? 0)],
                widths,
                ['left', 'right']
            )
            SunmiPrinterLibrary.printColumnsString(
                ['Tổng tiền(đồng):', new Intl.NumberFormat('vi-VN').format(res.totalAmount ?? 0)],
                widths,
                ['left', 'right']
            )
            SunmiPrinterLibrary.setFontSize(25);
            SunmiPrinterLibrary.setTextStyle('bold', false);
            SunmiPrinterLibrary.lineWrap(1)
            SunmiPrinterLibrary.printQRCode(res?.ticketReturnOrderId ?? '', 8, 'middle')
            await SunmiPrinterLibrary.printHR('line');
            SunmiPrinterLibrary.printColumnsString(
                [new Date(new Date().toISOString()).toLocaleDateString('vi-VN'), new Date(new Date().toISOString()).toLocaleTimeString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit',
                }),],
                widths,
                ['left', 'left',],

            )
            SunmiPrinterLibrary.lineWrap(3)
            SunmiPrinterLibrary.cutPaper()
            setIsLoadingPrint(false);
            setIsLoadingPrint(false);
        } catch (error) {
            setIsLoadingPrint(false);
            console.warn(error)
        }
    }, [toast])
    const handleUpdateStatus = async (status: string) => {
        const req = res as CompanyTicketReturnOrderUpdateReq;
        req.statusId = status ?? 'TICKET_RETURN_ORDERS_STATUS_NEW';
        console.log(req);
        if (!req.ticketReturnOrderId) {
            alert('Mã bảng kê chưa có');
        }
        try {
            console.log(req);

            await mutateAsync({ id: req.ticketReturnOrderId!, body: req });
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
                {/* <Box className="md:hidden">
                    <MobileHeader
                        title={t('lottery.ticketReturnOrderDetail')}
                        rightComponent={
                            res?.statusId === "TICKET_RETURN_ORDERS_STATUS_DONE"
                                ? null
                                :
                                res?.ticketReturnOrderId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res.ticketReturnOrderId)}>
                                        <Icon as={Edit} className="text-blue-500" size='xl' />
                                    </Pressable>
                                ) : null
                        }
                    />

                </Box> */}

                <Tab.Navigator
                    screenOptions={{
                        tabBarActiveTintColor: '#2563eb',
                        tabBarInactiveTintColor: 'gray',
                        tabBarIndicatorStyle: { backgroundColor: '#2563eb' },
                        tabBarLabelStyle: { fontSize: 14 },
                        tabBarStyle: { backgroundColor: '#f8f8f8' },
                    }}
                >
                    <Tab.Screen
                        name={t('lottery.detail')}
                        children={() => (
                            <VStack>
                                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                                    <VStack className="h-full">
                                        <ScrollView className="flex-1" refreshControl={
                                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                        }>
                                            <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3" space="sm">
                                                <HStack className="justify-between">
                                                    <Text className="text-slate-800 font-semibold text-lg"
                                                    >
                                                        {t('lottery.general')}
                                                    </Text>
                                                    {
                                                        res ?
                                                            <Pressable disabled={isLoadingPrint} onPress={() => onPressPrintTable(res!)}>
                                                                {isLoadingPrint ? (
                                                                    <ActivityIndicator className="items-center" size="small" />
                                                                ) : (
                                                                    <Icon as={PrinterIcon} size="xl" />
                                                                )}
                                                            </Pressable> : null
                                                    }
                                                </HStack>
                                                <Divider />
                                                {
                                                    res?.requestId != null ?
                                                        <CmProcess requestId={res?.requestId!} modelChange={function (value: string): void {
                                                            if (value == 'DONE') {
                                                                handleUpdateStatus('TICKET_RETURN_ORDERS_STATUS_DONE');
                                                                return;
                                                            }
                                                            if (value == 'RETURN') {
                                                                handleUpdateStatus('TICKET_RETURN_ORDERS_STATUS_NEW');
                                                                return;
                                                            }
                                                            console.log(value, 'QUY TRINH');

                                                        }} /> : null}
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
                                                            {res?.ticketReturnOrderId}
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
                                                            {res?.ticketReturnOrderDate ? new Date(res?.ticketReturnOrderDate!).toLocaleDateString('vi-VN') : null}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                <HStack className="gap-3">
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.ticketPeriod')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.ticketPeriod.ticketPeriodId ?? '_'}
                                                        </Text>
                                                    </VStack>

                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.rewardDate')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.ticketPeriod.rewardDate ? new Date(res?.ticketPeriod.rewardDate!).toLocaleDateString('vi-VN') : null}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                <HStack className="gap-3">
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.faceValue')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.ticketPeriod.ticketTypePriceName ?? '_'}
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
                                                                className={`border border-border-300 rounded-lg  py-2 px-5 ${res?.statusId === 'TICKET_RETURN_ORDERS_STATUS_NEW'
                                                                    ? "bg-primary-500" : res?.statusId === 'TICKET_RETURN_ORDERS_STATUS_DONE' ? "bg-green-600"
                                                                        : ""
                                                                    }`}
                                                            >
                                                                <Text className='text-typography-0'>
                                                                    {
                                                                        res?.statusId === 'TICKET_RETURN_ORDERS_STATUS_NEW' ? t('lottery.new') : res?.statusId === 'TICKET_RETURN_ORDERS_STATUS_DONE' ? t('lottery.done') : ''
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
                                                            {t('lottery.qtyByAgency')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" className="text-blue-600 text-base"
                                                        >
                                                            {new Intl.NumberFormat('de-DE').format(res?.quantity ?? 0)}
                                                        </Text>
                                                    </VStack>

                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.intoMoney')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1}
                                                            ellipsizeMode="tail"
                                                        >
                                                            {new Intl.NumberFormat('de-DE').format(res?.totalAmount ?? 0)}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                <HStack className="gap-3">
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.customer')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.agencyName}
                                                        </Text>
                                                    </VStack>

                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.payer')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.businessAgencyMemberName ?? '_'}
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
                                                        numberOfLines={1}
                                                        ellipsizeMode="tail"
                                                    >
                                                        {res?.description ?? '_'}
                                                    </Text>
                                                </VStack>
                                            </VStack>

                                        </ScrollView >
                                        {
                                            res?.statusId === "TICKET_RETURN_ORDERS_STATUS_DONE"
                                                ? null
                                                : <View className="pt-4  bg-white border-t border-border-300">
                                                    {
                                                        <HStack className="justify-evenly items-center">
                                                            {/* Nút Delete */}
                                                            {
                                                                (
                                                                    <VStack className="gap-2 items-center">
                                                                        <Pressable onPress={() => handleDelete()}>
                                                                            <Icon as={TrashIcon} className="text-red-600" size='md' />
                                                                        </Pressable>
                                                                        <Text className="text-sm text-red-600">
                                                                            {t('lottery.delete')}
                                                                        </Text>
                                                                    </VStack>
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
                                    </VStack>
                                )}

                            </VStack>
                        )}
                    />

                    <Tab.Screen
                        name={t('lottery.document')}
                        children={() => {
                            return (
                                isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                                    res?.ticketReturnOrderId ?
                                        <CmDocument pageId='PAGE_COLUMN_CONFIG_TICKET_RETURN_ORDER' pageKey={res?.ticketReturnOrderId ?? ''} />
                                        : null
                                )
                            );
                        }}
                    />
                    <Tab.Screen
                        name={t('lottery.diary')}
                        children={() => {
                            return (
                                isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                                    res?.ticketReturnOrderId ?
                                        <CmActivity pageId={"PAGE_COLUMN_CONFIG_TICKET_RETURN_ORDER"} pageKey={res?.ticketReturnOrderId ?? ''} />
                                        : null
                                )

                            );
                        }}
                    />
                </Tab.Navigator>
            </VStack>

            < SystemApprovalListPopup
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                title={t('lottery.resend')}
                description={t('lottery.pleaseTryAgainLater')}
                cancelText={t('lottery.close')}
                onRequestIdReceived={async (requestId: string) => {
                    console.log("Received Request ID:", requestId);
                    if (requestId) {
                        await handleUpdateWorkflow(requestId);
                    }
                }}
                processTypeId={'PAGE_COLUMN_CONFIG_TICKET_RETURN_ORDER'} />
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
export default DetailTicketReturnOrderCompanyScreen;
