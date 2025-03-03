import React, { useCallback, useEffect, useState } from 'react';
import { Box, Divider, HStack, RefreshControl, ScrollView, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import { PrizeStructureDetailRes } from "@/src/hooks/domain/prize-structure/types";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { formatCurrency } from "@/src/common/util/currency-format";
import {
    useTicketReturnCountingScreen
} from "@/src/hooks/domain/return-ticket-counting-screen/useTicketReturnCountingScreen";
import { isNullOrWhiteSpace } from "@/src/common/util/util";
import { TicketReturnCountingByAgencyReportRes } from "@/src/hooks/domain/return-ticket-counting-screen/types";
import CustomAlertDialog from '../../components/ui/custom_dialog/custom_dialog';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from 'expo-router';
import { RootStackParamList } from '../../navigation/types';
import { RotatingLogoLoading } from '../../components/ui/rotating-logo-loading/rotating-logo-loading';
import { useTicketType } from '../../hooks/domain/ticket-type/use-ticket-type';

const ConsumedReportAgency = () => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

    // @ ------------------ States ------------------ @ //

    const [refreshing, setRefreshing] = useState(false);
    const [params, setParams] = useState<{ ticketPeriodId: string, agencyId: string }>({ ticketPeriodId: null, agencyId: null });
    // @ ------------------ States ------------------ @ //


    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetCurrentUserAgencyQuery } = useAgency();
    const { data: currentAgency, error: currentAgencyErr, isError: isCurrentAgencyError, error: userAgencyError } = useGetCurrentUserAgencyQuery()
    const { useGetByCurrentAgencyReport } = useTicketReturnCountingScreen()
    const { data: res, error, isLoading, isError, refetch } = useGetByCurrentAgencyReport({ ticketPeriodId: params.ticketPeriodId, agencyId: params.agencyId });
    const [isDialogOpenUserNotExistAgency, setIsDialogOpenUserNotExistAgency] = useState(false);



    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isLoading: isTicketPeriodLoading, isError: isTicketPeriodError, isSuccess: getTicket } = userGetAllTicketPeriod({ ticketPeriodStatusId: 'TICKET_PERIOD_STATUS_CONFIRMED' });
    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useTicketTypeByIdQuery } = useTicketType();
    const { data: ticketTypePrices, isSuccess: isGetByTicketTypeIdSuccess, isLoading: isTicketTypeLoading } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');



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
    }, [isCurrentAgencyError]);

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <Box>
                    <MobileHeader title={t('lottery.consumedReportAgency')} />
                </Box>

                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        label={t("lottery.ticketPeriod")}
                        type="select"
                        options={ticketPeriods?.map((e) => ({
                            label: e.ticketPeriodId ?? '',
                            value: e.ticketPeriodId ?? "",
                        }))}
                        onInputChange={function (value: string): void {
                            setParams(prev => ({
                                ...prev,
                                ticketPeriodId: value
                            }));
                        }}
                    />
                </HStack>
                {isLoading ? <RotatingLogoLoading /> : (isError) ? <Refresh onPress={refetch} /> : (
                    <ScrollView className="px-4" refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>
                        <VStack className="gap-5" style={{ flex: 3 }}>
                            {res?.map((item, index) => {
                                return (
                                    <VStack key={index} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                        <Text className="text-slate-800 font-semibold text-lg"
                                        >
                                            {t('lottery.general')}
                                        </Text>


                                        <Text
                                            className="text-typography-900 text-base font-medium"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.returnTicketZone')}: {item.zoneName}
                                        </Text>

                                        <Divider />

                                        <Text
                                            className="text-typography-900 text-base font-medium"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.returnerName')}: {item.returnerName}
                                        </Text>

                                        <Divider />

                                        <Text
                                            className="text-typography-900 text-base font-medium text-lg"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.ticketType')}: {formatCurrency(10000)} {t('com.dong')}
                                        </Text>


                                        <Text
                                            className="text-typography-900 text-base font-medium"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.accordingRewardOrder')}: {formatCurrency(item.ticketReturnQuantity)}
                                        </Text>

                                        <Text
                                            className="text-typography-900 text-base font-medium"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('com.redundant')}: {item.surplusQuantity ? formatCurrency(item.surplusQuantity) : '_'}
                                        </Text>

                                        <Text
                                            className="text-typography-900 text-base font-medium"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('com.lack')}: {item.missingQuantity ? formatCurrency(item.missingQuantity) : '_'}
                                        </Text>

                                    </VStack>
                                );
                            })}

                            {res && res.length ? (
                                <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                    <Text className="text-slate-800 font-semibold text-lg"
                                    >
                                        {t('lottery.total')}
                                    </Text>


                                    <Text
                                        className="text-typography-900 text-base font-medium"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('lottery.accordingRewardOrder')}: {formatCurrency(totalTicketReturnQuantity(res))}
                                    </Text>

                                    <Text
                                        className="text-typography-900 text-base font-medium"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('com.redundant')}: {totalSurplusQuantity(res) ? formatCurrency(totalSurplusQuantity(res)) : '_'}
                                    </Text>
                                    <Text
                                        className="text-typography-900 text-base font-medium"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('com.lack')}: {totalMissingQuantity(res) ? formatCurrency(totalMissingQuantity(res)) : '_'}
                                    </Text>
                                </VStack>
                            ) : <></>}
                        </VStack>
                    </ScrollView>
                )
                }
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

export default ConsumedReportAgency;