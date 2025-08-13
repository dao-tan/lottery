import {
    Box,
    HStack,
    RefreshControl,
    Text,
    View,
    VStack
} from '@common-ui';
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "@/src/navigation/types";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { FlatList, Pressable } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import moment from "moment";
import { Paths } from '@/src/navigation/paths';
import { RotatingLogoLoading } from '../../components/ui/rotating-logo-loading/rotating-logo-loading';
import { useContract } from '../../hooks/domain/contract/use-contract';
import { useUser } from '../../hooks';
import { ContractRes } from '../../hooks/domain/contract/types';

const ContractScreen = () => {
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes, isSuccess: isCurrentUserSuccess, isLoading: isCurrentUserLoading, isError: isCurrentUserError, refetch: getUser } = useGetCurrentUserQuery();
    const [userId, setUserId] = useState(null);
    const { useGetContracts } = useContract();
    const { data: res, isLoading, isError, refetch } = useGetContracts(userId);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

    const navigateDetail = (id: string) => {
        navigation.navigate(Paths.DetailContractScreen, { id });
    };
    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
        }, 2000);
    }, []);
    useEffect(() => {
        if (isCurrentUserSuccess) {
            setUserId(userRes.user.id);
        }
    }, [isCurrentUserSuccess])
    const contractItem = ({ item, index }: { item: ContractRes; index: number }) => (
        <Pressable key={index} onPress={() => navigateDetail(item.contractVersionId)}>
            <VStack className="border border-border-300 rounded-lg m-2 px-4 py-2 justify-between gap-3" space="sm">
                <Text
                    className="text-typography-900 text-base font-medium"
                    numberOfLines={2} // Limit to 2 lines
                    ellipsizeMode="tail" // Add "..." at the end if truncated
                >
                    {t('lottery.rewardedOrder')}  #{item.contractVersionCode ?? '_'}
                </Text>
                <Text
                    className="text-md"
                    numberOfLines={1} // Single line with ellipses
                    ellipsizeMode="tail"
                >
                    {item.contractTypeName ?? '_'}
                </Text>
                <HStack className="justify-between" space="md" reversed={false} >
                    <Box className={`border border-border-300 rounded-lg  py-2 px-5 ${item.contractStatusId === 'CONTRACT_STATUS_NEW'
                        ? "bg-gray-700" : item.contractStatusId === 'CONTRACT_STATUS_APPROVED' ? "bg-cyan-700" : item.contractStatusId === 'CONTRACT_STATUS_DONE' ? "bg-green-600"
                            : ""
                        }`}
                    >
                        <Text className='text-typography-0'>
                            {t(item.contractStatusName ?? '_')}
                        </Text>
                    </Box>
                    <VStack className='gap-1'>
                        <Text className="text-md text-blacK">
                            {item.signingDate ? moment(item.signingDate).format('DD/MM/YYYY') : '_'}
                        </Text>

                    </VStack>
                </HStack>
            </VStack>
        </Pressable>
    )
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <Box className="w-full">
                    <MobileHeader title={t('lottery.contract')} />
                </Box>

                {isLoading ? <RotatingLogoLoading /> : (isError) ? <Refresh onPress={refetch} /> : (
                    res && <FlatList
                        data={res}
                        renderItem={contractItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    />
                )
                }
            </VStack>


        </View>

    );
};

export default ContractScreen;