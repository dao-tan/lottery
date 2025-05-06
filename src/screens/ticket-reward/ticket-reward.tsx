import React, { useCallback, useEffect, useState } from 'react';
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
import { t, use } from "i18next";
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
import { useTicketPeriod } from '../../hooks/domain/ticket-period/use-ticket-period';
import CmInput from '../../components/ui/cm-input/cm-input';
import { RotatingLogoLoading } from '../../components/ui/rotating-logo-loading/rotating-logo-loading';
import { TicketPeriodRes } from '../../hooks/domain/ticket-return-order-agency/types';

const TicketRewardScreen = () => {
    // get use current user

    // use query & mutation
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: res, isLoading, isError, refetch, isSuccess } = userGetAllTicketPeriod();

    // use mutation


    // use state
    const [refreshing, setRefreshing] = useState(false);
    const [isScannerOpen, setScannerOpen] = useState(false); // State to toggle camera
    const [idSelected, setIdSelected] = useState<string>();
    const [isProcessing, setIsProcessing] = useState<boolean>(false);
    const [ticketPeriodId, setTicketPeriodId] = useState<string>(null);
    const [ticketReward, setTicketReward] = useState<TicketPeriodRes>(null);


    // on Refresh
    const onRefresh = useCallback(() => {
        setRefreshing(true);

        const getData = async () => {
            await refetch();
            setRefreshing(false);
        }

        getData();
    }, []);

    if (isScannerOpen) {
        return (<CmScannerQrCode isOpen={isScannerOpen} onInputChange={(e) => {


        }} onClose={() => setScannerOpen(false)} />)
    }
    useEffect(() => {
        if (res && isSuccess) {
            const now = moment();
            const closestTicketPeriod = res.reduce((prev, curr) => {
                return Math.abs(moment(curr.rewardDate).diff(now)) < Math.abs(moment(prev.rewardDate).diff(now))
                    ? curr
                    : prev;
            });
            setTicketPeriodId(closestTicketPeriod.ticketPeriodId);
            setTicketReward(closestTicketPeriod);
        }
    }, [isSuccess, res])
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <Box className="">
                    <MobileHeader title={t('lottery.prizeOpeningResults')} />
                </Box>
                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        label={t("lottery.ticketPeriod")}
                        type="select"
                        onInputChange={function (value: string): void {
                            setTicketPeriodId(value);
                        }}
                        inputText={ticketPeriodId}
                        options={res?.map((e) => ({
                            label: e.ticketPeriodId ?? '',
                            value: e.ticketPeriodId ?? "",
                        }))} />
                </HStack>

                {isLoading ? <RotatingLogoLoading /> : (isError) ?
                    <Refresh onPress={refetch} /> : (
                        <ScrollView className="px-4" refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                        }>
                            <HStack className="gap-5 justify-between">
                                <Text className="font-semibold uppercase text-black">{t('lottery.prize')}</Text>
                                <Text className="font-semibold uppercase  text-black">{t('lottery.result')}</Text>
                            </HStack>
                            {
                                ticketReward?.ticketPeriodRewards.map((item) => {
                                    return (
                                        <VStack
                                            key={item.ticketPeriodRewardId}>
                                            <VStack className="gap-5 justify-between">
                                                {
                                                    item.ticketPeriodRewardDetails.filter((e) => e.rewardTypeId).map((itemDetail) => {
                                                        return (
                                                            <HStack key={itemDetail.ticketPeriodRewardDetailId} className="gap-5">
                                                                <Text className="font-semibold uppercase text-black">{itemDetail.rewardTypeId}</Text>
                                                                {
                                                                    itemDetail.values.map((itemValue) => {
                                                                        return (
                                                                            <HStack key={itemValue} className="gap-5">
                                                                                <Text className="font-semibold uppercase text-black">{itemValue}</Text>
                                                                            </HStack>
                                                                        )
                                                                    })
                                                                }

                                                            </HStack>
                                                        )
                                                    }
                                                    )
                                                }
                                            </VStack>
                                        </VStack>
                                    )
                                })
                            }
                        </ScrollView>
                    )
                }
            </VStack>

        </View>
    );
};

export default TicketRewardScreen;