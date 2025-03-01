import React, { useCallback, useEffect, useState } from "react";
import {
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogBody,
    AlertDialogContent,
    AlertDialogFooter,
    AlertDialogHeader,
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    Box,
    Button,
    ButtonText,
    Heading,
    HStack,
    Icon,
    Pressable,
    ScrollView,
    Text,
    VStack, Image,
    RefreshControl
} from "../../components/ui";
import {
    BarChart2Icon,
    BarChart4Icon,
    BarChartBigIcon,
    BarChartIcon,
    BookCheckIcon,
    BookOpenIcon,
    CircleDollarSign,
    CircleDollarSignIcon,
    CircuitBoard,
    CircuitBoardIcon,
    ClipboardPenIcon,
    CreditCardIcon,
    FolderSyncIcon,
    GemIcon,
    LayoutDashboardIcon,
    LucideIcon,
    MonitorCheckIcon,
    MonitorIcon,
    ReceiptIcon,
    TruckIcon,
    WarehouseIcon,
} from "lucide-react-native";
import { useUser } from "@/src/hooks";
import { t } from "i18next";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { API_URL } from "../../services/instance";
import * as Updates from 'expo-updates';
import { ChildElement } from "../../hooks/domain/menu-page/types";
import { useMenuPage } from "../../hooks/domain/menu-page/use-menu-page";
import { filterOptionsBasedOnPermissions } from "../../common/util/filter-permission";

const BudgetScreen = () => {
    const { useGetMenuPage } = useMenuPage();
    const { data: menuPermissions, isLoading, refetch: getMenu } = useGetMenuPage();
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes, } = useGetCurrentUserQuery();
    const options = [
        {
            icon: CircleDollarSignIcon,
            label: t('lottery.moneyType'),
            path: Paths.MoneyType,
            link: "/money-types"
        },
        {
            icon: ReceiptIcon,
            label: t('lottery.cashDepositOrder'),
            path: Paths.CashDepositOrder,
            link: "/cash-deposit-orders"
        },
        {
            icon: FolderSyncIcon,
            label: t('lottery.cashTransferFundOrder'),
            path: Paths.CashTransferFundOrder,
            link: "/cash-transfer-fund-order"
        },
        // Biên bản kiểm đếm tiền mặt
        {
            icon: TruckIcon,
            label: t('lottery.cashCountingOrder'),
            path: Paths.CashCountingOrder,
            link: "/cash-counting-orders"
        },
        // Biên bản kiểm đếm tiền mặt
        {
            icon: BarChartIcon,
            label: t('lottery.cashDifferenceSummaryReport'),
            path: Paths.CashDifferenceSummaryReport,
            link: "/cash-difference-summary-report"
        },
        //Báo cáo xác nhận kiểm đếm tiền mặt
        {
            icon: BarChart2Icon,
            label: t('lottery.cashCountConfirmationReport'),
            path: Paths.CashCountConfirmationReport,
            link: "/cash-count-confirmation-report"
        },
        //Bảng kê nộp tiền - Nội bộ
        {
            icon: CircleDollarSignIcon,
            label: t('lottery.cashDepositOrderInternal'),
            path: Paths.SummaryCashDepositOrderInternal,
            link: "/summary-cash-deposit-order-internal"
        },
        //Bảng kê chi tiền - Nội bộ
        {
            icon: GemIcon,
            label: t('lottery.cashPaymentOrderInternal'),
            path: Paths.SummaryCashPaymentOrderInternal,
            link: "/summary-cash-payment-order-internal"
        },
        //Bảng kê chi tiền - Nội bộ
        // {
        //     icon: BarChart2Icon,
        //     label: t('lottery.cashPaymentOrderInternal'),
        //     path: Paths.CashCountConfirmationReport,
        //     link: "/summary-cash-payment-order-internal"
        // },
        {
            icon: CircuitBoardIcon,
            label: t('lottery.cashSummaryOrder'),
            path: Paths.CashSummaryOrder,
            link: "/cash-summary-order"
        },

    ];
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const filteredOptions = filterOptionsBasedOnPermissions({
        options: options,  // Array of options
        menuPermissions: menuPermissions,  // Array of menu permission data
        menu: t('lottery.moneyType') // Menu key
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
            <ScrollView refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }>
                <VStack className="gap-5">
                    {filteredOptions.length > 0 && <DashboardOptions options={filteredOptions} />}

                </VStack>
            </ScrollView>
            <AlertDialog isOpen={isDialogOpen} onClose={() => setIsDialogOpen(false)} size="md">
                <AlertDialogBackdrop />
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <Heading className="text-typography-950 font-semibold" size="md">
                            Cập nhật ứng dụng?
                        </Heading>
                    </AlertDialogHeader>
                    <AlertDialogBody className="mt-3 mb-4">
                        <Text size="sm">
                            Đã có bản cập nhật mới. Bạn có muốn cập nhật ngay bây giờ không?
                        </Text>
                    </AlertDialogBody>
                    <AlertDialogFooter className="">
                        <Button
                            variant="outline"
                            action="secondary"
                            onPress={() => setIsDialogOpen(false)}
                            size="sm"
                        >
                            <ButtonText>{t('lottery.cancel')}</ButtonText>
                        </Button>
                        <Button size="sm" onPress={async () => {
                            await Updates.fetchUpdateAsync();
                            await Updates.reloadAsync();
                            setIsDialogOpen(false);
                        }}>
                            <ButtonText>{t('lottery.update')}</ButtonText>
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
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

export default BudgetScreen;
