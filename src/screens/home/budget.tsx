import React, { useCallback, useState } from "react";
import {
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogBody,
    AlertDialogContent,
    AlertDialogFooter,
    AlertDialogHeader,
    Box,
    Button,
    ButtonText,
    Heading,
    HStack,
    Icon,
    Pressable,
    ScrollView,
    Text,
    VStack,
    RefreshControl
} from "../../components/ui";
import {
    BarChart2Icon,
    BarChartIcon,
    CircleDollarSignIcon,
    CircuitBoardIcon,
    FolderSyncIcon,
    GemIcon,
    LucideIcon,
    ReceiptIcon,
    TruckIcon,
} from "lucide-react-native";
import { t } from "i18next";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import * as Updates from 'expo-updates';
import { useMenuPage } from "../../hooks/domain/menu-page/use-menu-page";
import { filterOptionsBasedOnPermissions } from "../../common/util/filter-permission";
import DashboardOptions, { DashboardOptions3 } from "../../components/ui/dashboard/dash-board-option";

const BudgetScreen = () => {
    const { useGetMenuPage } = useMenuPage();
    const { data: menuPermissions, isLoading, refetch: getMenu } = useGetMenuPage();
    const options = [
        {
            icon: ReceiptIcon,
            label: t('lottery.cashDepositOrder'),
            path: Paths.CashDepositOrder,
            link: "/cash-deposit-orders"
        },
        {
            icon: ReceiptIcon,
            label: t('lottery.cashDepositOrderLoTo'),
            path: Paths.CashDepositOrderLoto,
            link: "/cash-deposit-order-lotos"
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
        //Phiếu tổng hợp bảng kê tiền mặt
        {
            icon: CircuitBoardIcon,
            label: t('lottery.cashSummaryOrder'),
            path: Paths.CashSummaryOrder,
            link: "/cash-summary-order"
        },
        //Danh muc loại tiền
        {
            icon: CircleDollarSignIcon,
            label: t('lottery.moneyType'),
            path: Paths.MoneyType,
            link: "/money-types"
        },
    ];
    const options3 = [

        //Báo cáo xác nhận kiểm đếm tiền mặt
        {
            icon: BarChart2Icon,
            label: t('lottery.cashCountConfirmationReport'),
            path: Paths.CashCountConfirmationReport,
            link: "/cash-count-confirmation-report"
        },
        //Bao cao tong hop chenh lech tien mat
        {
            icon: BarChartIcon,
            label: t('lottery.cashDifferenceSummaryReport'),
            path: Paths.CashDifferenceSummaryReport,
            link: "/cash-difference-summary-report"
        },
    ];
    const options2 = [
        //Bảng kê nộp tiền - Nội bộ
        {
            icon: CircleDollarSignIcon,
            label: t('lottery.cashDepositOrderInternal'),
            path: Paths.CashDepositOrderInternalScreen,
            link: "/cash-deposit-order-internal"
        },
        //Bảng kê chi tiền - Nội bộ
        {
            icon: GemIcon,
            label: t('lottery.cashPaymentOrderInternal'),
            path: Paths.CashPaymentOrderInternalScreen,
            link: "/cash-payment-order-internal"
        },

    ];
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const filteredOptions = filterOptionsBasedOnPermissions({
        options: options,  // Array of options
        menuPermissions: menuPermissions,  // Array of menu permission data
        menu: t('lottery.moneyType') // Menu key
    });
    const filteredOptions2 = filterOptionsBasedOnPermissions({
        options: options2,  // Array of options
        menuPermissions: menuPermissions,  // Array of menu permission data
        menu: t('lottery.moneyType') // Menu key
    }); const filteredOptions3 = filterOptionsBasedOnPermissions({
        options: options3,  // Array of options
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
                    {/* {filteredOptions.length > 0 && <DashboardOptions options={filteredOptions} />} */}
                    {filteredOptions.length > 0 && <DashboardOptions options={filteredOptions} title="Thu chi và đối soát" />}
                    {filteredOptions2.length > 0 && <DashboardOptions3 options={filteredOptions2} title="Thu chi nội bộ" />}
                    {filteredOptions3.length > 0 && <DashboardOptions3 options={filteredOptions3} title="Báo cáo" />}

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

export default BudgetScreen;
