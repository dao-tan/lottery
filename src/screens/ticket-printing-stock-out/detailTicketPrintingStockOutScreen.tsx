import { CmActivity } from "@/src/components/system/activity/activity";
import { CmDocument } from "@/src/components/system/document/document";
import CmProcess from "@/src/components/system/system-approval-list/cm-process";
import SystemApprovalListPopup from "@/src/components/system/system-approval-list/popup-approval-list";
import CustomSegmentedControl from '@/src/components/ui/CustomSegmentedControl/CustomerSegmentedControl';
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { TicketPrintingPlanUpdateWorkflowRequestReq } from "@/src/hooks/domain/ticket-printing-plan/types";
import {
    TicketPrintingStockOutDetailRes,
    TicketPrintingStockOutRes,
    TicketPrintingStockOutUpdateReq
} from "@/src/hooks/domain/ticket-printing-stock-out/types";
import { useTicketPrintingStockOut } from "@/src/hooks/domain/ticket-printing-stock-out/useTicketPrintingStockOut";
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
    View,
    VStack
} from "@common-ui";
import { Footer } from "@expo/html-elements";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { t } from "i18next";
import { uniq } from "lodash";
import { Edit, SendIcon, TrashIcon } from "lucide-react-native";
import moment from "moment";
import React, { useState } from 'react';
import { ActivityIndicator, RefreshControl } from "react-native";

const DetailTicketPrintingStockOutScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailTicketPrintingStockOut> }) => {
    // @ ------------------ States ------------------ @ //
    const [isRecall, setIsRecall] = React.useState(false);
    const [tabIndex, setTabIndex] = React.useState(0);
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);
    const [refreshing, setRefreshing] = React.useState(false);
    const [showActionsheet, setShowActionsheet] = React.useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    // @ ------------------ States ------------------ @ //

    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetByIdTicketPrintingStockOutQuery, useUpdateWorkflowRequestMutation, useTicketPrintingStockOutUpdateMutation } = useTicketPrintingStockOut()
    const { data: res, error, isLoading, isError, refetch } = useGetByIdTicketPrintingStockOutQuery(route.params.id);
    const { mutateAsync } = useTicketPrintingStockOutUpdateMutation();
    const { mutateAsync: updateProcess } = useUpdateWorkflowRequestMutation();
    // @ ------------------ Queries & Mutations ------------------ @ //

    // @ ------------------ Hooks ------------------ @ //
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);


    const calculateTicketEachBranch = (res: TicketPrintingStockOutRes) => {
        if (!res) {
            return 0;
        }

        if (!res.totalTicket || !res.totalTicketTree) {
            return 0;
        }

        return Math.round(res.totalTicket / res.totalTicketTree)
    }

    const visibleRowNumbers = (details: TicketPrintingStockOutDetailRes[]) => {
        if (!details || !details.length) {
            return [];
        }

        return uniq(details.flatMap(t => t.prefixNumbers).map(t => t.rowNumber)).sort()
    }
    // @ ------------------ Hooks ------------------ @ //

    // @ ------------------ Variables ------------------ @ //

    // @ ------------------ Variables ------------------ @ //


    // @ ------------------ Functions & Callback functions ------------------ @ //

    const handleUpdateStatus = async (status: string) => {
        const req = res as TicketPrintingStockOutUpdateReq;
        req.statusId = status ?? 'TICKET_PRINTING_STOCK_OUT_STATUS_NEW';

        if (!req.ticketPrintingStockOutId) {
            alert('Phiếu giao nhận chưa có');
        }
        try {
            await mutateAsync({ id: req.ticketPrintingStockOutId!, body: req });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Vui lòng thử lại sau');
            console.log(e);
        }
    }

    const navigateToEdit = (id: string) => {

        navigation.navigate(Paths.CreateTicketPrintingStockOut, { action: Actions.Edit, id: id });
    };

    const handleClose = () => setShowActionsheet(false)


    const handleUpdateWorkflow = async (requestId?: string) => {
        const req = {
            requestId
        } as TicketPrintingPlanUpdateWorkflowRequestReq;

        if (!res?.ticketPrintingStockOutId) {
            alert('Mã phiếu chưa hợp lệ');
            return;
        }

        try {
            await updateProcess({ id: res?.ticketPrintingStockOutId!, request: req });
            if (!requestId) handleUpdateStatus('TICKET_PRINTING_STOCK_OUT_STATUS_NEW');
            setIsDialogOpen(false);
            setIsRecall(false);
        } catch (e) {
            //  alert('Quy trình duyệt chưa được cập nhật');
            console.log(e);
        }
    }

    const handleDelete = async () => {
        const updateReq = res as TicketPrintingStockOutUpdateReq;
        updateReq.isUsed = false;
        if (!updateReq.ticketPrintingStockOutId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await mutateAsync({ id: updateReq.ticketPrintingStockOutId!, body: updateReq });
        navigation.goBack();
    }
    const [isDelete, setIsDelete] = React.useState(false);
    const joinPrefixNumber = (rowNumber: number, numberIndex: number, details: TicketPrintingStockOutDetailRes[]) => {
        return details.flatMap(t => t.prefixNumbers.filter(t => t.rowNumber === rowNumber).filter(t => t.numberIndex === numberIndex).flatMap(t => t.numberPrefixDetails).join(', '))
    }
    // @ ------------------ Functions & Callback functions ------------------ @ //



    // @ ------------------ Rendering ------------------ @ //
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-3">
                <Box>
                    <MobileHeader
                        title={t('lottery.ticketPrintingStockOut')}
                        rightComponent={
                            res?.statusId === "TICKET_PRINTING_STOCK_OUT_STATUS_DONE"
                                ? null
                                :
                                res?.ticketPrintingStockOutId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res.ticketPrintingStockOutId)}>
                                        <Icon as={Edit} className="text-primary" size='xl' />
                                    </Pressable>
                                ) : null
                        }
                    />

                </Box>
                <CustomSegmentedControl
                    values={[t('lottery.detail'), t('lottery.document'), t('lottery.diary')]}
                    selectedIndex={tabIndex}
                    onChange={
                        setTabIndex}
                />
                {tabIndex == 0 && (
                    <VStack className="w-full h-full flex-1">
                        {isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (

                            <VStack className="h-full w-full flex-1">
                                <ScrollView refreshControl={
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
                                                        handleUpdateStatus('TICKET_PRINTING_STOCK_OUT_STATUS_DONE');
                                                        return;
                                                    }
                                                    if (value == 'RETURN') {
                                                        handleUpdateStatus('TICKET_PRINTING_STOCK_OUT_STATUS_NEW');
                                                        return;
                                                    }
                                                }} /> : null}

                                        <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.voteNumber')}  #{res.ticketPrintingStockOutId}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.deliveryDate')}: {res?.ticketPrintingStockOutDate ? moment(res?.ticketPrintingStockOutDate).format('DD/MM/yyyy') : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.remark')}: {res?.description ? res.description : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.distributionPlan')}: {res?.ticketDistributionPlanId ? res.ticketDistributionPlanId : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.ticketPeriod')}: {res?.ticketPeriodId ? res.ticketPeriodId : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.rewardDate')}: {res?.rewardDate ? moment(res.rewardDate).format('DD/MM/yyyy') : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.deliveredBy')}: {res?.deliveryByName ? res?.deliveryByName : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('com.department')}: {res?.deliveryByDepartmentName ? res?.deliveryByDepartmentName : '_'}
                                            </Text>

                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.warehouse')}: {res?.stockZoneName ? res?.stockZoneName : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.agency')}: {res?.businessAgencyName ? res?.businessAgencyName : '_'}
                                            </Text>

                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.receiveBy')}: {res?.receiveByName ? res?.receiveByName : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.phoneNumber')}: {res?.receiveByPhoneNumber ? res?.receiveByPhoneNumber : '_'}
                                            </Text>

                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.address')}: {res?.receiveByAddress ? res?.receiveByAddress : '_'}
                                            </Text>

                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.note')}: {res?.remark ? res?.remark : '_'}
                                            </Text>

                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.createdBy')}: {res?.createdUserName ? res?.createdUserName : '_'}
                                            </Text>

                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.createdDate')}: {res?.createDate ? moment(res?.createDate).format('DD/MM/yyyy HH:mm') : '_'}
                                            </Text>

                                            <HStack className="justify-between" space="md" reversed={false} >
                                                <Box
                                                    className={`border border-border-300 rounded-lg  py-2 px-5 ${res.statusId === 'TICKET_PRINTING_STOCK_OUT_STATUS_NEW'
                                                        ? "bg-primary-500" : res.statusId === 'TICKET_PRINTING_STOCK_OUT_STATUS_DONE' ? "bg-green-600"
                                                            : ""
                                                        }`}
                                                >
                                                    <Text className='text-typography-0'>
                                                        {
                                                            res?.statusId === 'TICKET_PRINTING_STOCK_OUT_STATUS_NEW' ? t('lottery.new') : res?.statusId === 'TICKET_PRINTING_STOCK_OUT_STATUS_DONE' ? t('lottery.done') : ''
                                                        }
                                                    </Text>
                                                </Box>
                                            </HStack>
                                        </VStack>
                                    </VStack>


                                    <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3" space="sm">
                                        <HStack className="justify-between">
                                            <Text className="text-slate-800 font-semibold text-lg"
                                            >
                                                {t('lottery.numberOfTicketsDistributed')}
                                            </Text>
                                        </HStack>
                                        <Divider />
                                        <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.ticketType')}: {res.ticketTypeName}
                                            </Text>

                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('com.parValue')}: {res.ticketTypePriceName}
                                            </Text>

                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.ticketBranch')}: {res.totalTicketTree}
                                            </Text>

                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.qtyTicketEachBranch')}: {calculateTicketEachBranch(res)}
                                            </Text>

                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.qtyTicketReceive')}: {res.totalTicketTree}
                                            </Text>

                                        </VStack>
                                    </VStack>


                                    <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3" space="sm">
                                        <HStack className="justify-between">
                                            <Text className="text-slate-800 font-semibold text-lg"
                                            >
                                                {t('lottery.detailBranchTicket')}
                                            </Text>
                                        </HStack>
                                        <Divider />

                                        {visibleRowNumbers(res?.details).map(rowNumber => (
                                            <VStack key={rowNumber} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.numberTreeTicket')}: {rowNumber}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.prefixNumber', { number: '01' })}: {joinPrefixNumber(rowNumber, 1, res.details)}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.prefixNumber', { number: '02' })}: {joinPrefixNumber(rowNumber, 2, res.details)}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.prefixNumber', { number: '03' })}: {joinPrefixNumber(rowNumber, 3, res.details)}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.prefixNumber', { number: '04' })}: {joinPrefixNumber(rowNumber, 4, res.details)}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.prefixNumber', { number: '05' })}: {joinPrefixNumber(rowNumber, 5, res.details)}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.prefixNumber', { number: '06' })}: {joinPrefixNumber(rowNumber, 6, res.details)}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.prefixNumber', { number: '07' })}: {joinPrefixNumber(rowNumber, 7, res.details)}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.prefixNumber', { number: '08' })}: {joinPrefixNumber(rowNumber, 8, res.details)}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.prefixNumber', { number: '09' })}: {joinPrefixNumber(rowNumber, 9, res.details)}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.prefixNumber', { number: '10' })}: {joinPrefixNumber(rowNumber, 10, res.details)}
                                                </Text>

                                            </VStack>

                                        ))}
                                    </VStack>
                                </ScrollView>
                            </VStack>
                        )}

                    </VStack>
                )}
                {tabIndex == 1 && (

                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.ticketPrintingStockOutId ?
                            <CmDocument pageId='PAGE_COLUMN_CONFIG_TICKET_PRINTING_STOCK_OUT' pageKey={res?.ticketPrintingStockOutId ?? ''} />
                            : null
                    )
                )
                }
                {tabIndex == 2 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.ticketPrintingStockOutId ?
                            <CmActivity pageId={"PAGE_COLUMN_CONFIG_TICKET_PRINTING_STOCK_OUT"} pageKey={res?.ticketPrintingStockOutId ?? ''} />
                            : null
                    )

                )
                }

            </VStack>
            <Footer>
                {
                    res?.statusId === "TICKET_PRINTING_STOCK_OUT_STATUS_DONE"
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
                processTypeId={'PAGE_COLUMN_CONFIG_TICKET_PRINTING_STOCK_OUT'} />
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

export default DetailTicketPrintingStockOutScreen;