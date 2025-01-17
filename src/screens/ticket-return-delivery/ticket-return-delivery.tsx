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
    ChevronRightIcon,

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
import { getDefaultDates } from "../../common/time/time";
import CmScannerQrCode from "../../components/system/scanner/scaner";
import { usePaymentOrder } from "../../hooks/domain/paymen-order/use-payment-order";
import { useTicketTransferExpertise } from "../../hooks/domain/ticket-transfer-expertise-order/use-ticket-transfer-expertise-order";
import { SearchParam } from "../../hooks/domain/ticket-transfer-expertise-order/type";
import moment from "moment";
import { useReturnTicketTransferOrder } from "@/src/hooks/domain/return-ticket-transfer-order/use-return-ticket-transfer-order";

const TicketReturnDeliveryScreen = () => {
    const { useGetAllReturnTicketTransferOrderQuery } = useReturnTicketTransferOrder();
    const [params, setParams] = useState<{ textSearch?: string, statusId?: string, startDate?: string, endDate?: string, isUse?: boolean }>(
        { 
            textSearch: null,
            statusId: null,
            startDate: moment().startOf('month').startOf('day').toISOString(),
            endDate: moment().endOf('month').endOf('day').toISOString(),
            isUse: true
        }
    );
    const { data: res, error, isLoading, isError, refetch } = useGetAllReturnTicketTransferOrderQuery(
        params,
    );


    //
    const [showActionsheet, setShowActionsheet] = useState(false)
    const [showActionsheetStatus, setShowActionsheetStatus] = useState(false)
    const handleClose = () => setShowActionsheet(false);
    const handleCloseStatus = () => setShowActionsheetStatus(false);
    const { useGetAllTicketTransferExpertiseQuery } = useTicketTransferExpertise();
    const [localParams, setLocalParams] = useState<SearchParam>({
        textSearch: null,
        startDate: moment().weekday(1).startOf('day').toISOString(),
        endDate: moment().weekday(7).endOf('day').toISOString(),
        statusId: null,
    });
    // const [params, setParams] = useState<SearchParam>({
    //     textSearch: null,
    //     startDate: moment().weekday(1).startOf('day').toISOString(),
    //     endDate: moment().weekday(7).endOf('day').toISOString(),
    //     statusId: null,
    // });
    // const { data: res, error, isLoading, isError, refetch } = useGetAllTicketTransferExpertiseQuery(
    //     params,
    // );
    const [isScannerOpen, setScannerOpen] = useState(false); // State to toggle camera
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    type userSchemaDetails = z.infer<typeof userSchema>;
    const userSchema = z.object({
        process: z
            .string()
            .min(1, "Country is required")
            .max(100, "Country must be less than 100 characters"),
    });

    const {
        control,
        formState: { errors },
        handleSubmit,
        reset,
    } = useForm<userSchemaDetails>({
        resolver: zodResolver(userSchema),
    });

    const navigate = () => {
        // navigation.navigate(Paths.TicketTransferExpertiseOrderCreateScreen, { action: Actions.New });
    };
    const navigateDetail = (id: string) => {
        navigation.navigate(Paths.TicketReturnDeliveryDetailScreen, { id });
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
        // setRefreshing(true);
        // setTimeout(async () => {
        //     setRefreshing(false);
        //     await refetch();
        // }, 2000);
    }, []);

    if (isScannerOpen) {
        return (<CmScannerQrCode isOpen={isScannerOpen} onInputChange={(e) => {
            console.log(e);
            setLocalParams((prevParams) => ({
                ...prevParams,
                textSearch: e,
            }));
            setParams((prevParams) => ({
                ...prevParams,
                textSearch: e,
            }));
        }} onClose={() => setScannerOpen(false)} />)
    }

    // 





    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <Box className="md:hidden">
                    <MobileHeader title={t('lottery.ticketReturnDelivery')} rightComponent={
                        <Pressable onPress={() => setShowActionsheet(true)
                        }>
                            <Icon as={FilterIcon} className="text-blue-500" size='xl' />
                        </Pressable>
                    } />

                </Box>
                <HStack space="md" className="items-center w-full px-4">
                    <Input size="xl" className="text-center md:hidden border-border-100 flex-1">
                        <InputField
                            placeholder={t("lottery.findByTicketDeliveryCode")}
                            defaultValue={params.textSearch ?? ''}
                            onChangeText={(e) => {
                                handleSearch(e)
                            }}
                        />
                        <InputSlot className="pr-3">
                            <Pressable onPress={() => setScannerOpen(true)}>
                                <Icon as={QrCodeIcon} size="md" className="text-gray-500" />
                            </Pressable>
                        </InputSlot>
                    </Input>
                </HStack>

                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError || !res) ? <Refresh onPress={refetch} /> : (
                    res ? <ScrollView refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>
                        <VStack className="gap-5 px-4">
                            {Array.isArray(res) && res.length > 0 ? (
                                res.map((item, index) => {
                                    return (
                                        <Pressable key={index} onPress={() => navigateDetail(item.returnTicketTransferStorageOrderId)}>
                                            <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                                <VStack className="gap-2">
                                                    <Text
                                                        className="text-typography-900 text-base font-medium"
                                                        numberOfLines={2} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {t('lottery.voteNumber')}  #{item.returnTicketTransferStorageOrderId}
                                                    </Text>

                                                    <Text
                                                    >
                                                        {t('lottery.deliveryDate')}: {new Date(item.returnTicketTransferStorageOrderDate).toLocaleDateString('vi-VN')}
                                                    </Text>
                                                    <Text
                                                    >
                                                        {t('lottery.warehouse')}: {item.zoneName}
                                                    </Text>
                                                    <Text
                                                    >
                                                        {t('lottery.ticketPeriod')}: {item.ticketPeriodId}
                                                    </Text>
                                                    <HStack className="justify-between" space="md" reversed={false} >
                                                        <Box
                                                            // className="border border-border-300 rounded-lg bg-primary-500 py-2 px-5"
                                                            className={`border border-border-300 rounded-lg  py-2 px-5 ${item.statusId === 'RETURN_TICKET_TRANSFER_STORAGE_ORDER_STATUS_NEW'
                                                                ? "bg-primary-500" : item.statusId === 'RETURN_TICKET_TRANSFER_STORAGE_ORDER_STATUS_DONE' ? "bg-green-600" : ""
                                                                }`}
                                                            
                                                        >
                                                            <Text className='text-typography-0'>
                                                                {t(item.statusName ?? '_')}
                                                            </Text>
                                                        </Box>
                                                    </HStack>
                                                </VStack>
                                            </VStack>
                                        </Pressable>
                                    );
                                })
                            ) : null}
                        </VStack>
                    </ScrollView> : null
                )
                }
            </VStack>
            <Fab
                size="lg"
                className="bg-primary-600 hover:bg-primary-700 active:bg-primary-800"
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
                            <Text onPress={() => {
                                setLocalParams((prevParams) => ({
                                    ...prevParams,
                                    statusId: null,
                                    startDate: moment().weekday(1).startOf('day').toISOString(),
                                    endDate: moment().weekday(7).endOf('day').toISOString(),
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
                                        <Text>{localParams.statusId == "TICKET_TRANSFER_EXPERTISE_ORDER_STATUS_NEW" ? t("lottery.new") : localParams.statusId == "TICKET_TRANSFER_EXPERTISE_ORDER_STATUS_DONE" ? t("lottery.done") : t("lottery.all")}</Text>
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
                            statusId: 'TICKET_TRANSFER_EXPERTISE_ORDER_STATUS_NEW',
                        }));

                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.new')}</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            statusId: 'TICKET_TRANSFER_EXPERTISE_ORDER_STATUS_DONE',
                        }));
                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.done')}</ActionsheetItemText>
                    </ActionsheetItem>
                </ActionsheetContent>
            </Actionsheet>}


        </View>

    );

};



export default TicketReturnDeliveryScreen;