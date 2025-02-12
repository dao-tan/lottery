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
    MenuItem,
    MenuItemLabel,
    Menu
} from "../../components/ui";

import React, { useCallback, useState } from "react";
import { ActivityIndicator, RefreshControl } from "react-native";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";

import { RouteProp, useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import { Edit, PrinterIcon } from "lucide-react-native";
import { StackNavigationProp } from "@react-navigation/stack";
import Refresh from "../../components/ui/error/error";
import SystemApprovalListPopup from "../../components/system/system-approval-list/popup-approval-list";
import { CmDocument } from "../../components/system/document/document";
import { CmActivity } from "../../components/system/activity/activity";

import { HStack } from '@/src/components/ui/hstack';
import { Footer } from "@expo/html-elements";
import SegmentedControl from "@react-native-segmented-control/segmented-control";
import { useTicketNotEligiblePrizeOrder } from "../../hooks/domain/tickets-not-eligible-prize-order/useTicketNotEligiblePrizeOrder";
import { TicketsNotEligiblePrizeOrderUpdateStatusReq } from "../../hooks/domain/tickets-not-eligible-prize-order/type";
import moment from "moment";
import { isNullOrWhiteSpace, toDotNumberUnit } from "../../common/util/util";
import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomerSegmentedControl";

const TicketsNotEligiblePrizeOrderDetailScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailTicketRewardOrderScreen> }) => {
    const [tabIndex, setTabIndex] = useState(0);
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);

    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { useTicketsNotEligiblePrizeOrderByIdQuery, useTicketsNotEligiblePrizeOrderUpdateStatusMutation } = useTicketNotEligiblePrizeOrder();

    const { data: res, isLoading, isError, isSuccess, refetch } = useTicketsNotEligiblePrizeOrderByIdQuery(route.params.id);
    // const [groupedData, setGroupedData] = useState<{ ticketPeriodId: string, rewardDate: string, details: TableChildrendData[] }[]>([]);
    // const mapDataToTable = (data: TicketTransferExpertiseOrderDetailRes[]) => {
    //     const groupedDataMap = data.reduce((acc, item) => {
    //         if (!acc[item.ticketPeriodId]) {
    //             acc[item.ticketPeriodId] = {
    //                 ticketPeriodId: item.ticketPeriodId,
    //                 rewardDate: item.rewardDate,
    //                 details: []
    //             };
    //         }
    //         acc[item.ticketPeriodId].details.push({
    //             prizeStructureDetailId: item.prizeStructureDetailId,
    //             prizePrice: item.prizePrice,
    //             quantity: item.quantity
    //         });
    //         return acc;
    //     }, {} as { [key: string]: { ticketPeriodId: string, rewardDate: string, details: TableChildrendData[] } });
    //     setGroupedData(Object.values(groupedDataMap));
    // };



    const { mutateAsync:updateStatusMutateAsync  } = useTicketsNotEligiblePrizeOrderUpdateStatusMutation();
    // const { mutateAsync: updateProcess } = useUpdateWorkflowRequestMutation();
    const toast = useToast()
    const [refreshing, setRefreshing] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const [isRecall, setIsRecall] = useState(false);

    // useEffect(() => {
    //     console.log(res);

    //     if (res && res.ticketTransferExpertiseOrderDetails) {
    //         mapDataToTable(res.ticketTransferExpertiseOrderDetails);
    //         calculateDetail(res?.ticketTransferExpertiseOrderDetails ?? []);
    //         console.log(res, groupedData, 'RES');

    //     }
    // }, [res]);

    const handleUpdateWorkflow = async (requestId?: string) => {
        // const req = {
        //     requestId
        // } as TicketTransferExpertiseOrderUpdateWorkflowRequestReq;
        // if (!res?.ticketsNotEligiblePrizeOrderId) {
        //     alert('Mã phiếu chưa hợp lệ');
        //     return;
        // };
        // try {
        //     await updateProcess({ id: res?.ticketsNotEligiblePrizeOrderId!, request: req });
        //     setIsDialogOpen(false);
        // } catch (e) {
        //     alert('Quy trình duyệt chưa được cập nhật');
        //     console.log(e);
        // }
    }
    const handleRecall = async () => {
        // const req = {
        //     requestId: null
        // } as TicketTransferExpertiseOrderUpdateWorkflowRequestReq;
        // if (!res?.ticketsNotEligiblePrizeOrderId) {
        //     alert('Mã phiếu chưa hợp lệ');
        //     return;
        // };
        // try {
        //     await updateProcess({ id: res?.ticketsNotEligiblePrizeOrderId!, request: req });
        //     // setIsDialogOpen(false);
        //     setIsRecall(false)
        // } catch (e) {
        //     alert('Quy trình duyệt chưa được cập nhật');
        //     console.log(e);
        // }
    }
    const handleUpdateStatus = async (status: string) => {
        const req = res as TicketsNotEligiblePrizeOrderUpdateStatusReq;
        req.statusId = status ?? 'TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_NEW';
        console.log(req);
        if (!res.ticketsNotEligiblePrizeOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await updateStatusMutateAsync({ id: res.ticketsNotEligiblePrizeOrderId!, request:{statusId: req.statusId}});
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Vui lòng thử lại sau');
            console.log(e);
        }
    }
    const handleDelete = async () => {
        // const req = res as TicketTransferExpertiseOrderUpdateReq;
        // req.isUsed = false;
        // if (!req.ticketsNotEligiblePrizeOrderId) {
        //     alert('Lỗi dữ liệu, vui lòng thử lại sau');
        // }
        // await mutateAsync({ id: req.ticketsNotEligiblePrizeOrderId!, req: req });
        // navigation.goBack();
    }
    const [modalVisible, setModalVisible] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const navigateToPaymentProposalTicketUnusualDetail = (id: string) => {
        navigation.navigate(Paths.PaymentProposalTicketUnusualDetailScreen, { id: id });

    };
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.TicketsNotEligiblePrizeOrderCreateScreen, { action: Actions.Edit, id: id });
    };
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    const calculateAmount = () => {
        if (!res.ticketsNotEligiblePrizeOrderDetails) return;
        console.log('aaa');

        return res.ticketsNotEligiblePrizeOrderDetails.reduce((total, item) => total + item.totalAmount, 0)
    }
    const calculateQuantity = () => {
        if (!res.ticketsNotEligiblePrizeOrderDetails) return;
        console.log('aaa');

        return res.ticketsNotEligiblePrizeOrderDetails.reduce((total, item) => total + item.ticketQuantity, 0)
    }
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-3">
                <Box>
                    {/* HEADER */}
                    <MobileHeader
                        title={t('lottery.ticketsNotEligiblePrizeOrderDetail')}
                    rightComponent={
                        res?.statusId === "TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_DONE"
                            ? null
                            :
                            res?.ticketsNotEligiblePrizeOrderId != null ? (
                                <Pressable onPress={() => navigateToEdit(res?.ticketsNotEligiblePrizeOrderId!)}>
                                    <Icon as={Edit} className="text-primary" size='xl' />
                                </Pressable>
                            ) : null
                    }
                    />

                </Box>
                <CustomSegmentedControl
                    values={[t('lottery.general'), t('lottery.unusualTicketDetail')]}
                    selectedIndex={tabIndex}
                    onChange={setTabIndex}
                />
                {tabIndex == 0 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        <VStack className="h-full flex-1">
                            <ScrollView refreshControl={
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
                                    {/* {
                                            res?.requestId != null ?
                                                <CmProcess requestId={res?.requestId!} modelChange={function (value: string): void {
                                                    if (value == 'DONE') {
                                                        handleUpdateStatus('TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_DONE');
                                                        return;
                                                    }
                                                    if (value == 'RETURN') {
                                                        handleUpdateStatus('TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_NEW');
                                                        return;
                                                    }
                                                    console.log(value, 'QUY TRINH');

                                                }} /> : null} */}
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
                                                {res?.ticketsNotEligiblePrizeOrderId}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.rewardOrderDate')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {/* {new Date(res?.ticketsNotEligiblePrizeOrderDate!).toLocaleDateString('vi-VN')} */}
                                                {res.ticketsNotEligiblePrizeOrderDate ? moment(res.ticketsNotEligiblePrizeOrderDate).format('DD/MM/YYYY') : '_'}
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
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {res?.ticketTypePriceName}
                                            </Text>
                                        </VStack>
                                        <VStack className="flex-1 gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.status')}
                                            </Text>
                                            <StatusMenu statusName={res.statusName} statusId={res.statusId} onStatusChange={handleUpdateStatus} />
                                            {/* <HStack space="md" reversed={false} >
                                                <Box
                                                    // className="border border-border-300 rounded-lg bg-primary-500 py-2 px-5"
                                                    className={`border border-border-300 rounded-lg  py-2 px-5 ${res?.statusId === 'TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_NEW'
                                                        ? "bg-primary-500" : res?.statusId === 'TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_CONFIRMED' ? "bg-cyan-700" : res?.statusId === 'TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_DONE' ? "bg-green-600" : ""
                                                        }`}
                                                >
                                                    <Text className='text-typography-0'>
                                                        {t(res?.statusName ?? '_')}
                                                    </Text>
                                                </Box>
                                            </HStack> */}
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-3">
                                        <VStack className="flex-1 gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.payPrizeDate')}
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                            >
                                                {res.payPrizeDate ? moment(res.payPrizeDate).format('DD/MM/YYYY') : '_'}
                                            </Text>
                                        </VStack>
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
                                    </HStack>

                                    <HStack className="gap-3">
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
                                                {!isNullOrWhiteSpace(res.businessAgencyMemberName) ? res.businessAgencyMemberName : '_'}
                                            </Text>
                                        </VStack>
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
                                                {!isNullOrWhiteSpace(res.deliveryByName) ? res.deliveryByName : '_'}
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

                                {/* FOOTER */}
                            </ScrollView>
                            <Footer>
                                {
                                    <View className="pt-4  bg-white border-t border-border-300">
                                        {
                                            <HStack className="justify-evenly items-center">
                                                {/* Nút Delete */}
                                                {
                                                    res?.statusId === "TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_DONE"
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
                                                {/* {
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
                                                            res.statusId != "TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_DONE" ? <Pressable onPress={() => setIsRecall(true)}>
                                                                <VStack className="gap-2 items-center">
                                                                    <Icon as={SendIcon} className="text-gray-600" size='xl' />
                                                                    <Text>
                                                                        {t('lottery.recallRequest')}
                                                                    </Text>
                                                                </VStack>
                                                            </Pressable> : null
                                                        )
                                                } */}
                                            </HStack>


                                        }
                                    </View>
                                }
                            </Footer>
                        </VStack>
                    )

                )}

                {tabIndex == 1 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.ticketsNotEligiblePrizeOrderId ?
                            // Details
                            <View className="h-full flex-1">
                                <ScrollView className="h-full" refreshControl={
                                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                }>
                                    <VStack className="my-4 gap-5 px-4">
                                        {Array.isArray(res.ticketsNotEligiblePrizeOrderDetails) && res.ticketsNotEligiblePrizeOrderDetails.length > 0 ? (
                                            res.ticketsNotEligiblePrizeOrderDetails.map((item, index) => {
                                                return (
                                                    <VStack key={index} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                                        <Text
                                                            className="text-typography-900 text-base font-medium"
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {t('lottery.prize(d)')}: {toDotNumberUnit(item.prizeStructureDetail.prizePrice ?? 0)}
                                                        </Text>
                                                        <Text
                                                            className="text-typography-900 text-base font-medium"
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {t('lottery.quantity')}: {item.ticketQuantity}
                                                        </Text>
                                                        <Text
                                                            className="text-typography-900 text-base font-medium"
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {t('lottery.intoMoney')}: {toDotNumberUnit(item.totalAmount ?? 0)}
                                                        </Text>
                                                        <Text
                                                            className="text-typography-900 text-base font-medium"
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {t('lottery.ticketContent')}: {item.content}
                                                        </Text>
                                                    </VStack>
                                                );
                                            })
                                        ) : null}
                                    </VStack>


                                </ScrollView>
                                {
                                    isSuccess && res.ticketsNotEligiblePrizeOrderDetails && (<Footer className="pt-2  bg-white border-t border-border-300">
                                        <VStack className="text-lg p-3 justify-between">
                                            <HStack className="justify-between gap-2">
                                                <Text className="text-slate-800 font-semibold">
                                                    {t('lottery.quantity(ticket)')}:
                                                </Text>
                                                <Text className="text-slate-800 text-base font-semibold">
                                                    {toDotNumberUnit(calculateQuantity())}
                                                </Text>
                                            </HStack>
                                            <HStack className="justify-between gap-2">
                                                <Text className="text-slate-800 font-semibold">
                                                    {t('lottery.intoMoney')}:
                                                </Text>
                                                <Text className="text-slate-800 text-base font-semibold">
                                                    {toDotNumberUnit(calculateAmount())}
                                                </Text>
                                            </HStack>
                                        </VStack>
                                    </Footer>)
                                }
                            </View>
                            : null
                    )
                )
                }
                {tabIndex == 2 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.ticketsNotEligiblePrizeOrderId ?
                            <CmDocument pageId='PAGE_COLUMN_CONFIG_TICKETS_NOT_ELIGIBLE_PRIZE_ORDER' pageKey={res?.ticketsNotEligiblePrizeOrderId ?? ''} />
                            : null
                    )
                )
                }
                {tabIndex == 3 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.ticketsNotEligiblePrizeOrderId ?
                            <CmActivity pageId={"PAGE_COLUMN_CONFIG_TICKETS_NOT_ELIGIBLE_PRIZE_ORDER"} pageKey={res?.ticketsNotEligiblePrizeOrderId ?? ''} />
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
                processTypeId={'PAGE_COLUMN_CONFIG_TICKETS_NOT_ELIGIBLE_PRIZE_ORDER'} />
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
const StatusMenu = ({ statusName, statusId, onStatusChange }) => {
    return (
        <Menu
            key={statusId}
            placement="top"
            offset={5}
            disabledKeys={[statusId]}
            trigger={({ ...triggerProps }) => (
                <Button
                    className={`border border-border-300 rounded-lg py-2 px-5 ${statusId === 'TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_NEW'
                        ? 'bg-gray-700'
                        : statusId === 'TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_CONFIRMED'
                            ? 'bg-cyan-700'
                            : statusId === 'TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_DONE'
                                ? 'bg-green-600'
                                : ''
                        }`}
                    {...triggerProps}
                >
                    <ButtonText className="text-typography-0">{t(statusName)}</ButtonText>
                </Button>
            )}
        >
            <MenuItem
                onPress={() => onStatusChange('TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_NEW')}
                key="TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_NEW"
            >
                <MenuItemLabel size="xl">{t('com.new')}</MenuItemLabel>
            </MenuItem>
            <MenuItem
                onPress={() => onStatusChange('TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_CONFIRMED')}
                key="TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_CONFIRMED"
            >
                <MenuItemLabel size="xl">{t('com.approval')}</MenuItemLabel>
            </MenuItem>
            <MenuItem
                onPress={() => onStatusChange('TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_DONE')}
                key="TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_DONE"
            >
                <MenuItemLabel size="xl">{t('com.done')}</MenuItemLabel>
            </MenuItem>
        </Menu>
    );
    
    
};
export default TicketsNotEligiblePrizeOrderDetailScreen;
