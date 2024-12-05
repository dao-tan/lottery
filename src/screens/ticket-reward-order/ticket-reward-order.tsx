import {
    HStack,
    Text,
    Heading,
    Avatar,
    VStack,
    ScrollView,
    AvatarImage,
    SafeAreaView,
    Input,
    InputField,
    InputIcon,
    InputSlot,
    Box,
    Icon,
    Button,
    ButtonText,
    AddIcon,
    Fab,
    FabIcon,
    FabLabel,
    RefreshControl
} from "../../components/ui";

import {
    Blinds,
    ChevronRight,
    QrCodeIcon,
    SearchIcon,
    ShoppingCartIcon,
    View,
} from "lucide-react-native";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Actions, RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { useCustomer } from "../../hooks/domain/customer/use-customer";
import { API_URL } from "../../services/instance";
import { useCallback, useState } from "react";
import React from "react";
import { ActivityIndicator, Pressable } from "react-native";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";
import { useTicketRewardOrder } from "../../hooks/domain/ticket-reward-order/use-ticket-reward-order";
import { RewardOrderParams } from "../../hooks/domain/ticket-reward-order/types";

const TicketRewardOrderScreen = () => {
    const [isUsed, setIsUsed] = useState(true);
    const { useGetAllTicketRewardOrderQuery } = useTicketRewardOrder();
    const params: RewardOrderParams = {
        textSearch: null,
        startDate: null,
        endDate: null,
        statusId: null,
        customerTypeId: null,
        isUsed: true,
    };
    const { data: res, error, isLoading, isError, refetch } = useGetAllTicketRewardOrderQuery(params);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const handleClose = () => setIsDialogOpen(false);
    const handleOpenProcessPopup = async (id: string) => {
        navigation.navigate(Paths.DetailPrizeStructure, { id })
    }
    type userSchemaDetails = z.infer<typeof userSchema>;
    const userSchema = z.object({
        process: z
            .string()
            .min(1, "Country is required")
            .max(100, "Country must be less than 100 characters"),
    });
    useFocusEffect(
        useCallback(() => {
            // Reload data when the screen is focused
            refetch();
        }, [refetch])
    );
    const {
        control,
        formState: { errors },
        handleSubmit,
        reset,
    } = useForm<userSchemaDetails>({
        resolver: zodResolver(userSchema),
    });

    const navigate = () => {
        navigation.navigate(Paths.CreateTicketRewardOrderScreen, { action: Actions.New });
    };
    const navigateDetail = (id: string) => {
        // navigation.navigate(Paths.DetailTicketRewardOrderScreen, { id });
        navigation.navigate(Paths.CreateTicketRewardOrderScreen, { action: Actions.Edit, id: id });
    };
    const [refreshing, setRefreshing] = React.useState(false);

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);

    return (
        <SafeAreaView >
            <VStack className="px-4 md:px-10 md:pt-6 md:pb-0 max-w-[1500px] self-center  mb-20 md:mb-2"
                space="xl">
                <Box className="md:hidden">
                    <MobileHeader title={t('lottery.ticketRewardOrder')} />
                </Box>
                <HStack space="md" className="items-center w-full">
                    <Input
                        className="text-center md:hidden border-border-100"
                        style={{ flex: 3 }}
                    >
                        <InputField placeholder="Search" />
                        <InputSlot className="pr-3">
                            <InputIcon as={QrCodeIcon} />
                        </InputSlot>
                    </Input>
                    {/* <Button
                        onPress={onSubmit}
                        className="bg-primary-500 rounded-md"
                    >
                        <ButtonText className="font-medium">{t('lottery.add')}</ButtonText>
                    </Button> */}
                </HStack>
                {isLoading ? <ActivityIndicator className="items-center" size="small" color="#0000ff" /> : (isError || !res) ? <Heading>Error fetching todos</Heading> : (
                    <ScrollView refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>
                        <VStack className="gap-5">
                            {res.map((item, index) => {
                                return (
                                    <Pressable key={index} onPress={() => navigateDetail(item.ticketRewardedOrderId)}>
                                        <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                            <Text
                                                className="text-typography-900 font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.rewardedOrder')}  #{item.ticketRewardedOrderId}
                                            </Text>
                                            <Text
                                                className="text-sm"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {item.businessAgencyMemberName ?? '_'}
                                            </Text>
                                            <HStack className="justify-between" space="md" reversed={false} >
                                                <Box
                                                    // className="border border-border-300 rounded-lg bg-primary-500 py-2 px-5"
                                                    className={`border border-border-300 rounded-lg  py-2 px-5 ${item.statusId === 'TICKET_REWARD_ORDER_STATUS_NEW'
                                                        ? "bg-primary-500" : item.statusId === 'TICKET_REWARD_ORDER_STATUS_APPROVED' ? "bg-cyan-700" : item.statusId === 'TICKET_REWARD_ORDER_STATUS_NEW' ? "bg-primary-500"
                                                            : ""
                                                        }`}
                                                >
                                                    <Text className='text-typography-0'>
                                                        {item.statusName ?? '_'}
                                                    </Text>
                                                </Box>
                                                <Text >
                                                    {new Intl.NumberFormat('de-DE').format(item.totalAmount ?? 0)}
                                                </Text>
                                            </HStack>

                                        </VStack>
                                    </Pressable>
                                );
                            })}
                        </VStack>


                    </ScrollView>
                )
                }
            </VStack>
            {/* <Fab size="md" placement="bottom right" isHovered={false} isDisabled={false} isPressed={false} >
                <FabIcon as={AddIcon} />
                <FabLabel>Quick start</FabLabel>
            </Fab> */}
            <Fab
                size="lg"
                className="bg-primary-600 hover:bg-primary-700 active:bg-primary-800"
                placement="bottom right"
                onPress={navigate}
            >
                {/* ShoppingCartIcon is imported from 'lucide-react-native' */}
                <FabIcon as={AddIcon} className="h-4 w-4" />
            </Fab>
        </SafeAreaView>
    );
};

export default TicketRewardOrderScreen;
