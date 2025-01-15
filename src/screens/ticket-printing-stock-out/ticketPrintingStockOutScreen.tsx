import React, {useState} from 'react';
import {getDefaultDates} from "@/src/common/time/time";
import {useNavigation} from "expo-router";
import {StackNavigationProp} from "@react-navigation/stack";
import {Actions, RootStackParamList} from "@/src/navigation/types";
import {Paths} from "@/src/navigation/paths";
import {debounce} from "lodash";
import {
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    ActionsheetItem,
    ActionsheetItemText,
    Box,
    Button,
    ButtonText,
    ChevronLeftIcon,
    ChevronRightIcon,
    Divider,
    HStack,
    Icon,
    Input,
    InputField,
    InputIcon,
    InputSlot,
    RefreshControl,
    ScrollView,
    Text,
    View,
    VStack
} from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import {t} from "i18next";
import {ActivityIndicator, Pressable} from "react-native";
import {FilterIcon, QrCodeIcon} from "lucide-react-native";
import Refresh from "@/src/components/ui/error/error";
import moment from "moment/moment";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import {useTicketPrintingStockOut} from "@/src/hooks/domain/ticket-printing-stock-out/useTicketPrintingStockOut";
import {useAgency} from "@/src/hooks/domain/agency/use-agency";

const TicketPrintingStockOutScreen = () => {
    // @ ------------------ States ------------------ @ //
    const { startOfMonth, endOfMonth } = getDefaultDates();

    const [showActionSheet, setShowActionSheet] = useState(false)

    const [showActionSheetStatus, setShowActionSheetStatus] = useState(false)

    const [showActionSheetVendor, setShowActionSheetVendor] = useState(false)

    const [localParams, setLocalParams] = useState<{ textSearch?: string, startDate?: string, endDate?: string, statusId?: string, isUsed?: boolean, agencyId?: string }>({
        textSearch: null,
        startDate: startOfMonth,
        endDate: endOfMonth,
        statusId: null,
        agencyId: null,
        isUsed: true
    });

    const [params, setParams] = useState<{ textSearch?: string, startDate?: string, endDate?: string, statusId?: string, isUsed?: boolean, agencyId?: string }>({
        textSearch: null,
        startDate: startOfMonth,
        endDate: endOfMonth,
        statusId: null,
        agencyId: null,
        isUsed: true
    });
    const [refreshing, setRefreshing] = React.useState(false);
    // @ ------------------ States ------------------ @ //


    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetAllTicketPrintingStockOutQuery } = useTicketPrintingStockOut();
    const { data: res, error, isLoading, isError, refetch } = useGetAllTicketPrintingStockOutQuery(params);

    const { useGetAllAgencyQuery } = useAgency()
    const {data: agencies} = useGetAllAgencyQuery({isUsed: true})
    // @ ------------------ Queries & Mutations ------------------ @ //

    // @ ------------------ Hooks ------------------ @ //
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    // @ ------------------ Hooks ------------------ @ //


    // @ ------------------ Functions & Callback functions ------------------ @ //
    const handleClose = () => {
        setShowActionSheet(false);
        setShowActionSheetStatus(false);
        setShowActionSheetVendor(false);
    };
    const handleCloseStatus = () => setShowActionSheetStatus(false);

    const navigate = () => {
        navigation.navigate(Paths.CreateTicketPrintingPlanScreen, { action: Actions.New });
    };

    const navigateDetail = (id: string) => {
        navigation.navigate(Paths.DetailTicketPrintingStockOut, { id });
    };

    const debouncedSearch = debounce((text: string) => {
        params.textSearch = text;
        refetch();
    }, 500); // Gọi API sau 500ms kể từ lần nhập cuối

    const handleSearch = (text: string) => {
        debouncedSearch(text);
    };
    const handleFilter = () => {
        setParams(localParams);
        setShowActionSheet(false);
    };

    // @ ------------------ Functions & Callback functions ------------------ @ //





    // @ ------------------ Rendering ------------------ @ //
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                    space="xl">
                <Box className="md:hidden">
                    <MobileHeader title={t('lottery.ticketPrintingStockOut')} rightComponent={
                        <Pressable onPress={() => setShowActionSheet(true)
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
                            placeholder={t("placeholder.searchByDeliveryNoteNumberPlanNumberExplanation")}
                            onChangeText={(e) => handleSearch(e)}
                        />
                        <InputSlot className="pr-3">
                            <InputIcon as={QrCodeIcon} />
                        </InputSlot>
                    </Input>
                </HStack>
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
                    <ScrollView className="px-4" refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>
                        <VStack className="gap-5">
                            {res?.map((item, index) => {
                                return (
                                    <Pressable key={index} onPress={() => navigateDetail(item.ticketPrintingStockOutId)}>
                                        <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.voteNumber')}  #{item.ticketPrintingStockOutId}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.deliveryDate')}: {item?.ticketPrintingStockOutDate ? moment(item?.ticketPrintingStockOutDate).format('DD/MM/yyyy') : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.remark')}: {item?.description ? item.description : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.distributionPlan')}: {item?.ticketDistributionPlanId ? item.ticketDistributionPlanId : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.ticketPeriod')}: {item?.ticketPeriodId ? item.ticketPeriodId : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.rewardDate')}: {item?.rewardDate ? moment(item.rewardDate).format('DD/MM/yyyy') : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.deliveredBy')}: {item?.deliveryByName ? item?.deliveryByName : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('com.department')}: {item?.deliveryByDepartmentName ? item?.deliveryByDepartmentName : '_'}
                                            </Text>

                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.warehouse')}: {item?.stockZoneName ? item?.stockZoneName : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.agency')}: {item?.businessAgencyName ? item?.businessAgencyName : '_'}
                                            </Text>

                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.receiveBy')}: {item?.receiveByName ? item?.receiveByName : '_'}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.phoneNumber')}: {item?.receiveByPhoneNumber ? item?.receiveByPhoneNumber : '_'}
                                            </Text>

                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.address')}: {item?.receiveByAddress ? item?.receiveByAddress : '_'}
                                            </Text>

                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.note')}: {item?.remark ? item?.remark : '_'}
                                            </Text>

                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.createdBy')}: {item?.createdUserName ? item?.createdUserName : '_'}
                                            </Text>

                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.createdDate')}: {item?.createDate ? moment(item?.createDate).format('DD/MM/yyyy HH:mm') : '_'}
                                            </Text>

                                            <HStack className="justify-between" space="md" reversed={false} >
                                                <Box
                                                    className={`border border-border-300 rounded-lg  py-2 px-5 ${item.statusId === 'TICKET_PRINTING_STOCK_OUT_STATUS_NEW'
                                                        ? "bg-cyan-700" : item.statusId === 'TICKET_PRINTING_STOCK_OUT_STATUS_DONE' ? "bg-green-600"
                                                            : ""
                                                    }`}
                                                >
                                                    <Text className='text-typography-0'>
                                                        {
                                                            item?.statusId === 'TICKET_PRINTING_STOCK_OUT_STATUS_NEW' ? t('lottery.new') : item?.statusId === 'TICKET_PRINTING_STOCK_OUT_STATUS_DONE' ? t('lottery.done') : ''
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
            {/*<Fab*/}
            {/*    size="lg"*/}
            {/*    className="bg-primary-600 hover:bg-primary-700 active:bg-primary-800"*/}
            {/*    placement="bottom right"*/}
            {/*    onPress={navigate}*/}
            {/*>*/}
            {/*    <FabIcon onPress={navigate} as={AddIcon} className="h-4 w-4" />*/}
            {/*</Fab>*/}
            {showActionSheet && <Actionsheet isOpen={showActionSheet} onClose={handleClose}>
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

                                        setShowActionSheet(false)
                                    }}
                                >
                                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                </Pressable>
                                <Text onPress={() => {

                                }} className="text-slate-900 bold" size="xl">{t('com.filterKit')}</Text>
                            </HStack>
                            <Text className="text-blue-500 text-md" onPress={() => {
                                console.log({currentState: localParams})

                                setLocalParams((prevParams) => ({
                                    textSearch: null,
                                    statusId: null,
                                    agencyId: null,
                                    startDate: startOfMonth,
                                    endDate: endOfMonth,
                                    isUsed: true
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
                                    setLocalParams(prev => ({
                                        ...prev,
                                        startDate: value
                                    }))
                                }}
                            />
                            <CmInput
                                className="flex-1"
                                inputText={localParams.endDate ?? ''}
                                label={t("lottery.toDate")}
                                type="datepicker"
                                onInputChange={function (value: string): void {
                                    setLocalParams(prev => ({
                                        ...prev,
                                        endDate: value
                                    }))
                                }}
                            />
                        </HStack>
                        <VStack className="gap-5">
                            <Divider />
                            <Pressable onPress={() => setShowActionSheetStatus(true)}>
                                <HStack className="w-full justify-between gap-2">
                                    <Text>{t('lottery.status')}</Text>
                                    <HStack className="gap-3">
                                        <Text>{localParams.statusId == "TICKET_PRINTING_STOCK_OUT_STATUS_NEW" ? t("lottery.new") : localParams.statusId == "TICKET_PRINTING_STOCK_OUT_STATUS_DONE" ? t("lottery.done") : t("lottery.all")}</Text>
                                        <Icon as={ChevronRightIcon} className="text-slate-900" />

                                    </HStack>
                                </HStack>
                            </Pressable>

                            <Divider />

                            <HStack className="w-full justify-between gap-2">
                                <CmInput className="flex-1" type="select" inputText={localParams.agencyId ?? ''} options={agencies.map(val => ({
                                    label: t(val.name),
                                    value: t(val.businessAgencyId)
                                }))} label={t("lottery.customer")} onInputChange={function (value: string): void {
                                    setLocalParams(prev => ({
                                        ...prev,
                                        agencyId: value
                                    }))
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
            {showActionSheetStatus && <Actionsheet isOpen={showActionSheetStatus} onClose={handleCloseStatus}>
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

                                        setShowActionSheetStatus(false)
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
                            statusId: 'TICKET_PRINTING_STOCK_OUT_STATUS_NEW',
                        }));

                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.new')}</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            statusId: 'TICKET_PRINTING_STOCK_OUT_STATUS_DONE',
                        }));
                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.done')}</ActionsheetItemText>
                    </ActionsheetItem>
                </ActionsheetContent>
            </Actionsheet>}
        </View>
    );
};

export default TicketPrintingStockOutScreen;