import { getDefaultDates } from "@/src/common/time/time";
import { VStack, HStack, Text, Button, Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicatorWrapper, ActionsheetDragIndicator, Divider, ButtonText, ActionsheetItem, ActionsheetItemText, Icon } from "@/src/components/ui";
import CmFormInput from "@/src/components/ui/cm-input/cm-form-input";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { ReturnOrderReportParams, TicketReturnCounting2stOrderReportRes } from "@/src/hooks/domain/ticket-return-counting-2nd-order/types";
import { useTicketReturnCounting2ndOrderAgency } from "@/src/hooks/domain/ticket-return-counting-2nd-order/use-ticket-return-counting-2nd-order";
import { RootStackParamList } from "@/src/navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "expo-router";
import { t } from "i18next";
import { Box, FilterIcon, ChevronLeftIcon } from "lucide-react-native";
import React, { useState } from "react";
import { View, Pressable, ActivityIndicator, ScrollView, RefreshControl } from "react-native";
import { number, z } from "zod";

const TicketReturnCounting2ndOrderScreen = () => {
    const { startOfMonth, endOfMonth } = getDefaultDates();
    const [showActionsheet, setShowActionsheet] = useState(false)
    const [showActionsheetStatus, setShowActionsheetStatus] = useState(false)
    const handleClose = () => setShowActionsheet(false);
    const handleCloseStatus = () => setShowActionsheetStatus(false);
    const { useGetReportDetailQuery } = useTicketReturnCounting2ndOrderAgency();
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isSuccess: isGetAllTicketPeriodSuccess, isLoading: isTicketPeriodLoading } = userGetAllTicketPeriod({ ticketPeriodStatusId: "TICKET_PERIOD_STATUS_CONFIRMED" });
    const [localParams, setLocalParams] = useState<ReturnOrderReportParams>({
        ticketPeriodId: null,
        startDate: startOfMonth,
        endDate: endOfMonth,
    });
    const [params, setParams] = useState<ReturnOrderReportParams>({
        ticketPeriodId: null,
        startDate: startOfMonth,
        endDate: endOfMonth,
    });
    const { data: res, error, isLoading, isError, refetch } = useGetReportDetailQuery(
        localParams,
    );
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    type userSchemaDetails = z.infer<typeof userSchema>;
    const userSchema = z.object({
        process: z
            .string()
            .min(1, "Country is required")
            .max(100, "Country must be less than 100 characters"),
    });

    const [refreshing, setRefreshing] = React.useState(false);
    // const debouncedSearch = debounce((text: string) => {
    //     params.textSearch = text;
    //     refetch();
    // }, 300); 

    const handleSearch = async () => {
        await refetch();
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

    

    const calculateTotalCounted = (res: TicketReturnCounting2stOrderReportRes[] | undefined) => {
        if (!res || res.length === 0) {
          return 0;
        }
        return res.reduce((total, item) => total + (item.countedQuantity || 0), 0);
    };

    const totalCounted= calculateTotalCounted(res);


    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.ticketReturnCountingOrderReport')} />

                <VStack space="md" className="items-center w-full px-4">
                    <CmInput
                        isReadOnly={isLoading}
                        className="w-full ios:pb-20 android:pb-10"
                        type="select"
                        placeholder={t("lottery.chooseTicketPeriod")}
                        isRequired={true}
                        onInputChange={function (value: string): void {
                            // localParams.ticketPeriodId = value;
                            setLocalParams((prev) => ({ ...prev, ticketPeriodId: value }));
                            handleSearch();
                        }}
                        options={ticketPeriods?.map((e) => ({
                            label: e.ticketPeriodId.toString(),
                            value: e.ticketPeriodId ?? "",
                        }))}
                    />
                </VStack>
                
                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        placeholder={t("lottery.fromDate")}
                        type="datepicker"
                        inputText={localParams.startDate ?? ''}
                        onInputChange={function (value: string): void {
                            // localParams.startDate = value;
                            setLocalParams((prev) => ({ ...prev, startDate: value }));
                            handleSearch();
                        }}
                    />
                    <CmInput
                        className="flex-1"
                        inputText={localParams.endDate ?? ''}
                        type="datepicker"
                        placeholder={t("lottery.toDate")}
                        onInputChange={function (value: string): void {
                            // localParams.endDate = value;
                            setLocalParams((prev) => ({ ...prev, endDate: value }));
                            handleSearch();
                        }}
                    />
                </HStack>
                

                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError || !res) ? <Refresh onPress={refetch} /> : (
                    <ScrollView refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>
                        <VStack className="gap-5 px-4">
                            {res.map((item, index) => {
                                return (
                                    <Pressable key={index}>
                                        <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                            <Text
                                                className="text-md"
                                                numberOfLines={1} // Single line with ellipses
                                                ellipsizeMode="tail"
                                            >
                                                {item.agencyName}
                                            </Text>
                                            <HStack className="items-center">
                                                <Text className="text-md">
                                                    {t('lottery.ticketCounter')}:
                                                </Text>
                                                <Text
                                                    className="text-typography-900 text-base font-medium text-wrap"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {item.performName}
                                                </Text>
                                            </HStack>
                                            
                                            <HStack className="justify-between" space="md" reversed={false} >
                                                {/* <Box className={`border border-border-300 rounded-lg  py-2 px-5 ${item.statusId === 'TICKET_REWARD_ORDER_STATUS_NEW'
                                                        ? "bg-primary-500" : item.statusId === 'TICKET_REWARD_ORDER_STATUS_APPROVED' ? "bg-cyan-700" : item.statusId === 'TICKET_REWARD_ORDER_STATUS_DONE' ? "bg-green-600"
                                                            : ""
                                                        }`}
                                                >
                                                    <Text className='text-typography-0'>
                                                        {item.statusName ?? '_'}
                                                    </Text>
                                                </Box> */}
                                                <Text className="text-md text-black font-medium">
                                                {t('lottery.ticketActualCountedAmount')}:  {new Intl.NumberFormat('de-DE').format(item.countedQuantity ?? 0)}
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
            <HStack className="justify-between items-center px-4" space="md" reversed={false} >
                <Text className="text-md text-black font-medium">
                {t('lottery.ticketActualCountedAmount')}:  {new Intl.NumberFormat('de-DE').format(totalCounted ?? 0)}
                </Text>
            </HStack>
            </VStack>
            {/* <Fab
                size="lg"
                className="bg-primary-600 hover:bg-primary-700 active:bg-primary-800"
                placement="bottom right"
                onPress={navigate}
            >
                <FabIcon onPress={navigate} as={AddIcon} className="h-4 w-4" />
            </Fab> */}



        </View>

    );

};



export default TicketReturnCounting2ndOrderScreen;