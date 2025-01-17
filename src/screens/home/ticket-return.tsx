import React, { } from "react";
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
} from "../../components/ui";
import {
    ClipboardCheck,
    ImportIcon,
    FileText,
    LucideIcon,
    TicketIcon,
    TicketPercentIcon,
    TerminalIcon,
    ClipboardTypeIcon,
    BookDownIcon,
    Monitor,
} from "lucide-react-native";
import { useUser } from "../../hooks/domain/user/use-user";
import { t } from "i18next";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { API_URL } from "../../services/instance";

const TicketReturnScreen = () => {
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes, } = useGetCurrentUserQuery();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const options = [
        // {
        //     icon: ClipboardCheck,
        //     label: "Bảng kê vé trúng",
        //     path: Paths.TicketRewardOrderAgencyScreen
        // },
        // {
        //     icon: ClipboardCheck,
        //     label: "Bảng kê vé công ty",
        //     path: Paths.TicketRewardOrderScreen
        // },
        {
            icon: ClipboardCheck,
            label: t('lottery.ticketReturnOrder'),
            path: Paths.TicketReturnOrderCompanyScreen
        },
        {
            icon: ImportIcon,
            label: t('lottery.ticketReturnCounting1stOrder'),
            path: Paths.TicketReturnCounting1stOrder
        },
        {
            icon: TerminalIcon,
            label: t('lottery.ticketReturnCounting2stOrder'),
            path: Paths.TicketReturnCounting2stOrderScreen
        },
        {
            icon: FileText,
            label: t('lottery.ticketReturnCountingOrderReport'),
            path: Paths.TicketReturnCounting2ndOrderReportScreen
        },

        // {
        //     icon: TicketIcon,
        //     label: t('lottery.returnTicketCountingScreenAccounting'),
        //     path: Paths.ReturnTicketCountingScreenAccounting
        // },
        {
            icon: TicketPercentIcon,
            label: t('lottery.traditionalTicketNonConsumedResultReport'),
            path: Paths.TicketNonConsumedResultReport
        },
        {
            icon: ClipboardTypeIcon,
            label: t('lottery.returnTicketCountingResult'),
            path: Paths.ReturnCountingTicketResultScreen
        },
        {
            icon: BookDownIcon,
            label: t('lottery.ticketReturnDelivery'),
            path: Paths.TicketReturnDeliveryScreen
        },
        {
            icon: Monitor,
            label: t('lottery.returnTicketCountingScreen'),
            path: Paths.ReturnTicketCountingScreen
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
                                    size="xl"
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
