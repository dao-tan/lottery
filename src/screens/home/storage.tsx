import React, { useCallback, useState } from "react";
import {
    Box,
    HStack,
    Icon,
    Pressable,
    ScrollView,
    Text,
    VStack,
    RefreshControl
} from "../../components/ui";
import {
    BookCheckIcon,
    BookMarkedIcon,
    FolderCheckIcon,
    LucideIcon,
} from "lucide-react-native";
import { t } from "i18next";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { useMenuPage } from "../../hooks/domain/menu-page/use-menu-page";
import { filterOptionsBasedOnPermissions } from "../../common/util/filter-permission";
import DashboardOptions from "../../components/ui/dashboard/dash-board-option";

const StorageScreen = () => {
    const { useGetMenuPage } = useMenuPage();
    const { data: menuPermissions, isLoading, refetch: getMenu } = useGetMenuPage();
    const options = [
        {
            icon: FolderCheckIcon,
            label: t('lottery.totalAppraisedTicketInventory'),
            path: Paths.TicketRewardInventory,
            link: "/ticket-rewarded-inventory"
        },
        {
            icon: BookMarkedIcon,
            label: t('lottery.ticketReturnLiquidatorRequestOrder'),
            path: Paths.TicketReturnLiquidatorRequestOrder,
            link: "/ticket-return-liquidator-request-order"
        },
        //Tờ trình tiêu huỷ vé trúng thưởng hết hạn lưu trữ
        {
            icon: BookCheckIcon,
            label: t('lottery.requestDestroyTicketOrder'),
            path: Paths.RequestDestroyTicketOrder,
            link: "/request-destroy-ticket-order"
        },
    ];
    const filteredOptions = filterOptionsBasedOnPermissions({
        options: options,  // Array of options
        menuPermissions: menuPermissions,  // Array of menu permission data
        menu: t('lottery.storage') // Menu key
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
                    {filteredOptions.length > 0 && <DashboardOptions options={filteredOptions} title={t("lottery.storage")} />}
                </VStack>
            </ScrollView>

        </VStack>


    );
};

export default StorageScreen;
