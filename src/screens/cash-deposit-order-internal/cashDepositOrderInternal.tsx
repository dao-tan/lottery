import {
    HStack,
    Text,
    VStack,
    ScrollView,
    Input,
    InputField,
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
    ChevronRightIcon,

} from "../../components/ui";

import {
    FilterIcon,
    QrCodeIcon,
} from "lucide-react-native";
import { z } from "zod";
import { Actions, RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { useState } from "react";
import React from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable } from "react-native";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";
import { debounce } from 'lodash';
import CmInput from "../../components/ui/cm-input/cm-input";
import Refresh from "../../components/ui/error/error";
import { getDefaultDates } from "../../common/time/time";
import CmScannerQrCode from "../../components/system/scanner/scaner";
import { RotatingLogoLoading } from "../../components/ui/rotating-logo-loading/rotating-logo-loading";
import { useCashDepositOrderInternal } from "@/src/hooks/domain/cash-deposit-order-internal/useCashDepositOrderInternal";
import moment from "moment";
import { Footer } from "@expo/html-elements";
import { CashDepositOrderInternalRes } from "@/src/hooks/domain/summary-cash-deposit-order-internal/types";

const CashDepositOrderInternalScreen = () => {
    const { startOfMonth, endOfMonth } = getDefaultDates();
    const [showActionsheet, setShowActionsheet] = useState(false)
    const [showActionsheetStatus, setShowActionsheetStatus] = useState(false)
    const handleClose = () => setShowActionsheet(false);
    const handleCloseStatus = () => setShowActionsheetStatus(false);
    const { useGetAllCashDepositOrderInternalQuery } = useCashDepositOrderInternal();
    const [localParams, setLocalParams] = useState<{ textSearch?: string, startDate?: string, endDate?: string, statusId?: string, isUsed?: boolean }>({
            textSearch: null,
            startDate: startOfMonth,
            endDate: endOfMonth,
            statusId: null,
            isUsed: true
        });
    
        const [params, setParams] = useState<{ textSearch?: string, startDate?: string, endDate?: string, statusId?: string, isUsed?: boolean }>({
            textSearch: null,
            startDate: startOfMonth,
            endDate: endOfMonth,
            statusId: null,
            isUsed: true
        });
    const { data: res, error, isLoading, isError, refetch } = useGetAllCashDepositOrderInternalQuery(
        params,
    );
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const navigate = () => {
        navigation.navigate(Paths.CreateCashDepositOrderInternalScreen, { action: Actions.New });
    };
    const navigateDetail = (id: string) => {
        navigation.navigate(Paths.DetailCashDepositOrderInternalScreen, { id });
    };
    const [refreshing, setRefreshing] = React.useState(false);
    const debouncedSearch = debounce((text: string) => {
        params.textSearch = text;
        refetch();
    }, 500); // Gọi API sau 500ms kể từ lần nhập cuối

    const totalTicket = (listOfData: CashDepositOrderInternalRes[]): number => {
        if (!listOfData)
        {
            return 0;
        } else {
            return listOfData.reduce(
                (total, data) => total + (data.cashDepositOrderInternalTotalAmount || 0),
                0
            );
        }
    }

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
            <VStack className="pb-2 self-center mb-16 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.cashDepositOrderInternal')} rightComponent={
                    <Pressable onPress={() => setShowActionsheet(true)
                    }>
                        <Icon as={FilterIcon} className="text-primary" size='xl' />
                    </Pressable>
                } />
                <HStack space="md" className="items-center w-full px-4">
                    <Input className="text-center  border-border-100 flex-1">
                        <InputField size="md"
                            placeholder={t("lottery.searchStatementCode")}
                            defaultValue={params.textSearch ?? ''}
                            onChangeText={(e) => {
                                handleSearch(e)
                            }}
                        />
                    </Input>
                </HStack>

                {isLoading ?
                    // <ActivityIndicator className="items-center" size="small" />
                    <RotatingLogoLoading />
                    : (isError) ? <Refresh onPress={refetch} /> : (
                        res && <ScrollView refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                        }>
                            <VStack className="gap-5 px-4">
                                {res.map((item, index) => {
                                    return (
                                        <Pressable key={index} onPress={() => navigateDetail(item.cashDepositOrderInternalId)}>
                                            <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                                <HStack className="justify-between" space="md" reversed={false} >
                                                    <Text
                                                        className="text-md"
                                                        numberOfLines={1} // Single line with ellipses
                                                        ellipsizeMode="tail"
                                                    >
                                                        {item.deliveryByFullName}
                                                    </Text>
                                                    <Box
                                                        className={`rounded-lg py-2 px-5 ${
                                                        item.incomeExpenditureId === 'TKQ' ? 'bg-green-50' :
                                                        item.incomeExpenditureId === 'RTGNH' ? 'bg-violet-50' :
                                                        item.incomeExpenditureId === 'TUTCL' ? 'bg-orange-50' :
                                                        item.incomeExpenditureId === 'TNB' ? 'bg-info-50' : ''
                                                        }`}
                                                    >
                                                        <Text
                                                        className={`text-md font-medium ${
                                                            item.incomeExpenditureId === 'TKQ' ? 'text-green-500' :
                                                            item.incomeExpenditureId === 'RTGNH' ? 'text-violet-500' :
                                                            item.incomeExpenditureId === 'TUTCL' ? 'text-orange-500' :
                                                            item.incomeExpenditureId === 'TNB' ? 'text-info-500' : ''
                                                        }`}
                                                        >
                                                        {t(item.incomeExpenditureType ?? '_')}
                                                        </Text>
                                                    </Box>
                                                </HStack>
                                                <HStack className="justify-between" space="md" reversed={false} >
                                                    <Text
                                                        className="text-typography-900 text-base font-medium"
                                                        numberOfLines={1} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        #{item.cashDepositOrderInternalId}
                                                    </Text>
                                                    <Text
                                                        className="text-typography-900 text-base font-medium"
                                                        numberOfLines={1} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {moment(item.cashDepositOrderInternalDate).format('DD/MM/YYYY')}
                                                    </Text>
                                                </HStack>
                                                <HStack className="justify-between" space="md" reversed={false} >
                                                    <Box
                                                        // className="border border-border-300 rounded-lg bg-primary-500 py-2 px-5"
                                                        className={`border border-border-300 rounded-lg  py-2 px-5 ${item.statusId === 'CASH_DEPOSIT_ORDER_INTERNAL_STATUS_NEW'
                                                            ? "bg-gray-700" : item.statusId === 'CASH_DEPOSIT_ORDER_INTERNAL_STATUS_APPROVED' ? "bg-cyan-700" : item.statusId === 'CASH_DEPOSIT_ORDER_INTERNAL_STATUS_DONE' ? "bg-green-600"
                                                                : ""
                                                            }`}
                                                    >
                                                        <Text className='text-typography-0'>
                                                            {t(item.statusName ?? '_')}
                                                        </Text>
                                                    </Box>
                                                    <Text className="text-md text-black font-medium">
                                                        {new Intl.NumberFormat('de-DE').format(item.cashDepositOrderInternalTotalAmount ?? 0)}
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
            <View className="absolute bottom-0 w-full bg-background-0 border-t border-border-100">
                <View className="px-4 py-3">
                    <HStack className="justify-between items-center">
                        <Text className="text-md font-medium text-black">{t('lottery.total')}</Text>
                        <Text className="text-md font-medium text-black">
                            {new Intl.NumberFormat('de-DE').format(totalTicket(res))}
                        </Text>
                    </HStack>
                    <View className="mt-3 w-10 h-1.5 bg-slate-400 rounded-full self-center" />
                </View>
            </View>
            <Fab
                size="lg"
                className="bg-primary hover:bg-primary-700 active:bg-primary-800 mb-14"
                placement="bottom right"
                onPress={navigate}
            >
                <FabIcon onPress={navigate} as={AddIcon} className="h-4 w-4" />
            </Fab>
            {showActionsheet && <Actionsheet isOpen={showActionsheet} onClose={handleClose}>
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

                                        setShowActionsheet(false)
                                    }}
                                >
                                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                </Pressable>
                                <Text onPress={() => {
                                    console.log(params);

                                }} className="text-slate-900 bold" size="xl">{t('lottery.winningPrize')}</Text>
                            </HStack>
                            <Text onPress={() => {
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
                                        <Text>{localParams.statusId == "CASH_DEPOSIT_ORDER_INTERNAL_STATUS_NEW" ? t("lottery.new") : localParams.statusId == "CASH_DEPOSIT_ORDER_INTERNAL_STATUS_APPROVED" ? t("lottery.approval") : localParams.statusId == "CASH_DEPOSIT_ORDER_INTERNAL_STATUS_DONE" ? t("lottery.done") : t("lottery.all")}</Text>
                                        <Icon as={ChevronRightIcon} className="text-slate-900" />

                                    </HStack>
                                </HStack>
                            </Pressable>
                            <Divider />
                        </VStack>
                    </VStack>

                    <Button
                        className="w-full mx-10 mt-10  "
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
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            statusId: null,
                        }));

                    }}>
                        <ActionsheetItemText className="text-base text-primary">-- {t('lottery.doNotSelect')} --</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            statusId: 'CASH_DEPOSIT_ORDER_INTERNAL_STATUS_NEW',
                        }));

                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.new')}</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus()
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            statusId: 'CASH_DEPOSIT_ORDER_INTERNAL_STATUS_APPROVED',
                        }));
                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.approval')}</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            statusId: 'CASH_DEPOSIT_ORDER_INTERNAL_STATUS_DONE',
                        }));
                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.done')}</ActionsheetItemText>
                    </ActionsheetItem>
                </ActionsheetContent>
            </Actionsheet>}


        </View>

    );
};
export default CashDepositOrderInternalScreen;