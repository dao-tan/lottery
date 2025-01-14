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
    ScrollView,
    Text,
    View,
    VStack
} from '@common-ui';
import React, {useState} from 'react';
import {getDefaultDates} from "@/src/common/time/time";
import {useNavigation} from "@react-navigation/native";
import {StackNavigationProp} from "@react-navigation/stack";
import {RootStackParamList} from "@/src/navigation/types";
import {z} from "zod";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {debounce} from "lodash";
import MobileHeader from "@/src/components/ui/header/header";
import {t} from "i18next";
import {ActivityIndicator, Pressable} from "react-native";
import {FilterIcon, QrCodeIcon} from "lucide-react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import {
    useTicketReturnCounting1StOrder
} from "@/src/hooks/domain/ticket-return-counting-1st-order/useTicketReturnCounting1stOrder";
import moment from "moment";
import {TicketReturnCounting1stOrderParams} from "@/src/hooks/domain/ticket-return-counting-1st-order/types";
import {useCommonCode} from "@/src/hooks/domain/common-code/use-common-code";
import {useTicketPeriod} from "@/src/hooks/domain/ticket-period/use-ticket-period";
import {useAgency} from "@/src/hooks/domain/agency/use-agency";
import {Paths} from '@/src/navigation/paths';

const TicketReturnCounting1StOrder = () => {
    const { startOfMonth, endOfMonth } = getDefaultDates();
    const [showActionsheet, setShowActionsheet] = useState(false)
    const [showActionsheetStatus, setShowActionsheetStatus] = useState(false)
    const handleClose = () => setShowActionsheet(false);
    const handleCloseStatus = () => setShowActionsheetStatus(false);
    const { useGetAllTicketReturnCounting1StOrderQuery } = useTicketReturnCounting1StOrder();
    const [localParams, setLocalParams] = useState<TicketReturnCounting1stOrderParams>({
        textSearch: null,
        startDate: startOfMonth,
        endDate: endOfMonth,
        statusId: null,
        agencyId: null,
        zoneId: null,
        ticketPeriodId: null,
    });
    const [params, setParams] = useState<TicketReturnCounting1stOrderParams>({
        textSearch: null,
        startDate: startOfMonth,
        endDate: endOfMonth,
        statusId: null,
        zoneId: null,
        ticketPeriodId: null
    });
    const { data: res, error, isLoading, isError, refetch } = useGetAllTicketReturnCounting1StOrderQuery(params);
    const { useCommonCodeById } = useCommonCode();
    const { data: zones, refetch: getZone } = useCommonCodeById('ZONE');

    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods } = userGetAllTicketPeriod({ticketPeriodStatusId: "TICKET_PERIOD_STATUS_CONFIRMED"})

    const { useGetAllAgencyQuery } = useAgency();
    const {data: agencies} = useGetAllAgencyQuery({isUsed: true})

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
        getFieldState
    } = useForm<userSchemaDetails>({
        resolver: zodResolver(userSchema),
    });
    if (error) console.log(error);

    const navigate = () => {
        // navigation.navigate(Paths.CreateTicketReturnOrderCompanyScreen, { action: Actions.New });
    };
    const navigateDetail = (id: string) => {
        navigation.navigate(Paths.DetailTicketReturnCounting1stOrder, { id });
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
                    <MobileHeader title={t('lottery.ticketReturnCounting1stOrder')} rightComponent={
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
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
                    <ScrollView className="px-4" refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>
                        <VStack className="gap-5">
                            {res?.map((item, index) => {
                                return (
                                    <Pressable key={index} onPress={() => navigateDetail(item.ticketReturnCounting1stOrderId)}>
                                        <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.recordCode')}  #{item.ticketReturnCounting1stOrderId}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.region')}  {t(item.zoneName)}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.recordDate')}  {item.ticketReturnCounting1stOrderDate ? moment(item.ticketReturnCounting1stOrderDate).format('DD/MM/yyyy HH:mm') : '_'}
                                            </Text>
                                            <HStack className="justify-between" space="md" reversed={false}>
                                                <Text
                                                    className="text-md"
                                                    numberOfLines={1} // Single line with ellipses
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.ticketPeriod')}  {item.ticketPeriodId}
                                                </Text>

                                                <Text
                                                    className="text-md"
                                                    numberOfLines={1} // Single line with ellipses
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.rewardDate')}  {item.ticketPeriodDate ? moment(item.ticketPeriodDate).format('DD/MM/yyyy') : '_'}
                                                </Text>
                                            </HStack>

                                            <HStack className="justify-between" space="md" reversed={false}>
                                                <Text
                                                    className="text-md"
                                                    numberOfLines={1} // Single line with ellipses
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.ticketType')}  {item.ticketTypeName}
                                                </Text>

                                                <Text
                                                    className="text-md"
                                                    numberOfLines={1} // Single line with ellipses
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.faceValue')}  {item.ticketTypePriceName}
                                                </Text>

                                            </HStack>

                                            <HStack className="justify-between" space="md" reversed={false} >
                                                <Box
                                                    className={`border border-border-300 rounded-lg  py-2 px-5 ${item.statusId === 'TICKET_RETURN_COUNTING_1ST_STATUS_NEW'
                                                        ? "bg-primary-500" : item.statusId === 'TICKET_RETURN_COUNTING_1ST_STATUS_DONE' ? "bg-green-600"
                                                            : ""
                                                    }`}
                                                >
                                                    <Text className='text-typography-0'>
                                                        {
                                                            item?.statusId === 'TICKET_RETURN_COUNTING_1ST_STATUS_NEW' ? t('lottery.new') : item?.statusId === 'TICKET_RETURN_COUNTING_1ST_STATUS_DONE' ? t('lottery.done') : ''
                                                        }
                                                    </Text>
                                                </Box>
                                                <Text className="text-md text-black font-medium">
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

                        <HStack className="w-full justify-between gap-5 pb-3">
                            <CmInput className="flex-1" type="select" inputText={localParams.zoneId ?? ''} options={zones.map(val => ({
                                label: t(val.name),
                                value: t(val.id)
                            }))} label={t("lottery.region")} onInputChange={function (value: string): void {
                                localParams.zoneId = value;
                            }}/>

                            <CmInput className="flex-1" type="select" inputText={localParams.ticketPeriodId ?? ''} options={ticketPeriods.map(val => ({
                                label: val.ticketPeriodId,
                                value: val.ticketPeriodId
                            }))} label={t("lottery.ticketPeriod")} onInputChange={function (value: string): void {
                                localParams.ticketPeriodId = value;
                            }}/>
                        </HStack>

                        <HStack className="w-full justify-between gap-5 pb-3">
                            <CmInput className="flex-1" type="select" inputText={localParams.zoneId ?? ''} options={agencies.map(val => ({
                                label: t(val.name),
                                value: t(val.businessAgencyId)
                            }))} label={t("lottery.customer")} onInputChange={function (value: string): void {
                                localParams.agencyId = value;
                            }}/>
                        </HStack>
                        <VStack className="gap-5">
                            <Divider />
                            <Pressable onPress={() => setShowActionsheetStatus(true)}>
                                <HStack className="w-full justify-between gap-2">
                                    <Text>{t('lottery.status')}</Text>
                                    <HStack className="gap-3">
                                        <Text>{localParams.statusId == "TICKET_RETURN_COUNTING_1ST_STATUS_NEW" ? t("lottery.new") : localParams.statusId == "TICKET_RETURN_COUNTING_1ST_STATUS_DONE" ? t("lottery.done") : t("lottery.all")}</Text>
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
                            statusId: 'TICKET_RETURN_COUNTING_1ST_STATUS_NEW',
                        }));

                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.new')}</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        setLocalParams((prevParams) => ({
                            ...prevParams,
                            statusId: 'TICKET_RETURN_COUNTING_1ST_STATUS_DONE',
                        }));
                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.done')}</ActionsheetItemText>
                    </ActionsheetItem>
                </ActionsheetContent>
            </Actionsheet>}

        </View>

    );
};

export default TicketReturnCounting1StOrder;