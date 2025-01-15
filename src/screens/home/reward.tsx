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
    BanknoteIcon,
    BookCheckIcon,
    BookOpenIcon,
    BookTextIcon,
    ClipboardCheck,
    ClipboardList,
    CreditCardIcon,
    LayoutDashboardIcon,
    LucideIcon,
    MonitorCheckIcon,
    PiggyBankIcon,
    ReceiptIcon,
    ReceiptText,
    TruckIcon,
} from "lucide-react-native";
import { useUser } from "../../hooks/domain/user/use-user";
import { t } from "i18next";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { API_URL } from "../../services/instance";
import TicketTransferExpertiseOrderScreen from '@/src/screens/ticket-transfer-expertise-order/ticket-transfer-expertise-order';

const RewardScreen = () => {
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes, } = useGetCurrentUserQuery();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const options = [
        {
            icon: BookCheckIcon,
            label: "Bảng kê\nvé trúng",
            path: Paths.TicketRewardOrderScreen
        },
        {
            icon: ReceiptIcon,
            label: "Phiếu\nthanh toán",
            path: Paths.PaymentOrderScreen
        },
        {
            icon: CreditCardIcon,
            label: "Phiếu đề\nnghị CK",
            path: Paths.BankTransferRequestScreen
        },

    ];
    const options2 = [
        {
            icon: TruckIcon,
            label: "Phiếu bàn\ngiao BKVT",
            path: Paths.TicketRewardOrderDeliverScreen
        },
        {
            icon: LayoutDashboardIcon,
            label: "Bảng\nliệt kê",
            path: Paths.TicketRewardWordOrderScreen
        },
        {
            icon: BookTextIcon,
            label: t('lottery.paymentProposalTicketUnusual'),
            path: Paths.PaymentProposalTicketUnusualScreen
        },


    ];
    const options3 = [
        {
            icon: BookOpenIcon,
            label: "BBGN VT\nNK lưu trữ",
            path: Paths.TicketTransferStorageOrderScreen
        },
        {
            icon: MonitorCheckIcon,
            label: "Phiếu bàn giao\nvé trúng thẩm định",
            path: Paths.TicketTransferExpertiseOrderScreen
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
                    <DashboardOptions options={options3} />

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
            <HStack className="flex-wrap gap-5 justify-start">
                {options.map((e, index) => (
                    <Pressable key={index} onPress={() => navigate(e.path)}>
                        <VStack className="items-center max-w-[100px] gap-2">
                            <Box className="bg-blue-100 p-5 rounded-xl border border-border-0">
                                <Icon
                                    as={e.icon}
                                    size="xl"
                                    className="text-typography-400 items-center text-blue-600"
                                />
                            </Box>
                            <Text className="text-center text-black">
                                {e.label}
                            </Text>
                        </VStack>
                    </Pressable>
                ))}
            </HStack>
        </Box>
    );
};
export default RewardScreen;
