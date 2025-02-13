import { CmActivity } from "@/src/components/system/activity/activity";
import { CmDocument } from "@/src/components/system/document/document";
import CmProcess from "@/src/components/system/system-approval-list/cm-process";
import SystemApprovalListPopup from "@/src/components/system/system-approval-list/popup-approval-list";
import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomerSegmentedControl";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { TicketDistributionPlanDetailRes, TicketDistributionPlanUpdateReq, TicketDistributionPlanUpdateWorkflowRequestReq } from "@/src/hooks/domain/ticket-distribution-plan/types";
import { useTicketDistributionPlan } from "@/src/hooks/domain/ticket-distribution-plan/use-ticket-distribution-plan";
import { Paths } from "@/src/navigation/paths";
import { Actions, RootStackParamList } from "@/src/navigation/types";
import { Footer } from "@expo/html-elements";
import { RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "expo-router";
import { t } from "i18next";
import { ArrowRightIcon, Edit, SendIcon, TrashIcon } from "lucide-react-native";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable } from "react-native";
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
    ChevronLeftIcon,
    CloseIcon,
    Divider,
    Heading,
    HStack,
    Icon,
    RefreshControl,
    ScrollView,
    Text,
    Toast,
    ToastTitle,
    useToast,
    View,
    VStack
} from "../../components/ui";
import * as SunmiPrinterLibrary from './../../../src/index';

const DetailTicketDistributionPlanScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailTicketDistributionPlanScreen> }) => {
    const { useTicketDistributionPlanByIdQuery, useTicketDistributionPlanUpdateMutation, useUpdateWorkflowRequestMutation } = useTicketDistributionPlan();
    const { data: res, error, isLoading, isError, refetch } = useTicketDistributionPlanByIdQuery(route.params.id);

    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { mutateAsync } = useTicketDistributionPlanUpdateMutation();
    const [isRecall, setIsRecall] = React.useState(false);
    const { mutateAsync: updateProcess } = useUpdateWorkflowRequestMutation();
    const [tabIndex, setTabIndex] = React.useState(0);
    const [groupedData, setGroupedData] = useState<{
        businessAgencyProvince: string,
        ticketTreeQuantityTotal: number,
        ticketTreeQuantityTotalPrevious: number,
        ticketQuantityTotal: number,
        ticketQuantityTotalPrevious: number,
        details: TicketDistributionPlanDetailRes[]
    }[]>([]);
    const navigateToEdit = (id: string) => {

        navigation.navigate(Paths.CreateTicketDistributionPlanScreen, { action: Actions.Edit, id: id });


    };
    const [ticketPeriodIdPrevious, setTicketPeriodIdPrevious] = useState<string>(null);
    const mapTicketDistributionPlan = (data: TicketDistributionPlanDetailRes[]) => {
        const groupedDataMap = data.reduce((acc, curr) => {
            const ticketPeriodIdPrevious = curr.ticketPeriodIdPrevious;
            setTicketPeriodIdPrevious(ticketPeriodIdPrevious)
            const province = curr.businessAgencyProvince || "Unknown Province";

            // Tìm nhóm đã tồn tại dựa trên businessAgencyProvince
            let existingGroup = acc.find(group => group.businessAgencyProvince === province);

            if (!existingGroup) {
                // Tạo nhóm mới nếu chưa tồn tại
                existingGroup = {
                    businessAgencyProvince: province,
                    ticketTreeQuantityTotal: 0,
                    ticketTreeQuantityTotalPrevious: 0,
                    ticketQuantityTotal: 0,
                    ticketQuantityTotalPrevious: 0,
                    details: [] as TicketDistributionPlanDetailRes[]
                };
                acc.push(existingGroup);
            }

            // Cập nhật tổng số trong nhóm
            existingGroup.ticketTreeQuantityTotal += curr.ticketTreeQuantity || 0;
            existingGroup.ticketTreeQuantityTotalPrevious += curr.ticketTreeQuantityPrevious || 0;
            existingGroup.ticketQuantityTotal += curr.ticketQuantity || 0;
            existingGroup.ticketQuantityTotalPrevious += curr.ticketQuantityPrevious || 0;

            // Thêm đối tượng hiện tại vào danh sách childrens
            existingGroup.details.push(curr);

            return acc;
        }, [] as {
            businessAgencyProvince: string;
            ticketTreeQuantityTotal: number;
            ticketTreeQuantityTotalPrevious: number;
            ticketQuantityTotal: number;
            ticketQuantityTotalPrevious: number;
            details: TicketDistributionPlanDetailRes[];
        }[]);
        setGroupedData(Object.values(groupedDataMap));
    };
    const [isDelete, setIsDelete] = React.useState(false);
    const [showActionSheet, setShowActionSheet] = React.useState(false);
    let [selectedDetail, setSelectedDetail] = useState<TicketDistributionPlanDetailRes[]>();
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);
    const [refreshing, setRefreshing] = React.useState(false);
    const toast = useToast()
    const [showActionsheet, setShowActionsheet] = React.useState(false)
    const handleClose = () => setShowActionsheet(false)
    const handleUpdateWorkflow = async (requestId?: string) => {
        const req = {
            requestId
        } as TicketDistributionPlanUpdateWorkflowRequestReq;
        if (!res?.ticketDistributionPlanId) {
            alert('Mã phiếu chưa hợp lệ');
            return;
        };

        try {
            await updateProcess({ id: res?.ticketDistributionPlanId!, request: req });
            // if (!requestId) handleUpdateStatus('TICKET_DISTRIBUTION_PLAN_STATUS_NEW');
            setIsDialogOpen(false);
            setIsRecall(false);
        } catch (e) {
            //  alert('Quy trình duyệt chưa được cập nhật');
            console.log(e);
        }
    }
    const handleDelete = async () => {
        const ticketDistributionPlanUpdateReq = res as TicketDistributionPlanUpdateReq;
        ticketDistributionPlanUpdateReq.isUsed = false;
        if (!ticketDistributionPlanUpdateReq.ticketDistributionPlanId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await mutateAsync({ id: ticketDistributionPlanUpdateReq.ticketDistributionPlanId!, body: ticketDistributionPlanUpdateReq });
        navigation.goBack();
    }
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    useEffect(() => {
        if (res && res.ticketDistributionPlanDetails) {
            mapTicketDistributionPlan(res.ticketDistributionPlanDetails);
        }
    }, []);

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
        const req = res as TicketDistributionPlanUpdateReq;
        req.statusId = status ?? 'TICKET_DISTRIBUTION_PLAN_STATUS_NEW';
        console.log(req);
        if (!req.ticketDistributionPlanId) {
            alert('Mã kế hoạch chưa có');
        }
        try {
            console.log(req);

            await mutateAsync({ id: req.ticketDistributionPlanId!, body: req });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Vui lòng thử lại sau');
            console.log(e);
        }
    }
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-3">
                <Box>
                    <MobileHeader
                        title={t('lottery.ticketDistributionPlanDetail')}
                        rightComponent={
                            res?.statusId === "TICKET_DISTRIBUTION_PLAN_STATUS_DONE"
                                ? null
                                :
                                res?.ticketDistributionPlanId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res.ticketDistributionPlanId)}>
                                        <Icon as={Edit} className="text-blue-500" size='xl' />
                                    </Pressable>
                                ) : null
                        }
                    />

                </Box>
                <CustomSegmentedControl
                    values={[t('lottery.detail'), t('lottery.information'), t('lottery.document'), t('lottery.diary')]}
                    selectedIndex={tabIndex}
                    onChange={
                        setTabIndex}
                />
                {tabIndex == 0 && (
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
                                                        handleUpdateStatus('TICKET_DISTRIBUTION_PLAN_STATUS_DONE');
                                                        return;
                                                    }
                                                    if (value == 'RETURN') {
                                                        handleUpdateStatus('TICKET_DISTRIBUTION_PLAN_STATUS_NEW');
                                                        return;
                                                    }
                                                }} /> : null}
                                        <HStack className="gap-3">
                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.planCode')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.ticketDistributionPlanId}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.planDate')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.ticketPrintingPlanDate ? new Date(res?.ticketPrintingPlanDate!).toLocaleDateString('vi-VN') : null}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-3">
                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.status')}
                                                </Text>
                                                <HStack space="md" reversed={false} >
                                                    <Box
                                                        className={`border border-border-300 rounded-lg  py-2 px-5 ${res?.statusId === 'TICKET_DISTRIBUTION_PLAN_STATUS_NEW'
                                                            ? "bg-primary-500" : res?.statusId === 'TICKET_DISTRIBUTION_PLAN_STATUS_DONE' ? "bg-green-600"
                                                                : ""
                                                            }`}
                                                    >
                                                        <Text className='text-typography-0'>
                                                            {
                                                                res?.statusId === 'TICKET_DISTRIBUTION_PLAN_STATUS_NEW' ? t('lottery.new') : res?.statusId === 'TICKET_DISTRIBUTION_PLAN_STATUS_DONE' ? t('lottery.done') : ''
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
                                                    {t('lottery.ticketPeriod')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.ticketPeriodId ?? '_'}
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
                                                    {t('lottery.ticketType')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.ticketTypeName ?? '_'}
                                                </Text>
                                            </VStack>

                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('com.parValue')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.ticketTypePriceName ?? '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>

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
                                                {res?.remark ?? '_'}
                                            </Text>
                                        </VStack>
                                    </VStack>

                                </ScrollView >

                            </VStack>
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
                                                {t('lottery.ticketDistributionInformation')}
                                            </Text>
                                        </HStack>
                                        <Divider />
                                        <VStack className="gap-5">
                                            {groupedData?.map((item, index) => {
                                                return (
                                                    <VStack key={index} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                                        <Text
                                                            className="text-md text-typography-900 font-medium"
                                                            numberOfLines={1} // Single line with ellipses
                                                            ellipsizeMode="tail"
                                                        >
                                                            {item.businessAgencyProvince}
                                                        </Text>
                                                        <HStack className="gap-3">
                                                            <Text
                                                                className="text-md"
                                                                numberOfLines={1} // Single line with ellipses
                                                                ellipsizeMode="tail"
                                                            >
                                                                {t('lottery.prevPeriod')}: {ticketPeriodIdPrevious}
                                                            </Text>
                                                            <Text
                                                                className="text-md"
                                                                numberOfLines={1} // Single line with ellipses
                                                                ellipsizeMode="tail"
                                                            >
                                                                {t('lottery.batchAmount')}: {new Intl.NumberFormat('de-DE').format(item.ticketTreeQuantityTotalPrevious ?? 0)}
                                                            </Text>
                                                            <Text
                                                                className="text-md"
                                                                numberOfLines={1} // Single line with ellipses
                                                                ellipsizeMode="tail"
                                                            >
                                                                {t('lottery.ticketAmount')}: {new Intl.NumberFormat('de-DE').format(item.ticketQuantityTotalPrevious ?? 0)}
                                                            </Text>
                                                        </HStack>
                                                        <HStack className="gap-3">
                                                            <Text
                                                                className="text-md"
                                                                numberOfLines={1} // Single line with ellipses
                                                                ellipsizeMode="tail"
                                                            >
                                                                {t('lottery.thisPeriod')}: {res?.ticketPeriodId}
                                                            </Text>
                                                            <Text
                                                                className="text-md"
                                                                numberOfLines={1} // Single line with ellipses
                                                                ellipsizeMode="tail"
                                                            >
                                                                {t('lottery.batchAmount')}: {new Intl.NumberFormat('de-DE').format(item.ticketTreeQuantityTotal ?? 0)}
                                                            </Text>
                                                            <Text
                                                                className="text-md"
                                                                numberOfLines={1} // Single line with ellipses
                                                                ellipsizeMode="tail"
                                                            >
                                                                {t('lottery.ticketAmount')}: {new Intl.NumberFormat('de-DE').format(item.ticketQuantityTotal ?? 0)}
                                                            </Text>
                                                        </HStack>
                                                        <Pressable onPress={() => {
                                                            setSelectedDetail(item?.details);
                                                            setShowActionSheet(true);
                                                        }}>
                                                            <HStack className="flex-1">
                                                                <Icon as={ArrowRightIcon} className="m-2 w-6 h-6" />
                                                            </HStack>
                                                        </Pressable>
                                                    </VStack>
                                                );
                                            })}
                                        </VStack>
                                    </VStack>
                                </ScrollView >
                            </VStack>
                        )}

                    </VStack>
                )}
                {tabIndex == 2 && (

                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.ticketDistributionPlanId ?
                            <CmDocument pageId='PAGE_COLUMN_CONFIG_TICKET_DISTRIBUTION_PLAN' pageKey={res?.ticketDistributionPlanId ?? ''} />
                            : null
                    )
                )
                }
                {tabIndex == 3 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        res?.ticketDistributionPlanId ?
                            <CmActivity pageId={"PAGE_COLUMN_CONFIG_TICKET_DISTRIBUTION_PLAN"} pageKey={res?.ticketDistributionPlanId ?? ''} />
                            : null
                    )

                )
                }
                <Actionsheet isOpen={showActionSheet} onClose={() => setShowActionSheet(false)}>
                    <ActionsheetContent className="w-full ios:pb-20 android:pb-10" style={{ maxHeight: '90%', borderRadius: 12 }}>
                        <ActionsheetDragIndicatorWrapper>
                            <ActionsheetDragIndicator />
                        </ActionsheetDragIndicatorWrapper>
                        <Box className=" w-full">
                            <HStack
                                className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between"
                                space="md"
                            >
                                <HStack className="items-center" space="xl">
                                    <Pressable
                                        onPress={() => {
                                            setShowActionSheet(false)
                                        }}
                                    >
                                        <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                    </Pressable>
                                    <Text className="text-slate-900 bold" size="xl">{t('lottery.agencyDetail')}</Text>
                                </HStack>

                            </HStack>
                        </Box>
                        <ScrollView className="w-full max-h-[90%] min-h-[90%]" scrollEnabled={true}>
                            <VStack className="gap-5 pt-5">
                                {selectedDetail?.map((child, index) => {
                                    return (
                                        <VStack key={index} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.agencyName')}: {child.businessAgencyName}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.agencyCode')}: {child.businessAgencyId}
                                            </Text>
                                            <HStack className="gap-3">
                                                <Text
                                                    className="text-md"
                                                    numberOfLines={1} // Single line with ellipses
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.prevPeriod')}: {ticketPeriodIdPrevious}
                                                </Text>
                                                <Text
                                                    className="text-md"
                                                    numberOfLines={1} // Single line with ellipses
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.batchAmount')}: {new Intl.NumberFormat('de-DE').format(child.ticketTreeQuantityPrevious ?? 0)}
                                                </Text>
                                                <Text
                                                    className="text-md"
                                                    numberOfLines={1} // Single line with ellipses
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.ticketAmount')}: {new Intl.NumberFormat('de-DE').format(child.ticketQuantityPrevious ?? 0)}
                                                </Text>
                                            </HStack>
                                            <HStack className="gap-3">
                                                <Text
                                                    className="text-md"
                                                    numberOfLines={1} // Single line with ellipses
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.thisPeriod')}: {res?.ticketPeriodId}
                                                </Text>
                                                <Text
                                                    className="text-md"
                                                    numberOfLines={1} // Single line with ellipses
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.batchAmount')}: {new Intl.NumberFormat('de-DE').format(child.ticketTreeQuantity ?? 0)}
                                                </Text>
                                                <Text
                                                    className="text-md"
                                                    numberOfLines={1} // Single line with ellipses
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.ticketAmount')}: {new Intl.NumberFormat('de-DE').format(child.ticketQuantity ?? 0)}
                                                </Text>
                                            </HStack>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.increaseDecrease')}: {child.differenceQuantity}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.note')}: {child.remark}
                                            </Text>
                                            <HStack className="justify-between" space="md" reversed={false} >
                                                <Box
                                                    className={`border border-border-300 rounded-lg  py-2 px-5 ${child.statusId === 'TICKET_DISTRIBUTION_PLAN_DETAIL_STATUS_NEW'
                                                        ? "bg-primary-500" : child.statusId === 'TICKET_DISTRIBUTION_PLAN_DETAIL_STATUS_DONE' ? "bg-green-600"
                                                            : ""
                                                        }`}
                                                >
                                                    <Text className='text-typography-0'>
                                                        {
                                                            child?.statusId === 'TICKET_DISTRIBUTION_PLAN_DETAIL_STATUS_NEW' ? t('lottery.notDelivered') : child?.statusId === 'TICKET_DISTRIBUTION_PLAN_DETAIL_STATUS_DONE' ? t('lottery.delivered') : ''
                                                        }
                                                    </Text>
                                                </Box>
                                            </HStack>
                                        </VStack>
                                    );
                                })}
                            </VStack>
                            <Button
                                className="w-full mx-3 mt-4 bg-primary"
                                size="md"
                                variant="solid"
                                onPress={() => setShowActionSheet(false)}
                            >
                                <ButtonText>{t('lottery.close')}</ButtonText>
                            </Button>
                        </ScrollView>


                    </ActionsheetContent>
                </Actionsheet>
            </VStack>
            <Footer>
                {
                    res?.statusId === "TICKET_DISTRIBUTION_PLAN_STATUS_DONE"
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
                description={t('lottery.pleaseTryAgainLater')}
                cancelText={t('lottery.close')}
                onRequestIdReceived={async (requestId: string) => {
                    console.log("Received Request ID:", requestId);
                    if (requestId) {
                        await handleUpdateWorkflow(requestId);
                    }
                }}
                processTypeId={'PAGE_COLUMN_CONFIG_TICKET_DISTRIBUTION_PLAN'} />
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

export default DetailTicketDistributionPlanScreen;