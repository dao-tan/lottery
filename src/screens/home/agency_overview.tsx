import React, { useCallback, useState } from "react";
import {
    Box,
    HStack,
    Icon,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    View,
    VStack,
} from "@common-ui";
import { BarChartIcon, ClipboardCheck, FileLineChartIcon, FolderSyncIcon, LucideFileBarChart2, LucideGanttChart, LucideIcon, PieChartIcon, ScatterChartIcon, } from "lucide-react-native";
import { t } from "i18next";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { useMenuPage } from "../../hooks/domain/menu-page/use-menu-page";
import { filterOptionsBasedOnPermissions } from "../../common/util/filter-permission";
import DashboardOptions, { DashboardOptions2, DashboardOptions3 } from "../../components/ui/dashboard/dash-board-option";

const AgencyOverviewScreen = () => {
    const { useGetMenuPage } = useMenuPage();
    const { data: menuPermissions, isLoading, refetch: getMenu } = useGetMenuPage();
    const options = [
        {
            icon: FileLineChartIcon,
            label: t('lottery.totalRewardReport'),
            path: Paths.TotalRewardReportAgency,
            link: "/total-reward-report-agency"
        },
        //Báo cáo điều chỉnh giảm trừ thanh toán trả thưởng đại lý
        {
            icon: ScatterChartIcon,
            label: t('lottery.paymentAdjustmentOrderReport'),
            path: Paths.PaymentReductionAdjustmentReportAgency,
            link: "/payment-reduction-adjustment-order-report-agency"
        },
    ];
    const options3 = [
        {
            icon: ClipboardCheck,
            label: t("lottery.ticketRewardOrder"),
            path: Paths.TicketRewardOrderAgencyScreen,
            link: "/ticket-reward-orders-agency",
            bgColor: "#E0EDFF", // Xanh nhạt
            iconColor: "text-blue-800",
            textColor: "text-blue-800",
        },
        {
            icon: FolderSyncIcon,
            label: t("lottery.ticketReturnOrder"),
            path: Paths.TicketReturnOrderAgencyScreen,
            link: "/agency-ticket-return-order",
            bgColor: "#E4F7EC", // Xanh lá nhạt
            iconColor: "text-green-800",
            textColor: "text-green-800",
        },
        {
            icon: ClipboardCheck,
            label: "Phiếu thanh toán",
            path: null,
            link: "/ticket-reward-orders-agency",
            bgColor: "#FFF3E8", // Cam nhạt
            iconColor: "text-orange-800",
            textColor: "text-orange-800",
        },
        {
            icon: ClipboardCheck,
            label: t("lottery.ticketPrintingStockOut"),
            path: Paths.AgencyTicketPrintingStockOut,
            link: "/agency-ticket-printing-stock-out",
            bgColor: "#ECFEFF", // Cam nhạt
            iconColor: "text-cyan-800",
            textColor: "text-cyan-800",
        },
    ];

    const options2 = [

        {
            icon: LucideFileBarChart2,
            label: t("lottery.quicklyReportReturnedAndRecalledTickets"),
            path: Paths.AgencyTicketReturnAtZoneReport,
            link: '/ticket-return-report-agency'
        },
        {
            icon: PieChartIcon,
            label: t("lottery.consumedReportAgency"),
            path: Paths.ConsumedReportAgency,
            link: '/consumed-report-agency'

        },
        //Báo cáo bảng kê chi tiết vé trả lại
        {
            icon: BarChartIcon,
            label: t("lottery.ticketReturnCountingByAgencyReport"),
            path: Paths.TicketReturnCountingCurrentAgencyReportScreen,
            link: '/ticket-return-counting-current-agency-report'
        },
        {
            icon: LucideGanttChart,
            label: t('lottery.ticketReturnByZoneAfterCountingCurrentAgencyReport'),
            path: Paths.TicketReturnAtZoneAfterCountingCurrentAgencyReport,
            link: '/ticket-return-by-zone-after-counting-current-agency-report'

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
    const filteredOptions3 = filterOptionsBasedOnPermissions({
        options: options3,  // Array of options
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
            <ScrollView refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            } showsVerticalScrollIndicator={false}>
                <VStack className="gap-5">
                    {filteredOptions3.length > 0 && <DashboardOptions2 options={filteredOptions3} />}

                    {filteredOptions2.length > 0 && <DashboardOptions options={filteredOptions2} title={'Báo cáo kinh doanh'} />}
                    {filteredOptions.length > 0 && <DashboardOptions3 options={filteredOptions} title={'Báo cáo trả thưởng'} />}

                </VStack>
            </ScrollView>
        </VStack>


    );
};



export default AgencyOverviewScreen;
