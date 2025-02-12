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
    TrashIcon,
    VStack,
    View
} from "@common-ui";
import { t } from "i18next";
import React, { useState } from "react";
import { ActivityIndicator, RefreshControl } from "react-native";
import MobileHeader from "../../components/ui/header/header";

import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomerSegmentedControl";
import { Footer } from "@expo/html-elements";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Edit, SendIcon } from "lucide-react-native";
import moment from "moment/moment";
import { toDotNumberUnit } from "../../common/util/util";
import { CmActivity } from "../../components/system/activity/activity";
import { CmDocument } from "../../components/system/document/document";
import CmProcess from "../../components/system/system-approval-list/cm-process";
import SystemApprovalListPopup from "../../components/system/system-approval-list/popup-approval-list";
import Refresh from "../../components/ui/error/error";
import { PaymentProposalTicketUnusualDetailRes, PaymentProposalTicketUnusualUpdateReq } from "../../hooks/domain/payment-proposal-ticket-unusual/types";
import { usePaymentProposalTicketUnusual } from "../../hooks/domain/payment-proposal-ticket-unusual/usePaymentProposalTicketUnusual";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
const PaymentProposalTicketUnusualDetailScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailTicketRewardOrderScreen> }) => {
    const [tabIndex, setTabIndex] = React.useState(0);
    const { usePaymentProposalTicketUnusualByIdQuery, usePaymentProposalTicketUnusualUpdateMutation, usePaymentProposalTicketUnusualUpdateWorkFlowMutation } = usePaymentProposalTicketUnusual();
    const { data: res, error, isLoading, isError, refetch, isSuccess } = usePaymentProposalTicketUnusualByIdQuery(route.params.id);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { mutateAsync } = usePaymentProposalTicketUnusualUpdateMutation();
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.CreatePaymentProposalTicketUnusualScreen, { action: Actions.Edit, id });
    };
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
    const handleClose = () => {
        setShowActionsheet(false)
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

    const [showActionsheet, setShowActionsheet] = React.useState(false)


    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-2">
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
                                    <HStack className="gap-2">

                                        <VStack className="flex-1 gap-2">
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

                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.recommendedDate')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res.paymentProposalTicketUnusualDate ? moment(res.paymentProposalTicketUnusualDate).format('DD/MM/YYYY ') : '_'}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.countingDate')}
                                            </Text>
                                            <Text
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {(res?.startDate? moment(res.startDate).format('DD/MM/YYYY') : '-') +' - '+ (res?.endDate? moment(res.endDate).format('DD/MM/YYYY') : '-')}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.status')}
                                            </Text>

                                            <StatusMenu statusName={res.statusName} statusId={res.statusId} onStatusChange={handleUpdateStatus} />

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
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res.ticketTypeName?? '_'}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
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
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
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

                                        <VStack className="flex-1 gap-2">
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

                                    <VStack className="gap-2">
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
                    <VStack className="flex-1 gap-2">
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
        <VStack className="gap-2 py-4">
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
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

                <VStack className="flex-1 gap-2">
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
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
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

                <VStack className="flex-1 gap-2">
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
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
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
