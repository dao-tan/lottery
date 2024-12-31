import {
    Text,
    VStack,
    ScrollView,
    Box,
    HStack,
    View,
    Divider,
    Icon,
    Pressable,
    TrashIcon,
    Toast,
    ToastTitle,
    useToast
} from "../../components/ui";

import moment from "moment/moment";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, RefreshControl } from "react-native";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { RouteProp, useNavigation } from "@react-navigation/native";
import { useTicketRewardOrder } from "../../hooks/domain/ticket-reward-order/use-ticket-reward-order";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import { Edit, PrinterIcon, SendIcon } from "lucide-react-native";
import { StackNavigationProp } from "@react-navigation/stack";
import { TicketRewardedOrderDetailRes, TicketRewardedOrderReq, TicketRewardedOrderRes } from "../../hooks/domain/ticket-reward-order/types";
import Refresh from "../../components/ui/error/error";
import SystemApprovalListPopup from "../../components/system/system-approval-list/popup-approval-list";
import { CmDocument } from "../../components/system/document/document";
import { CmActivity } from "../../components/system/activity/activity";
import * as SunmiPrinterLibrary from './../../../src/index'
import { sampleImageBase64 } from "../../common/util/util";
import { doReadNumber, ReadingConfig } from "../../common/read-vietnamese-number";
import CmProcess from "../../components/system/system-approval-list/cm-process";


const DetailTicketRewardOrderAgencyScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailTicketRewardOrderScreen> }) => {
    const { useTicketRewardOrderByIdQuery } = useTicketRewardOrder();
    const { data: res, isLoading, isError, refetch } = useTicketRewardOrderByIdQuery(route.params.id);
    const Tab = createMaterialTopTabNavigator();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { useTickerRewardOrderUpdateMutation } = useTicketRewardOrder();
    const { mutateAsync } = useTickerRewardOrderUpdateMutation();
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);
    const [isRecall, setIsRecall] = React.useState(false);

    const navigateToEdit = (id: string) => {
        if (res?.customerTypeId == "AGENCY") {
            navigation.navigate(Paths.CreateTicketRewardOrderAgencyScreen, { action: Actions.Edit, id: id });

        } else {
            navigation.navigate(Paths.CreateTicketRewardOrderScreen, { action: Actions.Edit, id: id });

        }
    };
    const [refreshing, setRefreshing] = React.useState(false);

    useEffect(() => {
        if (route.params.id) {
            refetch();
        }
    }, [route.params.id, refetch]);

    const handleUpdate = async (requestId?: string) => {
        const prizeStructureUpdateReq = res as TicketRewardedOrderReq;
        prizeStructureUpdateReq.requestId = requestId;
        console.log(prizeStructureUpdateReq);
        if (!prizeStructureUpdateReq.ticketRewardedOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await mutateAsync({ id: prizeStructureUpdateReq.ticketRewardedOrderId!, body: prizeStructureUpdateReq });
            setIsDialogOpen(false);
        } catch (e) {
            alert('Lỗi khởi tạo quy trình duyệt, vui lòng thử lại sau');
            console.log(e);
        }
    }
    const handleDelete = async () => {
        const prizeStructureUpdateReq = res as TicketRewardedOrderReq;
        prizeStructureUpdateReq.isUsed = false;
        if (!prizeStructureUpdateReq.ticketRewardedOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await mutateAsync({ id: prizeStructureUpdateReq.ticketRewardedOrderId!, body: prizeStructureUpdateReq });
        console.log('jjjj');

        navigation.goBack();
    }
    const handleUpdateStatus = async (status: string) => {
        const prizeStructureUpdateReq = res as TicketRewardedOrderReq;
        prizeStructureUpdateReq.statusId = status ?? 'TICKET_REWARD_ORDER_STATUS_NEW';
        console.log(prizeStructureUpdateReq);
        if (!prizeStructureUpdateReq.ticketRewardedOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await mutateAsync({ id: prizeStructureUpdateReq.ticketRewardedOrderId!, body: prizeStructureUpdateReq });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Lỗi khởi tạo quy trình duyệt, vui lòng thử lại sau');
            console.log(e);
        }
    }
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    const toast = useToast()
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
    const handleTotalQuantity = (ticketRewardedOrderDetails: TicketRewardedOrderDetailRes[]) => {
        return ticketRewardedOrderDetails.reduce((sum, item) => sum + (item.ticketQuantity || 0), 0);
    };
    const onPressPrintTable = useCallback(async (res: TicketRewardedOrderRes) => {
        try {
            setIsLoadingPrint(true);
            await onPressPrepare();
            // Print the image (center-aligned)
            SunmiPrinterLibrary.setAlignment('center');
            SunmiPrinterLibrary.printImage(sampleImageBase64, 100, 'grayscale');
            SunmiPrinterLibrary.lineWrap(1);
            SunmiPrinterLibrary.setTextStyle('bold', true);
            SunmiPrinterLibrary.printText('Công ty XSKT Bình Phước\n');
            SunmiPrinterLibrary.setTextStyle('bold', true);
            await SunmiPrinterLibrary.printHR('line')
            SunmiPrinterLibrary.printText('BẢNG KÊ VÉ TRÚNG');
            await SunmiPrinterLibrary.printHR('line')
            SunmiPrinterLibrary.setFontSize(25);
            SunmiPrinterLibrary.setTextStyle('bold', false);
            const widths = [30, 27]
            SunmiPrinterLibrary.printColumnsString(
                ['Mã bảng kê:', res?.ticketRewardedOrderId ?? '',],
                widths,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['Ngày bảng kê:', !res?.ticketRewardedOrderDate ? '' : new Date(res?.ticketRewardedOrderDate!).toLocaleDateString('vi-VN'),],
                widths,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['Mệnh giá:', res?.ticketTypePriceName ?? '',],
                widths,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['Khách hàng:', res?.businessAgencyName ? res.businessAgencyName.toString() : res.customerName?.toString() ?? '',],
                widths,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['Người giao:', res?.businessAgencyMemberName ?? '_',],
                widths,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.setFontSize(23);
            SunmiPrinterLibrary.setTextStyle('bold', true);
            SunmiPrinterLibrary.printColumnsString(
                ['Số lượng(vé):', new Intl.NumberFormat('vi-VN').format(handleTotalQuantity(res.ticketRewardedOrderDetails))],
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
            // Tổng cộng
            SunmiPrinterLibrary.lineWrap(1)
            SunmiPrinterLibrary.printQRCode(res?.ticketRewardedOrderId ?? '', 8, 'middle')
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
    const printTable = useCallback(async (res: TicketRewardedOrderRes) => {
        try {
            setIsLoadingPrint(true);
            await onPressPrepare();
            const config = new ReadingConfig()
            config.unit = ['đồng']
            const result = doReadNumber(config, res?.totalAmount?.toString() ?? '0')
            // Print the image (center-aligned)
            SunmiPrinterLibrary.setAlignment('center');
            SunmiPrinterLibrary.printImage(sampleImageBase64, 100, 'grayscale');
            SunmiPrinterLibrary.lineWrap(1);
            SunmiPrinterLibrary.setTextStyle('bold', true);
            SunmiPrinterLibrary.printText('Công ty XSKT Bình Phước\n');
            SunmiPrinterLibrary.setTextStyle('bold', true);
            SunmiPrinterLibrary.printText('BẢNG KÊ VÉ XỔ SỐ\nTRUYỀN THỐNG TRÚNG THƯỞNG');
            SunmiPrinterLibrary.lineWrap(1);
            SunmiPrinterLibrary.setFontSize(25);
            SunmiPrinterLibrary.setTextStyle('bold', false);
            const widthsInforQrCode = [30, 27]
            SunmiPrinterLibrary.printColumnsString(
                ['Mã bảng kê:', res?.ticketRewardedOrderId ?? '',],
                widthsInforQrCode,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['Ngày bảng kê:', !res?.ticketRewardedOrderDate ? '' : new Date(res?.ticketRewardedOrderDate!).toLocaleDateString('vi-VN'),],
                widthsInforQrCode,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['Mệnh giá:', res?.ticketTypePriceName ?? '',],
                widthsInforQrCode,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['Khách hàng:', res?.businessAgencyName ? res.businessAgencyName.toString() : res.customerName?.toString() ?? '',],
                widthsInforQrCode,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['Người giao:', res?.businessAgencyMemberName ?? '_',],
                widthsInforQrCode,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['Số lượng(vé):', new Intl.NumberFormat('vi-VN').format(handleTotalQuantity(res.ticketRewardedOrderDetails))],
                widthsInforQrCode,
                ['left', 'right']
            )
            SunmiPrinterLibrary.lineWrap(1);
            SunmiPrinterLibrary.setFontSize(23);
            SunmiPrinterLibrary.setTextStyle('bold', true);
            const widths = [6, 15, 10, 10]
            SunmiPrinterLibrary.printColumnsString(
                ['STT', 'Giải(đồng)', 'SL', 'Tổng'],
                widths,
                ['center', 'center', 'center', 'center'],
            )
            SunmiPrinterLibrary.setTextStyle('bold', false);
            await SunmiPrinterLibrary.printHR('line')
            for (const [index, ticket] of res.ticketRewardedOrderDetails.entries()) {
                SunmiPrinterLibrary.printColumnsString(
                    [(index + 1).toString(), new Intl.NumberFormat('vi-VN').format(ticket.prizePrice ?? 0), new Intl.NumberFormat('vi-VN').format(ticket.ticketQuantity ?? 0), new Intl.NumberFormat('vi-VN').format((ticket.ticketQuantity ?? 0) * (ticket.prizePrice ?? 0))],
                    widths,
                    ['center', 'left', 'left', 'left'],
                );
                await SunmiPrinterLibrary.printHR('line');
            }
            const widthsTotal = [23, 40];
            SunmiPrinterLibrary.setTextStyle('bold', true);
            SunmiPrinterLibrary.printColumnsString(
                ['Tổng tiền:', new Intl.NumberFormat('vi-VN').format(res.totalAmount ?? 0)],
                widthsTotal,
                ['left', 'right']
            )
            SunmiPrinterLibrary.setTextStyle('bold', false);
            const widthsMoneyText = [50];
            SunmiPrinterLibrary.printColumnsString(
                [result],
                widthsMoneyText,
                ['left',]
            )
            // Tổng cộng
            SunmiPrinterLibrary.lineWrap(1)
            SunmiPrinterLibrary.printQRCode(res?.ticketRewardedOrderId ?? '', 8, 'middle')
            await SunmiPrinterLibrary.printHR('line');
            const widthsBottom = [30, 27];
            SunmiPrinterLibrary.printColumnsString(
                [
                    moment().format('DD/MM/yyyy'), moment().format('HH:mm')],
                widthsBottom,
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
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-3">
                <Box className="md:hidden">
                    <MobileHeader
                        title={t('lottery.ticketRewardOrderDetail')}
                        rightComponent={
                            res?.statusId === "TICKET_REWARD_ORDER_STATUS_APPROVED" || res?.statusId === "TICKET_REWARD_ORDER_STATUS_DONE"
                                ? null
                                :
                                res?.ticketRewardedOrderId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res?.ticketRewardedOrderId!)}>
                                        <Icon as={Edit} className="text-blue-500" size='xl' />
                                    </Pressable>
                                ) : null
                        }
                    />

                </Box>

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
                                                                handleUpdateStatus('TICKET_REWARD_ORDER_STATUS_APPROVED');
                                                                return;
                                                            }
                                                            if (value == 'RETURN') {
                                                                handleUpdateStatus('TICKET_REWARD_ORDER_STATUS_NEW');
                                                                return;
                                                            }
                                                            console.log(value, 'QUY TRINH');

                                                        }} /> : null} */}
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
                                                            {res?.ticketRewardedOrderId}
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
                                                            {res?.ticketRewardedOrderDate ? new Date(res?.ticketRewardedOrderDate!).toLocaleDateString('vi-VN') : null}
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
                                                            {res?.ticketTypePriceName ?? '_'}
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
                                                                // className="border border-border-300 rounded-lg bg-primary-500 py-2 px-5"
                                                                className={`border border-border-300 rounded-lg  py-2 px-5 ${res?.statusId === 'TICKET_REWARD_ORDER_STATUS_NEW'
                                                                    ? "bg-primary-500" : res?.statusId === 'TICKET_REWARD_ORDER_STATUS_APPROVED' ? "bg-cyan-700" : res?.statusId === 'TICKET_REWARD_ORDER_STATUS_DONE' ? "bg-green-600"
                                                                        : ""
                                                                    }`}
                                                            >
                                                                <Text className='text-typography-0'>
                                                                    {res?.statusName ?? '_'}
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
                                                            {t('lottery.customer')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1}
                                                            ellipsizeMode="tail"
                                                        >
                                                            {res?.businessAgencyName || res?.customerName}
                                                        </Text>
                                                    </VStack>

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
                                                            {res?.createdUserName || ''}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                <HStack className="gap-3">
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {res?.customerTypeId == "AGENCY" ? t('lottery.deliver') : t('lottery.identityNumber')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {
                                                                res?.customerTypeId == "AGENCY" ?
                                                                    res?.businessAgencyMemberName ?? '_' : res?.citizenIdNumber}
                                                        </Text>
                                                    </VStack>

                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.unitReceiveBy')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1}
                                                            ellipsizeMode="tail"
                                                        >
                                                            {res?.receivedUserDepartmentName || ''}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                <VStack className="gap-3">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.paymentOrder')}
                                                    </Text>
                                                    {res?.paymentOrderId ? <Text underline={true}
                                                        numberOfLines={1}
                                                        ellipsizeMode="tail" className="text-blue-600"
                                                    >
                                                        {res?.paymentOrderId ?? '_'}
                                                    </Text> : <Text>_</Text>}
                                                </VStack>
                                                <VStack className="gap-3">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.transferRequest')}
                                                    </Text>
                                                    {res?.bankTransferRequestOrderId ? <Text
                                                        numberOfLines={1}
                                                        ellipsizeMode="tail" className="text-blue-600" underline={true}
                                                    >
                                                        {res?.bankTransferRequestOrderId ?? '_'}
                                                    </Text> : <Text>_</Text>}
                                                </VStack>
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
                                            <View className="pt-4  bg-white border-t border-border-300">
                                                {
                                                    <HStack className="justify-evenly items-center">
                                                        {/* Nút Delete */}
                                                        {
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
                                                        }
                                                        {
                                                            res?.statusId === "TICKET_REWARD_ORDER_STATUS_APPROVED" || res?.statusId === "TICKET_REWARD_ORDER_STATUS_DONE"
                                                                ? null
                                                                : (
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
                                                        {/* {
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
                                                                    res.statusId != "TICKET_REWARD_ORDER_STATUS_DONE" ?
                                                                        <VStack className="gap-2 items-center">
                                                                            <Pressable onPress={() => handleUpdate()}>
                                                                                <Icon as={SendIcon} className="text-gray-600" size='xl' />
                                                                            </Pressable>
                                                                            <Text>
                                                                                {t('lottery.recallRequest')}
                                                                            </Text>
                                                                        </VStack> : null

                                                                )
                                                        } */}
                                                    </HStack>


                                                }
                                            </View>
                                        }
                                    </VStack>
                                )}

                            </VStack>
                        )
                        }
                    />
                    < Tab.Screen
                        name={t('lottery.winningPrize')}
                        children={() => (
                            <VStack className="flex-1 gap-3">
                                <ScrollView className="flex-1" refreshControl={
                                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                }>
                                    <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between m-3" space="sm">
                                        <Text className="text-slate-800 font-medium text-lg">
                                            {t('lottery.winningPrize')} ({t("lottery.vnd")})
                                        </Text>
                                        <Divider />
                                        {res?.ticketRewardedOrderDetails.map((ticket, index) => (
                                            <React.Fragment key={index}>
                                                <WinningPrizeItem ticket={ticket} index={index} />
                                                <Divider />
                                            </React.Fragment>
                                        ))}
                                    </VStack>
                                </ScrollView>
                                <HStack className="text-lg px-4 py-4 justify-between bg-white border-t border-border-300 fixed bottom-0 left-0 right-0">
                                    <Text className="text-slate-800 font-semibold">
                                        {t('lottery.total')}
                                    </Text>
                                    <Text className="text-slate-800 text-base font-semibold">
                                        {new Intl.NumberFormat('de-DE').format(res?.totalAmount ?? 0)}
                                    </Text>
                                </HStack>
                            </VStack>
                        )}
                    />


                    < Tab.Screen
                        name={t('lottery.document')}
                        children={() => {
                            return (
                                isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                                    res?.ticketRewardedOrderId ?
                                        <CmDocument pageId='PAGE_COLUMN_CONFIG_TICKET_REWARDED_ORDER' pageKey={res?.ticketRewardedOrderId ?? ''} />
                                        : null
                                )
                            );
                        }}
                    />
                    < Tab.Screen
                        name={t('lottery.diary')}
                        children={() => {
                            return (
                                isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                                    res?.ticketRewardedOrderId ?
                                        <CmActivity pageId={"PAGE_COLUMN_CONFIG_TICKET_REWARDED_ORDER"} pageKey={res?.ticketRewardedOrderId ?? ''} />
                                        : null
                                )

                            );
                        }}
                    />
                </Tab.Navigator >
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
                        await handleUpdate(requestId);
                    }
                }}
                processTypeId={'PAGE_COLUMN_CONFIG_TICKET_REWARDED_ORDER'} />
        </View >

    );

};
const WinningPrizeItem = ({ ticket, }: { ticket: TicketRewardedOrderDetailRes, index: number }) => {
    return (
        <VStack className="gap-7 py-4">
            <HStack className="justify-between gap-4">
                <VStack className="gap-2">
                    <Text className="text-md font-medium text-typography-900">
                        {new Intl.NumberFormat('de-DE').format(ticket.prizePrice ?? 0)}
                    </Text>
                    <Text className="text-sm">
                        {ticket.ticketQuantity} {t("lottery.ticket")} X {new Intl.NumberFormat('de-DE').format(ticket.prizePrice ?? 0)}
                    </Text>
                </VStack>
                <Text className="text-slate-500 font-medium text-typography-900">
                    {new Intl.NumberFormat('de-DE').format((ticket.ticketQuantity ?? 0) * ticket.prizePrice)}
                </Text>
            </HStack>
        </VStack>
    );
};
export default DetailTicketRewardOrderAgencyScreen;
