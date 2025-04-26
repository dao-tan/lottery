import * as SunmiPrinterLibrary from "@/src";
import { CmActivity } from "@/src/components/system/activity/activity";
import { CmDocument } from "@/src/components/system/document/document";
import CmProcess from "@/src/components/system/system-approval-list/cm-process";
import CustomSegmentedControl from '@/src/components/ui/CustomSegmentedControl/CustomSegmentedControl';
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { useUser } from "@/src/hooks";
import {
    TicketReturnCounting1stOrderDetailUpdateReq,
    TicketReturnCounting1stOrderUpdateReq,
    TicketReturnCounting1stOrderUpdateWorkflowRequestReq
} from "@/src/hooks/domain/ticket-return-counting-1st-order/types";
import {
    useTicketReturnCounting1StOrder
} from "@/src/hooks/domain/ticket-return-counting-1st-order/useTicketReturnCounting1stOrder";
import { Paths } from "@/src/navigation/paths";
import { Actions, RootStackParamList } from "@/src/navigation/types";
import {
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    ActionsheetItem,
    ActionsheetItemText,
    AddIcon,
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
    Checkbox,
    CheckboxGroup,
    CheckboxIcon,
    CheckboxIndicator,
    CheckboxLabel,
    CheckIcon,
    CloseIcon,
    Divider,
    Fab,
    FabIcon,
    Heading,
    HStack,
    Icon,
    Pressable,
    ScrollView,
    ShareIcon,
    Text,
    Toast,
    ToastTitle,
    TrashIcon,
    useToast,
    View,
    VStack
} from "@common-ui";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { t } from "i18next";
import { DeleteIcon, Edit, PrinterIcon } from "lucide-react-native";
import moment from "moment";
import React, { Fragment, useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl } from "react-native";
import { toDotNumberUnit } from "../../common/util/util";
import ReturnTicketOrderPopup from "../../components/system/return-ticket-order-popup/return-ticket-order-popup";
import { CompanyTicketReturnOrderUpdateReq } from "../../hooks/domain/ticket-return-order-company/types";

const DetailTicketReturnCounting1StOrder = ({ route }: {
    route: RouteProp<RootStackParamList, Paths.DetailTicketReturnCounting1stOrder>
}) => {
    const {
        useGetByIdTicketReturnCounting1StOrderQuery,
        useUpdateTicketReturnCounting1StOrderMutation,
        useUpdateWorkflowRequestTicketReturnCounting1StOrderMutation,
        useConfirmTicketReturnCounting1StOrderMutation,
        useUpdateTicketReturnOrderMutation,
        useDeleteTicketReturnOrderMutation
    } = useTicketReturnCounting1StOrder();

    const {
        data: res,
        error,
        isLoading,
        isError,
        refetch
    } = useGetByIdTicketReturnCounting1StOrderQuery(route.params.id);
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes } = useGetCurrentUserQuery();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { mutateAsync } = useUpdateTicketReturnCounting1StOrderMutation();
    const [isRecall, setIsRecall] = useState(false);
    const [confirmedTicketReturnCounting1StOrderMemberId, setConfirmedTicketReturnCounting1StOrderMemberId] = useState<string>(null);
    const { mutateAsync: updateProcessAsync } = useUpdateWorkflowRequestTicketReturnCounting1StOrderMutation();
    const { mutateAsync: confirmAsync } = useConfirmTicketReturnCounting1StOrderMutation();
    const { mutateAsync: updateTicketReturnOrderByIdAsync } = useUpdateTicketReturnOrderMutation();
    const { mutateAsync: deleteTicketReturnOrderAsync } = useDeleteTicketReturnOrderMutation();
    const [checkedIds, setOfCheckedIds] = useState<string[]>([]);
    const [isShowCheck, setIsShowCheck] = useState(false);//an lua chon xoa, share, in
    const [tabIndex, setTabIndex] = useState(0);
    const [ticketReturnOrderId, setTicketReturnOrderId] = useState<string>(null);
    const [ticketReturnCounting1stOrderDetailId, setTicketReturnCounting1stOrderDetailId] = useState<string>(null);
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.CreateTicketReturnCounting1stOrder, { action: Actions.Edit, id: id });
    };
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const toast = useToast()
    const [showActionsheet, setShowActionsheet] = useState(false)
    const handleClose = () => setShowActionsheet(false)
    const handleUpdateWorkflow = async (requestId?: string) => {

        const req = {
            requestId
        } as TicketReturnCounting1stOrderUpdateWorkflowRequestReq;
        if (!res?.ticketReturnCounting1stOrderId) {
            alert('Mã phiếu chưa hợp lệ');
            return;
        }

        try {
            await updateProcessAsync({ id: res?.ticketReturnCounting1stOrderId!, body: req });
            if (!requestId) handleUpdateStatus('TICKET_RETURN_COUNTING_1ST_STATUS_NEW');
            setIsDialogOpen(false);
            setIsRecall(false);
        } catch (e) {
            //  alert('Quy trình duyệt chưa được cập nhật');
            console.log(e);
        }
    }
    const handleDelete = async () => {
        const req = res as TicketReturnCounting1stOrderUpdateReq;
        req.isUsed = false;
        if (!req.ticketReturnCounting1stOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await mutateAsync({ id: req.ticketReturnCounting1stOrderId!, body: req });
        navigation.goBack();
    }
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const [isOpenReturnTicket, setIsOpenReturnTicket] = useState(false);
    const onRefresh = useCallback(() => {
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
        const req = res as TicketReturnCounting1stOrderUpdateReq;
        req.statusId = status ?? 'TICKET_RETURN_COUNTING_1ST_STATUS_NEW';
        console.log(req);
        if (!req.ticketReturnCounting1stOrderId) {
            alert('Mã bảng kê chưa có');
        }
        try {
            console.log(req);

            await mutateAsync({ id: req.ticketReturnCounting1stOrderId!, body: req });
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Vui lòng thử lại sau');
            console.log(e);
        }
    }
    const handleDeleteTicketReturnOrder = async () => {
        const req = res as TicketReturnCounting1stOrderUpdateReq;
        req.isUsed = false;
        if (!req.ticketReturnCounting1stOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await mutateAsync({ id: req.ticketReturnCounting1stOrderId!, body: req });
        navigation.goBack();
    }
    async function onPressConfirm(ticketReturnCounting1stOrderMemberId: string) {
        setConfirmedTicketReturnCounting1StOrderMemberId(ticketReturnCounting1stOrderMemberId);
        setIsDialogOpen(true);
    }

    const onMemberConfirmed = async () => {
        try {
            await confirmAsync({ id: res.ticketReturnCounting1stOrderId, body: { ticketReturnCounting1stOrderMemberId: confirmedTicketReturnCounting1StOrderMemberId } });

            setIsDialogOpen(false);
        } catch (e) {
            setIsDialogOpen(false);
        }
    }

    async function handleUpdateDetailById(req: TicketReturnCounting1stOrderDetailUpdateReq) {
        if (!ticketReturnCounting1stOrderDetailId) return;
        try {
            await updateTicketReturnOrderByIdAsync({ ticketReturnCounting1stOrderDetailId: ticketReturnCounting1stOrderDetailId, body: req })
            toast.show({
                placement: "top right",
                render: ({ id }) => {
                    return (
                        <Toast nativeID={id} action="success">
                            <ToastTitle>{t('lottery.success')}</ToastTitle>
                        </Toast>
                    );
                },
            });
        } catch (e) {
            alert(
                t('message.pleaseTryAgain')
            )
        }

    }

    return (
        <View className="flex-1 h-full w-full bg-background-0">
            <VStack className="gap-2 h-full w-full">
                <Box className="">
                    <MobileHeader
                        title={t('lottery.ticketReturnCounting1stOrder') + ' #' + res?.ticketReturnCounting1stOrderId}
                        rightComponent={
                            res?.statusId === "TICKET_RETURN_COUNTING_1ST_STATUS_DONE"
                                ? null
                                :
                                res?.ticketReturnCounting1stOrderId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res.ticketReturnCounting1stOrderId)}>
                                        <Icon as={Edit} className="text-primary" size='xl' />
                                    </Pressable>
                                ) : null
                        }
                    />

                </Box>
                <CustomSegmentedControl
                    values={[t('lottery.detail'), t('lottery.rewardedOrder'), t('lottery.document'), t('lottery.diary')]}
                    selectedIndex={tabIndex}
                    onChange={
                        setTabIndex}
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
                                                                handleUpdateStatus('TICKET_RETURN_COUNTING_1ST_STATUS_DONE');
                                                                return;
                                                            }
                                                            if (value == 'RETURN') {
                                                                handleUpdateStatus('TICKET_RETURN_COUNTING_1ST_STATUS_NEW');
                                                                return;
                                                            }
                                                            console.log(value, 'QUY TRINH');

                                                        }} /> : null}
                                            <HStack className="gap-2">
                                                <VStack className="flex-1 gap-2">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.recordCode')}
                                                    </Text>
                                                    <Text
                                                        className="text-typography-900"
                                                        numberOfLines={2}
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {res?.ticketReturnCounting1stOrderId}
                                                    </Text>
                                                </VStack>

                                                <VStack className="flex-1 gap-2">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.recordDate')}
                                                    </Text>
                                                    <Text
                                                        className="text-typography-900"
                                                        numberOfLines={2}
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {res?.ticketReturnCounting1stOrderDate ? moment(res?.ticketReturnCounting1stOrderDate!).format('DD/MM/yyyy HH:mm') : null}
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                            <HStack className="gap-2">
                                                <VStack className="flex-1 gap-2">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.region')}
                                                    </Text>
                                                    <Text
                                                        className="text-typography-900"
                                                        numberOfLines={2}
                                                        ellipsizeMode="tail"
                                                    >
                                                        {t(res.zoneName)}
                                                    </Text>
                                                </VStack>

                                                <VStack className="flex-1 gap-2">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.status')}
                                                    </Text>
                                                    <HStack space="md" reversed={false}>
                                                        <Box
                                                            className={`border border-border-300 rounded-lg  py-2 px-5 ${res?.statusId === 'TICKET_RETURN_COUNTING_1ST_STATUS_NEW'
                                                                ? "bg-primary-500" : res?.statusId === 'TICKET_RETURN_COUNTING_1ST_STATUS_DONE' ? "bg-green-600"
                                                                    : ""
                                                                }`}
                                                        >
                                                            <Text className='text-typography-0'>
                                                                {
                                                                    res?.statusId === 'TICKET_RETURN_COUNTING_1ST_STATUS_NEW' ? t('lottery.new') : res?.statusId === 'TICKET_RETURN_COUNTING_1ST_STATUS_DONE' ? t('lottery.done') : ''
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
                                                        {t('lottery.ticketType')}
                                                    </Text>
                                                    <Text
                                                        className="text-typography-900"
                                                        numberOfLines={2}
                                                        ellipsizeMode="tail"
                                                    >
                                                        {res.ticketTypeName}
                                                    </Text>
                                                </VStack>

                                                <VStack className="flex-1 gap-2">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.faceValue')}
                                                    </Text>
                                                    <Text
                                                        className="text-typography-900"
                                                        numberOfLines={2}
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {res?.ticketPeriod.ticketTypePriceName ?? '_'}
                                                    </Text>
                                                </VStack>
                                            </HStack>

                                            <HStack className="gap-2">
                                                <VStack className="flex-1 gap-2">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.ticketPeriod')}
                                                    </Text>
                                                    <Text
                                                        className="text-typography-900"
                                                        numberOfLines={2}
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {res?.ticketPeriod.ticketPeriodId ?? '_'}
                                                    </Text>
                                                </VStack>

                                                <VStack className="flex-1 gap-2">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.rewardDate')}
                                                    </Text>
                                                    <Text
                                                        className="text-typography-900"
                                                        numberOfLines={2}
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {
                                                            res?.ticketPeriod.rewardDate ? moment(res?.ticketPeriod.rewardDate).format('DD/MM/YYYY') : '_'
                                                        }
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
                                                    className="text-typography-900"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail"
                                                >
                                                    {res.remark ?? '_'}
                                                </Text>
                                            </VStack>
                                        </VStack>


                                        <VStack
                                            className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3"
                                            space="sm">
                                            <HStack className="justify-between">
                                                <Text className="text-slate-800 font-semibold text-lg"
                                                >
                                                    {t('lottery.supervisorCouncil')}
                                                </Text>
                                            </HStack>
                                            <Divider />

                                            {res.ticketReturnCounting1stOrderMembers.filter(t => t.isBoardOfSupervisor).map((r, index) => (
                                                <Fragment key={r.ticketReturnCounting1stOrderMemberId}>
                                                    <HStack className="gap-2">
                                                        <VStack className="flex-1 gap-2">
                                                            <Text
                                                                className="font-medium text-slate-500"
                                                            >
                                                                {t('lottery.fullName')}
                                                            </Text>
                                                            <Text
                                                                className="text-typography-900"
                                                                numberOfLines={2}
                                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                            >
                                                                {r.fullName}
                                                            </Text>
                                                        </VStack>

                                                        <VStack className="flex-1 gap-2">
                                                            <Text
                                                                className="font-medium text-slate-500"
                                                            >
                                                                {t('lottery.position')}
                                                            </Text>
                                                            <Text
                                                                className="text-typography-900"
                                                                numberOfLines={2}
                                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                            >
                                                                {r.jobTitle ? r.jobTitle : '_'}
                                                            </Text>
                                                        </VStack>
                                                    </HStack>

                                                    <HStack className="gap-2">
                                                        {(!r.isConfirmed && r.userId === userRes.user.id) && (
                                                            <VStack className="flex-1 gap-2">
                                                                <Button onPress={() => onPressConfirm(r.ticketReturnCounting1stOrderMemberId)} className="w-full bg-primary">
                                                                    <ButtonText className="font-medium">{t('com.confirm')}</ButtonText>
                                                                </Button>
                                                            </VStack>
                                                        )}


                                                        {r.confirmedDate && (
                                                            <VStack className="flex-1 gap-2">
                                                                <Text
                                                                    className="font-medium text-slate-500"
                                                                >
                                                                    {t('lottery.confirmedInto')}
                                                                </Text>
                                                                <Text

                                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                                    className="font-semibold text-green-600"
                                                                >
                                                                    {r.confirmedDate ? moment(r.confirmedDate).format('DD/MM/yyyy HH:mm') : '_'}
                                                                </Text>
                                                            </VStack>
                                                        )}
                                                    </HStack>
                                                </Fragment>
                                            ))}


                                        </VStack>

                                        <VStack
                                            className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3"
                                            space="sm">
                                            <HStack className="justify-between">
                                                <Text className="text-slate-800 font-semibold text-lg"
                                                >
                                                    {t('lottery.companyRepresentative')}
                                                </Text>
                                            </HStack>
                                            <Divider />

                                            {res.ticketReturnCounting1stOrderMembers.filter(t => !t.isBoardOfSupervisor).map(r => (
                                                <Fragment key={r.ticketReturnCounting1stOrderMemberId}>
                                                    <HStack className="gap-2">
                                                        <VStack className="flex-1 gap-2">
                                                            <Text
                                                                className="font-medium text-slate-500"
                                                            >
                                                                {t('lottery.fullName')}
                                                            </Text>
                                                            <Text
                                                                className="text-typography-900"
                                                                numberOfLines={2}
                                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                            >
                                                                {r.fullName}
                                                            </Text>
                                                        </VStack>

                                                        <VStack className="flex-1 gap-2">
                                                            <Text
                                                                className="font-medium text-slate-500"
                                                            >
                                                                {t('lottery.position')}
                                                            </Text>
                                                            <Text
                                                                className="text-typography-900"
                                                                numberOfLines={2}
                                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                            >
                                                                {r.jobTitle ? r.jobTitle : '_'}
                                                            </Text>
                                                        </VStack>
                                                    </HStack>
                                                </Fragment>
                                            ))}


                                        </VStack>
                                    </ScrollView>
                                    {
                                        res?.statusId === "TICKET_RETURN_COUNTING_1ST_STATUS_DONE"
                                            ? null
                                            : <View className="pt-4  bg-white border-t border-border-300">
                                                {
                                                    <HStack className="justify-evenly items-center">
                                                        {/* Nút Delete */}
                                                        {
                                                            (
                                                                <VStack className="gap-2 items-center">
                                                                    <Pressable onPress={() => handleDelete()}>
                                                                        <Icon as={TrashIcon} className="text-red-600"
                                                                            size='md' />
                                                                    </Pressable>
                                                                    <Text className="text-sm text-red-600">
                                                                        {t('lottery.delete')}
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

                {tabIndex == 1 && (

                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ?
                        <Refresh onPress={refetch} /> : <FlatList
                            data={res.ticketReturnCounting1stOrderDetails}
                            renderItem={({ item, index }) => {
                                return <Pressable key={index} onLongPress={() => {
                                    setIsShowCheck(true);
                                    setOfCheckedIds(prevCheckedId =>
                                        prevCheckedId.includes(item.ticketReturnCounting1stOrderDetailId)
                                            ? prevCheckedId
                                            : [...prevCheckedId, item.ticketReturnCounting1stOrderDetailId]
                                    );
                                    console.log('aaa');

                                }}>
                                    <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3">
                                        <HStack className="gap-2">
                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.ticketReturnCountingOrders')}
                                                </Text>
                                                <Text
                                                    className="text-typography-900"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {item.ticketReturnOrderId}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.rewardOrderDate')}
                                                </Text>
                                                <Text
                                                    className="text-typography-900"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {
                                                        item.ticketReturnOrderDate ? moment(item.ticketReturnOrderDate).format('DD/MM/YYYY') : '_'
                                                    }
                                                </Text>
                                            </VStack>
                                            {/* <Checkbox isChecked={checkedIds.includes(item.ticketReturnCounting1stOrderDetailId)} value={""}>

                                            </Checkbox> */}
                                            <Checkbox
                                                size="md"
                                                isInvalid={false}
                                                isChecked={checkedIds.includes(item.ticketReturnCounting1stOrderDetailId)}
                                                isDisabled={false}
                                                value={''}
                                                onChange={(value) => {
                                                    setOfCheckedIds(prevCheckedId =>
                                                        prevCheckedId.includes(item.ticketReturnCounting1stOrderDetailId)
                                                            ? prevCheckedId
                                                            : [...prevCheckedId, item.ticketReturnCounting1stOrderDetailId]
                                                    );
                                                }}
                                            >
                                                <CheckboxIndicator>
                                                    <CheckboxIcon as={CheckIcon} />
                                                </CheckboxIndicator>
                                            </Checkbox>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.nameAgent')}
                                                </Text>
                                                <Text
                                                    className="text-typography-900"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {item.agencyName ?? '_'}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.payer')}
                                                </Text>
                                                <Text
                                                    className="text-typography-900"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {
                                                        item.businessAgencyMemberName ?? '_'
                                                    }
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.createdDate')}
                                                </Text>
                                                <Text
                                                    className="text-typography-900"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {item.createDate ? moment(item.createDate).format('DD/MM/YYYY') : '_'
                                                    }

                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.ticketReturnByNumberAmount')}
                                                </Text>
                                                <Text
                                                    className="text-typography-900"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {
                                                        item.quantity ? toDotNumberUnit(item.quantity) : '_'
                                                    }
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack >
                                            <Text onPress={() => {
                                                setTicketReturnOrderId(item.ticketReturnOrderId);
                                                setIsOpenReturnTicket(true);
                                                setTicketReturnCounting1stOrderDetailId(item.ticketReturnCounting1stOrderDetailId)
                                            }} className="text-blue-500 underline text-sm flex-1">
                                                {t('lottery.detailView')}
                                            </Text>
                                            <Icon className="text-red-600 flex-1"
                                                as={TrashIcon}
                                                size="md"
                                                onPress={() => setIsDelete(true)}
                                            />
                                            <Icon className="flex-1"
                                                as={ShareIcon}
                                                size="md"
                                                onPress={null}
                                            />
                                            <Icon className="flex-1"
                                                as={PrinterIcon}
                                                size="md"
                                                onPress={null}
                                            />
                                        </HStack>
                                    </VStack>
                                </Pressable>
                            }}
                            keyExtractor={(item, index) => `${index}`}
                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                        />
                )
                }
                {tabIndex == 2 && (

                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ?
                        <Refresh onPress={refetch} /> : (
                            res?.ticketReturnCounting1stOrderId ?
                                <CmDocument pageId='PAGE_COLUMN_CONFIG_TICKET_RETURN_COUNTING_1ST'
                                    pageKey={res?.ticketReturnCounting1stOrderId ?? ''} />
                                : null
                        )
                )
                }
                {tabIndex == 3 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ?
                        <Refresh onPress={refetch} /> : (
                            res?.ticketReturnCounting1stOrderId ?
                                <CmActivity pageId={"PAGE_COLUMN_CONFIG_TICKET_RETURN_COUNTING_1ST"}
                                    pageKey={res?.ticketReturnCounting1stOrderId ?? ''} />
                                : null
                        )

                )
                }
            </VStack>

            {tabIndex == 1 && <Fab
                size="lg"
                className="bg-primary hover:bg-primary-700 active:bg-primary-800"
                placement="bottom right"
                onPress={() => {
                    setTicketReturnOrderId(null);
                    setIsOpenReturnTicket(true)
                }}
            >
                <FabIcon onPress={() => setIsOpenReturnTicket(true)}
                    as={AddIcon} className="h-4 w-4" />
            </Fab>}
            {(tabIndex == 1 && isOpenReturnTicket) && <ReturnTicketOrderPopup
                isOpen={isOpenReturnTicket}
                onClosed={() => setIsOpenReturnTicket(false)}
                ticketReturnOrderId={ticketReturnOrderId}
                action={
                    ticketReturnOrderId ? 'EDIT' : 'NEW'
                }
                onSaveDataCallBack={async (data) => {
                    if (data) {
                        var req = {
                            "ticketReturnOrderId": ticketReturnOrderId,
                            "ticketReturnCounting1stOrderDetailId": ticketReturnCounting1stOrderDetailId,
                            "ticketReturnCounting1stOrderId": res.ticketReturnCounting1stOrderId,
                            "quantity": data.quantity
                        } as unknown as TicketReturnCounting1stOrderDetailUpdateReq
                        handleUpdateDetailById(req);
                    }
                }}
                ticketPeriodId={res.ticketPeriodId}
                ticketReturnCounting1stOrderId={res.ticketReturnCounting1stOrderId}
            />}
            <AlertDialog isOpen={isDelete} onClose={() => setIsDelete(false)}>
                <AlertDialogBackdrop />
                <AlertDialogContent className="p-4">
                    <AlertDialogHeader>
                        <Heading>{t('message.confirmDeleteRewardedOrder')}</Heading>
                        <AlertDialogCloseButton>
                            <Icon as={CloseIcon} />
                        </AlertDialogCloseButton>
                    </AlertDialogHeader>
                    <AlertDialogBody>
                        <Text className="mb-6">{t('message.areYouSureDeleteRewardedOrder')}</Text>
                    </AlertDialogBody>
                    <AlertDialogFooter>
                        <Button variant="outline" action="secondary" onPress={() => setIsDelete(false)}>
                            <ButtonText>{t('lottery.cancel')}</ButtonText>
                        </Button>
                        <Button action="primary" onPress={() => null}>
                            <ButtonText className="text-white">{t('com.confirm')}</ButtonText>
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            <AlertDialog isOpen={isDialogOpen} onClose={() => setIsDialogOpen(false)}>
                <AlertDialogBackdrop />
                <AlertDialogContent className="p-4">
                    <AlertDialogHeader>
                        <Heading>{t('lottery.confirmRequest')}</Heading>
                        <AlertDialogCloseButton>
                            <Icon as={CloseIcon} />
                        </AlertDialogCloseButton>
                    </AlertDialogHeader>
                    <AlertDialogBody>
                        <Text className="mb-6">{t('lottery.confirmTicketReturnAndRetrievalRecordFromAgent')}</Text>
                    </AlertDialogBody>
                    <AlertDialogFooter>
                        <Button variant="outline" action="secondary" onPress={() => setIsDialogOpen(false)}>
                            <ButtonText>{t('lottery.cancel')}</ButtonText>
                        </Button>
                        <Button action="primary" onPress={() => onMemberConfirmed()}>
                            <ButtonText className="text-white">{t('com.confirm')}</ButtonText>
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

export default DetailTicketReturnCounting1StOrder;