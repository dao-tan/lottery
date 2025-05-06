import React, { useCallback, useState } from "react";
import {
    RefreshControl,
    ScrollView,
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
    LucideCandlestickChart,
    LucideFileBarChart2,
    PieChartIcon,
    ScatterChartIcon,
} from "lucide-react-native";
import { t } from "i18next";
import { Paths } from "../../navigation/paths";
import { filterOptionsBasedOnPermissions } from "../../common/util/filter-permission";
import { useMenuPage } from "../../hooks/domain/menu-page/use-menu-page";
import DashboardOptions from "../../components/ui/dashboard/dash-board-option";
const ReportScreen = () => {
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
            } showsVerticalScrollIndicator={false}>
                <VStack className="gap-5">
                    {filteredOptions.length > 0 && <DashboardOptions options={filteredOptions} title="Báo cáo kinh doanh" />}
                    {filteredOptions2.length > 0 && <DashboardOptions options={filteredOptions2} title="Báo cáo trả thưởng" />}
                </VStack>
            </ScrollView>
        </VStack>


    );
};

export default ReportScreen;
