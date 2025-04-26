import React, { useCallback, useState } from "react";
import {
    Box,
    HStack,
    Icon,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    VStack,
} from "../../components/ui";
import { BarChart3Icon, BarChartIcon, BookCheckIcon, ClipboardCheck, FileLineChartIcon, LucideFileBarChart2, LucideGanttChart, LucideIcon, PieChartIcon, ScatterChartIcon, SquareArrowDownLeft, } from "lucide-react-native";
import { t } from "i18next";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { useMenuPage } from "../../hooks/domain/menu-page/use-menu-page";
import { filterOptionsBasedOnPermissions } from "../../common/util/filter-permission";

const AgencyScreen = () => {
    const { useGetMenuPage } = useMenuPage();
    const { data: menuPermissions, isLoading, refetch: getMenu } = useGetMenuPage();
    // const { useGetCurrentUserQuery } = useUser();
    // const { data: userRes, } = useGetCurrentUserQuery();
    const options = [
        {
            icon: BookCheckIcon,
            label: t("lottery.agency"),
            path: Paths.AgencyInfoScreen,
            link: "/agency-info"
        },
        {
            icon: ClipboardCheck,
            label: t("lottery.ticketRewardOrder"),
            path: Paths.TicketRewardOrderAgencyScreen,
            link: "/ticket-reward-orders-agency"

        },
        {
            icon: SquareArrowDownLeft,
            label: t("lottery.ticketReturnOrder"),
            path: Paths.TicketReturnOrderAgencyScreen,
            link: "/agency-ticket-return-order"
        },
        {
            icon: ClipboardCheck,
            label: t("lottery.ticketPrintingStockOut"),
            path: Paths.AgencyTicketPrintingStockOut,
            link: "/agency-ticket-printing-stock-out"
        },
    ];

    const options2 = [
        //Báo cáo bảng kê chi tiết vé trả lại
        {
            icon: BarChartIcon,
            label: t("lottery.ticketReturnCountingByAgencyReport"),
            path: Paths.TicketReturnCountingCurrentAgencyReportScreen,
            link: '/ticket-return-counting-current-agency-report'
        },
        //Báo cáo kết quả kiếm đếm vé XSTT khônng tiêu thụ hết
        {
            icon: PieChartIcon,
            label: t("lottery.agencyTraditionalTicketNonConsumedResultReport"),
            path: Paths.TicketNonConsumedResultByTicketPeriodReportScreen,
            link: '/ticket-non-consumpted-result-by-ticket-period-report'

        },
        //Báo cáo tiêu thụ đại lý
        {
            icon: PieChartIcon,
            label: t("lottery.consumedReportAgency"),
            path: Paths.ConsumedReportAgency,
            link: '/consumed-report-agency'

        },
        //báo cáo phân phối vé XSTT
        {
            icon: BarChart3Icon,
            label: t("lottery.ticketDistributionPlanReportAgency"),
            path: Paths.TicketDistributionPlanReportAgency,
            link: '/ticket-distribution-plan-report-agency'

        },
        //Báo cáo nhanh vé trả lại thu hồi
        {
            icon: LucideFileBarChart2,
            label: t("lottery.quicklyReportReturnedAndRecalledTickets"),
            path: Paths.AgencyTicketReturnAtZoneReport,
            link: '/ticket-return-report-agency'
        },
        //Báo cáo tổng hợp trả thưởng
        {
            icon: FileLineChartIcon,
            label: t('lottery.totalRewardReport'),
            path: Paths.TotalRewardReportAgency,
            link: "/total-reward-report-agency"
        },
        //Báo cáo vé trả lại thu hồi tại các khu vực (sau kiểm đếm) - Đại lý
        {
            icon: LucideGanttChart,
            label: t('lottery.ticketReturnByZoneAfterCountingCurrentAgencyReport'),
            path: Paths.TicketReturnAtZoneAfterCountingCurrentAgencyReport,
            link: "/ticket-return-by-zone-after-counting-current-agency-report"
        },
        //Báo cáo điều chỉnh giảm trừ thanh toán trả thưởng đại lý
        {
            icon: ScatterChartIcon,
            label: t('lottery.paymentAdjustmentOrderReport'),
            path: Paths.PaymentReductionAdjustmentReportAgency,
            link: "/payment-reduction-adjustment-order-report-agency"
        },
    ];
    const filteredOptions = filterOptionsBasedOnPermissions({
        options: options,  // Array of options
        menuPermissions: menuPermissions,  // Array of menu permission data
        menu: 'nav.agency' // Menu key
    });
    const filteredOptions2 = filterOptionsBasedOnPermissions({
        options: options2,  // Array of options
        menuPermissions: menuPermissions,  // Array of menu permission data
        menu: 'nav.agency' // Menu key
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
            }>
                <VStack className="gap-5">
                    {filteredOptions.length > 0 && <DashboardOptions options={filteredOptions} />}
                    {filteredOptions2.length > 0 && <DashboardOptions options={filteredOptions2} />}
                </VStack>
            </ScrollView>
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
                            <Box className="bg-blue-200 p-5 rounded-xl border border-border-0">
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


export default AgencyScreen;
