import { toDotNumberUnit } from "@/src/common/util/util";
import { CmActivity } from "@/src/components/system/activity/activity";
import { CmDocument } from "@/src/components/system/document/document";
import CmProcess from "@/src/components/system/system-approval-list/cm-process";
import SystemApprovalListPopup from "@/src/components/system/system-approval-list/popup-approval-list";
import CustomSegmentedControl from '@/src/components/ui/CustomSegmentedControl/CustomSegmentedControl';
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { TicketPrintingPlanUpdateWorkflowRequestReq } from "@/src/hooks/domain/ticket-printing-plan/types";
import {
    StockOutNumberPrefix,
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
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl } from "react-native";

const DetailAgencyTicketPrintingStockOutScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailAgencyTicketPrintingStockOut> }) => {
    // @ ------------------ States ------------------ @ //
    const [isRecall, setIsRecall] = React.useState(false);
    const [tabIndex, setTabIndex] = React.useState(0);
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);
    const [refreshing, setRefreshing] = React.useState(false);
    const [showActionsheet, setShowActionsheet] = React.useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [ticketPrintingStockOut, setTicketPrintingStockOut] = useState<TicketPrintingStockOutRes>(null);
    const [details, setDetails] = useState<TicketPrintingStockOutDetailRes[]>(Array(10).fill({ prefixNumbers: [] }));

    // @ ------------------ States ------------------ @ //

    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetByIdTicketPrintingStockOutQuery, useUpdateWorkflowRequestMutation, useTicketPrintingStockOutUpdateMutation } = useTicketPrintingStockOut()
    const { data: ticketPrintingStockOutRes, error, isLoading, isError, refetch, isSuccess } = useGetByIdTicketPrintingStockOutQuery(route.params.id);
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

        if (!ticketPrintingStockOut.totalTicket || !ticketPrintingStockOut.totalTicketTree) {
            return 0;
        }

        return Math.round(ticketPrintingStockOut.totalTicket / ticketPrintingStockOut.totalTicketTree)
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
        const req = ticketPrintingStockOut as TicketPrintingStockOutUpdateReq;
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

        if (!ticketPrintingStockOut?.ticketPrintingStockOutId) {
            alert('Mã phiếu chưa hợp lệ');
            return;
        }

        try {
            await updateProcess({ id: ticketPrintingStockOut?.ticketPrintingStockOutId!, request: req });
            if (!requestId) handleUpdateStatus('TICKET_PRINTING_STOCK_OUT_STATUS_NEW');
            setIsDialogOpen(false);
            setIsRecall(false);
        } catch (e) {
            //  alert('Quy trình duyệt chưa được cập nhật');
            console.log(e);
        }
    }

    const handleDelete = async () => {
        const updateReq = ticketPrintingStockOut as TicketPrintingStockOutUpdateReq;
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
    useEffect(() => {
        if (isSuccess && ticketPrintingStockOutRes) {
            const updatedDetails = ticketPrintingStockOutRes.details?.map(detail => {
                let prefixNumbers = Array(10).fill({} as StockOutNumberPrefix);
                if (detail.prefixNumbers && detail.prefixNumbers.length) {
                    detail.prefixNumbers.forEach(prefix => {
                        if (prefix.numberIndex <= 10) {
                            prefixNumbers[prefix.numberIndex - 1] = prefix;
                        }
                    });
                }
                prefixNumbers = prefixNumbers.map((prefix, index) => prefix.numberIndex ? prefix : { numberIndex: index + 1 } as StockOutNumberPrefix);
                prefixNumbers.sort((a, b) => a.numberIndex - b.numberIndex);
                return {
                    ...detail,
                    numberPrefixCode: detail.prefixNumbers.map(e => e.numberPrefixCode)[0],
                    rowNumber: detail.prefixNumbers.map(e => e.rowNumber)[0],
                    prefixNumbers
                };
            }).sort((a, b) => a.rowNumber - b.rowNumber);
            const mergedDetails: TicketPrintingStockOutDetailRes[] = [];
            let groupMap = new Map<string, any[]>();
            updatedDetails.forEach(detail => {
                const match = detail.numberPrefixCode.match(/^(\d+)c(\d+)$/);
                if (!match) return;
                const groupKey = match[1];
                if (!groupMap.has(groupKey)) groupMap.set(groupKey, []);
                groupMap.get(groupKey)!.push(detail);
            });
            groupMap.forEach((group, key) => {
                group.sort((a, b) => {
                    const aSuffix = parseInt(a.numberPrefixCode.split("c")[1]);
                    const bSuffix = parseInt(b.numberPrefixCode.split("c")[1]);
                    return aSuffix - bSuffix;
                });
                const isFullRange = group.length === 10 &&
                    group.every((d, i) => d.numberPrefixCode === `${key}c${i + 1}`);
                if (isFullRange) {
                    const limitedPrefixNumbers: StockOutNumberPrefix[] = [];
                    for (const detail of group) {
                        for (const prefix of detail.prefixNumbers) {
                            if (limitedPrefixNumbers.length >= 10) break;
                            limitedPrefixNumbers.push(prefix);
                        }
                        if (limitedPrefixNumbers.length >= 10) break;
                    }
                    const allNumbers = group.flatMap(d => {
                        const prefix = d.prefixNumbers.find(p => p.numberPrefixDetails);
                        return prefix?.numberPrefixDetails || [];
                    });
                    const sorted = allNumbers.sort();
                    const newDetail = {
                        ticketPrintingStockOutId: group[0].ticketPrintingStockOutId,
                        numberPrefixCode: `${key}`,
                        numberPrefixName: `${sorted[0]}-${sorted[sorted.length - 1]}`,
                        rowNumber: group[0].rowNumber,
                        prefixNumbers: limitedPrefixNumbers
                    } as unknown as TicketPrintingStockOutDetailRes;
                    mergedDetails.push(newDetail);
                } else {
                    mergedDetails.push(...group);
                }
            });
            var details = mergedDetails.sort((a, b) => a.rowNumber - b.rowNumber);
            setDetails(details);
            setTicketPrintingStockOut(ticketPrintingStockOutRes);

        }
    }, [isSuccess])
    const getFormattedDetails = (
        prefixDetails: string[],
        prefixName: string,
        numberPrefixName?: string
    ): string => {  
        if (!prefixDetails) {
            return '';
        }

        if (prefixDetails.length === 10 && !numberPrefixName) {
            return prefixName;
        }

        if (prefixDetails.length < 10) {
            return prefixDetails.join(', ');
        }

        if (numberPrefixName) {
            return normalizeRange(prefixName); // Define this function below or import it
        }

        return '';
    };
    const normalizeRange = (input: string): string => {
        const match = input.match(/(X\d{3})\d{2}-\1\d{2}/);
        if (!match) return input;

        const base = match[1];
        return `${base}00-${base}99`;
    };

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-3">
                <Box>
                    <MobileHeader
                        title={t('lottery.ticketPrintingStockOut')}
                        rightComponent={
                            ticketPrintingStockOut?.statusId === "TICKET_PRINTING_STOCK_OUT_STATUS_DONE"
                                ? null
                                :
                                ticketPrintingStockOut?.ticketPrintingStockOutId != null ? (
                                    <Pressable onPress={() => navigateToEdit(ticketPrintingStockOut.ticketPrintingStockOutId)}>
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
                        {isLoading || ticketPrintingStockOut == null ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (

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
                                            ticketPrintingStockOut?.requestId != null ?
                                                <CmProcess requestId={ticketPrintingStockOut?.requestId!} modelChange={function (value: string): void {
                                                    if (value == 'DONE') {
                                                        handleUpdateStatus('TICKET_PRINTING_STOCK_OUT_STATUS_DONE');
                                                        return;
                                                    }
                                                    if (value == 'RETURN') {
                                                        handleUpdateStatus('TICKET_PRINTING_STOCK_OUT_STATUS_NEW');
                                                        return;
                                                    }
                                                }} /> : null}

                                        <VStack className="px-1 py-2 justify-between gap-3" space="sm">
                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2}
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.voteNumber')}  #{ticketPrintingStockOut?.ticketPrintingStockOutId}
                                            </Text>
                                            {/* <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.deliveryDate')}: {ticketPrintingStockOut?.ticketPrintingStockOutDate ? moment(ticketPrintingStockOut?.ticketPrintingStockOutDate).format('DD/MM/yyyy') : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.remark')}: {ticketPrintingStockOut?.description ? ticketPrintingStockOut.description : '_'}
                                            </Text> */}
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.distributionPlan')}: {ticketPrintingStockOut?.ticketDistributionPlanId ? ticketPrintingStockOut.ticketDistributionPlanId : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.ticketPeriod')}: {ticketPrintingStockOut?.ticketPeriodId ? ticketPrintingStockOut.ticketPeriodId : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.rewardDate')}: {ticketPrintingStockOut?.rewardDate ? moment(ticketPrintingStockOut.rewardDate).format('DD/MM/yyyy') : '_'}
                                            </Text>
                                            {/* <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.deliveredBy')}: {ticketPrintingStockOut?.deliveryByName ? ticketPrintingStockOut?.deliveryByName : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('com.department')}: {ticketPrintingStockOut?.deliveryByDepartmentName ? ticketPrintingStockOut?.deliveryByDepartmentName : '_'}
                                            </Text>

                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.warehouse')}: {ticketPrintingStockOut?.stockZoneName ? ticketPrintingStockOut?.stockZoneName : '_'}
                                            </Text> */}
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.agency')}: {ticketPrintingStockOut?.businessAgencyName ? ticketPrintingStockOut?.businessAgencyName : '_'}
                                            </Text>

                                            {/* <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.receiveBy')}: {ticketPrintingStockOut?.receiveByName ? ticketPrintingStockOut?.receiveByName : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.phoneNumber')}: {ticketPrintingStockOut?.receiveByPhoneNumber ? ticketPrintingStockOut?.receiveByPhoneNumber : '_'}
                                            </Text> */}

                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.address')}: {ticketPrintingStockOut?.businessAgencyAddress ? ticketPrintingStockOut?.businessAgencyAddress : '_'}
                                            </Text>

                                            {/* <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.note')}: {ticketPrintingStockOut?.remark ? ticketPrintingStockOut?.remark : '_'}
                                            </Text>

                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.createdBy')}: {ticketPrintingStockOut?.createdUserName ? ticketPrintingStockOut?.createdUserName : '_'}
                                            </Text>

                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.createdDate')}: {ticketPrintingStockOut?.createDate ? moment(ticketPrintingStockOut?.createDate).format('DD/MM/yyyy HH:mm') : '_'}
                                            </Text> */}

                                            {/* <HStack className="justify-between" space="md" reversed={false} >
                                                <Box
                                                    className={`border border-border-300 rounded-lg  py-2 px-5 ${ticketPrintingStockOut.statusId === 'TICKET_PRINTING_STOCK_OUT_STATUS_NEW'
                                                        ? "bg-primary-500" : ticketPrintingStockOut.statusId === 'TICKET_PRINTING_STOCK_OUT_STATUS_DONE' ? "bg-green-600"
                                                            : ""
                                                        }`}
                                                >
                                                    <Text className='text-typography-0'>
                                                        {
                                                            ticketPrintingStockOut?.statusId === 'TICKET_PRINTING_STOCK_OUT_STATUS_NEW' ? t('lottery.new') : ticketPrintingStockOut?.statusId === 'TICKET_PRINTING_STOCK_OUT_STATUS_DONE' ? t('lottery.done') : ''
                                                        }
                                                    </Text>
                                                </Box>
                                            </HStack> */}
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
                                        <VStack className="px-1 py-2 justify-between gap-3" space="sm">
                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2}
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.ticketType')}: {ticketPrintingStockOut.ticketTypeName}
                                            </Text>

                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2}
                                                ellipsizeMode="tail"
                                            >
                                                {t('com.parValue')}: {ticketPrintingStockOut.ticketTypePriceName}
                                            </Text>

                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2}
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.ticketBranch')}: {toDotNumberUnit(ticketPrintingStockOut.totalTicketTree)}
                                            </Text>

                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2}
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.qtyTicketEachBranch')}: {toDotNumberUnit(ticketPrintingStockOut?.totalTicket / ticketPrintingStockOut?.totalTicketTree)}
                                            </Text>

                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2}
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.qtyTicketReceive')}: {toDotNumberUnit(ticketPrintingStockOut.totalTicket)}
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

                                        {details.map((rowNumber, index) => (
                                            <VStack key={index} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.treeTicketId')}: {rowNumber.numberPrefixCode}
                                                </Text>
                                                {rowNumber.prefixNumbers.map((e, i) => <Text key={i}
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.prefixNumber', { number: e.numberIndex })}: {getFormattedDetails(e.numberPrefixDetails, e.numberPrefixName, rowNumber.numberPrefixName)}
                                                </Text>)}

                                                {/* <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.prefixNumber', { number: '01' })}: {joinPrefixNumber(rowNumber.rowNumber, 1, ticketPrintingStockOut.details)}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.prefixNumber', { number: '02' })}: {joinPrefixNumber(rowNumber.rowNumber, 2, ticketPrintingStockOut.details)}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.prefixNumber', { number: '03' })}: {joinPrefixNumber(rowNumber.rowNumber, 3, ticketPrintingStockOut.details)}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.prefixNumber', { number: '04' })}: {joinPrefixNumber(rowNumber.rowNumber, 4, ticketPrintingStockOut.details)}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.prefixNumber', { number: '05' })}: {joinPrefixNumber(rowNumber.rowNumber, 5, ticketPrintingStockOut.details)}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.prefixNumber', { number: '06' })}: {joinPrefixNumber(rowNumber.rowNumber, 6, ticketPrintingStockOut.details)}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.prefixNumber', { number: '07' })}: {joinPrefixNumber(rowNumber.rowNumber, 7, ticketPrintingStockOut.details)}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.prefixNumber', { number: '08' })}: {joinPrefixNumber(rowNumber.rowNumber, 8, ticketPrintingStockOut.details)}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.prefixNumber', { number: '09' })}: {joinPrefixNumber(rowNumber.rowNumber, 9, ticketPrintingStockOut.details)}
                                                </Text>

                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.prefixNumber', { number: '10' })}: {joinPrefixNumber(rowNumber.rowNumber, 10, ticketPrintingStockOut.details)}
                                                </Text> */}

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
                        ticketPrintingStockOut?.ticketPrintingStockOutId ?
                            <CmDocument pageId='PAGE_COLUMN_CONFIG_TICKET_PRINTING_STOCK_OUT' pageKey={ticketPrintingStockOut?.ticketPrintingStockOutId ?? ''} />
                            : null
                    )
                )
                }
                {tabIndex == 2 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        ticketPrintingStockOut?.ticketPrintingStockOutId ?
                            <CmActivity pageId={"PAGE_COLUMN_CONFIG_TICKET_PRINTING_STOCK_OUT"} pageKey={ticketPrintingStockOut?.ticketPrintingStockOutId ?? ''} />
                            : null
                    )

                )
                }

            </VStack>
            <Footer>
                {
                    ticketPrintingStockOut?.statusId === "TICKET_PRINTING_STOCK_OUT_STATUS_DONE"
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
                                        !ticketPrintingStockOut?.requestId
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

export default DetailAgencyTicketPrintingStockOutScreen;