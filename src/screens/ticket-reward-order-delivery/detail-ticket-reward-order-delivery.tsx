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
    TrashIcon,
    ChevronRightIcon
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
import { useTicketRewardOrderDeliveryAgency } from "../../hooks/domain/ticket-reward-order-delivery/use-ticket-reward-order-delivery";
import { TicketRewardedOrderDeliveryItemDetailRes, TicketRewardedOrderDeliveryUpdateReq } from "../../hooks/domain/ticket-reward-order-delivery/types";


const DetailTicketRewardOrderDeliveryScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailTicketRewardOrderScreen> }) => {
    const { useTicketRewardOrderDeliveryByIdQuery, useTickerRewardOrderDeleteMutation } = useTicketRewardOrderDeliveryAgency();
    const { data: res, error, isLoading: isDetailLoading, isError, refetch } = useTicketRewardOrderDeliveryByIdQuery(route.params.id);
    const Tab = createMaterialTopTabNavigator();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { mutateAsync } = useTickerRewardOrderDeleteMutation();
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.CreateTicketRewardOrderDeliverScreen, { action: Actions.Edit, id: id });
    };
    const [isLoading, setIsLoading] = useState(false);
    const [refreshing, setRefreshing] = React.useState(false);

    const handleDelete = async (id: string) => {

        if (!id) {
            alert('Mã không tồn tại, vui lòng thử lại sau');
        }
        try {
            setIsLoading(true);
            await mutateAsync({ id: id });
            console.log('jjjj');
            navigation.goBack();
        } catch (e) {
            setIsLoading(false);
        }
    }
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    const handleTotal = () => {
        return res?.details.reduce((sum, item) => sum + (item.totalAmount || 0), 0);
    };
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-3">
                <Box className="md:hidden">
                    <MobileHeader
                        title={t('lottery.ticketRewardOrderDeliveryDetail')}
                        rightComponent={
                            res?.statusId === "TICKET_REWARD_ORDER_STATUS_APPROVED" || res?.statusId === "TICKET_REWARD_ORDER_STATUS_DONE"
                                ? null
                                :
                                res?.ticketRewardedOrderDeliveryId != null ? (
                                    <Pressable onPress={() => navigateToEdit(res.ticketRewardedOrderDeliveryId)}>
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
                                {isDetailLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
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
                                                {/* {res?.customerTypeId == "CUSTOMER" ? res?.requestId != null ? <CmProcess requestId={res?.requestId!} modelChange={function (value: string): void {
                                                    console.log(value, 'QUY TRINH');

                                                }} /> : null : null} */}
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
                                                            {res?.ticketRewardedOrderDeliveryId}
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
                                                            {res?.ticketRewardedOrderDeliveryDate ? new Date(res?.ticketRewardedOrderDeliveryDate!).toLocaleDateString() : null}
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
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.zoneName}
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
                                                                className={`border border-border-300 rounded-lg  py-2 px-5 ${res?.statusId === 'TICKET_REWARDED_ORDER_DELIVERY_STATUS_NEW'
                                                                    ? "bg-primary-500" : res?.statusId === 'TICKET_RETURN_ORDER_STATUS_APPROVED' ? "bg-cyan-700" : res?.statusId === 'TICKET_REWARDED_ORDER_DELIVERY_STATUS_DONE' ? "bg-green-500"
                                                                        : ""
                                                                    }`}
                                                            >
                                                                <Text className='text-typography-0'>
                                                                    {t(res?.statusName ?? '_')}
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
                                                            {t('lottery.shipper')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.deliveryFullName}
                                                        </Text>
                                                    </VStack>

                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.deliveryUnit')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.deliveryFullName}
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
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.receivedByFullName}
                                                        </Text>
                                                    </VStack>

                                                    <VStack className="flex-1 gap-3">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.receivedByUnit')}
                                                        </Text>
                                                        <Text
                                                            numberOfLines={1} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {res?.receivedByDepartmentName}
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
                                                            res?.statusId === "TICKET_REWARD_ORDER_STATUS_APPROVED" || res?.statusId === "TICKET_REWARD_ORDER_STATUS_DONE" || !res?.ticketRewardedOrderDeliveryId
                                                                ? null
                                                                : (
                                                                    // <VStack className="gap-2 items-center">
                                                                    //     {!isLoading ? <Icon as={TrashIcon} className="text-red-600" size='md' /> : <ActivityIndicator className="items-center" size="small" />}

                                                                    //     <Pressable onPress={() => handleDelete(res?.ticketRewardedOrderDeliveryId!)}>
                                                                    //         {/* <Icon as={TrashIcon} className="text-red-600" size='md' /> */}
                                                                    //         {!isLoading ? <Icon as={TrashIcon} className="text-red-600" size='md' /> : <ActivityIndicator className="items-center" size="small" />}

                                                                    //     </Pressable>
                                                                    // <Text className="text-sm text-red-600">
                                                                    //     {t('lottery.delete')}
                                                                    // </Text>
                                                                    // </VStack>
                                                                    <>
                                                                        {
                                                                            !isLoading ? <VStack className="gap-2 items-center">
                                                                                <Pressable onPress={() => handleDelete(res?.ticketRewardedOrderDeliveryId!)}>
                                                                                    <Icon as={TrashIcon} className="text-red-600" size='md' />
                                                                                    <Text className="text-sm text-red-600">
                                                                                        {t('lottery.delete')}
                                                                                    </Text>
                                                                                </Pressable>

                                                                            </VStack> : <ActivityIndicator className="items-center" size="small" />
                                                                        }
                                                                    </>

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
                        name={t('lottery.winningPrize')}
                        children={() => (
                            // <VStack className="flex-1 gap-3">
                            //     <ScrollView className="flex-1" refreshControl={
                            //         <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                            //     }>
                            //         <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between m-3" space="sm">
                            //             <Text className="text-slate-800 font-medium text-lg">
                            //                 {t('lottery.winningPrize')} ({t("lottery.vnd")})
                            //             </Text>
                            //             <Divider />
                            //             {res?.details.map((ticket, index) => (
                            //                 <React.Fragment key={index}>
                            //                     <WinningPrizeItem ticket={ticket} index={index} />
                            //                     <Divider />
                            //                 </React.Fragment>
                            //             ))}
                            //         </VStack>
                            //     </ScrollView>
                            //     <HStack className="text-lg px-4 py-4 justify-between bg-white border-t border-border-300 fixed bottom-0 left-0 right-0">
                            //         <Text className="text-slate-800 font-semibold">
                            //             {t('lottery.total')}
                            //         </Text>
                            //         <Text className="text-slate-800 text-base font-semibold">
                            //             {new Intl.NumberFormat('de-DE').format(handleTotal() ?? 0)}
                            //         </Text>
                            //     </HStack>
                            // </VStack>
                            <VStack className="flex-1">
                                <VStack className="flex-1 border border-border-300 rounded-lg p-4  gap-5 m-3" space="sm">
                                    <HStack className="flex justify-between items-center">
                                        <Text
                                            className="text-typography-900 font-bold flex-shrink"
                                        >
                                            {t('lottery.reward')}
                                        </Text>

                                    </HStack>
                                    <Divider />
                                    {
                                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                                            <FlatList
                                                data={res?.details}
                                                keyExtractor={(item, index) => item.ticketRewardedOrderDeliveryDetailId || index.toString()}
                                                renderItem={({ item }) => (
                                                    <HStack className="gap-3  w-full p-3 justify-between">
                                                        {/* <HStack className="flex-1">
                                                            <VStack className="gap-2">
                                                                <Text numberOfLines={1} className="text-md font-medium text-typography-900">
                                                                    {item.ticketRewardedOrderId}
                                                                </Text>
                                                                <Text className="text-sm">{item.agencyName}</Text>
                                                            </VStack>
                                                        </HStack>
                                                        <HStack className="flex-1">
                                                            <VStack className="items-end">
                                                                <Text className="text-md font-medium text-typography-900">
                                                                    CK
                                                                </Text>
                                                                <Text>{new Intl.NumberFormat('de-DE').format(item.totalAmount ?? 0)}</Text>
                                                            </VStack>
                                                            <Icon as={ChevronRightIcon} className="m-2 w-6 h-6" />
                                                        </HStack> */}
                                                        <VStack className="flex-1 gap-2">
                                                            <Text numberOfLines={1} ellipsizeMode="tail" className="text-md font-medium text-typography-900">
                                                                {item.ticketRewardedOrderId}
                                                            </Text>
                                                            <Text numberOfLines={1} ellipsizeMode="tail" className="text-sm">{item.agencyName}</Text>
                                                        </VStack>
                                                        <VStack className=" flex-1 items-end gap-2">
                                                            <Text className="text-md font-medium text-typography-900">
                                                                CK
                                                            </Text>
                                                            <Text>{new Intl.NumberFormat('de-DE').format(item.totalAmount ?? 0)}</Text>

                                                        </VStack>
                                                        <Icon as={ChevronRightIcon} className="w-6 h-6" />


                                                    </HStack>
                                                )}
                                                ItemSeparatorComponent={() => <Box className="h-4" />} // Adds spacing between items
                                                contentContainerStyle={{ paddingVertical: 10 }} // Adds padding to the list
                                            // refreshControl={
                                            //     <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
                                            // }
                                            />

                                        )
                                    }

                                </VStack>
                                <HStack className="text-lg px-4 py-4 justify-between bg-white border-t border-border-300 fixed bottom-0 left-0 right-0">
                                    <Text className="text-slate-800 font-semibold">
                                        {t('lottery.total')}
                                    </Text>
                                    <Text className="text-slate-800 text-base font-semibold">
                                        {new Intl.NumberFormat('de-DE').format(handleTotal() ?? 0)}
                                    </Text>
                                </HStack>
                            </VStack>

                        )}
                    />
                    <Tab.Screen
                        name={t('lottery.document')}
                        children={() => {
                            return (
                                isDetailLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                                    res?.ticketRewardedOrderDeliveryId ?
                                        <CmDocument pageId='PAGE_COLUMN_CONFIG_TICKET_REWARDED_ORDER_DELIVERY' pageKey={res?.ticketRewardedOrderDeliveryId ?? ''} />
                                        : null
                                )
                            );
                        }}
                    />
                    <Tab.Screen
                        name={t('lottery.diary')}
                        children={() => {
                            return (
                                isDetailLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                                    res?.ticketRewardedOrderDeliveryId ?
                                        <CmActivity pageId={"PAGE_COLUMN_CONFIG_TICKET_REWARDED_ORDER_DELIVERY"} pageKey={res?.ticketRewardedOrderDeliveryId ?? ''} />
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
                processTypeId={'PAGE_COLUMN_CONFIG_TICKET_REWARDED_ORDER_DELIVERY'} />
        </View>

    );

};
const WinningPrizeItem = ({ ticket, index, }: { ticket: TicketRewardedOrderDeliveryItemDetailRes, index: number }) => {
    return (
        <VStack className="gap-7 py-4">
            <HStack className="justify-between gap-4">
                <VStack className="gap-2">
                    <Text className="text-md font-medium text-typography-900">
                        {ticket.ticketRewardedOrderId}
                    </Text>
                    <Text className="text-sm">
                        {ticket.agencyName}
                    </Text>
                </VStack>
                <Text className="text-slate-500 font-medium text-typography-900">
                    {new Intl.NumberFormat('de-DE').format(ticket.totalAmount ?? 0)}
                </Text>
            </HStack>
        </VStack>
    );
};
export default DetailTicketRewardOrderDeliveryScreen;
