import React, { Fragment, useCallback, useState } from 'react';
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Actions, RootStackParamList } from "@/src/navigation/types";
import { Paths } from "@/src/navigation/paths";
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
    Avatar,
    AvatarFallbackText,
    AvatarImage,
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
} from "@common-ui";
import * as SunmiPrinterLibrary from "@/src";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { Edit, PrinterIcon, SendIcon } from "lucide-react-native";
import SegmentedControl from "@react-native-segmented-control/segmented-control";
import { ActivityIndicator, RefreshControl } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmProcess from "@/src/components/system/system-approval-list/cm-process";
import { CmDocument } from "@/src/components/system/document/document";
import { CmActivity } from "@/src/components/system/activity/activity";
import {
    useTicketReturnCounting2stOrder
} from "@/src/hooks/domain/ticket-return-counting-2st-order/useTicketReturnCounting2stOrder";
import {
    TicketReturnCounting2stOrderReq,
    TicketReturnCounting2stOrderUpdateWorkflowRequestReq
} from "@/src/hooks/domain/ticket-return-counting-2st-order/types";
import moment from "moment";
import { useUser } from "@/src/hooks";
import { CondPairNullary } from 'lodash';
import { useTicketReturnCounting2ndOrder } from '@/src/hooks/domain/ticket-return-counting-2nd-order/use-ticket-return-counting-2nd-order';
import { API_URL } from '@/src/services/instance';
import SystemApprovalListPopup from '@/src/components/system/system-approval-list/popup-approval-list';

const DetailTicketReturnCounting2StOrder = ({ route }: {
    route: RouteProp<RootStackParamList, Paths.DetailTicketReturnCounting2stOrderScreen>
}) => {

    const {
        useGetByIdQuery,
        useUpdateWorkFlow,
        useUpdateStatus,
        useDelete
    } = useTicketReturnCounting2stOrder();

    const {
        data: res,
        error,
        isLoading,
        isError,
        refetch
    } = useGetByIdQuery(route.params.id);
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes } = useGetCurrentUserQuery();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [isRecall, setIsRecall] = React.useState(false);
    const [isDelete, setIsDelete] = React.useState(false);
    const { mutateAsync: updateStatus } = useUpdateStatus();
    const { mutateAsync: updateProcessAsync } = useUpdateWorkFlow();
    const { mutateAsync: deleteById } = useDelete();
    // const { mutateAsync: confirmAsync } = useConfirmTicketReturnCounting2stOrderMutation();
    const [tabIndex, setTabIndex] = React.useState(0);
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.CreateTicketReturnCounting2stOrderScreen, { action: Actions.Edit, id: id });
    };
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);
    const [refreshing, setRefreshing] = React.useState(false);
    const toast = useToast()
    const [showActionsheet, setShowActionsheet] = React.useState(false)
    const handleClose = () => setShowActionsheet(false)


    const handleUpdateWorkflow = async (requestId?: string) => {
        const req = {
            requestId
        } as TicketReturnCounting2stOrderUpdateWorkflowRequestReq;
        if (!res?.ticketReturnCounting2stOrderId) {
            alert('Mã phiếu chưa hợp lệ');
            return;
        }

        try {
            await updateProcessAsync({ ticketReturnCounting2stOrderDetailId: res?.ticketReturnCounting2stOrderId!, body: req });
            if (!requestId) handleUpdateStatus('TICKET_RETURN_COUNTING_2ST_STATUS_NEW');
            setIsDialogOpen(false);
            setIsRecall(false);
        } catch (e) {
            //  alert('Quy trình duyệt chưa được cập nhật');
            console.log(e);
        }
    }
    const handleDelete = async () => {
        const req = res as TicketReturnCounting2stOrderReq;
        req.isUsed = false;
        if (!req.ticketReturnCounting2stOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }

        await deleteById({ ticketReturnCounting2stOrderDetailId: req.ticketReturnCounting2stOrderId! });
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
    const handleUpdateStatus = async (status: string) => {
        const req = res as TicketReturnCounting2stOrderReq;
        req.statusId = status ?? 'TICKET_RETURN_COUNTING_2ST_STATUS_NEW';
        console.log(req);
        if (!req.ticketReturnCounting2stOrderId) {
            alert('Mã bảng kê chưa có');
        }
        try {

            await updateStatus({ ticketReturnCounting2stOrderDetailId: req.ticketReturnCounting2stOrderId!, body: req });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Vui lòng thử lại sau');
            refetch();

        }
    }

    const totalQuantity = () => {
        return res.details.map(e => e.ticketReturnQuantity).reduce((a, b) => a + b, 0);
    }
    return (
        <View className="flex-1 h-full w-full bg-background-0">
            <VStack className="gap-3 h-full w-full">
                <Box className="">
                    <MobileHeader
                        title={t('lottery.ticketReturnCounting2stOrder') + ' #' + res?.ticketReturnCounting2stOrderId}
                        rightComponent={
                            res?.statusId === "TICKET_RETURN_COUNTING_2ST_STATUS_DONE"
                                ? null
                                : null
                            // res?.ticketReturnCounting2stOrderId != null ? (
                            //     <Pressable onPress={() => navigateToEdit(res.ticketReturnCounting2stOrderId)}>
                            //         <Icon as={Edit} className="text-primary" size='xl'/>
                            //     </Pressable>
                            // ) : null
                        }
                    />

                </Box>
                <SegmentedControl
                    className='w-full'
                    values={[t('lottery.detail'), t('lottery.handoverInformation'), t('lottery.document'), t('lottery.diary')]}
                    selectedIndex={tabIndex}
                    onChange={(event) => {
                        setTabIndex(event.nativeEvent.selectedSegmentIndex)
                    }}
                />
                {tabIndex == 0 && (
                    <VStack className="w-full h-full flex-1">
                        {isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ?
                            <Refresh onPress={refetch} /> : (
                                <VStack className="h-full w-full flex-1">
                                    <ScrollView refreshControl={
                                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                    }>
                                        <VStack
                                            className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3"
                                            space="sm">
                                            <HStack className="justify-between">
                                                <Text className="text-slate-800 font-semibold text-lg"
                                                >
                                                    {t('lottery.general')}
                                                </Text>
                                                {/* {
                                                    res ?
                                                        <Pressable disabled={isLoadingPrint} onPress={null}>
                                                            {isLoadingPrint ? (
                                                                <ActivityIndicator className="items-center"
                                                                    size="small" />
                                                            ) : (
                                                                <Icon as={PrinterIcon} size="xl" />
                                                            )}
                                                        </Pressable> : null
                                                } */}
                                            </HStack>
                                            <Divider />
                                            {
                                                res?.requestId != null ?
                                                    <CmProcess requestId={res?.requestId!}
                                                        modelChange={function (value: string): void {
                                                            if (value == 'DONE') {
                                                                handleUpdateStatus('TICKET_RETURN_COUNTING_2ST_STATUS_DONE');
                                                                return;
                                                            }
                                                            if (value == 'RETURN') {
                                                                handleUpdateStatus('TICKET_RETURN_COUNTING_2ST_STATUS_NEW');
                                                                return;
                                                            }
                                                            console.log(value, 'QUY TRINH');

                                                        }} /> : null}
                                            <HStack className="gap-3">
                                                <VStack className="flex-1 gap-3">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.recordCode')}
                                                    </Text>
                                                    <Text
                                                        numberOfLines={1} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {res?.ticketReturnCounting2stOrderId}
                                                    </Text>
                                                </VStack>

                                                <VStack className="flex-1 gap-3">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.recordDate')}
                                                    </Text>
                                                    <Text
                                                        numberOfLines={1} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {res?.ticketReturnCounting2stOrderDate ? moment(res?.ticketReturnCounting2stOrderDate!).format('DD/MM/yyyy HH:mm') : null}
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
                                                        ellipsizeMode="tail" className="text-base"
                                                    >
                                                        {t(res.zone)}
                                                    </Text>
                                                </VStack>

                                                <VStack className="flex-1 gap-3">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.status')}
                                                    </Text>
                                                    <HStack space="md" reversed={false}>
                                                        <Box
                                                            className={`border border-border-300 rounded-lg  py-2 px-5 ${res?.statusId === 'TICKET_RETURN_COUNTING_2ST_STATUS_NEW'
                                                                ? "bg-primary-500" : res?.statusId === 'TICKET_RETURN_COUNTING_2ST_STATUS_DONE' ? "bg-green-600"
                                                                    : ""
                                                                }`}
                                                        >
                                                            <Text className='text-typography-0'>
                                                                {
                                                                    res?.statusId === 'TICKET_RETURN_COUNTING_2ST_STATUS_NEW' ? t('lottery.new') : res?.statusId === 'TICKET_RETURN_COUNTING_2ST_STATUS_DONE' ? t('lottery.done') : ''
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
                                                        {t('lottery.ticketType')}
                                                    </Text>
                                                    <Text
                                                        numberOfLines={1}
                                                        ellipsizeMode="tail"
                                                    >
                                                        {res.ticketTypeName}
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
                                                        {res?.ticketTypePrice ?? '_'}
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
                                                        {res?.ticketPeriod ?? '_'}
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
                                                        {res?.rewardDate ? new Date(res?.rewardDate!).toLocaleDateString('vi-VN') : null}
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
                                                        numberOfLines={1} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {res?.deliveryByName ?? '_'}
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
                                                        {res?.deliveryByJobTitle ?? '_'}
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                            <HStack className="gap-3">
                                                <VStack className="flex-1 gap-3">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.unitReceiveBy')}
                                                    </Text>
                                                    <Text
                                                        numberOfLines={1} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {res?.receivedByDepartmentName ?? '_'}
                                                    </Text>
                                                </VStack>

                                            </HStack>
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
                                                    <HStack className="flex-1 gap-3 flex-wrap">
                                                        {res.members.map(r => (

                                                            (<HStack
                                                                key={r.receivedById}
                                                                className="bg-slate-100 rounded-md p-2 gap-2 items-center "
                                                                nativeEvent// Add "..." at the end if truncated
                                                            >
                                                                <Avatar size="xs" >
                                                                    <AvatarFallbackText>{r.receivedByName}</AvatarFallbackText>
                                                                    <AvatarImage
                                                                        source={{
                                                                            uri: API_URL! + r?.receiveByAvatar,
                                                                        }}
                                                                    />
                                                                </Avatar>
                                                                <Text
                                                                    numberOfLines={1} // Limit to 2 lines
                                                                    ellipsizeMode="tail" >
                                                                    {r.receivedByName}
                                                                </Text>
                                                            </HStack>)

                                                        ))}
                                                    </HStack>
                                                </Text>
                                            </VStack>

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
                                                    {res.remark ? res.remark : '_'}
                                                </Text>
                                            </VStack>
                                        </VStack>
                                    </ScrollView>
                                    {
                                        res?.statusId === "TICKET_RETURN_COUNTING_2ST_STATUS_DONE"
                                            ? null
                                            : <View className="pt-4  bg-white border-t border-border-300">

                                                <HStack className="justify-evenly items-center flex">
                                                    {/* Nút Delete */}
                                                    {
                                                        (
                                                            <Pressable onPress={() => setIsDelete(true)} className='flex-1'>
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
                                                    {
                                                        !res?.requestId
                                                            ? (
                                                                <Pressable onPress={() => setIsDialogOpen(true)} className='flex-1'>
                                                                    <VStack className="gap-2 items-center">
                                                                        <Icon as={SendIcon} className="text-gray-600" size='xl' />
                                                                        <Text onPress={() => setIsDialogOpen(true)}>
                                                                            {t('lottery.sendForApproval')}
                                                                        </Text>
                                                                    </VStack>
                                                                </Pressable>
                                                            )
                                                            : (
                                                                <Pressable onPress={() => setIsRecall(true)} className='flex-1'>
                                                                    <VStack className="gap-2 items-center">
                                                                        <Icon as={SendIcon} className="text-gray-600" size='xl' />
                                                                        <Text onPress={() => setIsRecall(true)}>
                                                                            {t('lottery.recallRequest')}
                                                                        </Text>
                                                                    </VStack>
                                                                </Pressable>
                                                            )
                                                    }
                                                </HStack>

                                            </View>
                                    }
                                </VStack>
                            )}

                    </VStack>
                )
                }
                {
                    tabIndex == 1 && (
                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ?
                            <Refresh onPress={refetch} /> : (
                                res?.ticketReturnCounting2stOrderId ?
                                    <VStack>
                                        <Text className="text-slate-800  px-2 font-semibold text-lg">
                                            {t('lottery.total')}: {totalQuantity()}
                                        </Text>
                                        {res.details?.map((r, index) => (
                                            <VStack
                                                key={index}
                                                className="border border-border-300 rounded-md p-3 justify-between m-3"
                                                space="sm">
                                                <HStack className="justify-between flex-wrap flex">
                                                    <Text className="text-slate-800 "
                                                    >{t('lottery.encodeTicketOrder')}: {r.codeNumber}</Text>
                                                    <Text className="text-slate-800 "
                                                    >
                                                        {t('lottery.rewardedOrderId')}: {r.ticketReturnOrderId}
                                                    </Text>
                                                </HStack>
                                                <HStack className="justify-between flex-wrap flex">
                                                    <Text className="text-slate-800 "
                                                    >
                                                        {t('lottery.customer')}: {r.businessAgencyName}
                                                    </Text>
                                                </HStack>
                                                <HStack className="justify-between flex-wrap flex">
                                                    <Text className="text-slate-800 "
                                                    >{t('lottery.quantityForRewardOrder')}: {r.ticketReturnQuantity}</Text>
                                                    <Text className="text-slate-800 "
                                                    >
                                                        {t('lottery.pile')}: {r.bigBundle}
                                                    </Text>
                                                    <Text className="text-slate-800 "
                                                    >
                                                        {t('lottery.tep')}: {r.smallBundle}
                                                    </Text>
                                                    <Text className="text-slate-800 "
                                                    >
                                                        {t('lottery.odd')}: {r.odd > 0 ? 'x' : null}
                                                    </Text>
                                                </HStack>
                                            </VStack>
                                        ))}
                                    </VStack>
                                    : null
                            )
                    )
                }

                {
                    tabIndex == 2 && (

                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ?
                            <Refresh onPress={refetch} /> : (
                                res?.ticketReturnCounting2stOrderId ?
                                    <CmDocument pageId='PAGE_COLUMN_CONFIG_TICKET_RETURN_COUNTING_2ST'
                                        pageKey={res?.ticketReturnCounting2stOrderId ?? ''} />
                                    : null
                            )
                    )
                }
                {
                    tabIndex == 3 && (
                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ?
                            <Refresh onPress={refetch} /> : (
                                res?.ticketReturnCounting2stOrderId ?
                                    <CmActivity pageId={"PAGE_COLUMN_CONFIG_TICKET_RETURN_COUNTING_2ST"}
                                        pageKey={res?.ticketReturnCounting2stOrderId ?? ''} />
                                    : null
                            )

                    )
                }
            </VStack >
            <SystemApprovalListPopup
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
                processTypeId={'PAGE_COLUMN_CONFIG_TICKET_RETURN_COUNTING_2ST'} />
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
        </View >

    );
};

export default DetailTicketReturnCounting2StOrder;