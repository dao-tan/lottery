import {
    HStack,
    Text,
    VStack,
    ScrollView,
    Box,
    RefreshControl,
    View,
} from '@common-ui';
import React, { useCallback, useState } from 'react';
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, Pressable } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { toDotNumberUnit } from "@/src/common/util/util";
import { debounce } from 'lodash';
import CmScannerQrCode from '../../components/system/scanner/scaner';
import { useTicketReturnCounting2stOrder } from '../../hooks/domain/ticket-return-counting-2st-order/useTicketReturnCounting2stOrder';
import { getDefaultDates } from '../../common/time/time';
import { ReturnOrderReportParams, TicketReturnCounting2stOrderDetailRes } from '../../hooks/domain/ticket-return-counting-2st-order/types';
import { Footer } from '@expo/html-elements';
import { useTicketPeriod } from '../../hooks/domain/ticket-period/use-ticket-period';
type GroupedResult = {
    businessAgencyId: string;
    businessAgencyName: string;
    ticketReturnQuantity: number;
    countedQuantity: number;
    surplusQuantity: number;
    missingQuantity: number;
};
const TicketNonConsumedResultReport = () => {
    const { startOfMonth, endOfMonth } = getDefaultDates();

    const [localParams, setLocalParams] = useState<ReturnOrderReportParams>({
        ticketPeriodId: null,
        startDate: startOfMonth,
        endDate: endOfMonth,
    }); const [isScannerOpen, setScannerOpen] = useState(false); // State to toggle camera
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isLoading: isTicketPeriodLoading, isError: isTicketPeriodError, isSuccess: getTicket } = userGetAllTicketPeriod();
    // --------- USE STATES --------- //
    const [textSearch, setTextSearch] = useState<string | null>(null);
    const [refreshing, setRefreshing] = React.useState(false);

    // --------- USE STATES --------- //

    // --------- USE QUERIES, MUTATIONS --------- //
    const { useGetNonConsumedResultReport } = useTicketReturnCounting2stOrder();
    const { data: listOfData, error, isLoading, isError, refetch, isSuccess } = useGetNonConsumedResultReport(
        localParams,
    );
    // --------- USE QUERIES, MUTATIONS --------- //



    // --------- USE CALLBACK --------- //
    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    // --------- USE CALLBACK --------- //

    if (isScannerOpen) {
        return (<CmScannerQrCode isOpen={isScannerOpen} onInputChange={(e) => {
            setTextSearch(e);
        }} onClose={() => setScannerOpen(false)} />)
    }

    const handleSumTotalRewardOrder = () => {
        if (!listOfData || !Array.isArray(listOfData)) {
            return {
                totalRewardOrder: 0,
                totalRealCheck: 0,
                totalRedundant: 0,
                totalLack: 0,
            };
        }
        return listOfData.reduce((totals, item) => {
            totals.totalRewardOrder += item.ticketReturnQuantity || 0;
            totals.totalRealCheck += item.countedQuantity || 0;
            totals.totalRedundant += item.surplusQuantity || 0;
            totals.totalLack += item.missingQuantity || 0;
            return totals;
        }, {
            totalRewardOrder: 0,
            totalRealCheck: 0,
            totalRedundant: 0,
            totalLack: 0,
        })
    }
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.traditionalTicketNonConsumedResultReport')} />
                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        label={t("lottery.ticketPeriod")}
                        type="select"
                        options={ticketPeriods?.map((e) => ({
                            label: e.ticketPeriodId ?? "",
                            value: e.ticketPeriodId ?? "",
                        }))}
                        onInputChange={function (value: string): void {
                            setLocalParams((prev) => ({ ...prev, ticketPeriodId: value }));
                        }}
                    />
                </HStack>
                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        type="datepicker"
                        inputText={localParams.startDate ?? ''}
                        onInputChange={function (value: string): void {
                            setLocalParams((prev) => ({ ...prev, startDate: value }));
                        }}
                    />
                    <CmInput
                        className="flex-1"
                        inputText={localParams.endDate ?? ''}
                        type="datepicker"
                        placeholder={t("lottery.toDate")}
                        onInputChange={function (value: string): void {
                            setLocalParams((prev) => ({ ...prev, endDate: value }));
                        }}
                    />
                </HStack>
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
                    listOfData && <ScrollView refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>
                        <VStack className="gap-5 px-4">
                            {listOfData.map((item, index) => {
                                return (
                                    <VStack key={index} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                        <HStack className="justify-between" space="md" reversed={false}>
                                            <Text
                                                className="text-typography-900 text-md font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >{index + 1}. {item.businessAgencyName}
                                            </Text>
                                        </HStack>

                                        <HStack className="justify-between" space="md" reversed={false}>
                                            <Text
                                                className="text-typography-900 text-md "
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.quantityForRewardOrder')}: {item.ticketReturnQuantity ? toDotNumberUnit(item.ticketReturnQuantity) : '_'}
                                            </Text>
                                        </HStack>



                                        <HStack className="justify-between" space="md" reversed={false}>
                                            <Text
                                                className="text-typography-900 text-md flex-1"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('com.redundant')}: {item.surplusQuantity ? toDotNumberUnit(item.surplusQuantity) : '_'}
                                            </Text>


                                            <Text
                                                className="text-typography-900 text-md flex-1"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.lack')}: {item.missingQuantity ? toDotNumberUnit(item.missingQuantity) : '_'}
                                            </Text>

                                            <Text
                                                className="text-typography-900 text-md flex-1"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.realCheck')}: {item.countedQuantity ? toDotNumberUnit(item.countedQuantity) : '_'}
                                            </Text>
                                        </HStack>

                                    </VStack>
                                );
                            })}
                        </VStack>
                    </ScrollView>
                )
                }
                {
                    (listOfData && isSuccess) && <Footer>
                        <VStack className="border-t border-border-300 rounded-lg px-4 pt-3 pb-0 justify-between gap-3" space="sm">
                            <HStack className="justify-between" space="md" reversed={false}>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.quantityForRewardOrder')}:
                                </Text>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {toDotNumberUnit(handleSumTotalRewardOrder().totalRewardOrder || 0)}
                                </Text>
                            </HStack>
                            <HStack className="justify-between" space="md" reversed={false}>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.realCheck')}:
                                </Text>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {toDotNumberUnit(handleSumTotalRewardOrder().totalRealCheck || 0)}
                                </Text>
                            </HStack>
                            <HStack className="justify-between" space="md" reversed={false}>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.redundant')}:
                                </Text>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {toDotNumberUnit(handleSumTotalRewardOrder().totalRedundant || 0)}
                                </Text>
                            </HStack>
                            <HStack className="justify-between" space="md" reversed={false}>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.lack')}:
                                </Text>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {toDotNumberUnit(handleSumTotalRewardOrder().totalLack || 0)}
                                </Text>
                            </HStack>
                        </VStack>
                    </Footer>
                }
            </VStack>
        </View>
    );
};

export default TicketNonConsumedResultReport;