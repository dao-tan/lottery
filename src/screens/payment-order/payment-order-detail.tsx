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
    ToastTitle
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

import * as SunmiPrinterLibrary from '../../index'
import { usePaymentOrder } from "../../hooks/domain/paymen-order/use-payment-order";
import { PaymentOrderDetailRes, PaymentOrderRes, PaymentOrderUpdateReq, PaymentOrderUpdateWorkflowRequestReq } from "../../hooks/domain/paymen-order/types";
import { sampleImageBase64 } from "../../common/util/util";

const DetailPaymentOrderScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailTicketRewardOrderScreen> }) => {
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);
    const Tab = createMaterialTopTabNavigator();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { usePaymentOrderByIdQuery, useUpdatePaymentMutation, useUpdateWorkflowRequestMutation } = usePaymentOrder();
    const { data: res, error, isLoading, isError, refetch } = usePaymentOrderByIdQuery(route.params.id);
    const { mutateAsync } = useUpdatePaymentMutation();
    const { mutateAsync: updateProcess } = useUpdateWorkflowRequestMutation();

    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.CreatePaymentOrderScreen, { action: Actions.Edit, id: id });
    };
    const toast = useToast()
    const [refreshing, setRefreshing] = React.useState(false);
    const [isDelete, setIsDelete] = React.useState(false);
    const [isRecall, setIsRecall] = React.useState(false);

    const incomeTotalIds = ['TOTAL_INCOME', 'RECEIVABLE', 'ACTUAL_CASH_RECEIVE', 'BANK_TRANSFERRED', 'REMAINING_DEBT'];
    const expenditureTotalIds = ['BONUS_PAYMENT', 'TOTAL_EXPENDITURE', 'PAYABLE', 'ACTUAL_CASH_PAY', 'BANK_TRANSFER_REQUEST_ODER'];

    const sortOrderIncome = [
        'TOTAL_INCOME',
        'RECEIVABLE',
        'ACTUAL_CASH_RECEIVE',
        'BANK_TRANSFERRED',
        'REMAINING_DEBT'
    ];

    const sortOrderExpenditures = [
        'BONUS_PAYMENT',
        'TOTAL_EXPENDITURE',
        'PAYABLE',
        'ACTUAL_CASH_PAY',
        'BANK_TRANSFERRED',
        'BANK_TRANSFER_REQUEST_ODER'
    ];
    const handleUpdateWorkflow = async (requestId?: string) => {
        const req = {
            requestId
        } as PaymentOrderUpdateWorkflowRequestReq;
        if (!res?.paymentOrderId) {
            alert('Mã phiếu chưa hợp lệ');
            return;
        };
        console.log(res?.paymentOrderId);

        try {
            await updateProcess({ id: res?.paymentOrderId!, request: req });
            setIsDialogOpen(false);
        } catch (e) {
            alert('Quy trình duyệt chưa được cập nhật');
            console.log(e);
        }
    }
    const handleRecall = async () => {
        const req = res as PaymentOrderUpdateReq;
        req.requestId = null;
        req.statusId = 'PAYMENT_ORDER_STATUS_NEW';
        console.log(req);
        if (!req.paymentOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await mutateAsync({ id: req.paymentOrderId!, req: req });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Vui lòng thử lại sau');
            console.log(e);
        }
    }
    const handleUpdateStatus = async (status: string) => {
        const req = res as PaymentOrderUpdateReq;
        req.statusId = status ?? 'PAYMENT_ORDER_STATUS_NEW';
        console.log(req);
        if (!req.paymentOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await mutateAsync({ id: req.paymentOrderId!, req: req });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Vui lòng thử lại sau');
            console.log(e);
        }
    }
    const handleDelete = async () => {
        const req = res as PaymentOrderUpdateReq;
        req.isUsed = false;
        if (!req.paymentOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await mutateAsync({ id: req.paymentOrderId!, req: req });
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
    const [incomes, setIncomes] = useState<PaymentOrderDetailRes[]>([]);
    const [expenditures, setExpenditures] = useState<PaymentOrderDetailRes[]>([]);
    useEffect(() => {
        console.log('kkk');

        if (res && res.paymentOrderDetails) {
            // Compute incomes
            const computedIncomes = res.paymentOrderDetails
                .filter(
                    (item) =>
                        incomeTotalIds.includes(item.totalIncomeExpenditureId ?? '') || // Match totalIncomeExpenditureId
                        (item.incomeExpenditure?.typeId === 'INCOME' && !item.totalIncomeExpenditureId) // Match incomeExpenditure.typeId
                )
                .sort(
                    (a, b) =>
                        Number(a.incomeExpenditure?.displayOrder || 0) -
                        Number(b.incomeExpenditure?.displayOrder || 0)
                )
                .sort(
                    (a, b) =>
                        sortOrderIncome.indexOf(a.totalIncomeExpenditureId ?? '') - sortOrderIncome.indexOf(b.totalIncomeExpenditureId ?? "")
                );

            setIncomes(computedIncomes);

            // Compute expenditures
            const computedExpenditures = res.paymentOrderDetails
                .filter(
                    (item) =>
                        expenditureTotalIds.includes(item.totalIncomeExpenditureId ?? '') || // Match totalIncomeExpenditureId
                        (item.incomeExpenditure?.typeId === 'EXPENDITURE' && !item.totalIncomeExpenditureId) // Match incomeExpenditure.typeId
                )
                .sort(
                    (a, b) =>
                        Number(a.incomeExpenditure?.displayOrder || 0) -
                        Number(b.incomeExpenditure?.displayOrder || 0)
                )
                .sort(
                    (a, b) =>
                        sortOrderExpenditures.indexOf(a.totalIncomeExpenditureId ?? '') - sortOrderExpenditures.indexOf(b.totalIncomeExpenditureId ?? '')
                );

            setExpenditures(computedExpenditures);
        }
    }, [res]);

    const onPressPrintTable = useCallback(async (res: PaymentOrderRes) => {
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
                ['Mã phiếu:', res?.paymentOrderId ?? '',],
                widths,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['Ngày bảng kê:', !res?.paymentOrderDate ? '' : new Date(res?.paymentOrderDate!).toLocaleDateString('vi-VN'),],
                widths,
                ['left', 'right'],

            )

            SunmiPrinterLibrary.printColumnsString(
                ['Khách hàng:', res.customerTypeId == 'AGENCY' ? res?.businessAgencyName ?? '' : res.customerName ?? '',],
                widths,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['NV ủy quyền:', res?.businessAgencyMemberName ?? '_',],
                widths,
                ['left', 'right'],

            )
            SunmiPrinterLibrary.lineWrap(1)
            SunmiPrinterLibrary.printQRCode(res?.paymentOrderId ?? '', 8, 'middle')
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
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-3">
                <Box className="md:hidden">
                    <MobileHeader
                        title={t('lottery.paymentOrderDetail')}
                        rightComponent={
                            res?.statusId === "PAYMENT_ORDER_STATUS_APPROVED" || res?.statusId === "PAYMENT_ORDER_STATUS_DONE"
                                ? null
                                :
                                res?.paymentOrderId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res?.paymentOrderId!)}>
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
                                                {
                                                    res?.requestId != null ?
                                                        <CmProcess requestId={res?.requestId!} modelChange={function (value: string): void {
                                                            if (value == 'DONE') {
                                                                handleUpdateStatus('PAYMENT_ORDER_STATUS_APPROVED');
                                                                return;
                                                            }
                                                            if (value == 'RETURN') {
                                                                handleUpdateStatus('PAYMENT_ORDER_STATUS_NEW');
                                                                return;
                                                            }
                                                            console.log(value, 'QUY TRINH');

                                                        }} /> : null}
                                                <HStack className="gap-3">

                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.paymentOrder')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.paymentOrderId}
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
                                                            {new Date(res?.paymentOrderDate!).toLocaleDateString('vi-VN')}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                {/* <HStack className="gap-3">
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
                                                            {res?.businessAgencyName ?? res?.customerName}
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
                                                                className={`border border-border-300 rounded-lg  py-2 px-5 ${res?.statusId === 'PAYMENT_ORDER_STATUS_NEW'
                                                                    ? "bg-primary-500" : res?.statusId === 'PAYMENT_ORDER_STATUS_APPROVED' ? "bg-cyan-700" : res?.statusId === 'PAYMENT_ORDER_STATUS_DONE' ? "bg-green-600"
                                                                        : ""
                                                                    }`}
                                                            >
                                                                <Text className='text-typography-0'>
                                                                    {res?.statusName ?? '_'}
                                                                </Text>
                                                            </Box>
                                                        </HStack>
                                                    </VStack>
                                                </HStack> */}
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
                                                            {res?.customerTypeId == 'AGENCY' ? res.businessAgencyName : res?.customerName}
                                                        </Text>
                                                    </VStack>
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.authorizedOfficer')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {
                                                                res?.businessAgencyMemberName ?? '_'}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                <HStack className="gap-3">
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.ticketRewardOrder')}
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
                                                            {t('lottery.transferRequest')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.bankTransferRequestOrderId}
                                                        </Text>
                                                    </VStack>
                                                </HStack>

                                                <HStack className="gap-3">
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.address')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.customerTypeId == 'AGENCY' ? res.businessAgencyAddress : res?.customerAddress}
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
                                                                className={`border border-border-300 rounded-lg  py-2 px-5 ${res?.statusId === 'PAYMENT_ORDER_STATUS_NEW'
                                                                    ? "bg-primary-500" : res?.statusId === 'PAYMENT_ORDER_STATUS_APPROVED' ? "bg-cyan-700" : res?.statusId === 'PAYMENT_ORDER_STATUS_DONE' ? "bg-green-600"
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
                                                        {/* Nút Delete */}
                                                        {
                                                            res?.statusId === "PAYMENT_ORDER_STATUS_APPROVED" || res?.statusId === "PAYMENT_ORDER_STATUS_DONE"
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

                                                        {/* Nút Send for Approval hoặc Recall Request */}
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
                        name={t('lottery.incomeExpenditure')}
                        children={() => (
                            <VStack className="flex-1 gap-3">
                                <ScrollView className="flex-1" refreshControl={
                                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                }>
                                    {isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                                        <VStack>
                                            <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between m-3" space="sm">
                                                <Text className="text-slate-800 font-medium text-lg">
                                                    {t('lottery.revenues')}
                                                </Text>
                                                <Divider />
                                                {incomes.map((income, index) => (
                                                    // Hiển thị nếu có incomeExpenditure
                                                    <VStack key={index} >
                                                        {
                                                            income.incomeExpenditure ? <HStack className="justify-between items-center">
                                                                <HStack className="flex-1 gap-2 py-2">
                                                                    <Text className="font-medium">{!income.incomeExpenditure?.displayOrder ? '' : income.incomeExpenditure?.displayOrder.toString()}.
                                                                    </Text>
                                                                    <Text className="font-medium">{income.incomeExpenditure?.content ?? ''}
                                                                    </Text>
                                                                </HStack>
                                                                <Text className="font-medium"> {new Intl.NumberFormat('de-DE').format(income.amount ?? 0)}</Text>
                                                            </HStack> : null
                                                        }
                                                        {
                                                            income.totalIncomeExpenditureId === 'TOTAL_INCOME' ?
                                                                <Box key={index} className="bg-gray-100 p-5 mb-2">
                                                                    <HStack className="justify-between">
                                                                        <Text className="text-typography-900 font-bold">
                                                                            {t('lottery.addRevenue')}
                                                                        </Text>
                                                                        <Text className="text-md font-medium text-typography-900">
                                                                            {new Intl.NumberFormat('de-DE').format(income.amount ?? 0)}
                                                                        </Text>
                                                                    </HStack>
                                                                </Box>
                                                                : null

                                                        }
                                                        {
                                                            income.totalIncomeExpenditureId === 'RECEIVABLE' ?
                                                                <Box key={index} className="bg-gray-100 p-5 mb-2">
                                                                    <HStack className="justify-between">
                                                                        <Text className="text-typography-900 font-bold">
                                                                            {t('lottery.receivable')}
                                                                        </Text>
                                                                        <Text className="text-md font-medium text-typography-900">
                                                                            {new Intl.NumberFormat('de-DE').format(income.amount ?? 0)}
                                                                        </Text>
                                                                    </HStack>

                                                                </Box>
                                                                : null
                                                        }
                                                        {
                                                            income.totalIncomeExpenditureId === 'ACTUAL_CASH_RECEIVE' ?
                                                                <HStack className="justify-between">
                                                                    <Text className="text-typography-900 font-bold">
                                                                        {t('lottery.actuallyPayTM')}:
                                                                    </Text>
                                                                    <Text className="text-md font-medium text-typography-900">
                                                                        {new Intl.NumberFormat('de-DE').format(income.amount ?? 0)}
                                                                    </Text>
                                                                </HStack>


                                                                : null
                                                        }
                                                        {
                                                            income.totalIncomeExpenditureId === 'BANK_TRANSFERRED' ?
                                                                <HStack className="justify-between py-2">
                                                                    <Text className="text-typography-900 font-bold">
                                                                        {t('lottery.transferred')}:
                                                                    </Text>
                                                                    <Text className="text-md font-medium text-typography-900">
                                                                        {new Intl.NumberFormat('de-DE').format(income.amount ?? 0)}
                                                                    </Text>
                                                                </HStack>


                                                                : null
                                                        }
                                                        {
                                                            income.totalIncomeExpenditureId === 'REMAINING_DEBT' ?
                                                                <Box key={index} className="bg-gray-100 p-5">
                                                                    <HStack className="justify-between">
                                                                        <Text className="text-typography-900 font-bold">
                                                                            {t('lottery.inDebt')}:
                                                                        </Text>
                                                                        <Text className="text-md font-medium text-typography-900">
                                                                            {new Intl.NumberFormat('de-DE').format(income.amount ?? 0)}
                                                                        </Text>
                                                                    </HStack>

                                                                </Box>

                                                                : null
                                                        }
                                                    </VStack>

                                                ))}
                                            </VStack>
                                            <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between m-3" space="sm">
                                                <Text className="text-slate-800 font-medium text-lg">
                                                    {t('lottery.expenses')}
                                                </Text>
                                                <Divider />
                                                {expenditures.map((expenditure, index) => (

                                                    // Hiển thị nếu có incomeExpenditure
                                                    <VStack key={index} >
                                                        {
                                                            expenditure.incomeExpenditure ? <HStack className="justify-between items-center">
                                                                <HStack className="flex-1 gap-2 py-2">
                                                                    <Text className="font-medium">{index + 1}
                                                                    </Text>
                                                                    <Text className="font-medium">{expenditure.incomeExpenditure?.content ?? ''}
                                                                    </Text>
                                                                </HStack>
                                                                <Text className="font-medium"> {new Intl.NumberFormat('de-DE').format(expenditure.amount ?? 0)}</Text>
                                                            </HStack> : null
                                                        }
                                                        {
                                                            expenditure.totalIncomeExpenditureId === 'BONUS_PAYMENT' ? <HStack className="justify-between items-center">
                                                                <HStack className="flex-1 gap-2 py-2">
                                                                    <Text className="font-medium">{index + 1}.
                                                                    </Text>
                                                                    <Text className="font-medium">{t('lottery.bonusPayment')}
                                                                    </Text>
                                                                </HStack>
                                                                <Text className="font-medium"> {new Intl.NumberFormat('de-DE').format(expenditure.amount ?? 0)}</Text>
                                                            </HStack> : null
                                                        }
                                                        {
                                                            expenditure.totalIncomeExpenditureId === 'TOTAL_EXPENDITURE' ?
                                                                <Box key={index} className="bg-gray-100 p-5 mb-2">
                                                                    <HStack className="justify-between">
                                                                        <Text className="text-typography-900 font-bold">
                                                                            {t('lottery.plusExpenses')}
                                                                        </Text>
                                                                        <Text className="text-md font-medium text-typography-900">
                                                                            {new Intl.NumberFormat('de-DE').format(expenditure.amount ?? 0)}
                                                                        </Text>
                                                                    </HStack>
                                                                </Box>
                                                                : null

                                                        }
                                                        {
                                                            expenditure.totalIncomeExpenditureId === 'PAYABLE' ?
                                                                <Box key={index} className="bg-gray-100 p-5 mb-2">
                                                                    <HStack className="justify-between">
                                                                        <Text className="text-typography-900 font-bold">
                                                                            {t('lottery.payable')}
                                                                        </Text>
                                                                        <Text className="text-md font-medium text-typography-900">
                                                                            {new Intl.NumberFormat('de-DE').format(expenditure.amount ?? 0)}
                                                                        </Text>
                                                                    </HStack>

                                                                </Box>
                                                                : null
                                                        }
                                                        {
                                                            expenditure.totalIncomeExpenditureId === 'ACTUAL_CASH_PAY' ?
                                                                <HStack className="justify-between">
                                                                    <Text className="text-typography-900 font-bold">
                                                                        {t('lottery.actuallyExpenseTM')}:
                                                                    </Text>
                                                                    <Text className="text-md font-medium text-typography-900">
                                                                        {new Intl.NumberFormat('de-DE').format(expenditure.amount ?? 0)}
                                                                    </Text>
                                                                </HStack>


                                                                : null
                                                        }
                                                        {
                                                            expenditure.totalIncomeExpenditureId === 'BANK_TRANSFER_REQUEST_ODER' ?
                                                                <HStack className="justify-between py-2">
                                                                    <Text className="text-typography-900 font-bold">
                                                                        {t('lottery.makeTransferRequest')}:
                                                                    </Text>
                                                                    <Text className="text-md font-medium text-typography-900">
                                                                        {new Intl.NumberFormat('de-DE').format(expenditure.amount ?? 0)}
                                                                    </Text>
                                                                </HStack>
                                                                : null
                                                        }

                                                    </VStack>

                                                ))}
                                            </VStack>
                                        </VStack>
                                    )}
                                </ScrollView>
                                {/* <HStack className="text-lg px-4 py-4 justify-between bg-white border-t border-border-300 fixed bottom-0 left-0 right-0">
                                    <Text className="text-slate-800 font-semibold">
                                        {t('lottery.total')}
                                    </Text>
                                    <Text className="text-slate-800 text-base font-semibold">
                                    </Text>
                                </HStack> */}
                            </VStack>
                        )}
                    />


                    <Tab.Screen
                        name={t('lottery.document')}
                        children={() => {
                            return (
                                isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                                    res?.ticketRewardedOrderId ?
                                        <CmDocument pageId='PAGE_COLUMN_CONFIG_PAYMENT_ORDER' pageKey={res?.paymentOrderId ?? ''} />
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
                                    res?.ticketRewardedOrderId ?
                                        <CmActivity pageId={"PAGE_COLUMN_CONFIG_PAYMENT_ORDER"} pageKey={res?.paymentOrderId ?? ''} />
                                        : null
                                )

                            );
                        }}
                    />
                </Tab.Navigator>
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
                processTypeId={'PAGE_COLUMN_CONFIG_PAYMENT_ORDER'} />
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

export default DetailPaymentOrderScreen;
