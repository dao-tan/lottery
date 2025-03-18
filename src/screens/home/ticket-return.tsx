import React, { useCallback, useState } from "react";
import {
    HStack,
    Text,
    Avatar,
    VStack,
    Icon,
    Pressable,
    AvatarFallbackText,
    AvatarImage,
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
import { useUser } from "../../hooks/domain/user/use-user";
import { t } from "i18next";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { API_URL } from "../../services/instance";
import { filterOptionsBasedOnPermissions } from "../../common/util/filter-permission";
import { useMenuPage } from "../../hooks/domain/menu-page/use-menu-page";

const TicketReturnScreen = () => {
    const { useGetMenuPage } = useMenuPage();
    const { data: menuPermissions, isLoading, refetch: getMenu } = useGetMenuPage();
    // const { useGetCurrentUserQuery } = useUser();
    // const { data: userRes, } = useGetCurrentUserQuery();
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

export default TicketReturnScreen;
