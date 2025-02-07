import React from "react";
import {
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    Box,
    HStack,
    Icon,
    Pressable,
    ScrollView,
    Text,
    VStack,
} from "../../components/ui";
import {
    BarChart2Icon,
    BarChart3,
    BarChart3Icon,
    BarChartBigIcon,
    BookMarkedIcon,
    ClipboardCheck,
    FileDownIcon,
    FilePieChartIcon,
    FileText,
    LucideIcon,
    PieChartIcon,
    PrinterIcon,
    TruckIcon,
} from "lucide-react-native";
import { useUser } from "../../hooks/domain/user/use-user";
import { t } from "i18next";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { API_URL } from "../../services/instance";
const ReportScreen = () => {
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes, } = useGetCurrentUserQuery();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const options = [
        {
            icon: BarChart2Icon,
            label: t('lottery.ticketAtZoneReport'),
            path: Paths.TicketReturnAtZoneReportScreen
        },
        {
            icon: BarChart3Icon,
            label: t('lottery.ticketDistributionPlanReprot'),
            path: Paths.TicketDistributionPlanReportScreen
        },
        {
            icon: BarChartBigIcon,
            label: t('lottery.ticketReturnByZoneReport'),
            path: Paths.TicketReturnByZoneReportScreen
        },
        {
            icon: PieChartIcon,
            label: t('lottery.ticketReturnAtZoneByTicketPeriodReport'),
            path: Paths.TicketReturnAtZoneByTicketPeriodReportScreen
        },
        {
            icon: FileText,
            label: t('lottery.ticketConsumptionResultSummaryReport'),
            path: Paths.TicketConsumptionResultSummaryReportScreen
        },
    ];
    const options2 = [
        {
            icon: FilePieChartIcon,
            label: t('lottery.detailRewardReport'),
            path: Paths.TicketRewardDetailReportScreen
        },
        {
            icon: FilePieChartIcon,
            label: t('lottery.rewardAuthorizationReport'),
            path: Paths.RewardAuthorizationReport
        },
    ];

    const navigationToProfileDetail = () => {

    }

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

export default ReportScreen;
