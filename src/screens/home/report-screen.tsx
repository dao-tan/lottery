import React, { useCallback, useState } from "react";
import {
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    Box,
    HStack,
    Icon,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    VStack,
} from "../../components/ui";
import {
    AreaChart,
    BarChart2Icon,
    BarChartBigIcon,
    BarChartHorizontalIcon,
    FilePieChartIcon,
    FolderDownIcon,
    GanttChartSquareIcon,
    LucideBarChartHorizontalBig,
    LucideCandlestickChart,
    LucideFileBarChart2,
    LucideIcon,
    PieChartIcon,
    ScatterChartIcon,
} from "lucide-react-native";
import { useUser } from "../../hooks/domain/user/use-user";
import { t } from "i18next";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { API_URL } from "../../services/instance";
import { filterOptionsBasedOnPermissions } from "../../common/util/filter-permission";
import { useMenuPage } from "../../hooks/domain/menu-page/use-menu-page";
const ReportScreen = () => {
    // const { useGetCurrentUserQuery } = useUser();
    // const { data: userRes, } = useGetCurrentUserQuery();
    const { useGetMenuPage } = useMenuPage();
    const { data: menuPermissions, isLoading, refetch: getMenu } = useGetMenuPage();
    const options = [
        //Báo cáo nhanh vé trả lại thu hồi tại các khu vực
        {
            icon: BarChart2Icon,
            label: t('lottery.ticketAtZoneReport'),
            path: Paths.TicketReturnAtZoneReportScreen,
            link: "/ticket-return-at-zone-report"
        },
        //
        // {
        //     icon: BarChart3Icon,
        //     label: t('lottery.ticketDistributionPlanReport'),
        //     path: Paths.TicketDistributionPlanReportScreen,
        //     link: "/ticket-distribution-plan"
        // },
        //Báo cáo số liệu vé trả lại theo khu vực
        {
            icon: BarChartBigIcon,
            label: t('lottery.ticketReturnByZoneReport'),
            path: Paths.TicketReturnByZoneReportScreen,
            link: "/ticket-return-by-zone-report"
        },
        //Báo cáo theo dõi vé trả lại các khu vực theo kỳ vé
        {
            icon: PieChartIcon,
            label: t('lottery.ticketReturnAtZoneByTicketPeriodReport'),
            path: Paths.TicketReturnAtZoneByTicketPeriodReportScreen,
            link: "/ticket-return-at-zone-by-ticket-period-report"
        },
        //Báo cáo tổng hợp kết quả tiêu thụ vé
        {
            icon: LucideCandlestickChart,
            label: t('lottery.ticketConsumptionResultSummaryReport'),
            path: Paths.TicketConsumptionResultSummaryReportScreen,
            link: "/ticket-consumption-result-summary-report"
        },
        //Báo cáo nhanh kỳ vé
        {
            icon: LucideFileBarChart2,
            label: t('lottery.ticketPeriodReport'),
            path: Paths.TicketPeriodReport,
            link: "/ticket-period-report"
        },
        //Báo cáo tiêu thụ kỳ vé
        {
            icon: GanttChartSquareIcon,
            label: t('lottery.ticketPeriodConsumedReport'),
            path: Paths.TicketPeriodConsumedReport,
            link: "/ticket-period-consumed-report"
        },
    ];
    const options2 = [
        //Báo cáo tổng hợp trả thưởng
        {
            icon: ScatterChartIcon,
            label: t('lottery.totalRewardReport'),
            path: Paths.TotalRewardReport,
            link: "/total-reward-report"
        },
        //Báo cáo chi tiết trả thưởng
        {
            icon: FilePieChartIcon,
            label: t('lottery.detailRewardReport'),
            path: Paths.TicketRewardDetailReportScreen,
            link: "/detail-reward-report"
        },
        //Báo cáo ủy quyền trả thưởng
        {
            icon: AreaChart,
            label: t('lottery.rewardAuthorizationReport'),
            path: Paths.RewardAuthorizationReport,
            link: "/authorize-reward-report"
        },
        //Báo cáo vé trúng thưởng bàn giao thẩm định
        {
            icon: BarChartHorizontalIcon,
            label: t('lottery.ticketRewardTransferAppriseReport'),
            path: Paths.TicketRewardTransferAppriseReport,
            link: "/ticket-transfer-apprise-report"
        },
        //Báo cáo vé trúng thưởng nhập kho
        {
            icon: FolderDownIcon,
            label: t('lottery.ticketRewardStockInReport'),
            path: Paths.TicketRewardStockInReport,
            link: "/ticket-stock-in-report"
        },
        //Báo cáo tổng hợp vé trúng thưởng nhập kho
        // {
        //     icon: LucideBarChartHorizontalBig,
        //     label: t('lottery.totalTicketRewardStockInReport'),
        //     path: Paths.TotalTicketStockInReport,
        //     link: "/total-ticket-stock-in-report"
        // },
    ];

    const filteredOptions = filterOptionsBasedOnPermissions({
        options: options,  // Array of options
        menuPermissions: menuPermissions,  // Array of menu permission data,
        menu: "nav.reports" // Menu key
    });
    const filteredOptions2 = filterOptionsBasedOnPermissions({
        options: options2,  // Array of options
        menuPermissions: menuPermissions,  // Array of menu permission data,
        menu: "nav.reports" // Menu key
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

export default ReportScreen;
