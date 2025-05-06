import React, { useCallback, useState } from "react";
import {
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogBody,
    AlertDialogContent,
    AlertDialogFooter,
    AlertDialogHeader,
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
    RefreshControl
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
import { t } from "i18next";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import * as Updates from 'expo-updates';
import { useMenuPage } from "../../hooks/domain/menu-page/use-menu-page";
import { filterOptionsBasedOnPermissions } from "../../common/util/filter-permission";
import DashboardOptions from "../../components/ui/dashboard/dash-board-option";

const RewardScreen = () => {
    const { useGetMenuPage } = useMenuPage();
    const { data: menuPermissions, isLoading, refetch: getMenu } = useGetMenuPage();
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
        //Phiếu tổng hợp vé trúng đã kiểm đếm
        // {
        //     icon: MonitorCheckIcon,
        //     label: t('lottery.aggregateCountedTicketOrder'),
        //     path: Paths.AggregateCountedTicketOrderScreen,
        //     link: "/aggregate-counted-ticket-orders"

        // }
    ];

    const options3 = [
        //Báo cáo so cùi theo kì mở thưởng
        {
            icon: BarChart2Icon,
            label: t('lottery.ticketStubCompareReport'),
            path: Paths.TicketStubCompareReportScreen,
            link: "/ticket-stub-compare-report"
        },
        //Báo cáo so cùi theo người thực hiện
        {
            icon: BarChart4Icon,
            label: t('lottery.ticketStubCompareReportByCreatedUser'),
            path: Paths.TicketStubCompareReportCreatedByUserScreen,
            link: "/ticket-stub-compare-report-by-created-user"
        },
        //Báo cáo kiểm đếm theo người thực hiện
        {
            icon: BarChartBigIcon,
            label: t('lottery.ticketCountingScreenReport'),
            path: Paths.TicketCountingScreenReportScreen,
            link: "/ticket-counting-screen-report"
        },
    ];
    const [isDialogOpen, setIsDialogOpen] = useState(false);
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
    const [refreshing, setRefreshing] = useState(false);
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await getMenu();
        }, 2000);
    }, []);
    return (
        <VStack className="p-4 h-full gap-4">
            {/* <HStack className="justify-between items-center" >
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
            </HStack> */}
            <ScrollView refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            } showsVerticalScrollIndicator={false}>
                <VStack className="gap-5">
                    {filteredOptions.length > 0 && <DashboardOptions options={filteredOptions} title={t('lottery.reward')} />}
                    {filteredOptions2.length > 0 && <DashboardOptions options={filteredOptions2} title={t('lottery.control')} />}
                    {filteredOptions3.length > 0 && <DashboardOptions options={filteredOptions3} title={t('lottery.report')} />}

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
export default RewardScreen;
