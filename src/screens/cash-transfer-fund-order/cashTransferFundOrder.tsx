import {
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    ActionsheetItem,
    ActionsheetItemText,
    AddIcon,
    Box,
    Button,
    ButtonText,
    ChevronLeftIcon,
    ChevronRightIcon,
    Divider,
    Fab,
    FabIcon,
    HStack,
    Icon,
    Input,
    InputField,
    InputIcon,
    InputSlot,
    RefreshControl,
    Text,
    View,
    VStack
} from '@common-ui';
import React, { useState } from 'react';
import { getDefaultDates } from "@/src/common/time/time";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Actions, RootStackParamList } from "@/src/navigation/types";
import { debounce } from "lodash";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, FlatList, Pressable } from "react-native";
import { FilterIcon, QrCodeIcon } from "lucide-react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import moment from "moment";
import { Paths } from '@/src/navigation/paths';
import { useCashTransferFundOrder } from '../../hooks/domain/cash-transfer-fund-order/useCashTransferFundOrder';
import { CashTransferFundOrderRes } from '../../hooks/domain/cash-transfer-fund-order/types';
import { RotatingLogoLoading } from '../../components/ui/rotating-logo-loading/rotating-logo-loading';

const CashTransferFundOrder = () => {
    const { startOfMonth, endOfMonth } = getDefaultDates();
    const [showActionsheet, setShowActionsheet] = useState(false)
    const [showActionsheetStatus, setShowActionsheetStatus] = useState(false)
    const handleClose = () => setShowActionsheet(false);
    const handleCloseStatus = () => setShowActionsheetStatus(false);
    const { useGetAllCashTransferFundOrder } = useCashTransferFundOrder();
    const [localParams, setLocalParams] = useState<{
        textSearch?: string,
        startDate?: string,
        endDate?: string,
        status?: string,
        zoneId?: string,
        recievedUserIds?: string[],
        isUsed?: boolean,
        hasCashCountingOrder?: boolean
    }>({
        textSearch: null,
        startDate: startOfMonth,
        endDate: endOfMonth,
        status: null,
        zoneId: null,
        recievedUserIds: null,
        isUsed: true,
        hasCashCountingOrder: true
    });
    const [params, setParams] = useState<{
        textSearch?: string,
        startDate?: string,
        endDate?: string,
        status?: string,
        zoneId?: string,
        recievedUserIds?: string[],
        isUsed?: boolean,
        hasCashCountingOrder?: boolean
    }>({
        textSearch: null,
        startDate: startOfMonth,
        endDate: endOfMonth,
        status: null,
        zoneId: null,
        recievedUserIds: null,
        isUsed: true,
        hasCashCountingOrder: true
    });
    const { data: res, error, isLoading, isError, refetch } = useGetAllCashTransferFundOrder(params);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const navigate = () => {
        navigation.navigate(Paths.CreateCashTransferFundOrder, { action: Actions.New });
    };
    const navigateDetail = (id: string) => {
        navigation.navigate(Paths.DetailCashTransferFundOrder, { id });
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
    const cashDepositOrderItem = ({ item, index }: { item: CashTransferFundOrderRes; index: number }) => (
        <Pressable key={index} onPress={() => navigateDetail(item.cashTransferFundOrderId)}>
            <VStack className="border border-border-300 rounded-lg m-2 px-4 py-2 justify-between gap-3" space="sm">
                <Text
                    className="text-typography-900 text-base font-medium"
                    numberOfLines={2} // Limit to 2 lines
                    ellipsizeMode="tail" // Add "..." at the end if truncated
                >
                    {t('lottery.recordCode')}  #{item.cashTransferFundOrderId}
                </Text>
                <HStack className="justify-between" space="md" reversed={false} >
                    <Box
                        // className="border border-border-300 rounded-lg bg-primary-500 py-2 px-5"
                        className={`border border-border-300 rounded-lg  py-2 px-5 ${item.statusId === 'CASH_TRANSFER_FUND_ORDER_STATUS_NEW'
                            ? "bg-gray-700" : item.statusId === 'CASH_TRANSFER_FUND_ORDER_STATUS_APPROVED' ? "bg-cyan-700" : item.statusId === 'CASH_TRANSFER_FUND_ORDER_STATUS_DONE' ? "bg-green-600"
                                : ""
                            }`}
                    >
                        <Text className='text-typography-0'>
                            {t(item.statusName ?? '_')}
                        </Text>
                    </Box>
                    <VStack className='gap-1 items-end'>
                        <Text className="text-md text-black">
                            {item.cashTransferFundOrderDate ? moment(item.cashTransferFundOrderDate).format('DD/MM/YYYY') : '_'}
                        </Text>
                        <Text
                            numberOfLines={2}
                            ellipsizeMode="tail"
                            className="text-md text-black">
                            {item.zoneName ?? '_'}
                        </Text>
                    </VStack>
                </HStack>
                <HStack className="justify-between" space="md" reversed={false} >
                    <VStack className='gap-1'>
                        <Text className="text-md text-black">
                            {t('lottery.shipper')}
                        </Text>
                        <Text
                            numberOfLines={2}
                            ellipsizeMode="tail"
                            className="text-md text-black">
                            {item.deliveredUserName ?? '_'}
                        </Text>
                    </VStack>
                    <VStack className='gap-1 items-end'>
                        <Text className="text-md text-black">
                            {t('lottery.receiveBy')}
                        </Text>
                        <Text
                            numberOfLines={2}
                            ellipsizeMode="tail"
                            className="text-md text-black">
                            {item.receivedUserName ?? '_'}
                        </Text>
                    </VStack>
                </HStack>
            </VStack>
        </Pressable>
    )
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <Box>
                    <MobileHeader title={t('lottery.cashTransferFundOrder')} rightComponent={
                        <Pressable onPress={() => setShowActionsheet(true)
                        }>
                            <Icon as={FilterIcon} className="text-primary" size='xl' />
                        </Pressable>
                    } />
                </Box>
                <HStack space="md" className="items-center w-full px-4">
                    <Input size="md"
                        className="text-center  border-border-100"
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
                {isLoading ? <RotatingLogoLoading /> : (isError) ? <Refresh onPress={refetch} /> : (
                    res && <FlatList
                        data={res}
                        renderItem={cashDepositOrderItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    />
                )
                }
            </VStack>
            <Fab
                size="lg"
                className="bg-primary hover:bg-primary-700 active:bg-primary-800"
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

                            </HStack>
                            <Text className="text-primary text-md" onPress={() => {
                                setLocalParams((prevParams) => ({
                                    ...prevParams,
                                    status: null,
                                    startDate: startOfMonth,
                                    endDate: endOfMonth,
                                    textSearch: null,
                                    used: true,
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
                                        <Text>{localParams.status == "CASH_TRANSFER_FUND_ORDER_STATUS_NEW" ? t("lottery.new") : localParams.status == "CASH_TRANSFER_FUND_ORDER_STATUS_DONE" ? t("lottery.done") : t("lottery.all")}</Text>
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
                                <Text className="text-slate-900 bold" size="xl">{t('lottery.status')}</Text>
                            </HStack>
                        </HStack>
                    </Box>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            status: null,
                        }));

                    }}>
                        <ActionsheetItemText className="text-base text-primary">-- {t('lottery.doNotSelect')} --</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            status: 'CASH_TRANSFER_FUND_ORDER_STATUS_NEW',
                        }));

                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.new')}</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            status: 'CASH_TRANSFER_FUND_ORDER_STATUS_DONE',
                        }));
                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.done')}</ActionsheetItemText>
                    </ActionsheetItem>
                </ActionsheetContent>
            </Actionsheet>}

        </View>

    );
};

export default CashTransferFundOrder;