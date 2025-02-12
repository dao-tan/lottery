import React, { useEffect, useState } from "react";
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
    VStack, Image
} from "../../components/ui";
import {
    BarChart2Icon,
    BarChart4Icon,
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
    WarehouseIcon,
} from "lucide-react-native";
import { useUser } from "@/src/hooks";
import { t } from "i18next";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { API_URL } from "../../services/instance";
import * as Updates from 'expo-updates';
import { ChildElement } from "../../hooks/domain/menu-page/types";
import { useMenuPage } from "../../hooks/domain/menu-page/use-menu-page";
import { filterOptionsBasedOnPermissions } from "../../common/util/filter-permission";

const RewardScreen = () => {
    const { useGetMenuPage } = useMenuPage();
    const { data: menuPermissions, isLoading } = useGetMenuPage();
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes, } = useGetCurrentUserQuery();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const options = [
        {
            icon: BookCheckIcon,
            label: t('lottery.listOfWinningTickets'),
            path: Paths.TicketRewardOrderScreen,
            link: "/ticket-reward-orders"
        },
        {
            icon: ReceiptIcon,
            label: t('lottery.paymentOrder'),
            path: Paths.PaymentOrderScreen,
            link: "/payment-order"
        },
        {
            icon: CreditCardIcon,
            label: t('lottery.bankTransferRequestOrder'),
            path: Paths.BankTransferRequestScreen,
            link: "/bank-transfer-request-order"
        },
        {
            icon: TruckIcon,
            label: "Phiếu bàn\ngiao BKVT",
            path: Paths.TicketRewardOrderDeliverScreen,
            link: "/ticket-rewarded-order-delivery"
        },

    ];
    const options2 = [
        //Bảng liệt kê

        {
            icon: LayoutDashboardIcon,
            label: t('lottery.ticketRewardedWorkOrder'),
            path: Paths.TicketRewardWordOrderScreen,
            link: "/ticket-rewarded-work-order"
        },
        //Màn hình làm vé
        {
            icon: MonitorIcon,
            label: t('lottery.ticketRewardCountingScreen'),
            path: Paths.TicketRewardCountingScreen,
            link: "/ticket-count-monitor"
        },
        //Phiếu đề nghị trả thưởng vé trúng có yếu tố bất thường
        {
            icon: BookOpenIcon,
            label: t('lottery.paymentProposalTicketUnusual'),
            path: Paths.PaymentProposalTicketUnusualScreen,
            link: "/payment-proposal-ticket-unusual"
        },
        //Phiếu bàn giao vé trúng nhập kho lưu trữ
        {
            icon: WarehouseIcon,
            label: t('lottery.ticketTransferStorageOrder'),
            path: Paths.TicketTransferStorageOrderScreen,
            link: "/ticket-transfer-storage-order"
        },
        //Phiếu bàn giao vé trúng thẩm định
        {
            icon: MonitorCheckIcon,
            label: t('lottery.ticketTransferExpertiseOrder'),
            path: Paths.TicketTransferExpertiseOrderScreen,
            link: "/ticket-transfer-expertise-order"
        },
        //Bảng kê vé không đủ điều kiện lĩnh thưởng
        {
            icon: ClipboardPenIcon,
            label: t('lottery.ticketsNotEligiblePrizeOrder'),
            path: Paths.TicketsNotEligiblePrizeOrderScreen,
            link: "/tickets-not-eligible-prize-order"
        },

        {
            icon: MonitorCheckIcon,
            label: "Phiếu tổng hợp \nvé trúng đã kiểm đếm",
            path: Paths.AggregateCountedTicketOrderScreen,
            link: "/aggregate-counted-ticket-orders"

        }
    ];

    const options3 = [
        {
            icon: BarChart2Icon,
            label: t('lottery.ticketStubCompareReport'),
            path: Paths.TicketStubCompareReportScreen,
            link: "/ticket-stub-compare-report"
        },

        {
            icon: BarChart4Icon,
            label: t('lottery.ticketStubCompareReportByCreatedUser'),
            path: Paths.TicketStubCompareReportCreatedByUserScreen,
            link: "/ticket-stub-compare-report-by-created-user"
        },

        {
            icon: BarChartBigIcon,
            label: t('lottery.ticketCountingScreenReport'),
            path: Paths.TicketCountingScreenReportScreen,
            link: "/ticket-counting-screen-report"
        },
    ];

    const navigationToProfileDetail = () => {

    }
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const checkForUpdates = async () => {
        try {
            if (!__DEV__) {
                const update = await Updates.checkForUpdateAsync();
                if (update.isAvailable) {
                    setIsDialogOpen(true);

                } else {
                    console.log('Ứng dụng chưa có gì mới');
                }
            }
        } catch (e) {
            console.error('Error checking for updates:', e);
        }
    };

    // useEffect(() => {
    //     checkForUpdates();
    // }, []);

    const filteredOptions = filterOptionsBasedOnPermissions({
        options: options,  // Array of options
        menuPermissions: menuPermissions,  // Array of menu permission data
        menu: 'nav.rewardControl' // Menu key
    });
    const filteredOptions2 = filterOptionsBasedOnPermissions({
        options: options2,  // Array of options
        menuPermissions: menuPermissions,  // Array of menu permission data,
        menu: 'nav.rewardControl' // Menu key
    });
    const filteredOptions3 = filterOptionsBasedOnPermissions({
        options: options3,  // Array of options
        menuPermissions: menuPermissions,  // Array of menu permission data,
        menu: 'nav.rewardControl' // Menu key
    });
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
                    {filteredOptions.length > 0 && <DashboardOptions options={filteredOptions} />}
                    {filteredOptions2.length > 0 && <DashboardOptions options={filteredOptions2} />}
                    {filteredOptions3.length > 0 && <DashboardOptions options={filteredOptions3} />}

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
