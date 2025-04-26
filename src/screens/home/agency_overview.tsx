import React, { useCallback, useState } from "react";
import {
    Box,
    Divider,
    HStack,
    Icon,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    View,
    VStack,
} from "@common-ui";
import { BarChart3Icon, BarChartIcon, BookCheckIcon, ClipboardCheck, FileLineChartIcon, FolderSyncIcon, LucideFileBarChart2, LucideGanttChart, LucideIcon, PieChartIcon, Receipt, ScatterChartIcon, SquareArrowDownLeft, } from "lucide-react-native";
import { t } from "i18next";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { useMenuPage } from "../../hooks/domain/menu-page/use-menu-page";
import { filterOptionsBasedOnPermissions } from "../../common/util/filter-permission";

const AgencyOverviewScreen = () => {
    const { useGetMenuPage } = useMenuPage();
    const { data: menuPermissions, isLoading, refetch: getMenu } = useGetMenuPage();
    // const { useGetCurrentUserQuery } = useUser();
    // const { data: userRes, } = useGetCurrentUserQuery();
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
            link: "/ticket-return-by-zone-after-counting-current-agency-report"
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
            }>
                <VStack className="gap-5">
                    {filteredOptions3.length > 0 && <DashboardOptions2 options={filteredOptions3} />}

                    {filteredOptions2.length > 0 && <DashboardOptions options={filteredOptions2} title={'Báo cáo kinh doanh'} />}
                    {filteredOptions.length > 0 && <DashboardOptions3 options={filteredOptions} title={'Báo cáo trả thưởng'} />}

                </VStack>
            </ScrollView>
        </VStack>


    );
};


const DashboardOptions = ({
    options,
    title,
}: {
    options: { icon: LucideIcon; label: string; path: keyof RootStackParamList }[];
    title?: string;
}) => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const navigate = (path: keyof RootStackParamList) => {
        if (path == null) return;
        navigation.navigate(path);
    };

    return (
        <Box className="rounded-xl border border-border-300 p-5 relative">
            {title && <Text className="font-bold text-base text-black">{title}</Text>}

            {/* Khu vực lưới 2x2 */}
            <Box style={{ position: 'relative', height: 300 }}>
                {/* Đường kẻ dọc */}
                <View
                    style={{
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        left: '50%',
                        width: 1,
                        backgroundColor: '#E5E7EB',
                        zIndex: 1,
                    }}
                />
                {/* Đường kẻ ngang */}
                <View
                    style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        top: '50%',
                        height: 1,
                        backgroundColor: '#E5E7EB',
                        zIndex: 1,
                    }}
                />

                {/* Grid items */}
                <Box
                    style={{
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        width: '100%',
                        height: '100%',
                    }}
                >
                    {options.map((e, index) => (
                        <Box
                            key={index}
                            style={{
                                width: '50%',
                                height: '50%',
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}
                        >
                            <Pressable onPress={() => navigate(e.path)}>
                                <VStack className="items-center gap-2">
                                    <Box className="bg-blue-200 p-5 rounded-xl">
                                        <Icon
                                            as={e.icon}
                                            size="2xl"
                                            className="text-primary"
                                        />
                                    </Box>
                                    <Text
                                        className="text-center text-black"
                                        numberOfLines={2}
                                        ellipsizeMode="tail"
                                    >
                                        {e.label}
                                    </Text>
                                </VStack>
                            </Pressable>
                        </Box>
                    ))}
                </Box>
            </Box>
        </Box>
    );
};

const DashboardOptions2 = ({
    options,
}: {
    options: {
        icon: any;
        label: string;
        path: keyof RootStackParamList;
        bgColor: string;
        iconColor: string;
        textColor: string;
    }[];
}) => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

    const navigate = (path: keyof RootStackParamList) => {
        if (!path) return;
        navigation.navigate(path);
    };

    const rows = [];
    for (let i = 0; i < options.length; i += 2) {

        rows.push(options.slice(i, i + 2));
    }
    console.log("rows", rows);

    return (
        <VStack>
            {rows.map((row, rowIndex) => (
                <HStack key={rowIndex} className="gap-4 mb-4">
                    {row.map((item, colIndex) => (
                        <Pressable
                            key={colIndex}
                            onPress={() => navigate(item.path)}
                            style={{ flex: 1 }}
                        >
                            <Box
                                style={{
                                    backgroundColor: item.bgColor,
                                    borderRadius: 16,
                                    paddingVertical: 20,
                                    alignItems: "center",
                                    justifyContent: "center",
                                }}
                            >
                                <Icon as={item.icon} size="xl" className={`${item.iconColor} h-7 w-7`} />
                                <Text
                                    className={` ${item.textColor} text-center mt-2 font-medium text-lg`}
                                    numberOfLines={2}
                                >
                                    {item.label}
                                </Text>
                            </Box>
                        </Pressable>
                    ))}

                    {/* Nếu hàng chỉ có 1 ô thì thêm khoảng trống để căn giữa */}
                    {row.length === 1 && <Box style={{ flex: 1 }} />}
                </HStack>
            ))}
        </VStack>
    );
};
const DashboardOptions3 = ({
    options,
    title,
}: {
    options: { icon: LucideIcon; label: string; path: keyof RootStackParamList }[];
    title?: string;
}) => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const navigate = (path: keyof RootStackParamList) => {
        if (path == null) return;
        navigation.navigate(path);
    };

    return (
        <Box className="rounded-xl border border-border-300 p-5 relative">
            {title && <Text className="font-bold text-base text-black">{title}</Text>}

            {/* Khu vực lưới */}
            <Box style={{ position: 'relative', flexDirection: 'row', flexWrap: 'wrap' }}>
                {/* Đường kẻ dọc */}
                <View
                    style={{
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        left: '50%',
                        width: 1,
                        backgroundColor: '#E5E7EB',
                        zIndex: 1,
                    }}
                />

                {/* Grid items */}
                {options.map((e, index) => (
                    <Box
                        key={index}
                        style={{
                            width: '50%',
                            justifyContent: 'center',
                            alignItems: 'center',
                            paddingVertical: 20, // Thêm padding dọc để có khoảng cách nếu cần
                        }}
                    >
                        <Pressable onPress={() => navigate(e.path)}>
                            <VStack className="items-center gap-2">
                                <Box className="bg-blue-200 p-5 rounded-xl">
                                    <Icon
                                        as={e.icon}
                                        size="2xl"
                                        className="text-primary"
                                    />
                                </Box>
                                <Text
                                    className="text-center text-black"
                                    numberOfLines={2}
                                    ellipsizeMode="tail"
                                >
                                    {e.label}
                                </Text>
                            </VStack>
                        </Pressable>
                    </Box>
                ))}
            </Box>
        </Box>
    );
};


export default AgencyOverviewScreen;
