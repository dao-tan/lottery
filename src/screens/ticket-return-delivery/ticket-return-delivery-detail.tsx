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
// import { useTicketReturnDelivery } from "@/src/hooks/domain/ticket-transfer-expertise-order/use-ticket-transfer-expertise-order";
// import { TicketReturnDeliveryDetailRes, TicketReturnDeliveryRes, TicketReturnDeliveryUpdateReq, TicketReturnDeliveryUpdateWorkflowRequestReq } from '../../hooks/domain/ticket-transfer-expertise-order/type';
import { HStack } from '@/src/components/ui/hstack';
import { Footer } from "@expo/html-elements";
import SegmentedControl from "@react-native-segmented-control/segmented-control";
import { useReturnTicketTransferOrder } from "@/src/hooks/domain/return-ticket-transfer-order/use-return-ticket-transfer-order";
import { ReturnTicketTransferStorageOrderDetailRes, ReturnTicketTransferStorageOrderItemDetailIRes } from "@/src/hooks/domain/return-ticket-transfer-order/type";
import { flattenDeep, uniq } from "lodash";
import { addLeadingZerosToFitPeriod } from '../../common/read-vietnamese-number/reader';
interface TableChildrendData {
    prizeStructureDetailId: string | null;
    prizePrice: number;
    quantity: number | null;
}

export interface GroupedPackageViewGrouped {
    id: string;
    name: string;
    totalTickets: number | null;
    packages: GroupedPackageView[];
}

export interface GroupedPackageView {
    rowSpan: number;
    id: string; // ID nguoi
    name: string; // Tên người
    details: string[][]; // Danh sách mã vé được chia thành các hàng
    ticketPerBag: number; // Số vé trên mỗi bao
    packageCode: string; // Mã bao
    totalTickets: number; // Tổng số vé trong nhóm
    ticketPerCodeNumber: { codeNumber?: string, total?: number, ticketReturnCounting2stOrderDetailId: string }[]; // Số vé trên mỗi bao
    codeNumberPerBag: number; // Số mã vé trong mỗi bao
    ticketReturnCounting2stOrderDetailId: string,
    ticketReturnOrderId: string,
    performerId: string,
    returnTicketTransferStorageOrderDetailId: string;
    returnTicketTransferStorageOrderId: string;
}



const TicketReturnDeliveryDetailScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailTicketRewardOrderScreen> }) => {
    const [tabIndex, setTabIndex] = useState(0);
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);

    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { useGetByIdReturnTicketTransferOrderQuery } = useReturnTicketTransferOrder();
    const { data: res, isLoading, isError, refetch } = useGetByIdReturnTicketTransferOrderQuery(route.params.id);

    const [total, setTotal] = useState<{codeNumber: number| null,packageCode: number| null,countedQuantity:number| null}>({ codeNumber: null, packageCode: null, countedQuantity: null });
    const [prefix, setPrefix] = useState<string>('');
    const [returnTicketTransferOrderDetailViews, setReturnTicketTransferOrderDetailViews] = useState<GroupedPackageViewGrouped[]>([]);
    const [totalCodeNumber, setTotalCodeNumber] = useState<number | null>(null);

function groupByIdAndName(packages: GroupedPackageView[]): GroupedPackageViewGrouped[] {
    const grouped = packages.reduce((acc, pkg) => {
        const key = `${pkg.id}-${pkg.name}`;
        if (!acc[key]) {
            acc[key] = {
                id: pkg.id,
                name: pkg.name,
                totalTickets: pkg.totalTickets,
                packages: []
            };
        }
        acc[key].packages.push(pkg);
        return acc;
    }, {} as { [key: string]: GroupedPackageViewGrouped });

    return Object.values(grouped);
}
    const splitDetailsToRows = (details: number[], chunkSize: number): number[][] => {
        const rows = [];
        for (let i = 0; i < details.length; i += chunkSize) {
            rows.push(details.slice(i, i + chunkSize));
        }

        // Bổ sung giá trị null cho các hàng chưa đủ kích thước
        rows.forEach(row => {
            while (row.length < chunkSize) {
                row.push(null);
            }
        });

        return rows;
    }
    
    const groupByPackageCode = (data: ReturnTicketTransferStorageOrderItemDetailIRes[], chunkSize: number): GroupedPackageView[] => {
        // let totalTickets = 0
        const grouped = data.reduce((acc, curr) => {
            const { packageCodes, countedQuantity, codeNumber, performerId, performerName, ticketReturnCounting2stOrderDetailId,
                returnTicketTransferStorageOrderDetailId,
                returnTicketTransferStorageOrderId,
                ticketReturnOrderId } = curr;

                for (let index = 0; index < packageCodes.length; index++) {
                    const packageCode = packageCodes[index];
                    if (!acc[`${performerId}:${packageCode}`]) {
                        acc[`${performerId}:${packageCode}`] = {
                            packageCode: packageCode,
                            totalTickets: 0,
                            details: [],
                            ticketPerBag: 0,
                            id: performerId,
                            name: performerName,
                            ticketReturnCounting2stOrderDetailId: ticketReturnCounting2stOrderDetailId,
                            ticketReturnOrderId: ticketReturnOrderId,
                            performerId: performerId,
                            returnTicketTransferStorageOrderDetailId: returnTicketTransferStorageOrderDetailId,
                            returnTicketTransferStorageOrderId: returnTicketTransferStorageOrderId
                        };
                    }
                   
                    acc[`${performerId}:${packageCode}`].details.push(codeNumber);
                    acc[`${performerId}:${packageCode}`].codeNumberPerBag = acc[`${performerId}:${packageCode}`].details.length;
                    acc[`${performerId}:${packageCode}`].ticketPerCodeNumber = acc[`${performerId}:${packageCode}`].details.map(e => ({
                        codeNumber: e,
                        total: data.find(t => t.codeNumber == e)?.countedQuantity ?? 0,
                        ticketReturnCounting2stOrderDetailId: data.find(t => t.codeNumber == e)?.ticketReturnCounting2stOrderDetailId ?? 0
                    })).filter(e => e.codeNumber !== null);
                }
                // totalTickets += countedQuantity || 0;
                acc[`${performerId}:${packageCodes[0]}`].ticketPerBag += countedQuantity || 0;

            return acc;
        }, {});

        return (Object.values(grouped) as any[]).map(group => ({
            ...group,
            details: splitDetailsToRows(group.details, chunkSize),
        }));
    }
    const getRowspanAndTotalTicket = (id: string, arr: GroupedPackageView[]): { rowSpan: number, total: number } =>{
        let a = arr.filter(t => t.performerId === id);
        let rowSpan = 0;
        let total = 0;
        a.forEach((e) => {
            rowSpan += e.details.length,
                total += e.ticketPerBag
        })


        return { rowSpan: rowSpan, total: total };
    }
    
    const mapToDataViewRes = (data: ReturnTicketTransferStorageOrderItemDetailIRes[]): GroupedPackageView[] => {
        const result = groupByPackageCode(data, 6);
        setTotal({
            packageCode: new Set(result.map(e => e.packageCode)).size,
            codeNumber: uniq(flattenDeep(res.details.map(d => d.codeNumber))).length,
            countedQuantity: res.details.reduce((sum, group) => sum + group.countedQuantity, 0)
        })
        result.forEach(e => {
            let item = getRowspanAndTotalTicket(e.performerId, result)
            e.rowSpan = item.rowSpan,
                e.totalTickets = item.total
        })
        return result;

        }
        useEffect(() => {
            if (res && res.details) {
                setReturnTicketTransferOrderDetailViews(
                    groupByIdAndName(mapToDataViewRes(res.details.map(e => ({
                        packageCodes: e.packageCodes, countedQuantity: e.countedQuantity, codeNumber: e.codeNumber, performerId: e.performerId, performerName: e.performerName, ticketReturnCounting2stOrderDetailId: e.ticketReturnCounting2stOrderDetailId,
                        ticketReturnOrderId: e.ticketReturnOrderId,
                        returnTicketTransferStorageOrderDetailId: e.returnTicketTransferStorageOrderDetailId,
                        returnTicketTransferStorageOrderId: e.returnTicketTransferStorageOrderId,
                    }))).sort((a, b) => a.id.localeCompare(b.id)))
                    
            )         
            }
        }, [res]);
        console.log(returnTicketTransferOrderDetailViews[0]?.packages[0]?.details);
        
        useEffect(()=>{
            const entity = returnTicketTransferOrderDetailViews.find(e => e.packages.length && e.packages.some(pkg => pkg.details.length && pkg.details.some(d => d.some(d1 => d1 !== null))));
            const calculatedPrefix = entity ? entity.packages.find(pkg => pkg.details.some(d => d.some(d1 => d1 !== null)))?.details[0][0]?.slice(0, 2) : null;
            setPrefix(calculatedPrefix);

            const totalCodeNumber = returnTicketTransferOrderDetailViews.reduce((acc, group) => {
                return acc + group.packages.reduce((pkgAcc, pkg) => {
                    return pkgAcc + pkg.details.reduce((detailAcc, detail) => {
                        return detailAcc + detail.filter(d => d !== null).length;
                    }, 0);
                }, 0);
            }, 0);
            setTotalCodeNumber(totalCodeNumber);
        },[returnTicketTransferOrderDetailViews]);
        console.log(prefix);
        
        
        const onRefresh = useCallback(() => {
            setRefreshing(true);
            setTimeout(async () => {
                setRefreshing(false);
                await refetch();
            }, 2000);
        }, []);
    

    //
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

    // const calculateDetail = (data: TicketReturnDeliveryDetailRes[]) => {
    //     const totalQuantity = data.reduce((acc, item) => {
    //         return acc + (item.quantity ?? 0);
    //     }, 0);
    //     const totalValue = data.reduce((acc, item) => {
    //         return acc + (item.prizePrice * (item.quantity ?? 0));
    //     }, 0);
    //     settotalDetailQuantity(totalQuantity);
    //     settotalDetailValue(totalValue);
    // }

    // const { mutateAsync } = useUpdateTicketReturnDeliveryMutation();
    // const { mutateAsync: updateProcess } = useUpdateWorkflowRequestMutation();
    const toast = useToast()
    const [refreshing, setRefreshing] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const [isRecall, setIsRecall] = useState(false);

    
    const onPressDetail = (childDatas: TableChildrendData[]) => {
        calculateChild(childDatas);
        setChildrendData(childDatas)
        setModalVisible(true);
    }
    const handleUpdateWorkflow = async (requestId?: string) => {
        // const req = {
        //     requestId
        // } as TicketReturnDeliveryUpdateWorkflowRequestReq;
        // if (!res?.ticketTransferExpertiseOrderId) {
        //     alert('Mã phiếu chưa hợp lệ');
        //     return;
        // };
        // try {
        //     await updateProcess({ id: res?.ticketTransferExpertiseOrderId!, request: req });
        //     setIsDialogOpen(false);
        // } catch (e) {
        //     alert('Quy trình duyệt chưa được cập nhật');
        //     console.log(e);
        // }
    }
    const handleRecall = async () => {
        // const req = {
        //     requestId: null
        // } as TicketReturnDeliveryUpdateWorkflowRequestReq;
        // if (!res?.ticketTransferExpertiseOrderId) {
        //     alert('Mã phiếu chưa hợp lệ');
        //     return;
        // };
        // try {
        //     await updateProcess({ id: res?.ticketTransferExpertiseOrderId!, request: req });
        //     // setIsDialogOpen(false);
        //     setIsRecall(false)
        // } catch (e) {
        //     alert('Quy trình duyệt chưa được cập nhật');
        //     console.log(e);
        // }
    }
    const handleUpdateStatus = async (status: string) => {
        // const req = res as TicketReturnDeliveryUpdateReq;
        // req.statusId = status ?? 'TICKET_TRANSFER_EXPERTISE_ORDER_STATUS_NEW';
        // console.log(req);
        // if (!req.ticketTransferExpertiseOrderId) {
        //     alert('Lỗi dữ liệu, vui lòng thử lại sau');
        // }
        // try {
        //     await mutateAsync({ id: req.ticketTransferExpertiseOrderId!, req: req });
        //     setIsDialogOpen(false);
        //     if (isRecall) setIsRecall(false)
        // } catch (e) {
        //     alert('Vui lòng thử lại sau');
        //     console.log(e);
        // }
    }
    const handleDelete = async () => {
        // const req = res as TicketReturnDeliveryUpdateReq;
        // req.isUsed = false;
        // if (!req.ticketTransferExpertiseOrderId) {
        //     alert('Lỗi dữ liệu, vui lòng thử lại sau');
        // }
        // await mutateAsync({ id: req.ticketTransferExpertiseOrderId!, req: req });
        // navigation.goBack();
    }
    const [modalVisible, setModalVisible] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    // const onPressPrintTable = useCallback(async (res: TicketReturnDeliveryRes) => {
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
        // navigation.navigate(Paths.TicketReturnDeliveryCreateScreen, { action: Actions.Edit, id: id });
    };


    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-3">
                <Box className="md:hidden">
                    {/* HEADER */}
                    <MobileHeader               
                        title={t('lottery.ticketReturnDeliveryDetail')}
                        // ẨN NÚT SỬA
                        // rightComponent={
                        //     res?.statusId === "TICKET_TRANSFER_EXPERTISE_ORDER_STATUS_DONE"
                        //         ? null
                        //         :
                        //         res?.returnTicketTransferStorageOrderId != null ? (
                        //             <Pressable onPress={() => navigateToEdit(res?.returnTicketTransferStorageOrderId!)}>
                        //                 <Icon as={Edit} className="text-blue-500" size='xl' />
                        //             </Pressable>
                        //         ) : null
                        // }
                    />

                </Box>
                <SegmentedControl
                    values={[t('lottery.detail'), t('lottery.handoverInformation'), t('lottery.document'), t('lottery.diary')]}
                    selectedIndex={tabIndex}
                    onChange={(event) => {
                        setTabIndex(event.nativeEvent.selectedSegmentIndex)
                    }}
                    style={{
                        height: 40,
                        margin: 10,
                    }}
                />
                {tabIndex == 0 && (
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
                                                    {res?.returnTicketTransferStorageOrderId}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.deliveryDate')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {new Date(res?.returnTicketTransferStorageOrderDate!).toLocaleDateString('vi-VN')}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-3">
                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.warehouse')}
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
                                                        className={`border border-border-300 rounded-lg  py-2 px-5 ${res.statusId === 'RETURN_TICKET_TRANSFER_STORAGE_ORDER_STATUS_NEW'
                                                        ? "bg-primary-500" : res.statusId === 'RETURN_TICKET_TRANSFER_STORAGE_ORDER_STATUS_DONE' ? "bg-green-600" : ""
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
                                                    {t('lottery.ticketPeriod')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {res?.ticketPeriodId}
                                                </Text>
                                            </VStack>
                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.rewardDate')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {new Date(res?.rewardDate).toLocaleDateString('vi-VN')}
                                                </Text>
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
                                                    {res?.ticketTypePriceValue}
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
                                                    {t('lottery.position')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {
                                                        res?.deliveryByJobTitle ?? '_'}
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
                                                    {t('lottery.position')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.receivedByJobTitle ?? '_'}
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

                {tabIndex == 1 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.returnTicketTransferStorageOrderId ?
                            // Details
                            <View  className="h-full pt-3 flex-1">
                                <ScrollView>
                                <VStack className="my-4 gap-5 px-4">
                                {Array.isArray(returnTicketTransferOrderDetailViews) && returnTicketTransferOrderDetailViews.length > 0 ? (
                                    returnTicketTransferOrderDetailViews.map((data, i) => (
                                    <VStack key={data.id} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                        <Text className="text-typography-900 text-base font-medium">
                                        {data.name}
                                        </Text>
                                        <Divider></Divider>
                                        {Array.isArray(data.packages) && data.packages.length > 0 ? (
                                    data.packages.map((p, i) => (
                                        <VStack key={p.returnTicketTransferStorageOrderDetailId}>
                                            <HStack className="justify-between">
                                            <VStack className="justify-between">
                                                <Text className="font-medium">{t('lottery.envelopeCode')}: {p?.packageCode}</Text>
                                                <Text className="font-medium">{t('lottery.quantityCoupons')}: {new Intl.NumberFormat('vi-VN').format(p?.codeNumberPerBag)} </Text>
                                                <Text className="font-medium">{t('lottery.couponCodeDetails')} {prefix?'( '+prefix +"... )":null} :</Text>
                                                <VStack>
                                                {p?.details?.map((d, i) => 
                                                    <HStack key={i}  className="">
                                                    {d.map((e, i) => (
                                                        <Text key={i}> {e? e.slice(2): null} </Text>
                                                    ))}
                                                    </HStack> 
                                                )}
                                                </VStack>
                                            </VStack>
                                        </HStack>
                                        <Divider></Divider>
                                        </VStack>

                                    ))): null}
                                    <Text className="text-typography-900 text-base font-medium">
                                        {t('lottery.totalVotes')}: {new Intl.NumberFormat('vi-VN').format(data?.totalTickets)}
                                    </Text>
                                    </VStack>
                                    )) 
                                ) : null}
                                </VStack>

                                    {/* <Actionsheet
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
                                                            {new Intl.NumberFormat('de-DE').format(totalChildQuantity ?? 0)}
                                                        </Text>
                                                    </HStack>
                                                    <HStack className="gap-2">
                                                        <Text className="text-slate-800 font-semibold">
                                                            {t('lottery.intoMoney')}:
                                                        </Text>
                                                        <Text className="text-slate-800 text-base font-semibold">
                                                            {new Intl.NumberFormat('de-DE').format(res.returnTicketCount ?? 0)}
                                                        </Text>
                                                    </HStack>
                                                </HStack>
                                                <Button onPress={() => setModalVisible(false)}>
                                                    <Text className="text-white">Close</Text>
                                                </Button>
                                            </View>

                                        </ActionsheetContent>
                                    </Actionsheet> */}
                                </ScrollView>
                                <Footer>
                                    <VStack className="text-lg p-4 justify-between bg-white border-t border-b border-border-300 fixed bottom-0 left-0 right-0">
                                        <HStack className="gap-2">
                                            <Text className="text-slate-800 font-semibold">
                                                {t('lottery.totalNumberVotesPerBag')}:
                                            </Text>
                                            <Text className="text-slate-800 text-base font-semibold">
                                                {new Intl.NumberFormat('de-DE').format(totalCodeNumber ?? 0)}
                                            </Text>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <Text className="text-slate-800 font-semibold">
                                                {t('lottery.totalTickets')}:
                                            </Text>
                                            <Text className="text-slate-800 text-base font-semibold">
                                                {new Intl.NumberFormat('de-DE').format(res.returnTicketCount ?? 0)}
                                            </Text>
                                        </HStack>
                                    </VStack>
                                </Footer>
                            </View>
                            : null
                    )
                )
                }
                {tabIndex == 2 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.returnTicketTransferStorageOrderId ?
                            <CmDocument pageId='PAGE_COLUMN_CONFIG_RETURN_TICKET_TRANSFER_STORAGE_ORDER' pageKey={res?.returnTicketTransferStorageOrderId ?? ''} />
                            : null
                    )
                )
                }
                {tabIndex == 3 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.returnTicketTransferStorageOrderId ?
                            <CmActivity pageId={"PAGE_COLUMN_CONFIG_RETURN_TICKET_TRANSFER_STORAGE_ORDER"} pageKey={res?.returnTicketTransferStorageOrderId ?? ''} />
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
                processTypeId={'PAGE_COLUMN_CONFIG_RETURN_TICKET_TRANSFER_STORAGE_ORDER'} />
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

export default TicketReturnDeliveryDetailScreen;
