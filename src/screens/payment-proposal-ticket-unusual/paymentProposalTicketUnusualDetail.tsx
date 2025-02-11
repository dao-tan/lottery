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
    HStack,
    Heading,
    Icon,
    Menu,
    Pressable,
    ScrollView,
    Text,
    Toast,
    ToastTitle,
    TrashIcon,
    VStack,
    View,
    useToast
} from "@common-ui";
import { t } from "i18next";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, RefreshControl } from "react-native";
import MobileHeader from "../../components/ui/header/header";

import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomerSegmentedControl";
import { Footer } from "@expo/html-elements";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Edit, SendIcon } from "lucide-react-native";
import moment from "moment/moment";
import { ReadingConfig, doReadNumber } from "../../common/read-vietnamese-number";
import { sampleImageBase64, toDotNumberUnit } from "../../common/util/util";
import { CmActivity } from "../../components/system/activity/activity";
import { CmDocument } from "../../components/system/document/document";
import CmProcess from "../../components/system/system-approval-list/cm-process";
import SystemApprovalListPopup from "../../components/system/system-approval-list/popup-approval-list";
import Refresh from "../../components/ui/error/error";
import { PaymentProposalTicketUnusualDetailRes, PaymentProposalTicketUnusualUpdateReq } from "../../hooks/domain/payment-proposal-ticket-unusual/types";
import { usePaymentProposalTicketUnusual } from "../../hooks/domain/payment-proposal-ticket-unusual/usePaymentProposalTicketUnusual";
import { TicketRewardedOrderDetailRes, TicketRewardedOrderRes } from "../../hooks/domain/ticket-reward-order/types";
import * as SunmiPrinterLibrary from '../../index';
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
const PaymentProposalTicketUnusualDetailScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailTicketRewardOrderScreen> }) => {
    const [tabIndex, setTabIndex] = React.useState(0);
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);
    const [isShare, setIsShare] = useState(false);
    const { usePaymentProposalTicketUnusualByIdQuery, usePaymentProposalTicketUnusualUpdateMutation, usePaymentProposalTicketUnusualUpdateWorkFlowMutation } = usePaymentProposalTicketUnusual();
    const { data: res, error, isLoading, isError, refetch, isSuccess } = usePaymentProposalTicketUnusualByIdQuery(route.params.id);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { mutateAsync } = usePaymentProposalTicketUnusualUpdateMutation();
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.CreatePaymentProposalTicketUnusualScreen, { action: Actions.Edit, id });
    };
    const toast = useToast()
    const [refreshing, setRefreshing] = React.useState(false);
    const [isDelete, setIsDelete] = React.useState(false);
    const [isRecall, setIsRecall] = React.useState(false);
    const handleUpdate = async (requestId?: string) => {
        const prizeStructureUpdateReq = res as PaymentProposalTicketUnusualUpdateReq;
        prizeStructureUpdateReq.requestId = requestId;
        if (!requestId) prizeStructureUpdateReq.statusId = 'PAYMENT_PROPOSAL_TICKET_UNUSUAL_STATUS_NEW';
        console.log(prizeStructureUpdateReq);
        if (!prizeStructureUpdateReq.paymentProposalTicketUnusualId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await mutateAsync({ id: prizeStructureUpdateReq.paymentProposalTicketUnusualId!, body: prizeStructureUpdateReq });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Lỗi khởi tạo quy trình duyệt, vui lòng thử lại sau');
            console.log(e);
        }
    }
    const handleUpdateStatus = async (status: string) => {
        const prizeStructureUpdateReq = res as PaymentProposalTicketUnusualUpdateReq;
        prizeStructureUpdateReq.statusId = status ?? 'PAYMENT_PROPOSAL_TICKET_UNUSUAL_STATUS_NEW';
        console.log(prizeStructureUpdateReq);
        if (!prizeStructureUpdateReq.paymentProposalTicketUnusualId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await mutateAsync({ id: prizeStructureUpdateReq.paymentProposalTicketUnusualId!, body: prizeStructureUpdateReq });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Lỗi khởi tạo quy trình duyệt, vui lòng thử lại sau');
            console.log(e);
        }
    }
    const handleDelete = async () => {
        const prizeStructureUpdateReq = res as PaymentProposalTicketUnusualUpdateReq;
        prizeStructureUpdateReq.isUsed = false;
        if (!prizeStructureUpdateReq.paymentProposalTicketUnusualId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await mutateAsync({ id: prizeStructureUpdateReq.paymentProposalTicketUnusualId!, body: prizeStructureUpdateReq });
        console.log('jjjj');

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
    const navigateToPaymentOrder = async (id: string) => {
        if (!id) return;
        navigation.navigate(Paths.DetailPaymentOrderScreen, { id });
    }
    const navigateToBankTransferRequest = async (id: string) => {
        if (!id) return;
        navigation.navigate(Paths.BankTransferRequestDetailScreen, { id });
    }
    const [showActionsheet, setShowActionsheet] = React.useState(false)
    const handleClose = () => setShowActionsheet(false)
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
                ['Ngày bảng kê:', !res?.ticketRewardedOrderDate ? '' :
                    moment(res?.ticketRewardedOrderDate).format('DD/MM/YYYY')
                    ,],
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
            console.log(`isPrepared is ${isPrepared} `)
            // const {
            //     serialNumber,
            //     printerVersion,
            //     serviceVersion,
            //     printerModal,
            //     paperWidth,
            //     pixelWidth,
            // } = await SunmiPrinterLibrary.getPrinterInfo()
            // console.log(`serialNumber is ${ serialNumber } `)
            // console.log(`printerVersion is ${ printerVersion } `)
            // console.log(`serviceVersion is ${ serviceVersion } `)
            // console.log(`printerModal is ${ printerModal } `)
            // console.log(`paperWidth is ${ paperWidth } `)
            // console.log(`pixelWidth is ${ pixelWidth } `)

            // const printedLength = await SunmiPrinterLibrary.getPrintedLength()
            // console.log(`printedLength is ${ printedLength } `)

            // const { value, description } = await SunmiPrinterLibrary.getPrinterState()
            // console.log(`getPrinterState is(${ value }, ${ description }).`)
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
                    ['center', 'left', 'left', 'right'],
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


    const handleMoney = (totalAmount: number) => {
        const config = new ReadingConfig()
        config.unit = ['đồng']
        return doReadNumber(config, totalAmount?.toString() ?? '0')
    }
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-3">
                <Box>
                    <MobileHeader
                        title={t('lottery.paymentProposalTicketUnusual')}
                        rightComponent={
                            res?.statusId === "PAYMENT_PROPOSAL_TICKET_UNUSUAL_STATUS_DONE"
                                ? null
                                :
                                res?.paymentProposalTicketUnusualId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res.paymentProposalTicketUnusualId)}>
                                        <Icon as={Edit} className="text-primary" size='xl' />
                                    </Pressable>
                                ) : null
                        }
                    />

                </Box>
                <CustomSegmentedControl
                    values={[
                        t('lottery.general*'),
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
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : !isSuccess ? null : (
                        res && <VStack className="h-full flex-1">
                            <ScrollView refreshControl={
                                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                            }>
                                <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                                    <HStack className="justify-between">
                                        <Text className="text-slate-800 font-semibold text-lg"
                                        >
                                            {t('lottery.general')}
                                        </Text>

                                    </HStack>
                                    <Divider />

                                    {
                                        res?.requestId != null ?
                                            <CmProcess requestId={res?.requestId!} modelChange={function (value: string): void {
                                                if (value == 'DONE') {
                                                    handleUpdateStatus('PAYMENT_PROPOSAL_TICKET_UNUSUAL_STATUS_APPROVED');
                                                    return;
                                                }
                                                if (value == 'RETURN') {
                                                    handleUpdateStatus('PAYMENT_PROPOSAL_TICKET_UNUSUAL_STATUS_NEW');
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
                                                {res?.paymentProposalTicketUnusualId}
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
                                                {res.paymentProposalTicketUnusualDate ? moment(res.paymentProposalTicketUnusualDate).format('DD/MM/YYYY HH:mm') : '_'}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-3">
                                        <VStack className="flex-1 gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.countingDate')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {(res?.startDate? moment(res.startDate).format('DD/MM/YYYY') : '-') +' - '+ (res?.endDate? moment(res.endDate).format('DD/MM/YYYY HH:mm') : '-')}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.status')}
                                            </Text>

                                            <StatusMenu statusName={res.statusName} statusId={res.statusId} onStatusChange={handleUpdateStatus} />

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
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res.ticketTypeName?? '_'}
                                            </Text>
                                        </VStack>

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
                                    </HStack>
                                    <HStack className="gap-3">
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
                                                {res.requestByName?? '_'}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.unit')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.requestByDepartmentName ?? '_'}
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


                            </ScrollView>


                        </VStack>
                    )
                )}
                {tabIndex == 1 && (
                    <VStack className="flex-1 gap-3">
                        <ScrollView className="flex-1" refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                        }>
                            <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between m-3" space="sm">
                                <Text className="text-slate-800 font-medium text-lg">
                                    {t('lottery.unusualTicketDetail')} 
                                </Text>
                                <Divider />
                                {res?.paymentProposalTicketUnusualDetails.map((ticket, index) => (
                                    <React.Fragment key={index}>
                                        <WinningPrizeItem ticket={ticket} index={index} />
                                        <Divider />
                                    </React.Fragment>
                                ))}
                            </VStack>
                        </ScrollView>

                    </VStack>
                )}



                {tabIndex == 2 &&
                    (
                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                            res?.paymentProposalTicketUnusualId ?
                                <CmDocument pageId='PAGE_COLUMN_CONFIG_PAYMENT_PROPOSAL_TICKET_UNUSUAL' pageKey={res?.paymentProposalTicketUnusualId ?? ''} />
                                : null
                        ))
                }

                {tabIndex == 3 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.paymentProposalTicketUnusualId ?
                            <CmActivity pageId={"PAGE_COLUMN_CONFIG_PAYMENT_PROPOSAL_TICKET_UNUSUAL"} pageKey={res?.paymentProposalTicketUnusualId ?? ''} />
                            : null
                    )

                )
                }

            </VStack>
            <Footer>
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : <View className="pt-4  bg-white border-t border-border-300">
                    <HStack className="justify-evenly items-center">
                        {
                            res?.statusId === "PAYMENT_PROPOSAL_TICKET_UNUSUAL_STATUS_APPROVED" || res?.statusId === "PAYMENT_PROPOSAL_TICKET_UNUSUAL_STATUS_DONE"
                                ? null
                                : (
                                    <Pressable onPress={() => setIsDelete(true)}>
                                        <VStack className="gap-2 items-center">
                                            <Icon as={TrashIcon} className="text-red-600" size='md' />
                                            <Text className="text-sm text-red-600">
                                                {t('lottery.delete')}
                                            </Text>
                                        </VStack>
                                    </Pressable>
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
                                    // res.statusId != "PAYMENT_PROPOSAL_TICKET_UNUSUAL_STATUS_DONE" ?
                                    <Pressable onPress={() => setIsRecall(true)}>
                                        <VStack className="gap-2 items-center">
                                            <Icon as={SendIcon} className="text-gray-600" size='xl' />
                                            <Text>
                                                {t('lottery.recallRequest')}
                                            </Text>
                                        </VStack>
                                    </Pressable>
                                    // : null

                                )
                        }
                    </HStack>
                </View>
                }
            </Footer >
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
                processTypeId={'PAGE_COLUMN_CONFIG_PAYMENT_PROPOSAL_TICKET_UNUSUAL'} />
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
                        <Button action="negative" onPress={() => handleUpdate()}>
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
        </View >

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
                    className={`border border-border-300 rounded-lg py-2 px-5 ${statusId === 'PAYMENT_PROPOSAL_TICKET_UNUSUAL_STATUS_NEW'
                        ? 'bg-primary-500'
                        : statusId === 'PAYMENT_PROPOSAL_TICKET_UNUSUAL_STATUS_APPROVED'
                            ? 'bg-cyan-700'
                            : statusId === 'PAYMENT_PROPOSAL_TICKET_UNUSUAL_STATUS_DONE'
                                ? 'bg-green-600'
                                : ''
                        }`}
                    {...triggerProps}
                >
                    <ButtonText className="text-typography-0">{t(statusName)}</ButtonText>
                </Button>
            )}
        >
            {/* <MenuItem
                onPress={() => onStatusChange('PAYMENT_PROPOSAL_TICKET_UNUSUAL_STATUS_NEW')}
                key="PAYMENT_PROPOSAL_TICKET_UNUSUAL_STATUS_NEW"
            >
                <MenuItemLabel size="xl">{t('com.new')}</MenuItemLabel>
            </MenuItem>
            <MenuItem
                onPress={() => onStatusChange('PAYMENT_PROPOSAL_TICKET_UNUSUAL_STATUS_DONE')}
                key="PAYMENT_PROPOSAL_TICKET_UNUSUAL_STATUS_DONE"
            >
                <MenuItemLabel size="xl">{t('com.approval')}</MenuItemLabel>
            </MenuItem> */}
        </Menu>
    );
};

const WinningPrizeItem = ({ ticket, index, }: { ticket: PaymentProposalTicketUnusualDetailRes, index: number }) => {
    return (
        <VStack className="gap-4 py-4">
            <HStack className="gap-3">
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.prize(d)')}
                    </Text>
                    <Text
                        numberOfLines={1} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {toDotNumberUnit(ticket.prizePrice)?? '_'}
                    </Text>
                </VStack>

                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.symbol')}
                    </Text>
                    <Text
                        numberOfLines={1} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {ticket.ticketPeriodId ?? '_'}
                    </Text>
                </VStack>
            </HStack>
            <HStack className="gap-3">
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.prize(d)')}
                    </Text>
                    <Text
                        numberOfLines={1} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {toDotNumberUnit(ticket.prizePrice)?? '_'}
                    </Text>
                </VStack>

                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.symbol')}
                    </Text>
                    <Text
                        numberOfLines={1} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {ticket.ticketPeriodId ?? '_'}
                    </Text>
                </VStack>
            </HStack>
            <HStack className="gap-3">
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
                        {ticket.rewardDate ? moment(ticket.rewardDate).format('DD/MM/yyyy') : '_'}
                    </Text>
                </VStack>

                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.ticketNumber')}
                    </Text>
                    <Text
                        numberOfLines={1} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {ticket.ticketNumber}
                    </Text>
                </VStack>
            </HStack>
            <HStack className="gap-3">
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.serial')}
                    </Text>
                    <Text
                        numberOfLines={1} // Limit to 2 lines
                        ellipsizeMode="tail" // Add "..." at the end if truncated
                    >
                        {ticket.ticketCharacters}
                    </Text>
                </VStack>
            </HStack>
          
            <Text className="text-md font-medium text-typography-900 text-slate-500">
                {t('lottery.ticketCurrentStatus')}
            </Text>
            <Text className="text-md text-typography-900">
                {ticket.content}
            </Text>
        </VStack>
    );
};
export default PaymentProposalTicketUnusualDetailScreen;
