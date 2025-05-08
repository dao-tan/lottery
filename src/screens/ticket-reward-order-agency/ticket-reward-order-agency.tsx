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
import moment from "moment";
const TicketRewardOrderAgencyScreen = () => {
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


    const [params, setParams] = useState<RewardOrderParams>({
        textSearch: null,
        startDate: moment().startOf('month').toISOString(),
        endDate: moment().endOf('month').toISOString(),
        statusId: null,
        customerTypeId: null,
        isUsed: true,
        agencyId: null,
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
        // setParams(localParams);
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
                    setParams((prevParams) => ({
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
                                        setParams((prev) => ({
                                            ...prev,
                                            statusId: null,
                                            startDate: moment().startOf('month').toISOString(),
                                            endDate: moment().endOf('month').toISOString(),
                                        }))
                                    }
                                >
                                    {t("lottery.reset")}
                                </Text>
                            </HStack>
                        </Box>

                        <HStack className="px-3 py-2   items-center justify-between">
                            <CmInput
                                label={t('lottery.fromDate')}
                                className="flex-1"
                                type="daterangepicker"
                                inputText={`${moment(params.startDate).format('DD/MM/YYYY')} - ${moment(params.endDate).format('DD/MM/YYYY')}`}
                                onInputRangeCalendarChange={function (fromDate: string, toDate: string): void {
                                    setParams((prev) => ({ ...prev, startDate: fromDate, endDate: toDate }));
                                }}
                            />
                        </HStack>

                        <Button
                            className="w-full mx-10 mt-10  "
                            size="md"
                            variant="solid"
                            onPress={handleFilter}
                        >
                            <ButtonText>{t('lottery.close')}</ButtonText>
                        </Button>
                    </ActionsheetContent>
                </Actionsheet>
            )}
            {showActionsheetStatus && <Actionsheet isOpen={showActionsheetStatus} onClose={handleCloseStatus}>
                <ActionsheetBackdrop />
                <ActionsheetContent className="w-full ios:pb-20 android:pb-10">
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
                        setParams((prevParams) => ({
                            ...prevParams,
                            statusId: null,
                        }));

                    }}>
                        <ActionsheetItemText className="text-base text-primary">-- {t('lottery.doNotSelect')} --</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        setParams((prevParams) => ({
                            ...prevParams,
                            statusId: 'TICKET_REWARD_ORDER_STATUS_NEW',
                        }));

                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.new')}</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus()
                        setParams((prevParams) => ({
                            ...prevParams,
                            statusId: 'TICKET_REWARD_ORDER_STATUS_APPROVED',
                        }));
                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.approval')}</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        setParams((prevParams) => ({
                            ...prevParams,
                            statusId: 'TICKET_REWARD_ORDER_STATUS_DONE',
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


export default TicketRewardOrderAgencyScreen;