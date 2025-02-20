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
import { TicketPrintingStockInReq, TicketPrintingStockInWorkflowReq } from "@/src/hooks/domain/ticket-printing-stock-in/types";
import { useTicketPrintingStockIn } from "@/src/hooks/domain/ticket-printing-stock-in/use-ticket-printing-stock-in";
import { Footer } from "@expo/html-elements";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Edit, SendIcon } from "lucide-react-native";
import { CmActivity } from "../../components/system/activity/activity";
import { CmDocument } from "../../components/system/document/document";
import CmProcess from "../../components/system/system-approval-list/cm-process";
import SystemApprovalListPopup from "../../components/system/system-approval-list/popup-approval-list";
import Refresh from "../../components/ui/error/error";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import * as SunmiPrinterLibrary from './../../../src/index';
const DetailTicketPrintingStockInScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailTicketPrintingStockInScreen> }) => {
    const { useTicketPrintingStockInByIdQuery, useTicketPrintingStockInUpdateMutation, useUpdateWorkflowRequestMutation } = useTicketPrintingStockIn();
    const { data: res, error, isLoading, isError, refetch } = useTicketPrintingStockInByIdQuery(route.params.id);

    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { mutateAsync } = useTicketPrintingStockInUpdateMutation();
    const [isRecall, setIsRecall] = React.useState(false);
    const { mutateAsync: updateProcess } = useUpdateWorkflowRequestMutation();
    const [tabIndex, setTabIndex] = React.useState(0);
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.CreateTicketPrintingStockInScreen, { action: Actions.Edit, id: id });
    };
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);
    const [refreshing, setRefreshing] = React.useState(false);
    const toast = useToast()
    const [showActionsheet, setShowActionsheet] = React.useState(false)
    const handleClose = () => setShowActionsheet(false)
    const handleUpdateWorkflow = async (requestId?: string) => {
        const req = {
            requestId
        } as TicketPrintingStockInWorkflowReq;
        if (!res?.ticketPrintingStockInId) {
            alert('Mã phiếu chưa hợp lệ');
            return;
        };

        try {
            await updateProcess({ id: res?.ticketPrintingStockInId!, request: req });
            if (!requestId) handleUpdateStatus('TICKET_PRINTING_STOCKIN_STATUS_NEW');
            setIsDialogOpen(false);
            setIsRecall(false);
        } catch (e) {
            //  alert('Quy trình duyệt chưa được cập nhật');
            console.log(e);
        }
    }
    const handleDelete = async () => {
        const ticketPrintingPrintingStockInUpdateReq = res as TicketPrintingStockInReq;
        ticketPrintingPrintingStockInUpdateReq.isUsed = false;
        if (!ticketPrintingPrintingStockInUpdateReq.ticketPrintingStockInId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await mutateAsync({ id: ticketPrintingPrintingStockInUpdateReq.ticketPrintingStockInId!, body: ticketPrintingPrintingStockInUpdateReq });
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
    const handleUpdateStatus = async (status: string) => {
        const req = res as TicketPrintingStockInReq;
        req.statusId = status ?? 'TICKET_PRINTING_STOCKIN_STATUS_NEW';
        console.log(req);
        if (!req.ticketPrintingStockInId) {
            alert('Mã kế hoạch chưa có');
        }
        try {
            console.log(req);

            await mutateAsync({ id: req.ticketPrintingStockInId!, body: req });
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
                        title={t('lottery.ticketPrintingStockInDetail')}
                        rightComponent={
                            res?.statusId === "TICKET_PRINTING_STOCKIN_STATUS_APPROVED"
                                ? null
                                :
                                res?.ticketPrintingStockInId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res.ticketPrintingStockInId)}>
                                        <Icon as={Edit} className="text-blue-500" size='xl' />
                                    </Pressable>
                                ) : null
                        }
                    />

                </Box>
                <CustomSegmentedControl
                    values={[t('lottery.detail'), t('lottery.stockIn'), t('lottery.document'), t('lottery.diary')]}
                    selectedIndex={tabIndex}
                    onChange={
                        setTabIndex}
                />
                {tabIndex == 0 && (
                    <VStack className="flex-1">
                        {isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                            <ScrollView className="flex-1" refreshControl={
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
                                                    handleUpdateStatus('TICKET_PRINTING_STOCKIN_STATUS_APPROVED');
                                                    return;
                                                }
                                                if (value == 'RETURN') {
                                                    handleUpdateStatus('TICKET_PRINTING_STOCKIN_STATUS_NEW');
                                                    return;
                                                }
                                            }} /> : null}
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.voteNumber')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.ticketPrintingStockInId}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.warehouseEntryDate')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.ticketPrintingStockInDate ? new Date(res?.ticketPrintingStockInDate!).toLocaleDateString('vi-VN') : null}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.warehouse')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res.stockZoneName ?? '_'}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.status')}
                                            </Text>
                                            <HStack space="md" reversed={false} >
                                                <Box
                                                    className={`border border-border-300 rounded-lg  py-2 px-5 ${res?.statusId === 'TICKET_PRINTING_STOCKIN_STATUS_NEW'
                                                        ? "bg-primary-500" : res?.statusId === 'TICKET_PRINTING_STOCKIN_STATUS_APPROVED' ? "bg-green-600"
                                                            : ""
                                                        }`}
                                                >
                                                    <Text className='text-typography-0'>
                                                        {
                                                            res?.statusId === 'TICKET_PRINTING_STOCKIN_STATUS_NEW' ? t('lottery.new') : res?.statusId === 'TICKET_PRINTING_STOCKIN_STATUS_APPROVED' ? t('com.processDone') : ''
                                                        }
                                                    </Text>
                                                </Box>
                                            </HStack>
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.printingPlan')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.ticketPrintingPlanId ?? '_'}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.vendor')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.vendorName ?? '_'}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.deliver')}
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {res?.deliveryByName ?? '_'}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.deliverySlipNumber')}
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {res?.stockOutId ?? '_'}
                                            </Text>
                                        </VStack>
                                    </HStack>

                                    <VStack className="gap-2">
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
                                <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3" space="sm">
                                    <HStack className="justify-between">
                                        <Text className="text-slate-800 font-semibold text-lg"
                                        >
                                            {t('lottery.receiveQRCodeEmailData')}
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
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.sender')}
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {res?.qrDeliveryByName ?? '_'}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.phoneNumber')}
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {res?.qrDeliveryByPhone ?? '_'}
                                            </Text>
                                        </VStack>
                                    </HStack>

                                    <VStack className="gap-2">
                                        <Text
                                            className="font-medium text-slate-500"
                                        >
                                            {t('lottery.emailAddress')}
                                        </Text>
                                        <Text
                                            numberOfLines={1}
                                            ellipsizeMode="tail"
                                        >
                                            {res?.qrDeliveryByEmail ?? '_'}
                                        </Text>
                                    </VStack>
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.receiveBy')}
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {res?.qrReceivedByName ?? '_'}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.phoneNumber')}
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {res?.qrReceivedByPhone ?? '_'}
                                            </Text>
                                        </VStack>
                                    </HStack>

                                    <VStack className="gap-2">
                                        <Text
                                            className="font-medium text-slate-500"
                                        >
                                            {t('lottery.emailAddress')}
                                        </Text>
                                        <Text
                                            numberOfLines={1}
                                            ellipsizeMode="tail"
                                        >
                                            {res?.qrReceivedByEmail ?? '_'}
                                        </Text>
                                    </VStack>
                                </VStack>
                            </ScrollView >
                        )}

                    </VStack>
                )}
                {tabIndex == 1 && (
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
                                                {t('lottery.enterTheTraditionalLotteryTicketWarehouse')}
                                            </Text>
                                        </HStack>
                                        <Divider />
                                        <HStack className="gap-2">
                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.ticketPeriod')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {res?.ticketPeriodId ?? '_'}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.rewardDate')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {res?.rewardDate ? new Date(res?.rewardDate!).toLocaleDateString('vi-VN') : null}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.ticketType')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {res?.ticketTypeName ?? '_'}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('com.parValue')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {res?.ticketTypePriceName ?? '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.quantityAccordingToDocuments')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {new Intl.NumberFormat('de-DE').format(res?.printingQuantity ?? 0)}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.uantityAccordingToActualReceipt')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {new Intl.NumberFormat('de-DE').format(res?.stockInQuantity ?? 0)}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.unitPrice*')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {new Intl.NumberFormat('de-DE').format(res?.price ?? 0)}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-2">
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
                                    </VStack>
                                </ScrollView >
                            </VStack>
                        )}

                    </VStack>
                )}
                {tabIndex == 2 && (

                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.ticketPrintingStockInId ?
                            <CmDocument pageId='PAGE_COLUMN_CONFIG_TICKET_PRINTING_STOCK_IN' pageKey={res?.ticketPrintingStockInId ?? ''} />
                            : null
                    )
                )
                }
                {tabIndex == 3 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.ticketPrintingStockInId ?
                            <CmActivity pageId={"PAGE_COLUMN_CONFIG_TICKET_PRINTING_STOCK_IN"} pageKey={res?.ticketPrintingStockInId ?? ''} />
                            : null
                    )

                )
                }

            </VStack>
            <Footer>
                {
                    res?.statusId === "TICKET_PRINTING_STOCKIN_STATUS_APPROVED"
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
                processTypeId={'PAGE_COLUMN_CONFIG_TICKET_PRINTING_STOCK_IN'} />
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

export default DetailTicketPrintingStockInScreen;