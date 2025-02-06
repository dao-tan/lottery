import React, {useEffect, useState} from "react";
import {
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogBody,
    AlertDialogContent,
    AlertDialogFooter,
    AlertDialogHeader,
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    Box,
    Button,
    ButtonText,
    Heading,
    HStack,
    Icon,
    Pressable,
    ScrollView,
    Text,
    VStack,
} from "../../components/ui";
import {
    BarChart2Icon,
    BarChartBigIcon,
    BookCheckIcon,
    BookOpenIcon,
    ClipboardPenIcon,
    CreditCardIcon,
    LayoutDashboardIcon,
    LucideIcon,
    MonitorCheckIcon,
    MonitorIcon,
    ReceiptIcon,
    TruckIcon,
} from "lucide-react-native";
import {useUser} from "@/src/hooks";
import {t} from "i18next";
import {RootStackParamList} from "../../navigation/types";
import {StackNavigationProp} from "@react-navigation/stack";
import {useNavigation} from "@react-navigation/native";
import {Paths} from "../../navigation/paths";
import {API_URL} from "../../services/instance";
import * as Updates from 'expo-updates';

const RewardScreen = () => {
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes, } = useGetCurrentUserQuery();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const options = [
        {
            icon: BookCheckIcon,
            label: "Bảng kê\nvé trúng",
            path: Paths.TicketRewardOrderScreen
        },
        {
            icon: ReceiptIcon,
            label: "Phiếu\nthanh toán",
            path: Paths.PaymentOrderScreen
        },
        {
            icon: CreditCardIcon,
            label: "Phiếu đề\nnghị CK",
            path: Paths.BankTransferRequestScreen
        },
        {
            icon: TruckIcon,
            label: "Phiếu bàn\ngiao BKVT",
            path: Paths.TicketRewardOrderDeliverScreen
        },

    ];
    const options2 = [
        {
            icon: MonitorIcon,
            label: 'Màn hình làm vé',
            path: Paths.TicketRewardCountingScreen
        },
        {
            icon: LayoutDashboardIcon,
            label: "Bảng\nliệt kê",
            path: Paths.TicketRewardWordOrderScreen
        },
        {
            icon: BookOpenIcon,
            label: "Phiếu đề nghị trả thưởng VT có YTBT",
            path: Paths.PaymentProposalTicketUnusualScreen
        },
        {
            icon: BookOpenIcon,
            label: "Phiếu BGVT nhập kho lưu trữ",
            path: Paths.TicketTransferStorageOrderScreen
        },
        {
            icon: MonitorCheckIcon,
            label: "Phiếu bàn giao\nVTTD",
            path: Paths.TicketTransferExpertiseOrderScreen
        },
        {
            icon: ClipboardPenIcon,
            label: t('lottery.ticketsNotEligiblePrizeOrder'),
            path: Paths.TicketsNotEligiblePrizeOrderScreen
        },
    ];
    const options3 = [

    ];

    const options4 = [
        {
            icon: BarChart2Icon,
            label: "Báo cáo so cùi\n theo kỳ mở thưởng",
            path: Paths.TicketStubCompareReportScreen
        },

        {
            icon: BarChartBigIcon,
            label: "Báo cáo so cùi\n theo nhân viên",
            path: Paths.TicketStubCompareReportCreatedByUserScreen
        },

        {
            icon: BarChartBigIcon,
            label: "Báo cáo kiểm đếm\n theo người thực hiện",
            path: Paths.TicketCountingScreenReportScreen
        },
    ];

    const navigationToProfileDetail = () => {

    }
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const checkForUpdates = async () => {
        try {
            if(!__DEV__){
            const update = await Updates.checkForUpdateAsync();
            if (update.isAvailable) {
                // Alert(
                //     'Update Available',
                //     'A new update is available. Do you want to update now?',
                //     [
                //         {
                //             text: 'No',
                //             style: 'cancel',
                //         },
                //         {
                //             text: 'Yes',
                //             onPress: async () => {
                //                 await Updates.fetchUpdateAsync();
                //                 await Updates.reloadAsync(); // App will restart
                //             },
                //         },
                //     ]
                // );
                setIsDialogOpen(true);

            } else {
                console.log('Ứng dụng chưa có gì mới');
                // setIsDialogOpen(true);
                // alert('Ứng dụng chưa có gì mới');
            }
        }
        } catch (e) {
            console.error('Error checking for updates:', e);
            // alert(JSON.stringify(e))
            // setIsDialogOpen(true);
        }
    };

    useEffect(() => {
        checkForUpdates();
    }, []);
    return (
        <VStack className="p-4 h-full gap-4">
            <Pressable onPress={navigationToProfileDetail}>
                <HStack className="justify-between items-center" >
                    <HStack space="md">
                        <Avatar size="md" >
                            <AvatarFallbackText>{userRes?.fullName}</AvatarFallbackText>
                            <AvatarImage
                                source={{
                                    uri: API_URL! + userRes?.imageUrl,
                                }}
                            />
                        </Avatar>

                        <VStack>
                            <Text>{userRes?.fullName}</Text>
                            <Text>{userRes?.email}</Text>
                        </VStack>
                    </HStack>
                </HStack>
            </Pressable>
            <ScrollView >
                <VStack className="gap-5">
                    <DashboardOptions options={options} />
                    <DashboardOptions options={options2} />
                    <DashboardOptions options={options4} />

                </VStack>
            </ScrollView>
            <AlertDialog isOpen={isDialogOpen} onClose={() => setIsDialogOpen(false)} size="md">
                <AlertDialogBackdrop />
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <Heading className="text-typography-950 font-semibold" size="md">
                            Cập nhật ứng dụng?
                        </Heading>
                    </AlertDialogHeader>
                    <AlertDialogBody className="mt-3 mb-4">
                        <Text size="sm">
                            Đã có bản cập nhật mới. Bạn có muốn cập nhật ngay bây giờ không?
                        </Text>
                    </AlertDialogBody>
                    <AlertDialogFooter className="">
                        <Button
                            variant="outline"
                            action="secondary"
                            onPress={() => setIsDialogOpen(false)}
                            size="sm"
                        >
                            <ButtonText>{t('lottery.cancel')}</ButtonText>
                        </Button>
                        <Button size="sm" onPress={async () => {
                            await Updates.fetchUpdateAsync();
                            await Updates.reloadAsync();
                            setIsDialogOpen(false);
                        }}>
                            <ButtonText>{t('lottery.update')}</ButtonText>
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </VStack>


    );
};
const DashboardOptions = ({ options }: { options: { icon: LucideIcon; label: string; path: keyof RootStackParamList }[] }) => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const navigate = (path: keyof RootStackParamList) => {
        if (path == null) return;
        navigation.navigate(path);
    };

    return (
        <Box className="rounded-xl border border-border-300 p-5 bg-gray-50">
            <HStack className="flex-wrap justify-between">
                {options.map((e, index) => (
                    <Pressable
                        key={index}
                        onPress={() => navigate(e.path)}
                        style={{
                            width: '30%', // Mỗi mục chiếm 30% chiều rộng để vừa 3 mục trong mỗi hàng
                            marginBottom: 16, // Khoảng cách giữa các hàng
                        }}
                    >
                        <VStack className="items-center gap-2">
                            <Box className="bg-blue-100 p-5 rounded-xl border border-border-0">
                                <Icon
                                    as={e.icon}
                                    size="2xl"
                                    className="text-typography-400 items-center text-primary"
                                />
                            </Box>
                            <Text
                                className="text-center text-black"
                                numberOfLines={2} // Giới hạn text hiển thị tối đa 2 dòng
                                ellipsizeMode="tail" // Nếu text quá dài, cắt ở cuối và thêm '...'
                            >
                                {e.label}
                            </Text>
                        </VStack>
                    </Pressable>
                ))}
            </HStack>
        </Box>
    );
};

export default RewardScreen;
