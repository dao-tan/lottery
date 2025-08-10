import React, { useCallback, useState } from "react";
import {
    ScrollView,
    VStack,
    Text,
    RefreshControl,
    HStack,
    View
} from "../../components/ui";
import {
    BookMarkedIcon,
    FolderCheckIcon,
} from "lucide-react-native";
import { t } from "i18next";
import { Paths } from "../../navigation/paths";
import { useMenuPage } from "../../hooks/domain/menu-page/use-menu-page";
import { filterOptionsBasedOnPermissions } from "../../common/util/filter-permission";
import DashboardOptions from "../../components/ui/dashboard/dash-board-option";
import { useEmployeesProfile } from "../../hooks/domain/employee-profile/use-employee-profile-agency";

const HrScreen = () => {
    const { useGetMenuPage } = useMenuPage();
    const { data: userRes } = useGetMenuPage();
    const { useGetEmployeesProfileUserCurrent } = useEmployeesProfile();
    const { data: employeeProfile } = useGetEmployeesProfileUserCurrent();
    const { data: menuPermissions, isLoading, refetch: getMenu } = useGetMenuPage();
    const options = [
        {
            icon: FolderCheckIcon,
            label: t('lottery.employeeProfile'),
            path: Paths.EmployeeProfileScreen,
            link: "/employees-profiles"
        },
        {
            icon: BookMarkedIcon,
            label: t('lottery.contract'),
            path: Paths.ContractScreen,
            link: "/contract-versions"
        },
    ];
    const filteredOptions = filterOptionsBasedOnPermissions({
        options: options,  // Array of options
        menuPermissions: menuPermissions,  // Array of menu permission data
        menu: t('lottery.hr') // Menu key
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
            } showsVerticalScrollIndicator={false}>

                <VStack className="gap-5">
                    {filteredOptions.length > 0 && <DashboardOptions options={filteredOptions} title={t("lottery.hr")} />}
                </VStack>
                {/* <VStack className="pt-4 gap-4">
                    <Text className="text-2xl font-bold text-black">
                        {t('lottery.agencyOverview')}
                    </Text>
                    <HStack className="justify-between">
                        <VStack className="gap-1">
                            <Text className="text-gray-500 font-semibold">{t('lottery.employeeCode')}</Text>
                            <Text className="font-medium">{employeeProfile?.employeeCode || '-'}</Text>
                        </VStack>

                        <VStack className="gap-1 ">
                            <Text className="text-gray-500 font-semibold">{t('lottery.fullName')}</Text>
                            <Text className="font-medium">{employeeProfile?.fullName || '-'}</Text>
                        </VStack>
                    </HStack>
                    <HStack className="justify-between">
                        <VStack className="gap-1">
                            <Text className="text-gray-500 font-semibold">{t('lottery.departmentName')}</Text>
                            <Text className="font-medium">{employeeProfile?.departmentName || '-'}</Text>
                        </VStack>

                        <VStack className="gap-1">
                            <Text className="text-gray-500 font-semibold">{t('lottery.jobTitleName')}</Text>
                            <Text className="font-medium">{employeeProfile?.jobTitleName || '-'}</Text>
                        </VStack>
                    </HStack>
                    <HStack className="justify-between items-center">
                        <VStack className="gap-1">
                            <Text className="text-gray-500 font-semibold">{t('lottery.contractTypeName')}</Text>
                            <Text className="font-medium">{employeeProfile?.contractTypeName || '-'}</Text>
                        </VStack>

                        <VStack className="gap-1">
                            <Text className="text-gray-500 font-semibold">{t('lottery.status')}</Text>
                            <View className="bg-green-500 rounded px-2 py-1">
                                <Text className="text-white text-sm">
                                    {employeeProfile?.employeeStatusName || 'Chưa xác định'}
                                </Text>
                            </View>
                        </VStack>
                    </HStack>
                </VStack> */}
            </ScrollView>

        </VStack>


    );
};

export default HrScreen;
