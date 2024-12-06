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
    Pressable
} from "../../components/ui";

import React from "react";
import { ActivityIndicator } from "react-native";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { RouteProp, useNavigation } from "@react-navigation/native";
import { useTicketRewardOrder } from "../../hooks/domain/ticket-reward-order/use-ticket-reward-order";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import { Edit } from "lucide-react-native";
import { StackNavigationProp } from "@react-navigation/stack";


const DetailTicketRewardOrderAgencyScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailTicketRewardOrderScreen> }) => {
    const { useTicketRewardOrderByIdQuery } = useTicketRewardOrder();
    const { data: res, error, isLoading, isError } = useTicketRewardOrderByIdQuery(route.params.id);
    const Tab = createMaterialTopTabNavigator();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.CreateTicketRewardOrderAgencyScreen, { action: Actions.Edit, id: id });
    };
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1">
                <Box className="md:hidden">
                    <MobileHeader
                        title={t('lottery.ticketRewardOrderDetail')}
                        rightComponent={
                            res?.ticketRewardedOrderId != null ? (
                                <Pressable onPress={() => navigateToEdit(res?.ticketRewardedOrderId!)}>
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
                                {isLoading ? <ActivityIndicator className="items-center" size="small" color="#0000ff" /> : isError ? <Heading>Error fetching todos</Heading> : (
                                    <ScrollView>

                                        <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3" space="sm">
                                            <Text
                                                className="text-typography-900 font-bold "
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.general')}
                                            </Text>
                                            <Divider />
                                            <HStack>
                                                <VStack className="flex-1">
                                                    <Text
                                                        className="font-medium text-lg"
                                                    >
                                                        {t('lottery.rewardedOrderId')}
                                                    </Text>
                                                    <Text
                                                        numberOfLines={1} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {res?.ticketRewardedOrderId}
                                                    </Text>
                                                </VStack>

                                                <VStack className="flex-1">
                                                    <Text
                                                        className="font-medium text-lg"
                                                    >
                                                        {t('lottery.ticketRewardOrderDate')}
                                                    </Text>
                                                    <Text
                                                        numberOfLines={1} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {new Date(res?.ticketRewardedOrderDate!).toLocaleDateString()}
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                            <HStack>
                                                <VStack className="flex-1">
                                                    <Text
                                                        className="font-medium text-lg"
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

                                                <VStack className="flex-1">
                                                    <Text
                                                        className="font-medium text-lg"
                                                    >
                                                        {t('lottery.status')}
                                                    </Text>
                                                    <HStack space="md" reversed={false} >
                                                        <Box
                                                            // className="border border-border-300 rounded-lg bg-primary-500 py-2 px-5"
                                                            className={`border border-border-300 rounded-lg  py-2 px-5 ${res?.statusId === 'TICKET_REWARD_ORDER_STATUS_NEW'
                                                                ? "bg-primary-500" : res?.statusId === 'TICKET_REWARD_ORDER_STATUS_APPROVED' ? "bg-cyan-700" : res?.statusId === 'TICKET_REWARD_ORDER_STATUS_NEW' ? "bg-primary-500"
                                                                    : ""
                                                                }`}
                                                        >
                                                            <Text className='text-typography-0'>
                                                                {res?.statusName ?? '_'}
                                                            </Text>
                                                        </Box>
                                                    </HStack>
                                                </VStack>
                                            </HStack>
                                            <VStack>
                                                <Text
                                                    className="font-medium text-lg"
                                                >
                                                    {t('lottery.customer')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.businessAgencyName ?? '_'}
                                                </Text>
                                            </VStack>
                                            <VStack>
                                                <Text
                                                    className="font-medium text-lg"
                                                >
                                                    {t('lottery.deliver')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {res?.businessAgencyMemberName ?? '_'}
                                                </Text>
                                            </VStack>
                                            <VStack>
                                                <Text
                                                    className="font-medium text-lg"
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
                                        <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3" space="sm">
                                            <Text
                                                className="text-typography-900 font-bold "
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.winningPrize')}
                                            </Text>
                                            <Divider />
                                            {res?.ticketRewardedOrderDetails.map((ticket, index) => (
                                                <VStack key={index} className="gap-5">
                                                    <HStack className="justify-between gap-4">
                                                            <VStack className="gap-2">
                                                                <Text className="text-lg font-medium text-typography-900">
                                                                    {new Intl.NumberFormat('de-DE').format(ticket.prizePrice ?? 0)}
                                                                </Text>
                                                                <Text>
                                                                    {ticket.ticketQuantity} {t("lottery.ticket")} X {new Intl.NumberFormat('de-DE').format(ticket.prizePrice ?? 0)}
                                                                </Text>
                                                            </VStack>
                                                        <Text className="text-lg font-medium text-typography-900">
                                                            {new Intl.NumberFormat('de-DE').format((ticket.ticketQuantity ?? 0) * ticket.prizePrice)}
                                                        </Text>
                                                    </HStack>
                                                    {index !== res?.ticketRewardedOrderDetails.length - 1 && <Divider />}
                                                </VStack>
                                            ))}

                                        </VStack>
                                    </ScrollView>
                                )}

                            </VStack>
                        )}
                    />
                    <Tab.Screen
                        name={t('lottery.winningPrize')}
                        children={() => (
                            <Text>
                                kkkl
                            </Text>
                        )}
                    />
                    <Tab.Screen
                        name={t('lottery.diary')}
                        children={() => (
                            <Text>
                                kkkl
                            </Text>
                        )}
                    />
                </Tab.Navigator>
            </VStack>
        </View>
    );
};

export default DetailTicketRewardOrderAgencyScreen;
