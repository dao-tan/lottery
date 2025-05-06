import React, { useCallback, useState } from "react";
import {
    HStack,
    Text,
    VStack,
    Icon,
    Pressable,
    ScrollView,
    Box,
    RefreshControl,
} from "../../components/ui";
import {
    ClipboardCheck,
    ImportIcon,
    LucideIcon,
    TerminalIcon,
    ClipboardTypeIcon,
    BookDownIcon,
    Monitor,
    BarChart2Icon,
    AreaChartIcon,
    TicketIcon,
    BarChartIcon,
    PieChartIcon,
} from "lucide-react-native";
import { t } from "i18next";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { filterOptionsBasedOnPermissions } from "../../common/util/filter-permission";
import { useMenuPage } from "../../hooks/domain/menu-page/use-menu-page";
import DashboardOptions from "../../components/ui/dashboard/dash-board-option";

const TicketReturnScreen = () => {
    const { useGetMenuPage } = useMenuPage();
    const { data: menuPermissions, isLoading, refetch: getMenu } = useGetMenuPage();
    const options = [
        //Bảng kê vé trả lại

        {
            icon: ClipboardCheck,
            label: t('lottery.ticketReturnOrder'),
            path: Paths.TicketReturnOrderCompanyScreen,
            link: "/company-ticket-return-order"
        },
        //Biên bản thu hồi vé trả lại từ đại lý

        {
            icon: ImportIcon,
            label: t('lottery.ticketReturnCounting1stOrder'),
            path: Paths.TicketReturnCounting1stOrder,
            link: "/ticket-return-counting-1st-order"
        },
        //Biên bản mã hoá vé trả lại thu hồi
        {
            icon: TerminalIcon,
            label: t('lottery.ticketReturnCounting2stOrder'),
            path: Paths.TicketReturnCounting2stOrderScreen,
            link: "/ticket-return-counting-2st-order"
        },
        //Màn hình kiểm đếm vé trả lại
        {
            icon: Monitor,
            label: t('lottery.returnTicketCountingScreen'),
            path: Paths.ReturnTicketCountingScreen,
            link: "/return-ticket-counting-screen"
        },
        //Phiếu tổng hợp kiểm đếm lần 2 vé không tiêu thụ hết (vé ế)
        {
            icon: ClipboardTypeIcon,
            label: t('lottery.returnTicketCountingResult'),
            path: Paths.ReturnCountingTicketResultScreen,
            link: "/return-ticket-counting-result"
        },
        //Phiếu bàn giao vé trả lại nhập kho lưu trữ
        {
            icon: BookDownIcon,
            label: t('lottery.ticketReturnDelivery'),
            path: Paths.TicketReturnDeliveryScreen,
            link: "/ticket-return-deliveries"
        },

    ];
    const options2 = [
        //Báo cáo tổng hợp kiểm đếm vé không tiêu thụ hết
        {
            icon: AreaChartIcon,
            label: t('lottery.ticketReturnCountingOrderReport'),
            path: Paths.TicketReturnCounting2ndOrderReportScreen,
            link: "/ticket-return-counting-order-report"
        },
        //Báo cáo kiểm đếm vé trả lại - Kế toán
        {
            icon: TicketIcon,
            label: t('lottery.returnTicketCountingScreenAccounting'),
            path: Paths.ReturnTicketCountingScreenAccounting,
            link: "/return-ticket-counting-screen-accounting-report"
        },
        //Báo cáo kết quả kiểm đếm vé xổ số truyền thống không tiêu thụ hết
        {
            icon: BarChart2Icon,
            label: t('lottery.traditionalTicketNonConsumedResultReport'),
            path: Paths.TicketNonConsumedResultReport,
            link: "/ticket-non-consumpted-result-report"
        },
        //Báo cáo Bảng kê chi tiết vé trả lại
        {
            icon: BarChartIcon,
            label: t('lottery.ticketReturnCountingByAgencyReport'),
            path: Paths.TicketReturnCountingByAgencyReportScreen,
            link: '/ticket-return-counting-by-agency-report'
        },
        //Báo cáo chi tiết Kiểm đếm vé trả lại
        {
            icon: PieChartIcon,
            label: t('lottery.detailedReportTallyingReturnedTickets'),
            path: Paths.DetailedReportTallyingReturnedTickets,
            link: '/detailed-report-tallying-returned-tickets'

        },
    ];



    const filteredOptions = filterOptionsBasedOnPermissions({
        options: options,  // Array of options
        menuPermissions: menuPermissions,  // Array of menu permission data,
        menu: 'nav.recoverUnsoldTicketsFromAgents' // Menu key
    });
    const filteredOptions2 = filterOptionsBasedOnPermissions({
        options: options2,  // Array of options
        menuPermissions: menuPermissions,  // Array of menu permission data,
        menu: 'nav.recoverUnsoldTicketsFromAgents' // Menu key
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
            }>
                <VStack className="gap-5">
                    {filteredOptions.length > 0 && <DashboardOptions options={filteredOptions} title={t('lottery.recoverReturnedTicketsFromAgents')} />}
                    {filteredOptions2.length > 0 && <DashboardOptions options={filteredOptions2} title={t('lottery.returnedTicketRecoveryReport')} />}
                </VStack>
            </ScrollView>
        </VStack>
    );
};

export default TicketReturnScreen;
