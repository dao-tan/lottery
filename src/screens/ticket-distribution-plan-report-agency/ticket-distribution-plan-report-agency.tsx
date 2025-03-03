import React, { useCallback, useEffect, useState } from 'react';
import { Box, Divider, HStack, RefreshControl, ScrollView, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, FlatList } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import { PrizeStructureDetailRes } from "@/src/hooks/domain/prize-structure/types";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { formatCurrency } from "@/src/common/util/currency-format";
import {
    useTicketReturnCountingScreen
} from "@/src/hooks/domain/return-ticket-counting-screen/useTicketReturnCountingScreen";
import { isNullOrWhiteSpace, toDotNumberUnit } from "@/src/common/util/util";
import { TicketReturnCountingByAgencyReportRes } from "@/src/hooks/domain/return-ticket-counting-screen/types";
import CustomAlertDialog from '../../components/ui/custom_dialog/custom_dialog';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from 'expo-router';
import { RootStackParamList } from '../../navigation/types';
import { useTicketDistributionPlan } from '../../hooks/domain/ticket-distribution-plan/use-ticket-distribution-plan';
import { RotatingLogoLoading } from '../../components/ui/rotating-logo-loading/rotating-logo-loading';
import moment from 'moment';

const TicketDistributionPlanReportAgency = () => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    // @ ------------------ States ------------------ @ //
    const [refreshing, setRefreshing] = useState(false);
    const [agencyId, setAgencyId] = useState(null);
    const [params, setParams] = useState<{ ticketPeriodId: string, agencyId: string }>({ ticketPeriodId: null, agencyId: null });
    // @ ------------------ States ------------------ @ //


    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetCurrentUserAgencyQuery } = useAgency();
    const { data: currentAgency, isError: isCurrentAgencyError, error: userAgencyError, isSuccess: isCurrentAgencySuccess } = useGetCurrentUserAgencyQuery()
    const { useGetReportByCurrentAgency } = useTicketDistributionPlan();
    const { data: res, error, isLoading, isError, refetch } = useGetReportByCurrentAgency(agencyId);
    const [isDialogOpenUserNotExistAgency, setIsDialogOpenUserNotExistAgency] = useState(false);
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isLoading: isTicketPeriodLoading, isError: isTicketPeriodError, isSuccess: getTicket } = userGetAllTicketPeriod();
    // @ ------------------ Queries & Mutations ------------------ @ //



    // @ ------------------ Hooks ------------------ @ //
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);


    useEffect(() => {
        if (currentAgency && !isNullOrWhiteSpace(currentAgency.businessAgencyId)) {
            setParams(prev => ({
                ...prev,
                agencyId: currentAgency.businessAgencyId
            }))
        }

    }, [currentAgency]);
    // @ ------------------ Hooks ------------------ @ //


    // @ ------------------ Functions & Callback functions ------------------ @ //
    const totalTicketReturnQuantity = (listOfData: TicketReturnCountingByAgencyReportRes[]): number => {
        return listOfData.reduce(
            (total, data) => total + (data.ticketReturnQuantity || 0),
            0
        );
    }

    const totalSurplusQuantity = (listOfData: TicketReturnCountingByAgencyReportRes[]): number => {
        return listOfData.reduce(
            (total, data) => total + (data.surplusQuantity || 0),
            0
        );
    }

    const totalMissingQuantity = (listOfData: TicketReturnCountingByAgencyReportRes[]): number => {
        return listOfData.reduce(
            (total, data) => total + (data.missingQuantity || 0),
            0
        );
    }


    // @ ------------------ Functions & Callback functions ------------------ @ //




    // @ ------------------ Rendering ------------------ @ //
    useEffect(() => {
        if (isCurrentAgencyError && userAgencyError.message.includes("lottery.userNotInAgency")) {
            setIsDialogOpenUserNotExistAgency(true);
        }
        if (isCurrentAgencySuccess && currentAgency) {
            setAgencyId(currentAgency.businessAgencyId)
        }
    }, [isCurrentAgencyError, isCurrentAgencySuccess]);

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.ticketDistributionPlanReportAgency')} />
                {isLoading ? <RotatingLogoLoading /> : (isError) ? <Refresh onPress={onRefresh} /> : (
                    res && <FlatList
                        data={res}
                        renderItem={({ item }) => (
                            <VStack className="border border-border-300 rounded-lg p-4 justify-between mx-3 my-2" space="sm">
                                <HStack>
                                    <VStack className="flex-1 gap-2">
                                        <Text
                                            className="font-medium text-slate-500"
                                        >
                                            {t('lottery.ticketPeriod')}
                                        </Text>
                                        <Text className="text-typography-800"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {item?.ticketPeriodId ?? '_'}
                                        </Text>
                                    </VStack>
                                    <VStack className="flex-1 gap-2">
                                        <Text
                                            className="font-medium text-slate-500"
                                        >
                                            {t('lottery.rewardDate')}
                                        </Text>
                                        <Text className="text-typography-800"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {item.rewardDate ? moment(item.rewardDate).format('DD/MM/YYYY') : '_'}
                                        </Text>
                                    </VStack>
                                </HStack>
                                <HStack>
                                    <VStack className="flex-1 gap-2">
                                        <Text
                                            className="font-medium text-slate-500"
                                        >
                                            {t('lottery.batchAmount')}
                                        </Text>
                                        <Text className="text-typography-800"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {item?.ticketTreeQuantity ?? '_'}
                                        </Text>
                                    </VStack>
                                    <VStack className="flex-1 gap-2">
                                        <Text
                                            numberOfLines={1}
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                            className="font-medium text-slate-500"
                                        >
                                            {t('lottery.increase/decrease(batch)previousPeriod')}
                                        </Text>
                                        <Text className="text-typography-800"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {item.differenceQuantity ? toDotNumberUnit(item.differenceQuantity) : '0'}
                                        </Text>
                                    </VStack>
                                </HStack>
                            </VStack>)}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    >
                    </FlatList>
                )}
            </VStack>
            <CustomAlertDialog
                isOpen={isDialogOpenUserNotExistAgency}
                onClose={() => setIsDialogOpenUserNotExistAgency(false)}
                title={t('lottery.userIsNotInTheAgent')}
                description={t('lottery.uerCurrentlyLoggedInIsNotInTheAgent')}
                cancelText={t('lottery.close')}
                onCancel={() => { setIsDialogOpenUserNotExistAgency(false); navigation.goBack(); }}
            />
        </View>
    );
};

export default TicketDistributionPlanReportAgency;