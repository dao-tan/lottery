import { HStack,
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
    ChevronRightIcon, } from '@common-ui';
import React, {useState} from 'react';
import {
    useTicketReturnCountingScreen
} from "@/src/hooks/domain/return-ticket-counting-screen/useTicketReturnCountingScreen";
import MobileHeader from "@/src/components/ui/header/header";
import {t} from "i18next";
import {ActivityIndicator, Pressable} from "react-native";
import {FilterIcon, QrCodeIcon} from "lucide-react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import moment from "moment";
import {toDotNumberUnit} from "@/src/common/util/util";

const ReturnTicketCountingScreenAccounting = () => {

    // --------- USE STATES --------- //
    const [textSearch, setTextSearch] = useState<string | null>(null);
    const [refreshing, setRefreshing] = React.useState(false);

    // --------- USE STATES --------- //

    // --------- USE QUERIES, MUTATIONS --------- //
    const { useGetReportDetails } = useTicketReturnCountingScreen();
    const { data: listOfData, error, isLoading, isError, refetch } = useGetReportDetails(
        {codeNumber: textSearch},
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


    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                    space="xl">
                <Box className="md:hidden">
                    <MobileHeader title={t('lottery.returnTicketCountingScreenAccounting')} rightComponent={
                        <Pressable onPress={null}>
                            <Icon as={FilterIcon} className="text-blue-500" size='xl' />
                        </Pressable>
                    } />

                </Box>
                <HStack space="md" className="items-center w-full px-4">
                    <Input className="text-center md:hidden border-border-100 flex-1">
                        <InputField size="xl"
                                    placeholder={t("placeholder.enterEncodedBallotCountForCounting")}
                                    defaultValue={''}
                                    onChangeText={(e) => {
                                    }}
                        />
                        <InputSlot className="pr-3">
                            <Pressable onPress={null}>
                                <Icon as={QrCodeIcon} size="md" className="text-gray-500" />
                            </Pressable>
                        </InputSlot>
                    </Input>
                </HStack>

                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError || !listOfData.length) ? <Refresh onPress={refetch} /> : (
                    <ScrollView refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>
                        <VStack className="gap-5 px-4">
                            {listOfData.map((item, index) => {
                                return (
                                    <Pressable key={index} onPress={null}>
                                        <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                            <HStack className="justify-between" space="md" reversed={true}>
                                                <Box
                                                    // className="border border-border-300 rounded-lg bg-primary-500 py-2 px-5"
                                                    className={`border border-border-300 rounded-lg py-2 px-5 ${item.statusId === 'CODE_NUMBER_STATUS_NEW'
                                                        ? "bg-primary-500" : item.statusId === 'CODE_NUMBER_STATUS_APPROVED' ? "bg-green-500" : item.statusId === 'CODE_NUMBER_STATUS_REJECTED' ? "bg-red-600"
                                                            : ""
                                                    }`}
                                                >
                                                    <Text
                                                        className="text-md text-white"
                                                        numberOfLines={1} // Single line with ellipses
                                                        ellipsizeMode="tail"
                                                    >
                                                        { t(item.statusName) }
                                                    </Text>
                                                </Box>
                                            </HStack>

                                            <HStack className="justify-between" space="md" reversed={false}>
                                                <Text
                                                    className="text-typography-900 text-lg font-medium"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.codeNumber')}: {item.codeNumber}
                                                </Text>
                                            </HStack>

                                            <HStack className="justify-between" space="md" reversed={false}>
                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('com.performer')}: {item.performFullName}
                                                </Text>
                                            </HStack>

                                            <HStack className="justify-between" space="md" reversed={false}>
                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('com.performDate')}: {item.performDate ? moment(item.performDate).format('DD/MM/YYYY HH:mm') : '_'}
                                                </Text>
                                            </HStack>

                                            <HStack className="justify-between" space="md" reversed={false}>
                                                <Text
                                                    className="text-typography-900 text-lg font-semibold"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.quantityForRewardOrder')}: {toDotNumberUnit(item.ticketReturnQuantity)}
                                                </Text>
                                            </HStack>

                                            <HStack className="justify-between" space="md" reversed={false}>
                                                <Text
                                                    className="text-typography-900 text-lg text-green-500 font-semibold"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.actualQuantity*')}: {toDotNumberUnit(item.countedQuantity)}
                                                </Text>
                                            </HStack>

                                            <HStack className="justify-between" space="md" reversed={false}>
                                                <Text
                                                    className="text-typography-900 text-lg font-semibold"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('com.redundant')}: {item.surplusQuantity ? toDotNumberUnit(item.surplusQuantity) : '_'}
                                                </Text>


                                                <Text
                                                    className="text-typography-900 text-lg font-semibold"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('lottery.lack')}: {item.missingQuantity ? toDotNumberUnit(item.missingQuantity) : '_'}
                                                </Text>

                                                <Box></Box>
                                            </HStack>

                                            <HStack className="justify-between" space="md" reversed={true}>


                                                <Box
                                                    // className="border border-border-300 rounded-lg bg-primary-500 py-2 px-5"
                                                    className={`border border-border-300 rounded-lg py-2 px-5`}
                                                >
                                                    <Text
                                                        className="text-typography-900 text-lg font-semibold"
                                                        numberOfLines={2} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {t('com.countingTime')}: {item.currentTime == -1 ? '3' : item.currentTime}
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
            <Fab
                size="lg"
                className="bg-primary-600 hover:bg-primary-700 active:bg-primary-800"
                placement="bottom right"
                onPress={null}
            >
                <FabIcon onPress={null} as={AddIcon} className="h-4 w-4" />
            </Fab>
        </View>
    );
};

export default ReturnTicketCountingScreenAccounting;