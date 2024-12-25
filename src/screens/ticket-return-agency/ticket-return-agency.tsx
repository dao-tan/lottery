import {
    HStack,
    Text,
    Heading,
    VStack,
    ScrollView,
    Input,
    InputField,
    InputIcon,
    InputSlot,
    Box,
    AddIcon,
    Fab,
    FabIcon,
    RefreshControl,
    Icon,
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    ChevronLeftIcon,
    Divider,
    View,
    Button,
    ButtonText,
    ActionsheetItem,
    ActionsheetItemText,
    ChevronRightIcon
} from "../../components/ui";

import {
    FilterIcon,
    QrCodeIcon,
} from "lucide-react-native";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Actions, RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { useCallback, useEffect, useState } from "react";
import React from "react";
import { ActivityIndicator, Pressable } from "react-native";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";
import { useTicketRewardOrder } from "../../hooks/domain/ticket-reward-order/use-ticket-reward-order";
import { RewardOrderParams } from "../../hooks/domain/ticket-reward-order/types";
import { debounce } from 'lodash';
import CmInput from "../../components/ui/cm-input/cm-input";
import Refresh from "../../components/ui/error/error";
import CalendarPicker from "../../components/system/calendar/calendar";
import { getDefaultDates } from "../../common/time/time";
import { useTicketReturnOrderAgency } from "../../hooks/domain/ticket-return-order-agency/use-ticket-return-order-agency";
import { ReturnOrderParams } from "../../hooks/domain/ticket-return-order-agency/types";
import { useAgency } from "../../hooks/domain/agency/use-agency";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import AccessControl from "../../components/system/asscess-control/access-control";

const TicketReturnOrderAgencyScreen = () => {
    const { startOfMonth, endOfMonth } = getDefaultDates();
    const [showActionsheet, setShowActionsheet] = useState(false)
    const [showActionsheetStatus, setShowActionsheetStatus] = useState(false)
    const handleClose = () => {
        setShowActionsheet(false);
        setShowActionsheetStatus(false);
        setIsDialogOpenUserNotExistAgency(false);
    };
    const handleCloseStatus = () => setShowActionsheetStatus(false);
    const { useGetCurrentUserAgencyQuery } = useAgency();
    const { data: userCurrentAgency, isLoading: isUserCurrentAgencyLoading, isError: isUserCurrentAgencyError, isSuccess: isUserCurrentAgencySuccess, error: userAgencyError } = useGetCurrentUserAgencyQuery();
    const { useGetAllTicketReturnOrderAgencyQuery } = useTicketReturnOrderAgency();
    const [isDialogOpenUserNotExistAgency, setIsDialogOpenUserNotExistAgency] = useState(false);

    const [localParams, setLocalParams] = useState<ReturnOrderParams>({
        textSearch: null,
        startDate: startOfMonth,
        endDate: endOfMonth,
        statusId: null,
        agencyId: userCurrentAgency?.businessAgencyId,
        isUsed: true,
    });
    const [params, setParams] = useState<ReturnOrderParams>({
        textSearch: null,
        startDate: startOfMonth,
        endDate: endOfMonth,
        statusId: null,
        agencyId: userCurrentAgency?.businessAgencyId,
        isUsed: true,
    });
    const { data: res, error, isLoading, isError, refetch } = useGetAllTicketReturnOrderAgencyQuery(params);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    type userSchemaDetails = z.infer<typeof userSchema>;
    const userSchema = z.object({
        process: z
            .string()
            .min(1, "Country is required")
            .max(100, "Country must be less than 100 characters"),
    });
    // useFocusEffect(
    //     useCallback(() => {
    //         // Reload data when the screen is focused
    //         refetch();
    //     }, [refetch])
    // );
    useEffect(() => {
        if (isUserCurrentAgencySuccess && userCurrentAgency?.businessAgencyId) {
            console.log(isUserCurrentAgencySuccess);

            setParams((prevParams) => ({
                ...prevParams,
                agencyId: userCurrentAgency.businessAgencyId,
            }));
            setLocalParams((prevParams) => ({
                ...prevParams,
                agencyId: userCurrentAgency.businessAgencyId,
            }));
        }
    }, [isUserCurrentAgencySuccess, userCurrentAgency]);

    useEffect(() => {
        if (isUserCurrentAgencyError && userAgencyError.message.includes("lottery.userNotInAgency")) {
            setIsDialogOpenUserNotExistAgency(true);
        }
    }, [isUserCurrentAgencyError]);


    const navigate = () => {
        navigation.navigate(Paths.CreateTicketReturnOrderAgencyScreen, { action: Actions.New });
    };
    const navigateDetail = (id: string) => {
        navigation.navigate(Paths.DetailTicketReturnOrderAgencyScreen, { id });
        //  navigation.navigate(Paths.CreateTicketRewardOrderScreen, { action: Actions.Edit, id: id });
    };
    const [refreshing, setRefreshing] = React.useState(false);
    const debouncedSearch = debounce((text: string) => {
        params.textSearch = text;
        refetch();
    }, 500); // Gọi API sau 500ms kể từ lần nhập cuối

    const handleSearch = (text: string) => {
        debouncedSearch(text);
    };
    const handleFilter = () => {
        console.log(localParams);
        setParams(localParams);
        setShowActionsheet(false);
    };
    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <Box className="md:hidden">
                    <MobileHeader title={t('lottery.ticketReturnOrder')} rightComponent={
                        <Pressable onPress={() => setShowActionsheet(true)
                        }>
                            <Icon as={FilterIcon} className="text-blue-500" size='xl' />
                        </Pressable>
                    } />
                </Box>
                <HStack space="md" className="items-center w-full px-4">
                    <Input size="xl"
                        className="text-center md:hidden border-border-100"
                        style={{ flex: 3 }}

                    >
                        <InputField

                            placeholder={t("lottery.searchDescription")}
                            onChangeText={(e) => handleSearch(e)}
                        />
                        <InputSlot className="pr-3">
                            <InputIcon as={QrCodeIcon} />
                        </InputSlot>
                    </Input>
                </HStack>
                {isLoading || isUserCurrentAgencyLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
                    !isUserCurrentAgencyError && <ScrollView className="px-4" refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>
                        <VStack className="gap-5">
                            {res?.map((item, index) => {
                                return (
                                    <Pressable key={index} onPress={() => navigateDetail(item.ticketReturnOrderId)}>
                                        <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.rewardedOrder')}  #{item.ticketReturnOrderId}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                [{item.agencyName.toLocaleUpperCase()}] {item.agencyMemberName}
                                            </Text>
                                            <HStack className="justify-between" space="md" reversed={false} >
                                                <Box
                                                    className={`border border-border-300 rounded-lg  py-2 px-5 ${item.statusId === 'TICKET_RETURN_ORDERS_STATUS_NEW'
                                                        ? "bg-primary-500" : item.statusId === 'TICKET_RETURN_ORDERS_STATUS_APPROVED' ? "bg-cyan-700" : item.statusId === 'TICKET_RETURN_ORDERS_STATUS_DONE' ? "bg-green-600"
                                                            : ""
                                                        }`}
                                                >
                                                    <Text className='text-typography-0'>
                                                        {t(item.status ?? '_')}
                                                    </Text>
                                                </Box>
                                                <Text className="text-md text-black font-medium">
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
            {!isUserCurrentAgencyError &&

                <AccessControl accessId="NEW_BTN" url="agency-ticket-return-order">
                    <Fab
                        size="lg"
                        className="bg-primary-600 hover:bg-primary-700 active:bg-primary-800"
                        placement="bottom right"
                        onPress={navigate}
                    >
                        <FabIcon onPress={navigate} as={AddIcon} className="h-4 w-4" />
                    </Fab>
                </AccessControl>
            }
            {showActionsheet && <Actionsheet isOpen={showActionsheet} onClose={handleClose}>
                <ActionsheetBackdrop />
                <ActionsheetContent className="w-full ios:pb-20 android:pb-10">
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <Box className="md:hidden w-full">
                        <HStack
                            className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between"
                            space="md"
                        >
                            <HStack className="items-center" space="xl">
                                <Pressable
                                    onPress={() => {

                                        setShowActionsheet(false)
                                    }}
                                >
                                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                </Pressable>
                                <Text onPress={() => {
                                    console.log(params);

                                }} className="text-slate-900 bold" size="xl">{t('lottery.winningPrize')}</Text>
                            </HStack>
                            <Text className="text-blue-500 text-md" onPress={() => {
                                setLocalParams((prevParams) => ({
                                    ...prevParams,
                                    statusId: null,
                                    startDate: startOfMonth,
                                    endDate: endOfMonth,
                                }));
                            }}>{t("lottery.reset")}</Text>
                        </HStack>
                    </Box>
                    <VStack className="py-5 gap-3">
                        <HStack className="w-full justify-between gap-5 pb-3">
                            <CmInput
                                className="flex-1"
                                placeholder={t("lottery.fromDate")}
                                label={t("lottery.fromDate")}
                                type="datepicker"
                                inputText={localParams.startDate ?? ''}
                                onInputChange={function (value: string): void {
                                    localParams.startDate = value;
                                }}
                            />
                            <CmInput
                                className="flex-1"
                                inputText={localParams.endDate ?? ''}
                                label={t("lottery.toDate")}
                                type="datepicker"
                                onInputChange={function (value: string): void {
                                    localParams.endDate = value;
                                }}
                            />
                        </HStack>
                        <VStack className="gap-5">
                            <Divider />
                            <Pressable onPress={() => setShowActionsheetStatus(true)}>
                                <HStack className="w-full justify-between gap-2">
                                    <Text>{t('lottery.status')}</Text>
                                    <HStack className="gap-3">
                                        <Text>{localParams.statusId == "TICKET_RETURN_ORDERS_STATUS_NEW" ? t("lottery.new") : localParams.statusId == "TICKET_RETURN_ORDERS_STATUS_APPROVED" ? t("lottery.approval") : localParams.statusId == "TICKET_RETURN_ORDERS_STATUS_DONE" ? t("lottery.done") : t("lottery.all")}</Text>
                                        <Icon as={ChevronRightIcon} className="text-slate-900" />

                                    </HStack>
                                </HStack>
                            </Pressable>

                            <Divider />
                        </VStack>
                    </VStack>

                    <Button
                        className="w-full mx-10 mt-10  bg-blue-600"
                        size="md"
                        variant="solid"
                        onPress={handleFilter}
                    >
                        <ButtonText>{t('lottery.choose')}</ButtonText>
                    </Button>
                </ActionsheetContent>
            </Actionsheet>}
            {showActionsheetStatus && <Actionsheet isOpen={showActionsheetStatus} onClose={handleCloseStatus}>
                <ActionsheetBackdrop />
                <ActionsheetContent className="w-full ios:pb-20 android:pb-10">
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <Box className="md:hidden w-full">
                        <HStack
                            className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between"
                            space="md"
                        >
                            <HStack className="items-center" space="xl">
                                <Pressable
                                    onPress={() => {

                                        setShowActionsheetStatus(false)
                                    }}
                                >
                                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                </Pressable>
                                <Text onPress={() => {
                                    console.log(params);

                                }} className="text-slate-900 bold" size="xl">{t('lottery.status')}</Text>
                            </HStack>
                        </HStack>
                    </Box>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            statusId: null,
                        }));

                    }}>
                        <ActionsheetItemText className="text-base text-indigo-600">-- {t('lottery.doNotSelect')} --</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            statusId: 'TICKET_RETURN_ORDERS_STATUS_NEW',
                        }));

                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.new')}</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus()
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            statusId: 'TICKET_RETURN_ORDERS_STATUS_APPROVED',
                        }));
                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.approval')}</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            statusId: 'TICKET_RETURN_ORDERS_STATUS_DONE',
                        }));
                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.done')}</ActionsheetItemText>
                    </ActionsheetItem>
                </ActionsheetContent>
            </Actionsheet>}
            <CustomAlertDialog
                isOpen={isDialogOpenUserNotExistAgency}
                onClose={handleClose}
                title={t('lottery.userIsNotInTheAgent')}
                description={t('lottery.uerCurrentlyLoggedInIsNotInTheAgent')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
        </View>

    );
};

export default TicketReturnOrderAgencyScreen;