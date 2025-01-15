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
import CmInput from "@/src/components/ui/cm-input/cm-input";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { Paths } from "@/src/navigation/paths";
import { Actions, RootStackParamList } from "@/src/navigation/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "expo-router";
import { debounce } from "lodash";
import { FilterIcon, QrCodeIcon } from "lucide-react-native";
import moment from "moment";
import React from "react";
import { t } from "i18next";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ActivityIndicator, Pressable } from "react-native";
import { z } from "zod";
import { getDefaultDates } from "@/src/common/time/time";
import { useTicketPrintingStockIn } from "@/src/hooks/domain/ticket-printing-stock-in/use-ticket-printing-stock-in";
import { TicketStockInParams } from "@/src/hooks/domain/ticket-printing-stock-in/types";
import { useVendor } from "@/src/hooks/domain/vendor/useVendor";
const TicketPrintingStockInScreen = () => {
    const { startOfMonth, endOfMonth } = getDefaultDates();
    const [showActionsheet, setShowActionsheet] = useState(false)
    const [showActionsheetStatus, setShowActionsheetStatus] = useState(false)
    const handleClose = () => {
        setShowActionsheet(false);
        setShowActionsheetStatus(false);
    };
    const handleCloseStatus = () => setShowActionsheetStatus(false);
    const { useGetAllTicketPrintingStockInQuery } = useTicketPrintingStockIn();

    const { useGetAllVendor } = useVendor();
    const { data: vendors, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: isUserError } = useGetAllVendor({ isUsed: true });

    const [localParams, setLocalParams] = useState<TicketStockInParams>({
        textSearch: null,
        startDate: startOfMonth,
        endDate: endOfMonth,
        statusId: null,
        vendorId: null,
        isUsed: true
    });
    const [params, setParams] = useState<TicketStockInParams>({
        textSearch: null,
        startDate: startOfMonth,
        endDate: endOfMonth,
        statusId: null,
        vendorId: null,
        isUsed: true
    });
    const { data: res, error, isLoading, isError, refetch } = useGetAllTicketPrintingStockInQuery(params);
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

    // const navigate = () => {
    //     navigation.navigate(Paths.CreateTicketPrintingPlanScreen, { action: Actions.New });
    // };
    const navigateDetail = (id: string) => {
        navigation.navigate(Paths.DetailTicketPrintingStockInScreen, { id });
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
                    <MobileHeader title={t('lottery.ticketPrintingStockIn')} rightComponent={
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
                            placeholder={t("lottery.searchVoteNumberTicketPrintingPlan")}
                            onChangeText={(e) => handleSearch(e)}
                        />
                        <InputSlot className="pr-3">
                            <InputIcon as={QrCodeIcon} />
                        </InputSlot>
                    </Input>
                </HStack>
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
                    res&& <ScrollView className="px-4" refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>
                        <VStack className="gap-5">
                            {res?.map((item, index) => {
                                return (
                                    <Pressable key={index} onPress={() => navigateDetail(item.ticketPrintingStockInId)}>
                                        <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.ticketPrintingStockIn')}  #{item.ticketPrintingStockInId}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.warehouseEntryDate')}: {new Date(item?.ticketPrintingStockInDate!).toLocaleDateString('vi-VN')}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.printingPlan')}: {item.ticketPrintingPlanId}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.vendor')}: {item.vendorName}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.deliver')}: {item.deliveryByName}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.warehouse')}: {item.stockZoneName}
                                            </Text>
                                            <HStack className="justify-between" space="md" reversed={false} >
                                                <Box
                                                    className={`border border-border-300 rounded-lg  py-2 px-5 ${item.statusId === 'TICKET_PRINTING_STOCKIN_STATUS_NEW'
                                                        ? "bg-primary-500" : item.statusId === 'TICKET_PRINTING_STOCKIN_STATUS_APPROVED' ? "bg-green-600"
                                                            : ""
                                                        }`}
                                                >
                                                    <Text className='text-typography-0'>
                                                        {
                                                            item?.statusId === 'TICKET_PRINTING_STOCKIN_STATUS_NEW' ? t('lottery.new') : item?.statusId === 'TICKET_PRINTING_STOCKIN_STATUS_APPROVED' ? t('com.processDone') : ''
                                                        }
                                                    </Text>
                                                </Box>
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
            {/* <Fab
                size="lg"
                className="bg-primary-600 hover:bg-primary-700 active:bg-primary-800"
                placement="bottom right"
                onPress={navigate}
            >
                <FabIcon onPress={navigate} as={AddIcon} className="h-4 w-4" />
            </Fab> */}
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
                                    vendorId: null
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
                                        <Text>{localParams.statusId == "TICKET_PRINTING_STOCKIN_STATUS_NEW" ? t("lottery.new") : localParams.statusId == "TICKET_PRINTING_STOCKIN_STATUS_APPROVED" ? t("com.processDone") : t("lottery.all")}</Text>
                                        <Icon as={ChevronRightIcon} className="text-slate-900" />

                                    </HStack>
                                </HStack>
                            </Pressable>
                            <Divider />
                        </VStack>
                        <VStack className="gap-5">
                            <Divider />
                                <HStack className="w-full justify-between gap-2">
                                    <CmInput className="flex-1" type="select" inputText={localParams.vendorId ?? ''} options={vendors.map(val => ({
                                        label: t(val.name),
                                        value: t(val.businessVendorId)
                                        }))} label={t("lottery.vendor")} onInputChange={function (value: string): void {
                                            localParams.vendorId = value;
                                        }} />
                                </HStack>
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
                            statusId: 'TICKET_PRINTING_STOCKIN_STATUS_NEW',
                        }));

                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.new')}</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            statusId: 'TICKET_PRINTING_STOCKIN_STATUS_APPROVED',
                        }));
                    }}>
                        <ActionsheetItemText className="text-base">{t('com.processDone')}</ActionsheetItemText>
                    </ActionsheetItem>
                </ActionsheetContent>
            </Actionsheet>}
        </View>
    );
};

export default TicketPrintingStockInScreen;