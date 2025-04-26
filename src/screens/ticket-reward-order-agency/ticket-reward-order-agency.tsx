import {
    HStack,
    Text,
    VStack,
    ScrollView,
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
import { Actions, RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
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
import { getDefaultDates } from "../../common/time/time";
import CmScannerQrCode from "../../components/system/scanner/scaner";
import { useAgency } from "../../hooks/domain/agency/use-agency";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
const TicketRewardOrderAgencyScreen = () => {
    const { startOfMonth, endOfMonth } = getDefaultDates();
    const [showActionsheet, setShowActionsheet] = useState(false);
    const [showActionsheetStatus, setShowActionsheetStatus] = useState(false);
    const handleClose = () => {
        setShowActionsheet(false);
        setShowActionsheetStatus(false);
        setScannerOpen(false);
        setIsDialogOpenUserNotExistAgency(false);
    };
    const handleCloseStatus = () => setShowActionsheetStatus(false);
    const { useGetAllTicketRewardOrderAgencyQuery } = useTicketRewardOrder();
    const { useGetCurrentUserAgencyQuery } = useAgency();
    const {
        data: userCurrentAgency,
        isLoading: isUserCurrentAgencyLoading,
        isError: isUserCurrentAgencyError,
        refetch: getUserAgencyCurrent,
        isSuccess: isGetUserAgencySuccess,
        error: userAgencyError,
    } = useGetCurrentUserAgencyQuery();

    const [isDialogOpenUserNotExistAgency, setIsDialogOpenUserNotExistAgency] = useState(false);
    const [isScannerOpen, setScannerOpen] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const [localParams, setLocalParams] = useState<RewardOrderParams>({
        textSearch: null,
        startDate: startOfMonth,
        endDate: endOfMonth,
        statusId: null,
        customerTypeId: null,
        isUsed: true,
        agencyId: null,
    });

    const [params, setParams] = useState<RewardOrderParams>({
        ...localParams,
    });

    const { data: res, error, isLoading, isError, refetch } = useGetAllTicketRewardOrderAgencyQuery(params);

    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const navigate = () => navigation.navigate(Paths.CreateTicketRewardOrderAgencyScreen, { action: Actions.New });
    const navigateDetail = (id: string) => navigation.navigate(Paths.DetailTicketRewardOrderAgencyScreen, { id });

    const debouncedSearch = debounce((text: string) => {
        setParams((prev) => ({ ...prev, textSearch: text }));
        refetch();
    }, 500);

    const handleSearch = (text: string) => {
        debouncedSearch(text);
    };

    const handleFilter = () => {
        setParams(localParams);
        setShowActionsheet(false);
    };

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);

    useEffect(() => {
        if (isUserCurrentAgencyError && userAgencyError.message.includes("lottery.userNotInAgency")) {
            setIsDialogOpenUserNotExistAgency(true);
        }
    }, [isUserCurrentAgencyError]);

    useEffect(() => {
        if (userCurrentAgency && isGetUserAgencySuccess) {
            setParams((prevParams) => ({
                ...prevParams,
                agencyId: userCurrentAgency.businessAgencyId,
            }));
        }
    }, [isGetUserAgencySuccess]);

    if (isScannerOpen) {
        return (
            <CmScannerQrCode
                isOpen={isScannerOpen}
                onInputChange={(e) => {
                    setLocalParams((prevParams) => ({
                        ...prevParams,
                        textSearch: e,
                    }));
                    setParams((prevParams) => ({
                        ...prevParams,
                        textSearch: e,
                    }));
                }}
                onClose={() => setScannerOpen(false)}
            />
        );
    }

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center" space="xl">
                <Box>
                    <MobileHeader
                        title={t('lottery.ticketRewardOrder')}
                        rightComponent={
                            <Pressable onPress={() => setShowActionsheet(true)}>
                                <Icon as={FilterIcon} className="text-primary" size="xl" />
                            </Pressable>
                        }
                    />
                </Box>

                <HStack className="w-full px-3 gap-2">
                    <CmInput
                        className="flex-1"
                        inputText={params.textSearch ?? ''}
                        placeholder={t("lottery.searchDescription")}
                        type="text"
                        onInputChange={(value: string) => {
                            handleSearch(value);
                        }}
                    />
                    <Pressable
                        className="border border-border-300 rounded-lg px-4 py-3 items-center"
                        onPress={() => setScannerOpen(true)}
                    >
                        <Icon as={QrCodeIcon} className="text-slate-900" />
                    </Pressable>
                </HStack>

                {isLoading ? (
                    <ActivityIndicator className="items-center" size="small" />
                ) : isError ? (
                    <Refresh onPress={refetch} />
                ) : (
                    !isUserCurrentAgencyError &&
                    res && (
                        <ScrollView
                            className="px-4"
                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                        >
                            <VStack className="gap-5">
                                {res.map((item, index) => (
                                    <Pressable key={index} onPress={() => navigateDetail(item.ticketRewardedOrderId)}>
                                        <VStack className="border border-border-300 rounded-lg px-4 py-2 gap-3">
                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2}
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.rewardedOrder')} #{item.ticketRewardedOrderId}
                                            </Text>
                                            <Text className="text-md" numberOfLines={1} ellipsizeMode="tail">
                                                {item.businessAgencyName ?? item.customerName}
                                            </Text>
                                            <HStack className="justify-between">
                                                <Box
                                                    className={`border border-border-300 rounded-lg py-2 px-5 ${item.statusId === 'TICKET_REWARD_ORDER_STATUS_NEW'
                                                        ? "bg-gray-700"
                                                        : item.statusId === 'TICKET_REWARD_ORDER_STATUS_APPROVED'
                                                            ? "bg-cyan-700"
                                                            : item.statusId === 'TICKET_REWARD_ORDER_STATUS_DONE'
                                                                ? "bg-green-600"
                                                                : ""
                                                        }`}
                                                >
                                                    <Text className="text-typography-0">{t(item.statusName ?? '_')}</Text>
                                                </Box>
                                                <Text className="text-md text-black font-medium">
                                                    {new Intl.NumberFormat('de-DE').format(item.totalAmount ?? 0)}
                                                </Text>
                                            </HStack>
                                        </VStack>
                                    </Pressable>
                                ))}
                            </VStack>
                        </ScrollView>
                    )
                )}
            </VStack>

            {!isUserCurrentAgencyError && (
                <Fab
                    size="lg"
                    className="bg-primary hover:bg-primary-700 active:bg-primary-800"
                    placement="bottom right"
                    onPress={navigate}
                >
                    <FabIcon onPress={navigate} as={AddIcon} className="h-4 w-4" />
                </Fab>
            )}

            {showActionsheet && (
                <Actionsheet isOpen={showActionsheet} onClose={handleClose}>
                    <ActionsheetBackdrop />
                    <ActionsheetContent className="w-full ios:pb-20 android:pb-10">
                        <ActionsheetDragIndicatorWrapper>
                            <ActionsheetDragIndicator />
                        </ActionsheetDragIndicatorWrapper>

                        <Box className="w-full">
                            <HStack className="py-2 px-3 border-b border-border-100 bg-background-0 justify-between">
                                <HStack space="xl" className="items-center">
                                    <Pressable onPress={() => setShowActionsheet(false)}>
                                        <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                    </Pressable>
                                    <Text className="text-slate-900 bold" size="xl">
                                        {t('lottery.winningPrize')}
                                    </Text>
                                </HStack>
                                <Text
                                    className="text-primary text-md"
                                    onPress={() =>
                                        setLocalParams((prev) => ({
                                            ...prev,
                                            statusId: null,
                                            startDate: startOfMonth,
                                            endDate: endOfMonth,
                                        }))
                                    }
                                >
                                    {t("lottery.reset")}
                                </Text>
                            </HStack>
                        </Box>

                        <VStack className="py-5 gap-3 px-4">
                            <HStack className="w-full justify-between gap-5 pb-3">
                                <CmInput
                                    className="flex-1"
                                    label={t("lottery.fromDate")}
                                    type="datepicker"
                                    inputText={localParams.startDate ?? ''}
                                    onInputChange={(value: string) =>
                                        setLocalParams((prev) => ({
                                            ...prev,
                                            startDate: value,
                                        }))
                                    }
                                />
                                <CmInput
                                    className="flex-1"
                                    inputText={localParams.endDate ?? ''}
                                    label={t("lottery.toDate")}
                                    type="datepicker"
                                    onInputChange={(value: string) =>
                                        setLocalParams((prev) => ({
                                            ...prev,
                                            endDate: value,
                                        }))
                                    }
                                />
                            </HStack>

                            <Divider />
                            <Pressable onPress={() => setShowActionsheetStatus(true)}>
                                <HStack className="w-full justify-between gap-2">
                                    <Text>{t('lottery.status')}</Text>
                                    <HStack className="gap-3">
                                        <Text>
                                            {localParams.statusId === "TICKET_REWARD_ORDER_STATUS_NEW"
                                                ? t("lottery.new")
                                                : localParams.statusId === "TICKET_REWARD_ORDER_STATUS_APPROVED"
                                                    ? t("lottery.approval")
                                                    : localParams.statusId === "TICKET_REWARD_ORDER_STATUS_DONE"
                                                        ? t("lottery.done")
                                                        : t("lottery.all")}
                                        </Text>
                                        <Icon as={ChevronRightIcon} className="text-slate-900" />
                                    </HStack>
                                </HStack>
                            </Pressable>
                        </VStack>

                        <Button className="m-4" onPress={handleFilter}>
                            {t("common.apply")}
                        </Button>
                    </ActionsheetContent>
                </Actionsheet>
            )}
        </View>
    );
};


export default TicketRewardOrderAgencyScreen;