import {
    VStack,
    ScrollView,
    Box,
    RefreshControl,
    View,
    Text,
    Divider,
    HStack,
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    Checkbox,
    CheckboxIndicator,
    CheckboxIcon,
    CheckIcon
} from "../../components/ui";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import React, { useCallback, useEffect } from "react";
import { t } from "i18next";
import { useState } from "react";
import { ActivityIndicator } from "react-native";
import { useEmployeesProfile } from "../../hooks/domain/employee-profile/use-employee-profile-agency";
import CustomSegmentedControl from "../../components/ui/CustomSegmentedControl/CustomSegmentedControl";
import { API_URL } from "../../services/instance";
import moment from "moment";
import { useContract } from "../../hooks/domain/contract/use-contract";
import { RootStackParamList } from "../../navigation/types";
import { RouteProp } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { CmDocument } from "../../components/system/document/document";
import { CmActivity } from "../../components/system/activity/activity";
const DetailContractScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailContractScreen> }) => {
    const { useGetContractById } = useContract();
    const { data: res, error, isLoading, isError, refetch, isSuccess } = useGetContractById(route.params.id);

    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [tabIndex, setTabIndex] = useState(0);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);


    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.contract')} />
                <CustomSegmentedControl
                    values={[t('lottery.general*'), t('lottery.document'),
                    t('lottery.diary'),]}
                    selectedIndex={tabIndex}
                    onChange={
                        setTabIndex}
                />
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> :
                    (isError) ? <Refresh onPress={onRefresh}
                    /> :
                        (
                            <ScrollView className="px-4" refreshControl={
                                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                            }>

                                {tabIndex == 0 && (
                                    <VStack className="flex-1">
                                        <Box className="bg-white rounded-lg border border-gray-200 shadow p-4 mb-3">
                                            {/* Header */}
                                            <Text className="text-lg text-black font-medium mb-2">{t('lottery.general')}</Text>
                                            <Divider className="mb-3" />

                                            {/* Số hợp đồng & trạng thái */}
                                            <HStack className="mb-3 space-between">
                                                <VStack className="flex-1">
                                                    <Text className="font-medium text-slate-500">{t('lottery.contractNo')}</Text>
                                                    <Text className="text-lg">{res?.contractVersionCode || '-'}</Text>
                                                </VStack>
                                                <VStack className="flex-1 items-start">
                                                    <Text className="font-medium text-slate-500">{t('lottery.contractStatus')}</Text>
                                                    <Text
                                                        className="text-white px-2 py-1 rounded"
                                                        style={{ backgroundColor: res?.contractStatusColor || '#ccc' }}
                                                    >
                                                        {res?.contractStatusName || '-'}
                                                    </Text>
                                                </VStack>
                                            </HStack>

                                            {/* Tên hợp đồng */}
                                            <VStack className="mb-3">
                                                <Text className="font-medium text-slate-500">{t('lottery.contractName')}</Text>
                                                <Text className="text-lg">{res?.contractVersionName || '-'}</Text>
                                            </VStack>

                                            {/* Loại HĐ & Ngày ký */}
                                            <HStack className="mb-3 space-between">
                                                <VStack className="flex-1">
                                                    <Text className="font-medium text-slate-500">{t('lottery.contractType')}</Text>
                                                    <Text className="text-lg">{res?.contractTypeName || '-'}</Text>
                                                </VStack>
                                                <VStack className="flex-1">
                                                    <Text className="font-medium text-slate-500">{t('lottery.signingDate')}</Text>
                                                    <Text className="text-lg">{res?.signingDate ? moment(res?.signingDate).format('DD/MM/YYYY') : '_'}</Text>
                                                </VStack>
                                            </HStack>

                                            {/* Thời hạn HĐ & Ngày hết hạn */}
                                            <HStack className="mb-3 space-between">
                                                <VStack className="flex-1">
                                                    <Text className="font-medium text-slate-500">{t('lottery.contractTerm')}</Text>
                                                    <Text className="text-lg">{res?.contractPeriodName || '-'}</Text>
                                                </VStack>
                                                <VStack className="flex-1">
                                                    <Text className="font-medium text-slate-500">{t('lottery.expiryDate')}</Text>
                                                    <Text className="text-lg">{res?.expiryDate ? moment(res?.expiryDate).format('DD/MM/YYYY') : '_'}</Text>
                                                </VStack>
                                            </HStack>

                                            {/* Đơn vị công tác & Vị trí công việc */}
                                            <HStack className="mb-3 space-between">
                                                <VStack className="flex-1">
                                                    <Text className="font-medium text-slate-500">{t('lottery.department')}</Text>
                                                    <Text className="text-lg">{res?.departmentName || '-'}</Text>
                                                </VStack>
                                                <VStack className="flex-1">
                                                    <Text className="font-medium text-slate-500">{t('lottery.jobPosition')}</Text>
                                                    <Text className="text-lg">{res?.jobPositionName || '-'}</Text>
                                                </VStack>
                                            </HStack>

                                            {/* Lương cơ bản & Lương đóng BH */}
                                            <HStack className="mb-3 space-between">
                                                <VStack className="flex-1">
                                                    <Text className="font-medium text-slate-500">{t('lottery.salaryBasic')}</Text>
                                                    <Text className="text-lg">
                                                        {res?.salaryBasic?.toLocaleString() || '-'}
                                                    </Text>
                                                </VStack>
                                                <VStack className="flex-1">
                                                    <Text className="font-medium text-slate-500">{t('lottery.salarySocialInsurance')}</Text>
                                                    <Text className="text-lg">
                                                        {res?.salarySocialInsurance?.toLocaleString() || '-'}
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                        </Box>
                                    </VStack>
                                )}

                            </ScrollView>
                        )}
                <VStack>
                    {tabIndex == 1 &&
                        (
                            isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={onRefresh} /> : (
                                res?.contractVersionId ?
                                    <CmDocument pageId='PAGE_COLUMN_CONFIG_CONTRACT_VERSION' pageKey={res?.contractVersionId ?? ''} />
                                    : null
                            ))
                    }

                    {tabIndex == 2 && (
                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={onRefresh} /> : (
                            res?.contractVersionId ?
                                <CmActivity pageId={"PAGE_COLUMN_CONFIG_CONTRACT_VERSION"} pageKey={res?.contractVersionId ?? ''} />
                                : null
                        )

                    )
                    }
                </VStack>

            </VStack>

        </View>
    );
};

export default DetailContractScreen;