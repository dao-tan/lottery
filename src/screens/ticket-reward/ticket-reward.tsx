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
    Divider,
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
import { Divide, QrCodeIcon } from "lucide-react-native";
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
    const [ticketReward, setTicketReward] = useState<TicketPeriodRes>(null);
    const rewardOrder = {
        'REWARD_TYPE_8': {
            label: 'Giải tám', order: 1
        },
        'REWARD_TYPE_7': { label: 'Giải bảy', order: 2 },
        'REWARD_TYPE_6': { label: 'Giải sáu', order: 3 },
        'REWARD_TYPE_5': { label: 'Giải năm', order: 4 },
        'REWARD_TYPE_4': { label: 'Giải tư', order: 5 },
        'REWARD_TYPE_3': { label: 'Giải ba', order: 6 },
        'REWARD_TYPE_2': { label: 'Giải nhì', order: 7 },
        'REWARD_TYPE_1': { label: 'Giải nhất', order: 8 },
        'REWARD_TYPE_DB': { label: 'Giải Đặc Biệt', order: 9 }
    };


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
            setTicketReward(closestTicketPeriod);
        }
    }, [isSuccess, res])
    const handleTicketReward = (id: string) => {
        const selectedTicketPeriod = res.find((item) => item.ticketPeriodId === id);
        if (selectedTicketPeriod) {
            setTicketReward(selectedTicketPeriod);
        }
    }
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
                            handleTicketReward(value);
                        }}
                        inputText={ticketReward?.ticketPeriodId ?? ''}
                        options={res?.map((e) => ({
                            label: e.ticketPeriodId ?? '',
                            value: e.ticketPeriodId ?? "",
                        }))} />
                </HStack>
                <HStack space="md" className="px-4 justify-between">
                    <Text className="text-black-500 text-md">
                        {t('lottery.ticketPeriodId')}
                    </Text>
                    <Text className="text-black-500 text-md">
                        {t('lottery.rewardDate')}
                    </Text>
                </HStack>
                <HStack space="md" className=" px-4 justify-between">
                    <Text className="text-black-500 text-md">
                        {ticketReward?.createDate ? ` ${moment(ticketReward?.rewardDate).format('DD/MM/YYYY')}` : ''}
                    </Text>
                    <Text className="text-black-500 text-md">
                        {ticketReward?.createDate ? ` ${moment(ticketReward?.rewardDate).format('DD/MM/YYYY')}` : ''}
                    </Text>
                </HStack>

                {isLoading ? <RotatingLogoLoading /> : (isError) ?
                    <Refresh onPress={refetch} /> : (
                        <ScrollView className="px-4" refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                        } showsVerticalScrollIndicator={false}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12, paddingTop: 16 }}>
                                {/* Tiêu đề: Giải thưởng */}
                                <Text
                                    style={{
                                        fontWeight: 'bold',
                                        textTransform: 'uppercase',
                                        marginRight: 8,
                                        minWidth: 100,
                                    }}
                                >
                                    {t('lottery.prize')}
                                </Text>
                                <Text
                                    style={{
                                        fontWeight: 'bold',
                                        textTransform: 'uppercase',
                                        color: 'black',
                                        flex: 1,
                                    }}
                                >
                                    {t('lottery.result')}
                                </Text>
                            </View>
                            {
                                ticketReward?.ticketPeriodRewards.map((item, index) => {
                                    return (
                                        <VStack key={index} className="gap-5">
                                            {
                                                Object.entries(rewardOrder)
                                                    .filter(([rewardTypeId]) => rewardTypeId !== 'REWARD_TYPE_KK' && rewardTypeId !== 'REWARD_TYPE_PDB')
                                                    .sort((a, b) => (a[1].order ?? 0) - (b[1].order ?? 0))
                                                    .map(([rewardTypeId, rewardMeta], detailIndex, arr) => {
                                                        const itemDetail = item.ticketPeriodRewardDetails.find(d => d.rewardTypeId === rewardTypeId);

                                                        const values = itemDetail?.values || []; // có thể là mảng rỗng
                                                        const isRed = rewardTypeId === 'REWARD_TYPE_8' || rewardTypeId === 'REWARD_TYPE_DB';

                                                        return (
                                                            <View key={rewardTypeId}>
                                                                <View
                                                                    style={{
                                                                        flexDirection: 'row',
                                                                        flexWrap: 'wrap',
                                                                        marginBottom: 12,
                                                                    }}
                                                                >
                                                                    <Text
                                                                        style={{
                                                                            marginRight: 8,
                                                                            minWidth: 100,
                                                                        }}
                                                                        className='text-indigo-600 text-xl font-medium'
                                                                    >
                                                                        {rewardMeta.label}
                                                                    </Text>

                                                                    {/* Kết quả */}
                                                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', flex: 1 }}>
                                                                        {
                                                                            values.length > 0 ? (
                                                                                values.map((itemValue, idx) => (
                                                                                    <View
                                                                                        key={idx}
                                                                                        style={{
                                                                                            paddingHorizontal: 7,
                                                                                            marginRight: 10,
                                                                                            marginBottom: 4,
                                                                                        }}
                                                                                    >
                                                                                        <Text
                                                                                            className={`font-medium text-2xl ${isRed ? 'text-red-600' : 'text-gray-800'}`}
                                                                                        >
                                                                                            {itemValue}
                                                                                        </Text>
                                                                                    </View>
                                                                                ))
                                                                            ) : (
                                                                                <Text className="text-gray-400 italic">Không có</Text>
                                                                            )
                                                                        }
                                                                    </View>
                                                                </View>

                                                                {/* Divider giữa các dòng */}
                                                                {detailIndex !== arr.length - 1 && (
                                                                    <Divider className="w-full h-[1px] bg-gray-200 mb-2" />
                                                                )}
                                                            </View>
                                                        );
                                                    })
                                            }
                                        </VStack>
                                    );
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