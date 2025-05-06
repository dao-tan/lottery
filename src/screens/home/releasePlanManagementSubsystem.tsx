import React, { useCallback, useState } from "react";
import {
    Box,
    HStack,
    Icon,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    VStack,
} from "../../components/ui";
import {
    ClipboardCheck,
    FileDownIcon,
    LucideIcon,
    PrinterIcon,
    TruckIcon,
} from "lucide-react-native";
import { t } from "i18next";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { filterOptionsBasedOnPermissions } from "../../common/util/filter-permission";
import { useMenuPage } from "../../hooks/domain/menu-page/use-menu-page";
import DashboardOptions from "../../components/ui/dashboard/dash-board-option";

const ReleasePlanManagementSubsystem = () => {
    const { useGetMenuPage } = useMenuPage();
    const { data: menuPermissions, isLoading, refetch: getMenu } = useGetMenuPage();
    const options = [
        //Kế hoạch in vé xổ số truyền thống

        {
            icon: PrinterIcon,
            label: t('lottery.ticketPrintingPlan'),
            path: Paths.TicketPrintingPlanScreen,
            link: "/ticket-printing-plans"
        },
        //Kế hoạch phân phối vé xổ số truyền thống
        {
            icon: TruckIcon,
            label: t('lottery.ticketDistributionPlan'),
            path: Paths.TicketDistributionPlanScreen,
            link: "/ticket-distribution-plans"
        },
        //Phiếu nhập kho vé
        {
            icon: FileDownIcon,
            label: t('lottery.ticketPrintingStockIn'),
            path: Paths.TicketPrintingStockInScreen,
            link: "/ticket-printing-stock-in"
        },
        //Phiếu giao nhận

        {
            icon: ClipboardCheck,
            label: t('lottery.ticketPrintingStockOut'),
            path: Paths.TicketPrintingStockOut,
            link: "/ticket-printing-stock-outs"
        },
    ];

    const filteredOptions = filterOptionsBasedOnPermissions({
        options: options,  // Array of options
        menuPermissions: menuPermissions,  // Array of menu permission data,
        menu: 'nav.releasePlanManagementSubsystem' // Menu key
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
                {filteredOptions.length > 0 && <DashboardOptions options={filteredOptions} title={t('lottery.releasePlanManagementSubsystem')} />}
            </ScrollView>
        </VStack>


    );
};
export default ReleasePlanManagementSubsystem;
