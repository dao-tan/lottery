import React, { useCallback, useState } from 'react';
import {
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogBody,
    AlertDialogContent,
    AlertDialogFooter,
    AlertDialogHeader,
    Box,
    Button,
    ButtonIcon,
    ButtonText,
    Heading,
    HStack,
    Icon,
    Input,
    InputField,
    InputSlot,
    PlayIcon,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    View,
    VStack,
} from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { QrCodeIcon } from "lucide-react-native";
import { ActivityIndicator } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmScannerQrCode from "@/src/components/system/scanner/scaner";
import { debounce } from "lodash";
import { Paths } from "@/src/navigation/paths";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "@/src/navigation/types";
import { TicketRewardedWorkOrderDetailItemPerformReq } from "@/src/hooks/domain/ticket-reward-counting-screen/types";
import moment from "moment";
import { useUser } from "@/src/hooks";
import {
    useTicketRewardCountingScreen
} from "@/src/hooks/domain/ticket-reward-counting-screen/useTicketRewardCountingScreen";

const TicketRewardCountingScreen = () => {
    // get use current user
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes, } = useGetCurrentUserQuery();

    // use params
    const [params, setParams] = useState<{ rewardOrderId?: string | null; isDone?: boolean }>({
        rewardOrderId: null,
        isDone: false
    });


    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

    // use query & mutation
    const { useGetTicketCountingScreenByCurrentUserQuery, usePerformCountingMutation } = useTicketRewardCountingScreen();
    const { data: res, isLoading, isError, refetch } = useGetTicketCountingScreenByCurrentUserQuery(params);

    // use mutation
    const { mutateAsync: performCountingAsync, isSuccess: isPerformCountingSuccess } = usePerformCountingMutation();


    // use state
    const [refreshing, setRefreshing] = useState(false);
    const [isScannerOpen, setScannerOpen] = useState(false); // State to toggle camera
    const [idSelected, setIdSelected] = useState<string>();
    const [isProcessing, setIsProcessing] = useState<boolean>(false);


    // on Refresh
    const onRefresh = useCallback(() => {
        setRefreshing(true);

        const getData = async () => {
            await refetch();
            setRefreshing(false);
        }

        getData();
    }, []);


    // On Press text search and debounce
    const onPressTextSearch = (text: string) => {
        debouncedSearch(text);
    }

    const debouncedSearch = debounce((text: string) => {
        setParams({
            ...params,
            rewardOrderId: text
        })
    }, 500)


    const perform = (id: string) => {
        const element = res?.find(t => t.ticketRewardedWorkOrderDetailId === id);

        if (!element) {
            return;
        }

        if (!element.performerId) {
            setIdSelected(id);
            return;
        }

        navigate(id);
    }


    const confirmed = async (id: string) => {
        setIsProcessing(true);
        const element = res?.find(t => t.ticketRewardedWorkOrderDetailId === id);

        const performReq: TicketRewardedWorkOrderDetailItemPerformReq = {
            ticketRewardedWorkOrderDetailId: element.ticketRewardedWorkOrderDetailId,
            performerId: userRes.user.id,
            performDate: moment().toISOString()
        };
        await performCountingAsync({
            id: performReq.ticketRewardedWorkOrderDetailId,
            body: performReq
        });
        setIsProcessing(false);
        setIdSelected(undefined);
        navigate(id);

    }

    const navigate = (id: string) => {
        navigation.navigate(Paths.EditTicketRewardCountingDetailScreen, { id });
    };

    if (isScannerOpen) {
        return (<CmScannerQrCode isOpen={isScannerOpen} onInputChange={(e) => {

            setParams(prevState => ({
                ...prevState,
                rewardOrderId: e
            }))
            onPressTextSearch(e);
        }} onClose={() => setScannerOpen(false)} />)
    }

    const handleClose = () => {
        setIdSelected(undefined);
    }

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <Box className="">
                    <MobileHeader title={t('lottery.ticketRewardCountingScreen')} />
                </Box>
                <HStack space="md" className="items-center w-full px-4">
                    <Input size="xl"
                        className="text-center border-border-100"
                        style={{ flex: 3 }}
                    >
                        <InputField
                            placeholder={t("lottery.scanQrCodeOrEnterStatementCodeToSearch")}
                            defaultValue={params.rewardOrderId}
                            onChangeText={onPressTextSearch}
                        />
                        <InputSlot className="pr-3">
                            <Pressable onPress={() => setScannerOpen(true)}>
                                <Icon as={QrCodeIcon} size="md" className="text-gray-500" />
                            </Pressable>
                        </InputSlot>
                    </Input>
                </HStack>

                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ?
                    <Refresh onPress={refetch} /> : (
                        <ScrollView className="px-4" refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                        }>
                            <VStack className="gap-5">
                                {res?.map((item, index) => (
                                    <VStack key={index}
                                        className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3"
                                        space="sm">
                                        <Text
                                            className="text-typography-900 text-base font-medium"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {item.agencyName}
                                        </Text>

                                        <Text
                                            className="text-typography-900 text-base font-medium"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.listOfWinningTickets')} <Text
                                                className='text-typography-600'>#{item.ticketRewardedOrderId}</Text>
                                        </Text>

                                        <Text
                                            className="text-typography-900 text-base font-medium"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.ticketRewardWorkOrder')} <Text
                                                className='text-typography-600'>#{item.ticketRewardedWorkOrderId}</Text>
                                        </Text>

                                        <Text
                                            className="text-typography-900 text-base font-medium"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('com.amountReceived')}: <Text
                                                className='text-typography-900' key={index}>{item.receivedQuantity == null ? '0' : Intl.NumberFormat('vi-VN').format(item.receivedQuantity)}</Text>
                                        </Text>

                                        <Text
                                            className="text-typography-900 text-base font-medium"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('com.amountHasChecked*')}: <Text
                                                className='text-green-600' key={index}>{item.totalTicketQuantity == null ? '0' : Intl.NumberFormat('vi-VN').format(item.totalTicketQuantity)}</Text>
                                        </Text>
                                        <Text key={index} className="text-md text-black font-medium">
                                            {t('com.redundant')}: <Text
                                                className='text-blue-600' key={index}>{item.performerId == null ? '_' : Intl.NumberFormat('vi-VN').format(item.spareTicketCount)}</Text>
                                        </Text>

                                        <Text className="text-md text-black font-medium">
                                            {t('com.lack')}: <Text
                                                className='text-red-600' key={index}>{item.performerId == null ? '_' : Intl.NumberFormat('vi-VN').format(item.missingTicketCount)}</Text>
                                        </Text>

                                        <Text className="text-md text-black font-medium">
                                            {t('com.technicalError')}: <Text
                                                className='text-yellow-600' key={index}>{item.performerId == null ? '_' : Intl.NumberFormat('vi-VN').format(item.defectiveQuantity ?? 0)}</Text>
                                        </Text>

                                        <HStack className="justify-between" space="md" reversed={false}>
                                            <Text className="text-md text-black font-medium">
                                                {t('lottery.region')}: {item.zoneName}
                                            </Text>
                                        </HStack>

                                        <Button
                                            className="bg-primary"
                                            size="md"
                                            variant="solid"
                                            onPress={() => perform(item.ticketRewardedWorkOrderDetailId)}
                                        >
                                            <ButtonIcon as={PlayIcon} variant="solid"
                                                className="text-white" />

                                            <ButtonText className="ml-2.5">
                                                {
                                                    t('com.perform')
                                                }
                                            </ButtonText>

                                            {/*{!item.performerId ? (<ButtonIcon as={PlayIcon} variant="solid"*/}
                                            {/*    className="text-white" />) : (*/}
                                            {/*    <ButtonIcon as={PauseIcon} variant="solid"*/}
                                            {/*        className="text-white" />)}*/}

                                            {/*<ButtonText className="ml-2.5">*/}
                                            {/*    {*/}
                                            {/*        !item.performerId ? t('com.perform') : t('lottery.continuePerforming')*/}


                                            {/*    }*/}
                                            {/*</ButtonText>*/}
                                        </Button>
                                    </VStack>

                                ))}
                            </VStack>


                        </ScrollView>
                    )
                }
            </VStack>

            {/*{<CustomAlertDialog*/}
            {/*    isOpen={!!idSelected}*/}
            {/*    onClose={handleClose}*/}
            {/*    title={t('lottery.confirmedPerformTicketRewardCounting')}*/}
            {/*    description={t('lottery.doYouWantPerformTicketRewardCounting', {id: idSelected})}*/}
            {/*    confirmText={t('lottery.confirm')}*/}
            {/*    cancelText={t('lottery.cancel')}*/}
            {/*    onCancel={handleClose}*/}
            {/*    onConfirm={() => confirmed(idSelected)}*/}
            {/*    isLoading={isProcessing}*/}
            {/*/>}*/}
            <AlertDialog isOpen={!!idSelected} onClose={handleClose} size="sm">
                <AlertDialogBackdrop />
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <Heading size="md" className="font-semibold">
                            {t('lottery.confirmedPerformTicketRewardCounting')}
                        </Heading>
                    </AlertDialogHeader>
                    <AlertDialogBody className="mt-3 mb-4">
                        <Text size="sm">{t('lottery.doYouWantPerformTicketRewardCounting', { id: idSelected })}</Text>
                    </AlertDialogBody>
                    <AlertDialogFooter>
                        <Button variant="outline" action="secondary" onPress={handleClose} size="sm">
                            <ButtonText>{t('lottery.cancel')}</ButtonText>
                        </Button>
                        <Button size="lg" onPress={() => confirmed(idSelected)}>
                            {!isProcessing ?
                                <ButtonText>{t('lottery.confirm')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}

                        </Button>

                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </View>
    );
};

export default TicketRewardCountingScreen;