import {
    Text,
    VStack,
    ScrollView,
    Box,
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
    Modal,
    ModalHeader,
    ModalCloseButton,
    ModalFooter,
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicatorWrapper,
    ActionsheetDragIndicator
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
import { useTicketTransferExpertise } from "@/src/hooks/domain/ticket-transfer-expertise-order/use-ticket-transfer-expertise-order";
import { TicketTransferExpertiseOrderDetailRes, TicketTransferExpertiseOrderRes,TicketTransferExpertiseOrderUpdateReq, TicketTransferExpertiseOrderUpdateWorkflowRequestReq } from '../../hooks/domain/ticket-transfer-expertise-order/type';
import { HStack } from '@/src/components/ui/hstack';
import { Footer } from "@expo/html-elements";
interface TableChildrendData {
    prizeStructureDetailId: string | null;
    prizePrice: number;
    quantity: number| null;
}

const TicketTransferExpertiseOrderDetailScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailTicketRewardOrderScreen> }) => {
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);
    const Tab = createMaterialTopTabNavigator();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { useTicketTransferExpertiseByIdQuery, useUpdateTicketTransferExpertiseMutation, useUpdateWorkflowRequestMutation } = useTicketTransferExpertise();
    const { data: res, isLoading, isError, refetch } = useTicketTransferExpertiseByIdQuery(route.params.id);
    const [groupedData, setGroupedData] = useState<{ ticketPeriodId: string, rewardDate: string, details: TableChildrendData[] }[]>([]);    
    const mapDataToTable = (data: TicketTransferExpertiseOrderDetailRes[]) => {
        const groupedDataMap = data.reduce((acc, item) => {
            if (!acc[item.ticketPeriodId]) {
                acc[item.ticketPeriodId] = {
                    ticketPeriodId: item.ticketPeriodId,
                    rewardDate: item.rewardDate,
                    details: []
                };
            }
            acc[item.ticketPeriodId].details.push({
                prizeStructureDetailId: item.prizeStructureDetailId,
                prizePrice: item.prizePrice,
                quantity: item.quantity
            });
            return acc;
        }, {} as { [key: string]: { ticketPeriodId: string, rewardDate: string, details: TableChildrendData[] } });
        setGroupedData(Object.values(groupedDataMap));
    };
    const [childrendDatas, setChildrendData] = useState<TableChildrendData[]>([]);
    const [totalChildQuantity, setTotalChildQuantity] = useState<number>(0);
    const [totalChildValue, setTotalChildValue] = useState<number>(0);

    const [totalDetailQuantity, settotalDetailQuantity] = useState<number>(0);
    const [totalDetailValue, settotalDetailValue] = useState<number>(0);

    const calculateChild = (data: TableChildrendData[]) => {
        const totalQuantity = data.reduce((acc, item) => {
            return acc + (item.quantity ?? 0);
        }, 0);
        const totalValue = data.reduce((acc, item) => {
            return acc + (item.prizePrice * (item.quantity ?? 0));
        }, 0);
        setTotalChildQuantity(totalQuantity);
        setTotalChildValue(totalValue);
    }

    const calculateDetail = (data: TicketTransferExpertiseOrderDetailRes[]) => {
        const totalQuantity = data.reduce((acc, item) => {
            return acc + (item.quantity ?? 0);
        }, 0);
        const totalValue = data.reduce((acc, item) => {
            return acc + (item.prizePrice * (item.quantity ?? 0));
        }, 0);
        settotalDetailQuantity(totalQuantity);
        settotalDetailValue(totalValue);
    }

    const { mutateAsync } = useUpdateTicketTransferExpertiseMutation();
    const { mutateAsync: updateProcess } = useUpdateWorkflowRequestMutation();
    const toast = useToast()
    const [refreshing, setRefreshing] = React.useState(false);
    const [isDelete, setIsDelete] = React.useState(false);
    const [isRecall, setIsRecall] = React.useState(false);

    useEffect(() => {
        console.log(res);
        
        if(res && res.ticketTransferExpertiseOrderDetails ){
            mapDataToTable(res.ticketTransferExpertiseOrderDetails);
            calculateDetail(res?.ticketTransferExpertiseOrderDetails ?? []);
            console.log(res, groupedData, 'RES');
            
        }
    }, [res]);
    const onPressDetail = (childDatas: TableChildrendData[]) => {
        calculateChild(childDatas);
        setChildrendData(childDatas)
        setModalVisible(true);
    }
    const handleUpdateWorkflow = async (requestId?: string) => {
        const req = {
            requestId
        } as TicketTransferExpertiseOrderUpdateWorkflowRequestReq;
        if (!res?.ticketTransferExpertiseOrderId) {
            alert('Mã phiếu chưa hợp lệ');
            return;
        };
        try {
            await updateProcess({ id: res?.ticketTransferExpertiseOrderId!, request: req });
            setIsDialogOpen(false);
        } catch (e) {
            alert('Quy trình duyệt chưa được cập nhật');
            console.log(e);
        }
    }
    const handleRecall = async () => {
        const req = {
            requestId : null
        } as TicketTransferExpertiseOrderUpdateWorkflowRequestReq;
        if (!res?.ticketTransferExpertiseOrderId) {
            alert('Mã phiếu chưa hợp lệ');
            return;
        };
        try {
            await updateProcess({ id: res?.ticketTransferExpertiseOrderId!, request: req });
            // setIsDialogOpen(false);
            setIsRecall(false)
        } catch (e) {
            alert('Quy trình duyệt chưa được cập nhật');
            console.log(e);
        }
    }
    const handleUpdateStatus = async (status: string) => {
        const req = res as TicketTransferExpertiseOrderUpdateReq;
        req.statusId = status ?? 'TICKET_TRANSFER_EXPERTISE_ORDER_STATUS_NEW';
        console.log(req);
        if (!req.ticketTransferExpertiseOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await mutateAsync({ id: req.ticketTransferExpertiseOrderId!, req: req });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Vui lòng thử lại sau');
            console.log(e);
        }
    }
    const handleDelete = async () => {
        const req = res as TicketTransferExpertiseOrderUpdateReq;
        req.isUsed = false;
        if (!req.ticketTransferExpertiseOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await mutateAsync({ id: req.ticketTransferExpertiseOrderId!, req: req });
        navigation.goBack();
    }
    const [modalVisible, setModalVisible] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    // const onPressPrintTable = useCallback(async (res: TicketTransferExpertiseOrderRes) => {
    //     try {
    //         setIsLoadingPrint(true);
    //         await onPressPrepare();
    //         SunmiPrinterLibrary.setTextStyle('bold', true);
    //         SunmiPrinterLibrary.printText('Công ty XSKT Bình Phước'); // Bold company name
    //         SunmiPrinterLibrary.lineWrap(1);
    //         SunmiPrinterLibrary.setTextStyle('bold', true);
    //         SunmiPrinterLibrary.printText('Phiếu thanh toán')
    //         SunmiPrinterLibrary.lineWrap(1)
    //         SunmiPrinterLibrary.setTextStyle('bold', false);
    //         // const {
    //         //     serialNumber,
    //         //     printerVersion,
    //         //     serviceVersion,
    //         //     printerModal,
    //         //     paperWidth,
    //         //     pixelWidth,
    //         // } = await SunmiPrinterLibrary.getPrinterInfo()

    //         const widths = [30, 25]
    //         SunmiPrinterLibrary.printColumnsString(
    //             ['Mã phiếu:', res?.ticketTransferExpertiseOrderId ?? '',],
    //             widths,
    //             ['left', 'left'],

    //         )
    //         SunmiPrinterLibrary.printColumnsString(
    //             ['Ngày lập:', !res?.bankTransferRequestOrderDate ? '' : new Date(res?.paymentOrderDate!).toLocaleDateString('vi-VN'),],
    //             widths,
    //             ['left', 'left'],

    //         )

    //         SunmiPrinterLibrary.printColumnsString(
    //             ['Khách hàng:', res.businessAgencyName,],
    //             widths,
    //             ['left', 'left'],

    //         )
    //         SunmiPrinterLibrary.printColumnsString(
    //             ['NV ủy quyền:', res?.businessAgencyMemberName ?? '',],
    //             widths,
    //             ['left', 'left'],

    //         )
    //         SunmiPrinterLibrary.lineWrap(1)
    //         SunmiPrinterLibrary.printQRCode(res?.ticketTransferExpertiseOrderId ?? '', 8, 'middle')
    //         SunmiPrinterLibrary.lineWrap(3)
    //         SunmiPrinterLibrary.cutPaper()
    //         setIsLoadingPrint(false);
    //     } catch (error) {
    //         setIsLoadingPrint(false);
    //         console.warn(error)
    //     }
    // }, [toast])


    // const onPressPrepare = async () => {
    //     const isPrepared: boolean = await SunmiPrinterLibrary.prepare()
    //     toast.show({
    //         placement: "top right",
    //         render: ({ id }) => {
    //             return (
    //                 <Toast nativeID={id}>
    //                     <ToastTitle>{`Vui lòng chờ!`}</ToastTitle>
    //                 </Toast>
    //             );
    //         },
    //     });
    //     console.log(`isPrepared is ${isPrepared}`)
    //     const {
    //         serialNumber,
    //         printerVersion,
    //         serviceVersion,
    //         printerModal,
    //         paperWidth,
    //         pixelWidth,
    //     } = await SunmiPrinterLibrary.getPrinterInfo()
    //     console.log(`serialNumber is ${serialNumber}`)
    //     console.log(`printerVersion is ${printerVersion}`)
    //     console.log(`serviceVersion is ${serviceVersion}`)
    //     console.log(`printerModal is ${printerModal}`)
    //     console.log(`paperWidth is ${paperWidth}`)
    //     console.log(`pixelWidth is ${pixelWidth}`)

    //     const printedLength = await SunmiPrinterLibrary.getPrintedLength()
    //     console.log(`printedLength is ${printedLength}`)

    //     const { value, description } = await SunmiPrinterLibrary.getPrinterState()
    //     console.log(`getPrinterState is (${value}, ${description}).`)

    // }

    const navigateToPaymentProposalTicketUnusualDetail = (id: string) => {
        
    };
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.TicketTransferExpertiseOrderCreateScreen, { action: Actions.Edit, id: id });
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
                    {/* HEADER */}
                    <MobileHeader
                        title={t('lottery.ticketTransferExpertiseOrderDetail')}
                        rightComponent={
                            res?.statusId === "TICKET_TRANSFER_EXPERTISE_ORDER_STATUS_DONE"
                                ? null
                                :
                                res?.ticketTransferExpertiseOrderId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res?.ticketTransferExpertiseOrderId!)}>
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
                                                    {/* onPress={() => onPressPrintTable(res!)} */}
                                                    {res ? <Pressable disabled={isLoadingPrint} > 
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
                                                                handleUpdateStatus('TICKET_TRANSFER_EXPERTISE_ORDER_STATUS_DONE');
                                                                return;
                                                            }
                                                            if (value == 'RETURN') {
                                                                handleUpdateStatus('TICKET_TRANSFER_EXPERTISE_ORDER_STATUS_NEW');
                                                                return;
                                                            }
                                                            console.log(value, 'QUY TRINH');

                                                        }} /> : null}
                                                <HStack className="gap-3">
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.applicationNumber')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.ticketTransferExpertiseOrderId}
                                                        </Text>
                                                    </VStack>

                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.handoverDate')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {new Date(res?.ticketTransferExpertiseOrderDate!).toLocaleDateString('vi-VN')}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                <HStack className="gap-3">
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.comparisonDate')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {`${new Date(res?.stubsComparedDateStartDate!).toLocaleDateString('vi-VN')} - ${new Date(res?.stubsComparedDateEndDate!).toLocaleDateString('vi-VN')}`}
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
                                                                className={`border border-border-300 rounded-lg  py-2 px-5 ${res?.statusId === 'TICKET_TRANSFER_EXPERTISE_ORDER_STATUS_NEW'
                                                            ? "bg-primary-500" : res?.statusId === 'TICKET_TRANSFER_EXPERTISE_ORDER_STATUS_DONE' ? "bg-green-600" : ""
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
                                                            {t('lottery.ticketType')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1}
                                                            ellipsizeMode="tail"
                                                        >
                                                            {res?.ticketTypeName}
                                                        </Text>
                                                    </VStack>
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.faceValue')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} 
                                                            ellipsizeMode="tail"
                                                        >
                                                            {res?.ticketTypePriceName}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                <HStack className="gap-3">
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.winningTicketHasUnusualElement')}
                                                        </Text>
                                                        <Text underline={true} onPress={res?.paymentProposalTicketUnusualId ? () => navigateToPaymentProposalTicketUnusualDetail(res?.paymentProposalTicketUnusualId!) : undefined}
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" className="text-blue-600 text-base"
                                                        >
                                                            {res?.paymentProposalTicketUnusualId ?? '_' }
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                <HStack className="gap-3">
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.deliver')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1}
                                                            ellipsizeMode="tail"
                                                        >
                                                            {res?.deliveryByName}
                                                        </Text>
                                                    </VStack>
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.deliveryUnit')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {
                                                                res?.deliveryByDepartmentName ?? '_'}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                <HStack className="gap-3">
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.receiveBy')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.receivedByName}
                                                        </Text>
                                                    </VStack>
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.receivedByUnit')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.receivedByDepartmentName ?? '_'}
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
                                                        {res?.remark ?? '_'}
                                                    </Text>
                                                </VStack>

                                            </VStack>

                                        {/* FOOTER */}
                                        </ScrollView>
                                        {
                                            <View className="pt-4  bg-white border-t border-border-300">
                                                {
                                                    <HStack className="justify-evenly items-center">
                                                        {/* Nút Delete */}
                                                        {
                                                            res?.statusId === "TICKET_TRANSFER_EXPERTISE_ORDER_STATUS_DONE"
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
                                                                    res.statusId != "TICKET_TRANSFER_EXPERTISE_ORDER_STATUS_DONE" ? <Pressable onPress={() => setIsRecall(true)}>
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
                        name={t('lottery.handoverInformation')}
                        children={() => {
                            return (
                                isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                                    res?.ticketTransferExpertiseOrderId ?
                                        // Details
                                        <View className="h-full pt-3">
                                               <ScrollView className="h-full" refreshControl={
                                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                        }>
                                            <VStack className="my-4 gap-5 px-4">    
                                                {Array.isArray(groupedData) && groupedData.length > 0 ? (
                                                    groupedData.map((item, index) => {
                                                        return (
                                                            <Pressable key={index} onPress={() => onPressDetail(item.details)}>
                                                                <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                                                    <Text
                                                                        className="text-typography-900 text-base font-medium"
                                                                        numberOfLines={2} // Limit to 2 lines
                                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                                    >
                                                                        {t('lottery.ticketPeriod')}:  #{item.ticketPeriodId}
                                                                    </Text>
                                                                    <HStack space="sm" reversed={false} >
                                                                        <Text
                                                                            className="text-typography-900 text-base font-medium"
                                                                        >{t('lottery.rewardDate')}: </Text>
                                                                        <Text>{new Date(item.rewardDate).toLocaleDateString('vi-VN')}</Text>
                                                                    </HStack>
                                                                </VStack>
                                                            </Pressable>
                                                        );
                                                    })
                                                ) : null}
                                            </VStack>
                                           
                                            <Actionsheet
                                                isOpen={modalVisible}
                                                onClose={() => setModalVisible(false)}
                                                className="flex justify-end"
                                            >
                                                <ActionsheetBackdrop></ActionsheetBackdrop>
                                                <ActionsheetContent >
                                                <ActionsheetDragIndicatorWrapper>
                                                    <ActionsheetDragIndicator />
                                                </ActionsheetDragIndicatorWrapper>
                                                    <View className="bg-white  p-5 rounded-lg w-full h-[80vh]">
                                                    <ScrollView>
                                                    <VStack className="my-4 gap-5 px-4">    
                                                        {Array.isArray(childrendDatas) && childrendDatas.length > 0 ? (
                                                            childrendDatas.map((item, index) => {
                                                                return (
                                                                    <Pressable key={index}>
                                                                        <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                                                            <Text
                                                                                className="text-typography-900 text-base font-medium"
                                                                                numberOfLines={2} // Limit to 2 lines
                                                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                                            >
                                                                                {t('lottery.winningPrize')}:  {new Intl.NumberFormat('de-DE').format(item.prizePrice)}
                                                                            </Text>
                                                                            <HStack space="sm" reversed={false} >
                                                                                <Text
                                                                                    className="text-typography-900 text-base font-medium"
                                                                                >{t('lottery.qtyByAgency')}: </Text>
                                                                                <Text>{item.quantity}</Text>
                                                                            </HStack>
                                                                        </VStack>
                                                                    </Pressable>
                                                                );
                                                            })
                                                        ) : null}
                                                    </VStack>
                                                    </ScrollView>
                                                        <HStack className="text-lg my-2 p-4 justify-between bg-white border-t border-b border-border-300 fixed bottom-0 left-0 right-0">
                                                            <HStack className="gap-2">
                                                                <Text className="text-slate-800 font-semibold">
                                                                    {t('lottery.quantity(ticket)')}:
                                                                </Text>
                                                                <Text className="text-slate-800 text-base font-semibold">
                                                                    {new Intl.NumberFormat('de-DE').format( totalChildQuantity ?? 0)}
                                                                </Text>
                                                            </HStack>
                                                            <HStack className="gap-2">
                                                                <Text className="text-slate-800 font-semibold">
                                                                    {t('lottery.intoMoney')}:
                                                                </Text>
                                                                <Text className="text-slate-800 text-base font-semibold">
                                                                    {new Intl.NumberFormat('de-DE').format( totalChildValue ?? 0)}
                                                                </Text>
                                                            </HStack>
                                                        </HStack>
                                                        <Button onPress={() => setModalVisible(false)}>
                                                            <Text className="text-white">Close</Text>
                                                        </Button>
                                                    </View>
                            
                                                </ActionsheetContent>
                                            </Actionsheet>
                                        </ScrollView>
                                        <Footer>
                                            <HStack className="text-lg p-4 justify-between bg-white border-t border-b border-border-300 fixed bottom-0 left-0 right-0">
                                                <HStack className="gap-2">
                                                    <Text className="text-slate-800 font-semibold">
                                                        {t('lottery.quantity(ticket)')}:
                                                    </Text>
                                                    <Text className="text-slate-800 text-base font-semibold">
                                                        {new Intl.NumberFormat('de-DE').format( totalDetailQuantity ?? 0)}
                                                    </Text>
                                                </HStack>
                                                <HStack className="gap-2">
                                                    <Text className="text-slate-800 font-semibold">
                                                        {t('lottery.intoMoney')}:
                                                    </Text>
                                                    <Text className="text-slate-800 text-base font-semibold">
                                                        {new Intl.NumberFormat('de-DE').format( totalDetailValue ?? 0)}
                                                    </Text>
                                                </HStack>
                                            </HStack>
                                        </Footer>
                                        </View>
                                        : null
                                        
                                )
                            );
                        }}
                    />
                    <Tab.Screen
                        name={t('lottery.document')}
                        children={() => {
                            return (
                                isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                                    res?.ticketTransferExpertiseOrderId ?
                                        <CmDocument pageId='PAGE_COLUMN_CONFIG_TICKET_TRANSFER_EXPERTISE_ORDER' pageKey={res?.ticketTransferExpertiseOrderId ?? ''} />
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
                                    res?.ticketTransferExpertiseOrderId ?
                                        <CmActivity pageId={"PAGE_COLUMN_CONFIG_TICKET_TRANSFER_EXPERTISE_ORDER"} pageKey={res?.ticketTransferExpertiseOrderId ?? ''} />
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
                processTypeId={'PAGE_COLUMN_CONFIG_TICKET_TRANSFER_EXPERTISE_ORDER'} />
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

export default TicketTransferExpertiseOrderDetailScreen;
