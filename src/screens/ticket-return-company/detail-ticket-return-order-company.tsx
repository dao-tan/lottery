import {
    Text,
    VStack,
    ScrollView,
    Box,
    HStack,
    View,
    Divider,
    Heading,
    Icon,
    ArrowRightIcon,
    Pressable,
    Button,
    ButtonText,
    TrashIcon
} from "../../components/ui";

import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl } from "react-native";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { RouteProp, useNavigation } from "@react-navigation/native";
import { useTicketRewardOrder } from "../../hooks/domain/ticket-reward-order/use-ticket-reward-order";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import { Edit, SendHorizonalIcon, SendIcon } from "lucide-react-native";
import { StackNavigationProp } from "@react-navigation/stack";
import { TicketRewardedOrderDetailReq, TicketRewardedOrderDetailRes, TicketRewardedOrderReq } from "../../hooks/domain/ticket-reward-order/types";
import CmProcess from "../../components/system/system-approval-list/cm-process";
import Refresh from "../../components/ui/error/error";
import SystemApprovalListPopup from "../../components/system/system-approval-list/popup-approval-list";
import { CmDocument } from "../../components/system/document/document";
import { CmActivity } from "../../components/system/activity/activity";
import { useTicketReturnOrderAgency } from "../../hooks/domain/ticket-return-order-agency/use-ticket-return-order-agency";
import { AgencyTicketReturnOrderUpdateReq } from "../../hooks/domain/ticket-return-order-agency/types";
import { CompanyTicketReturnOrderUpdateReq } from "../../hooks/domain/ticket-return-order-company/types";
import { useTicketReturnOrderCompany } from "../../hooks/domain/ticket-return-order-company/use-ticket-return-order-company";


const DetailTicketReturnOrderCompanyScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailTicketRewardOrderScreen> }) => {
    const { useTicketReturnOrderCompanyByIdQuery, useTickerReturnOrderCompanyUpdateMutation } = useTicketReturnOrderCompany();
    const { data: res, error, isLoading, isError, refetch } = useTicketReturnOrderCompanyByIdQuery(route.params.id);
    const Tab = createMaterialTopTabNavigator();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { mutateAsync } = useTickerReturnOrderCompanyUpdateMutation();
    const navigateToEdit = (id: string) => {

        navigation.navigate(Paths.CreateTicketReturnOrderCompanyScreen, { action: Actions.Edit, id: id });


    };
    const [refreshing, setRefreshing] = React.useState(false);

    // useEffect(() => {
    //     if (route.params.id) {
    //         refetch();
    //     }
    // }, [route.params.id, refetch]);


    const handleDelete = async () => {
        const agencyTicketReturnOrderUpdateReq = res as CompanyTicketReturnOrderUpdateReq;
        agencyTicketReturnOrderUpdateReq.isUsed = false;
        if (!agencyTicketReturnOrderUpdateReq.ticketReturnOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await mutateAsync({ id: agencyTicketReturnOrderUpdateReq.ticketReturnOrderId!, body: agencyTicketReturnOrderUpdateReq });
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
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-3">
                <Box className="md:hidden">
                    <MobileHeader
                        title={t('lottery.ticketReturnOrderDetail')}
                        rightComponent={
                            res?.statusId === "TICKET_REWARD_ORDER_STATUS_APPROVED" || res?.statusId === "TICKET_REWARD_ORDER_STATUS_DONE"
                                ? null
                                :
                                res?.ticketReturnOrderId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res.ticketReturnOrderId)}>
                                        <Icon as={Edit} className="text-blue-500" size='xl' />
                                    </Pressable>
                                ) : null
                        }
                    />

                </Box>

                <Tab.Navigator
                    screenOptions={{
                        tabBarActiveTintColor: '#2563eb',
                        tabBarInactiveTintColor: 'gray',
                        tabBarIndicatorStyle: { backgroundColor: '#2563eb' },
                        tabBarLabelStyle: { fontSize: 14 },
                        tabBarStyle: { backgroundColor: '#f8f8f8' },
                    }}
                >
                    <Tab.Screen
                        name={t('lottery.detail')}
                        children={() => (
                            <VStack>
                                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                                    <VStack className="h-full">
                                        <ScrollView className="flex-1" refreshControl={
                                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                        }>
                                            <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3" space="sm">
                                                <Text className="text-slate-800 font-medium text-lg"
                                                >
                                                    {t('lottery.general')}
                                                </Text>
                                                <Divider />
                                                {/* {
                                                    res?.requestId != null ?
                                                        <CmProcess requestId={res?.requestId!} modelChange={function (value: string): void {
                                                            console.log(value, 'QUY TRINH');

                                                        }} /> : null} */}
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
                                                            {res?.ticketReturnOrderId}
                                                        </Text>
                                                    </VStack>

                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.ticketRewardOrderDate')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.ticketReturnOrderDate ? new Date(res?.ticketReturnOrderDate!).toLocaleDateString() : null}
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
                                                            {res?.ticketPeriod.ticketPeriodId ?? '_'}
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
                                                            {res?.ticketPeriod.rewardDate ? new Date(res?.ticketPeriod.rewardDate!).toLocaleDateString() : null}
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
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.ticketPeriod.ticketTypePriceName ?? '_'}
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
                                                                className={`border border-border-300 rounded-lg  py-2 px-5 ${res?.statusId === 'TICKET_RETURN_ORDERS_STATUS_NEW'
                                                                    ? "bg-primary-500" : res?.statusId === 'TICKET_RETURN_ORDER_STATUS_APPROVED' ? "bg-cyan-700" : res?.statusId === 'TICKET_RETURN_ORDER_STATUS_NEW' ? "bg-primary-500"
                                                                        : ""
                                                                    }`}
                                                            >
                                                                <Text className='text-typography-0'>
                                                                    {t(res?.status ?? '_')}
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
                                                            {t('lottery.qtyByAgency')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" className="text-blue-600 text-base"
                                                        >
                                                            {new Intl.NumberFormat('de-DE').format(res?.quantity ?? 0)}
                                                        </Text>
                                                    </VStack>

                                                    <VStack className="flex-1 gap-3">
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
                                                <HStack className="gap-3">
                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.customer')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.agencyName}
                                                        </Text>
                                                    </VStack>

                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.payer')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.agencyMemberName ?? '_'}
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

                                        </ScrollView >
                                        {
                                            <View className="pt-4  bg-white border-t border-border-300">
                                                {
                                                    <HStack className="justify-evenly items-center">
                                                        {/* Nút Delete */}
                                                        {
                                                            res?.statusId === "TICKET_REWARD_ORDER_STATUS_APPROVED" || res?.statusId === "TICKET_REWARD_ORDER_STATUS_DONE"
                                                                ? null
                                                                : (
                                                                    <VStack className="gap-2 items-center">
                                                                        <Pressable onPress={() => handleDelete()}>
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
                                                                        <Pressable onPress={() => handleUpdate()}>
                                                                            <Icon as={SendIcon} className="text-gray-600" size='xl' />
                                                                        </Pressable>
                                                                        <Text>
                                                                            {t('lottery.recallRequest')}
                                                                        </Text>
                                                                    </VStack>
                                                                )
                                                        } */}
                                                    </HStack>


                                                }
                                            </View>
                                        }
                                    </VStack>
                                )}

                            </VStack>
                        )}
                    />

                    <Tab.Screen
                        name={t('lottery.document')}
                        children={() => {
                            return (
                                isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                                    res?.ticketReturnOrderId ?
                                        <CmDocument pageId='PAGE_COLUMN_CONFIG_TICKET_RETURN_ORDER' pageKey={res?.ticketReturnOrderId ?? ''} />
                                        : null
                                )
                            );
                        }}
                    />
                    <Tab.Screen
                        name={t('lottery.diary')}
                        children={() => {
                            return (
                                isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                                    res?.ticketReturnOrderId ?
                                        <CmActivity pageId={"PAGE_COLUMN_CONFIG_TICKET_RETURN_ORDER"} pageKey={res?.ticketReturnOrderId ?? ''} />
                                        : null
                                )

                            );
                        }}
                    />
                </Tab.Navigator>
            </VStack>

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
                        //  await handleUpdate(requestId);
                    }
                }}
                processTypeId={'PAGE_COLUMN_CONFIG_TICKET_RETURN_ORDER'} />
        </View>

    );

};
export default DetailTicketReturnOrderCompanyScreen;
