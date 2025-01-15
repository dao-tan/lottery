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
import React, { useEffect, useState } from 'react';
import { getDefaultDates } from "@/src/common/time/time";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "@/src/navigation/types";
import { z } from "zod";
import MobileHeader from "@/src/components/ui/header/header";
import { t, use } from "i18next";
import { ActivityIndicator, Pressable } from "react-native";
import { FilterIcon, QrCodeIcon } from "lucide-react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import {
    useTicketReturnCounting2stOrder
} from "@/src/hooks/domain/ticket-return-counting-2st-order/useTicketReturnCounting2stOrder";
import moment from "moment";
import { useCommonCode } from "@/src/hooks/domain/common-code/use-common-code";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import { Paths } from '@/src/navigation/paths';
import { debounce } from 'lodash';

interface TicketReturnCounting2stOrderParams {
    textSearch: string | null;
    startDate: string;
    endDate: string;
    status: string | null;
    zone: string | null;
    isUsed: boolean;
}

const TicketReturnCounting2stOrderScreen = () => {
    const { startOfMonth, endOfMonth } = getDefaultDates();
    const [showActionsheet, setShowActionsheet] = useState(false)
    const [showActionsheetStatus, setShowActionSheetStatus] = useState(false)
    const handleClose = () => setShowActionsheet(false);
    const handleCloseStatus = () => setShowActionSheetStatus(false);
    const { useGetAllQuery } = useTicketReturnCounting2stOrder();
    const [params, setParams] = useState<TicketReturnCounting2stOrderParams>({
        textSearch: null,
        startDate: startOfMonth,
        endDate: endOfMonth,
        status: null,
        zone: null,
        isUsed: true
    });
    const { data: res, error, isLoading, isError, refetch } = useGetAllQuery(params);
    const { useCommonCodeById } = useCommonCode();
    const { data: zones, refetch: getZone } = useCommonCodeById('ZONE');
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    if (error) console.log(error);

    const navigate = () => {
        // navigation.navigate(Paths.CreateTicketReturnOrderCompanyScreen, { action: Actions.New });
    };
    const navigateDetail = (id: string) => {
        navigation.navigate(Paths.DetailTicketReturnCounting2stOrderScreen, { id });
    };
    const [refreshing, setRefreshing] = React.useState(false);
    const debouncedSearch = debounce(() => {
        refetch();
    }, 500); // Gọi API sau 500ms kể từ lần nhập cuối

    const handleSearch = (e) => {
        params.textSearch = e;
        debouncedSearch();
    };
    const handleFilter = () => {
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
                    <MobileHeader title={t('lottery.ticketReturnCounting2stOrder')} rightComponent={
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
                            placeholder={t("lottery.searchByRecordCodeOrCodeNumber")}
                            onChangeText={(e) => handleSearch(e)}
                        />
                        <InputSlot className="pr-3">
                            <InputIcon as={QrCodeIcon} />
                        </InputSlot>
                    </Input>
                </HStack>
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
                    res && <ScrollView className="px-4" refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>
                        <VStack className="gap-5">
                            {res?.map((item, index) => {
                                return (
                                    <Pressable key={index} onPress={() => navigateDetail(item.ticketReturnCounting2stOrderId)}>
                                        <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.recordCode')}  #{item.ticketReturnCounting2stOrderId}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.region')}  {t(item.zone)}
                                            </Text>
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.recordDate')}  {item.ticketReturnCounting2stOrderDate ? moment(item.ticketReturnCounting2stOrderDate).format('DD/MM/yyyy HH:mm') : '_'}
                                            </Text>
                                            <HStack className="justify-between" space="md" reversed={false}>
                                                <Text
                                                    className="text-md"
                                                    numberOfLines={1} // Single line with ellipses
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.ticketPeriod')}  {item.ticketPeriod}
                                                </Text>

                                                <Text
                                                    className="text-md"
                                                    numberOfLines={1} // Single line with ellipses
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.rewardDate')}  {item.rewardDate ? moment(item.rewardDate).format('DD/MM/yyyy') : '_'}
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
                                                    {t('lottery.faceValue')}  {item.ticketTypePrice}
                                                </Text>

                                            </HStack>

                                            <HStack className="justify-between" space="md" reversed={false} >
                                                <Box
                                                    className={`border border-border-300 rounded-lg  py-2 px-5 ${item.statusId === 'TICKET_RETURN_COUNTING_2ST_STATUS_NEW'
                                                        ? "bg-primary-500" : item.statusId === 'TICKET_RETURN_COUNTING_2ST_STATUS_DONE' ? "bg-green-600"
                                                            : ""
                                                        }`}
                                                >
                                                    <Text className='text-typography-0'>
                                                        {
                                                            item?.statusId === 'TICKET_RETURN_COUNTING_2ST_STATUS_NEW' ? t('lottery.new') : item?.statusId === 'TICKET_RETURN_COUNTING_2ST_STATUS_DONE' ? t('lottery.done') : ''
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

                            </HStack>
                            <Text className="text-blue-500 text-md" onPress={() => {
                                setParams((prevParams) => ({
                                    ...prevParams,
                                    status: null,
                                    startDate: startOfMonth,
                                    endDate: endOfMonth,
                                    agencyId: null,
                                    zone: null,
                                    ticketPeriodId: null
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
                                inputText={params.startDate ?? ''}
                                onInputChange={function (value: string): void {
                                    params.startDate = value;
                                }}
                            />
                            <CmInput
                                className="flex-1"
                                inputText={params.endDate ?? ''}
                                label={t("lottery.toDate")}
                                type="datepicker"
                                onInputChange={function (value: string): void {
                                    params.endDate = value;
                                }}
                            />

                        </HStack>

                        <HStack className="w-full justify-between gap-5 pb-3">
                            <CmInput className="flex-1" type="select" inputText={params.zone ?? ''} options={zones.map(val => ({
                                label: t(val.name),
                                value: t(val.id)
                            }))} label={t("lottery.region")} onInputChange={function (value: string): void {
                                params.zone = value;
                            }} />
                        </HStack>

                        <VStack className="gap-5">
                            <Divider />
                            <Pressable onPress={() => setShowActionSheetStatus(true)}>
                                <HStack className="w-full justify-between gap-2">
                                    <Text>{t('lottery.status')}</Text>
                                    <HStack className="gap-3">
                                        <Text>{params.status == "TICKET_RETURN_COUNTING_2ST_STATUS_NEW" ? t("lottery.new") : params.status == "TICKET_RETURN_COUNTING_2ST_STATUS_DONE" ? t("lottery.done") : t("lottery.all")}</Text>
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
                                        setShowActionSheetStatus(false)
                                    }}
                                >
                                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                </Pressable>
                                <Text onPress={() => {
                                }} className="text-slate-900 bold" size="xl">{t('lottery.status')}</Text>
                            </HStack>
                        </HStack>
                    </Box>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        params.status = null;

                    }}>
                        <ActionsheetItemText className="text-base text-indigo-600">-- {t('lottery.doNotSelect')} --</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        params.status = 'TICKET_RETURN_COUNTING_2ST_STATUS_NEW';

                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.new')}</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={() => {
                        handleCloseStatus();
                        params.status = 'TICKET_RETURN_COUNTING_2ST_STATUS_DONE';
                    }}>
                        <ActionsheetItemText className="text-base">{t('lottery.done')}</ActionsheetItemText>
                    </ActionsheetItem>
                </ActionsheetContent>
            </Actionsheet>}

        </View>

    );
};

export default TicketReturnCounting2stOrderScreen;