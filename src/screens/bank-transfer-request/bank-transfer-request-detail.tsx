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

import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, RefreshControl } from "react-native";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { RouteProp, useFocusEffect, useNavigation } from "@react-navigation/native";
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
import { PaymentOrderDetailRes, PaymentOrderRes, PaymentOrderUpdateWorkflowRequestReq } from "../../hooks/domain/paymen-order/types";
import { useBankTransferRequest } from "../../hooks/domain/bank-transfer-request-oder/use-bank-transfer-request-oder";
import { BankTransferRequestOrderRes, BankTransferRequestOrderUpdateReq } from "../../hooks/domain/bank-transfer-request-oder/type";

const BankTransferRequestDetailScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailTicketRewardOrderScreen> }) => {
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);
    const Tab = createMaterialTopTabNavigator();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { useBankTransferRequestByIdQuery, useUpdateBankTransferRequestMutation, useUpdateWorkflowRequestMutation } = useBankTransferRequest();
    const { data: res, isLoading, isError, refetch } = useBankTransferRequestByIdQuery(route.params.id);
    const { mutateAsync } = useUpdateBankTransferRequestMutation();
    const { mutateAsync: updateProcess } = useUpdateWorkflowRequestMutation();
    const toast = useToast()
    const [refreshing, setRefreshing] = React.useState(false);
    const [isDelete, setIsDelete] = React.useState(false);
    const [isRecall, setIsRecall] = React.useState(false);



    const handleUpdateWorkflow = async (requestId?: string) => {
        const req = {
            requestId
        } as PaymentOrderUpdateWorkflowRequestReq;
        if (!res?.bankTransferRequestOrderId) {
            alert('Mã phiếu chưa hợp lệ');
            return;
        };
        try {
            await updateProcess({ id: res?.bankTransferRequestOrderId!, request: req });
            setIsDialogOpen(false);
        } catch (e) {
            alert('Quy trình duyệt chưa được cập nhật');
            console.log(e);
        }
    }
    const handleRecall = async () => {
        const req = res as BankTransferRequestOrderUpdateReq;
        //  req.requestId = null;
        req.statusId = 'BANK_TRANSFER_REQUEST_ORDER_STATUS_NEW';
        console.log(req);
        if (!req.bankTransferRequestOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await mutateAsync({ id: req.bankTransferRequestOrderId!, req: req });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Vui lòng thử lại sau');
            console.log(e);
        }
    }
    const handleUpdateStatus = async (status: string) => {
        const req = res as BankTransferRequestOrderUpdateReq;
        req.statusId = status ?? 'BANK_TRANSFER_REQUEST_ORDER_STATUS_NEW';
        console.log(req);
        if (!req.bankTransferRequestOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await mutateAsync({ id: req.bankTransferRequestOrderId!, req: req });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Vui lòng thử lại sau');
            console.log(e);
        }
    }
    const handleDelete = async () => {
        const req = res as BankTransferRequestOrderUpdateReq;
        req.isUsed = false;
        if (!req.bankTransferRequestOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await mutateAsync({ id: req.bankTransferRequestOrderId!, req: req });
        navigation.goBack();
    }
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const onPressPrintTable = useCallback(async (res: BankTransferRequestOrderRes) => {
        try {
            setIsLoadingPrint(true);
            await onPressPrepare();
            SunmiPrinterLibrary.setTextStyle('bold', true);
            SunmiPrinterLibrary.printText('Công ty XSKT Bình Phước'); // Bold company name
            SunmiPrinterLibrary.lineWrap(1);
            SunmiPrinterLibrary.setTextStyle('bold', true);
            SunmiPrinterLibrary.printText('Phiếu thanh toán')
            SunmiPrinterLibrary.lineWrap(1)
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
                ['Mã phiếu:', res?.bankTransferRequestOrderId ?? '',],
                widths,
                ['left', 'left'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['Ngày lập:', !res?.bankTransferRequestOrderDate ? '' : new Date(res?.paymentOrderDate!).toLocaleDateString('vi-VN'),],
                widths,
                ['left', 'left'],

            )

            SunmiPrinterLibrary.printColumnsString(
                ['Khách hàng:', res.businessAgencyName,],
                widths,
                ['left', 'left'],

            )
            SunmiPrinterLibrary.printColumnsString(
                ['NV ủy quyền:', res?.businessAgencyMemberName ?? '',],
                widths,
                ['left', 'left'],

            )
            SunmiPrinterLibrary.lineWrap(1)
            SunmiPrinterLibrary.printQRCode(res?.bankTransferRequestOrderId ?? '', 8, 'middle')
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
    const navigateToPaymentOrderDetail = (id: string) => {
        navigation.navigate(Paths.DetailPaymentOrderScreen, { id: id });
    };
    const navigateToRewardOrderDetail = (id: string) => {
        navigation.navigate(Paths.DetailTicketRewardOrderScreen, { id: id });
    };
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.BankTransferRequestCreateScreen, { action: Actions.Edit, id: id });
    };
    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-3">
                <Box className="md:hidden">
                    <MobileHeader
                        title={t('lottery.bankTransferRequestOrderDetail')}
                        rightComponent={
                            res?.statusId === "BANK_TRANSFER_REQUEST_ORDER_STATUS_APPROVED" || res?.statusId === "BANK_TRANSFER_REQUEST_ORDER_STATUS_DONE"
                                ? null
                                :
                                res?.bankTransferRequestOrderId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res?.bankTransferRequestOrderId!)}>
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
                                                                handleUpdateStatus('BANK_TRANSFER_REQUEST_ORDER_STATUS_APPROVED');
                                                                return;
                                                            }
                                                            if (value == 'RETURN') {
                                                                handleUpdateStatus('BANK_TRANSFER_REQUEST_ORDER_STATUS_NEW');
                                                                return;
                                                            }
                                                            console.log(value, 'QUY TRINH');

                                                        }} /> : null}
                                                <HStack className="gap-3">
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.numberProposedVotes')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.bankTransferRequestOrderId}
                                                        </Text>
                                                    </VStack>

                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.recommendedDate')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {new Date(res?.bankTransferRequestOrderDate!).toLocaleDateString('vi-VN')}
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
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.zoneName}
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
                                                                className={`border border-border-300 rounded-lg  py-2 px-5 ${res?.statusId === 'BANK_TRANSFER_REQUEST_ORDER_STATUS_NEW'
                                                                    ? "bg-primary-500" : res?.statusId === 'BANK_TRANSFER_REQUEST_ORDER_STATUS_APPROVED' ? "bg-cyan-700" : res?.statusId === 'BANK_TRANSFER_REQUEST_ORDER_STATUS_DONE' ? "bg-green-600"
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
                                                            {t('lottery.paymentOrder')}
                                                        </Text>
                                                        <Text underline={true} onPress={() => navigateToPaymentOrderDetail(res?.paymentOrderId!)}
                                                            numberOfLines={1}
                                                            ellipsizeMode="tail" className="text-blue-600 text-base"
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
                                                <HStack className="gap-3">
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.paymentAmount')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1}
                                                            ellipsizeMode="tail"
                                                        >
                                                            {new Intl.NumberFormat('de-DE').format(res?.totalAmount ?? 0)}
                                                        </Text>
                                                    </VStack>
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.ticketRewardOrder')}
                                                        </Text>
                                                        <Text underline={true} onPress={() => navigateToRewardOrderDetail(res?.ticketRewardedOrderId!)}
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" className="text-blue-600 text-base"
                                                        >
                                                            {res?.ticketRewardedOrderId}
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
                                                            numberOfLines={1}
                                                            ellipsizeMode="tail"
                                                        >
                                                            {res?.businessAgencyName}
                                                        </Text>
                                                    </VStack>
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.proponent')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {
                                                                res?.requestByTypeName ?? '_'}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                <HStack className="gap-3">
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.nameOfAccountOwner')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.bankAccountName}
                                                        </Text>
                                                    </VStack>
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.bankAccountNumber')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.bankAccountNumber ?? '_'}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                <HStack className="gap-3">
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.bankName')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.bankName}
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
                                                            res?.statusId === "BANK_TRANSFER_REQUEST_ORDER_STATUS_APPROVED" || res?.statusId === "BANK_TRANSFER_REQUEST_ORDER_STATUS_DONE"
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
                                                                    res.statusId != "BANK_TRANSFER_REQUEST_ORDER_STATUS_DONE" ? <Pressable onPress={() => setIsRecall(true)}>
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
                        name={t('lottery.document')}
                        children={() => {
                            return (
                                isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                                    res?.ticketRewardedOrderId ?
                                        <CmDocument pageId='PAGE_COLUMN_CONFIG_BANK_TRANSFER_REQUEST_ODER' pageKey={res?.bankTransferRequestOrderId ?? ''} />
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
                                        <CmActivity pageId={"PAGE_COLUMN_CONFIG_BANK_TRANSFER_REQUEST_ODER"} pageKey={res?.bankTransferRequestOrderId ?? ''} />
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
                processTypeId={'PAGE_COLUMN_CONFIG_BANK_TRANSFER_REQUEST_ODER'} />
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

export default BankTransferRequestDetailScreen;
