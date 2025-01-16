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
    Center,
} from '@common-ui';
import React, { useCallback, useEffect, useState } from 'react';
import {
    useTicketReturnCountingScreen
} from "@/src/hooks/domain/return-ticket-counting-screen/useTicketReturnCountingScreen";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, Pressable } from "react-native";
import { FilterIcon, QrCodeIcon } from "lucide-react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import moment from "moment";
import { toDotNumberUnit } from "@/src/common/util/util";
import { debounce } from 'lodash';
import CmScannerQrCode from '../../components/system/scanner/scaner';
import { useTicketReturnCounting2stOrder } from '../../hooks/domain/ticket-return-counting-2st-order/useTicketReturnCounting2stOrder';
import { getDefaultDates } from '../../common/time/time';
import { TicketReturnCounting2stOrderDetailRes } from '../../hooks/domain/ticket-return-counting-2st-order/types';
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
    const [ticketPeriod, setTicketPeriod] = useState<string | null>(); // State to toggle camera
    const [isScannerOpen, setScannerOpen] = useState(false); // State to toggle camera
    const { startOfMonth, endOfMonth } = getDefaultDates();
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isLoading: isTicketPeriodLoading, isError: isTicketPeriodError, isSuccess: getTicket } = userGetAllTicketPeriod();
    // --------- USE STATES --------- //
    const [textSearch, setTextSearch] = useState<string | null>(null);
    const [refreshing, setRefreshing] = React.useState(false);

    // --------- USE STATES --------- //

    // --------- USE QUERIES, MUTATIONS --------- //
    const { useGetNonConsumedResultReport } = useTicketReturnCounting2stOrder();
    const { data: listOfData, error, isLoading, isError, refetch, isSuccess } = useGetNonConsumedResultReport(
        { startDate: null, endDate: null, ticketPeriodId: ticketPeriod },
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
    const debouncedSetTextSearch = useCallback(
        debounce((value) => {
            setTextSearch(value);
        }, 300), // 300ms debounce
        []
    );
    if (isScannerOpen) {
        return (<CmScannerQrCode isOpen={isScannerOpen} onInputChange={(e) => {
            setTextSearch(e);
        }} onClose={() => setScannerOpen(false)} />)
    }

    const groupByPackageCode = (
        data: TicketReturnCounting2stOrderDetailRes[]
    ): GroupedResult[] => {
        // Group data by businessAgencyId
        const groupedData: { [key: string]: TicketReturnCounting2stOrderDetailRes[] } =
            data.reduce((acc, item) => {
                if (!acc[item.businessAgencyId]) {
                    acc[item.businessAgencyId] = [];
                }
                acc[item.businessAgencyId].push(item);
                return acc;
            }, {} as { [key: string]: TicketReturnCounting2stOrderDetailRes[] });

        // Transform grouped data into an array with aggregated values
        const result: GroupedResult[] = Object.keys(groupedData).map((key) => {
            const group = groupedData[key];
            return {
                businessAgencyId: key,
                businessAgencyName: group[0]?.businessAgencyName ?? '',
                ticketReturnQuantity: group.reduce(
                    (sum, item) => sum + item.ticketReturnQuantity,
                    0
                ),
                countedQuantity: group.reduce((sum, item) => sum + item.countedQuantity, 0),
                surplusQuantity: group.reduce((sum, item) => sum + item.surplusQuantity, 0),
                missingQuantity: group.reduce((sum, item) => sum + item.missingQuantity, 0),
            };
        });

        return result;
    };
    // useEffect(() => {
    //     if (isSuccess && listOfData) {
    //         groupByPackageCode([...listOfData!]);
    //     }
    // }, [listOfData, isSuccess])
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
    const [showActionsheet, setShowActionsheet] = useState(false)

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <Box className="md:hidden px-3">
                    <MobileHeader title={t('lottery.traditionalTicketNonConsumedResultReport')} />

                </Box>
                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        label={t("lottery.ticketPeriod")}
                        type="select"
                        options={ticketPeriods?.map((e) => ({
                            label: e.ticketPeriodId ?? '',
                            value: e.ticketPeriodId ?? "",
                        }))}
                        onInputChange={function (value: string): void {
                            setTicketPeriod(value);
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
                                    <Pressable key={index} onPress={null}>
                                        <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">


                                            <HStack className="justify-between" space="md" reversed={false}>
                                                <Text
                                                    className="text-typography-900 text-md font-medium"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.agency')}: {item.businessAgencyName}
                                                </Text>
                                            </HStack>

                                            <HStack className="justify-between" space="md" reversed={false}>
                                                <Text
                                                    className="text-typography-900 text-md font-semibold"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.quantityForRewardOrder')}: {toDotNumberUnit(item.ticketReturnQuantity)}
                                                </Text>
                                            </HStack>

                                            <HStack className="justify-between" space="md" reversed={false}>
                                                <Text
                                                    className="text-typography-900 text-md font-semibold"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.realCheck')}: {toDotNumberUnit(item.countedQuantity)}
                                                </Text>
                                            </HStack>

                                            <HStack className="justify-between" space="md" reversed={false}>
                                                <Text
                                                    className="text-typography-900 text-md font-semibold"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('com.redundant')}: {item.surplusQuantity ? toDotNumberUnit(item.surplusQuantity) : '_'}
                                                </Text>


                                                <Text
                                                    className="text-typography-900 text-md font-semibold"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.lack')}: {item.missingQuantity ? toDotNumberUnit(item.missingQuantity) : '_'}
                                                </Text>

                                                <Box></Box>
                                            </HStack>

                                        </VStack>
                                    </Pressable>
                                );
                            })}
                        </VStack>
                    </ScrollView>
                )
                }
                <Footer>
                    <View className="p-4  bg-white border-t border-border-300">
                        {
                            <VStack className='gap-3'>
                                <HStack className="justify-between" space="md" reversed={false}>
                                    <Text
                                        className="text-typography-900 text-md font-semibold"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('lottery.quantityForRewardOrder')}:
                                    </Text>
                                    <Text
                                        className="text-typography-900 text-md font-semibold"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {toDotNumberUnit(handleSumTotalRewardOrder().totalRewardOrder || 0)}
                                    </Text>
                                </HStack>
                                <HStack className="justify-between" space="md" reversed={false}>
                                    <Text
                                        className="text-typography-900 text-md font-semibold"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('lottery.realCheck')}:
                                    </Text>
                                    <Text
                                        className="text-typography-900 text-md font-semibold"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {toDotNumberUnit(handleSumTotalRewardOrder().totalRealCheck || 0)}
                                    </Text>
                                </HStack>
                                <HStack className="justify-between" space="md" reversed={false}>
                                    <Text
                                        className="text-typography-900 text-md font-semibold"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('lottery.redundant')}:
                                    </Text>
                                    <Text
                                        className="text-typography-900 text-md font-semibold"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {toDotNumberUnit(handleSumTotalRewardOrder().totalRedundant || 0)}
                                    </Text>
                                </HStack>
                                <HStack className="justify-between" space="md" reversed={false}>
                                    <Text
                                        className="text-typography-900 text-md font-semibold"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('lottery.lack')}:
                                    </Text>
                                    <Text
                                        className="text-typography-900 text-md font-semibold"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {toDotNumberUnit(handleSumTotalRewardOrder().totalLack || 0)}
                                    </Text>
                                </HStack>
                            </VStack>

                        }</View>
                </Footer>
            </VStack>
        </View>
        // <View className="h-full w-full bg-background-0">
        //     <VStack className="pb-2 self-center mb-2 md:mb-2"
        //         space="xl">
        //         <Box className="md:hidden">
        //             <MobileHeader title={t('lottery.ticketRewardOrder')} rightComponent={
        //                 <Pressable onPress={() => setShowActionsheet(true)
        //                 }>
        //                     <Icon as={FilterIcon} className="text-blue-500" size='xl' />
        //                 </Pressable>
        //             } />

        //         </Box>


        //         {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
        //             <ScrollView refreshControl={
        //                 <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        //             }>
        //                 <VStack className="gap-5 px-4">
        //                     {listOfData.map((item, index) => {
        //                         return (
        //                             <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
        //                                 <Text
        //                                     className="text-typography-900 text-base font-medium"
        //                                     numberOfLines={2} // Limit to 2 lines
        //                                     ellipsizeMode="tail" // Add "..." at the end if truncated
        //                                 >
        //                                     {t('lottery.agency')}: {item.businessAgencyName}
        //                                 </Text>
        //                                 <Text
        //                                     className="text-md"
        //                                     numberOfLines={1} // Single line with ellipses
        //                                     ellipsizeMode="tail"
        //                                 >
        //                                     {t('lottery.quantityForRewardOrder')}: {toDotNumberUnit(item.ticketReturnQuantity)}
        //                                 </Text>
        //                                 <Text
        //                                     className="text-md"
        //                                     numberOfLines={1} // Single line with ellipses
        //                                     ellipsizeMode="tail"
        //                                 >
        //                                     {t('lottery.realCheck')}: {toDotNumberUnit(item.countedQuantity)}
        //                                 </Text>
        //                                 <Text
        //                                     className="text-md"
        //                                     numberOfLines={1} // Single line with ellipses
        //                                     ellipsizeMode="tail"
        //                                 >
        //                                     {t('com.redundant')}: {item.surplusQuantity ? toDotNumberUnit(item.surplusQuantity) : '_'}
        //                                 </Text>
        //                                 <Text
        //                                     className="text-md"
        //                                     numberOfLines={1} // Single line with ellipses
        //                                     ellipsizeMode="tail"
        //                                 >
        //                                     {t('lottery.lack')}: {item.missingQuantity ? toDotNumberUnit(item.missingQuantity) : '_'}
        //                                 </Text>
        //                             </VStack>
        //                         );
        //                     })}
        //                 </VStack>

        //             </ScrollView>
        //         )
        //         }
        //     </VStack>
        //     {showActionsheet && <Actionsheet isOpen={showActionsheet} onClose={() => setShowActionsheet(false)}>
        //         <ActionsheetBackdrop />
        //         <ActionsheetContent className="w-full ios:pb-20 android:pb-10">
        //             <ActionsheetDragIndicatorWrapper>
        //                 <ActionsheetDragIndicator />
        //             </ActionsheetDragIndicatorWrapper>
        //             <Box className="md:hidden w-full">
        //                 <HStack
        //                     className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between"
        //                     space="md"
        //                 >
        //                     <HStack className="items-center" space="xl">
        //                         <Pressable
        //                             onPress={() => {

        //                                 setShowActionsheet(false)
        //                             }}
        //                         >
        //                             <Icon as={ChevronLeftIcon} className="text-slate-900" />
        //                         </Pressable>
        //                         <Text onPress={() => {

        //                         }} className="text-slate-900 bold" size="xl">{t('lottery.winningPrize')}</Text>
        //                     </HStack>
        //                     <Text onPress={() => {

        //                     }}>{t("lottery.reset")}</Text>
        //                 </HStack>
        //             </Box>


        //             <Button
        //                 className="w-full mx-10 mt-10  bg-blue-600"
        //                 size="md"
        //                 variant="solid"
        //             >
        //                 <ButtonText>{t('lottery.choose')}</ButtonText>
        //             </Button>
        //         </ActionsheetContent>
        //     </Actionsheet>}


        // </View>
    );
};

export default TicketNonConsumedResultReport;