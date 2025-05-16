import React, { useCallback, useEffect, useState } from 'react';
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Button, ButtonText, ChevronLeftIcon, Divider, HStack, Icon, Pressable, RefreshControl, ScrollView, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { formatCurrency } from "@/src/common/util/currency-format";
import {
    useTicketReturnCountingScreen
} from "@/src/hooks/domain/return-ticket-counting-screen/useTicketReturnCountingScreen";
import { TicketReturnCountingByAgencyReportRes } from "@/src/hooks/domain/return-ticket-counting-screen/types";
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from 'expo-router';
import { RootStackParamList } from '../../navigation/types';
import { Footer } from '@expo/html-elements';
import { Paths } from '../../navigation/paths';
import { FileIcon } from 'lucide-react-native';
import moment from 'moment';

const TicketReturnCountingByAgencyReportScreen = () => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [showTotal, setShowTotal] = useState(false)

    const handleClose = () => { setShowTotal(false) };
    const { useGetAllAgencyQuery } = useAgency();
    const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading, isError: isAgencyError } = useGetAllAgencyQuery({ isUsed: true });
    // @ ------------------ States ------------------ @ //

    const [refreshing, setRefreshing] = useState(false);
    const [params, setParams] = useState<{ ticketPeriodId: string, agencyId: string }>({ ticketPeriodId: null, agencyId: null });
    // @ ------------------ States ------------------ @ //


    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetByCurrentAgencyReport, useExportExcel } = useTicketReturnCountingScreen()
    const { data: res, error, isLoading, isError, refetch } = useGetByCurrentAgencyReport(params);
    const [isDialogOpenUserNotExistAgency, setIsDialogOpenUserNotExistAgency] = useState(false);
    const { refetch: exportExcel, isLoading: isExportLoading, isSuccess: isExportSuccess, isError: isExportError } = useExportExcel(
        [params.agencyId], params,
    );
    const navigateToFile = async () => {
        const res = await exportExcel();
        if (res.data) {
            navigation.navigate(Paths.FileView, {
                url: res.data,
                title: t('lottery.ticketReturnCountingByAgencyReport')
            });
            return;
        }
        // Bắt lỗi từ res.error hoặc res.failureReason
        const errorKey = (res.error || res.failureReason) as unknown as String;
        if (errorKey) {
            switch (errorKey) {
                case "error.failedFindingTemplate":
                    alert(t('message.failedFindingTemplate'));
                    break;
                case "error.noData":
                    alert(t('message.noData'));
                    break;
                default:
                    alert(t('message.unknownError'));
                    break;
            }
        }
    };

    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isSuccess: isGetAllTicketPeriodSuccess, isLoading: isTicketPeriodLoading, isError: isTicketPeriodError, refetch: getAllTicketPeriod } = userGetAllTicketPeriod();
    // @ ------------------ Queries & Mutations ------------------ @ //



    // @ ------------------ Hooks ------------------ @ //
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
            await getAllTicketPeriod();
        }, 2000);
    }, []);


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


    useEffect(() => {
        if (ticketPeriods && isGetAllTicketPeriodSuccess) {
            const now = moment();
            const closestTicketPeriod = ticketPeriods.reduce((prev, curr) => {
                return Math.abs(moment(curr.rewardDate).diff(now)) < Math.abs(moment(prev.rewardDate).diff(now))
                    ? curr
                    : prev;
            });
            setParams((prev) => ({ ...prev, ticketPeriodId: closestTicketPeriod.ticketPeriodId }));
        }
    }, [isGetAllTicketPeriodSuccess, ticketPeriods])
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.ticketReturnCountingByAgencyReport')} />
                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        label={t("lottery.ticketPeriod")}
                        type="select"
                        onInputChange={function (value: string): void {
                            setParams(prev => ({
                                ...prev,
                                ticketPeriodId: value
                            }));
                        }}
                        inputText={params.ticketPeriodId}
                        options={ticketPeriods?.map((e) => ({
                            label: e.ticketPeriodId ?? '',
                            value: e.ticketPeriodId ?? "",
                        }))} />
                    <CmInput
                        className="flex-1"
                        label={t("lottery.agency")}
                        type="select"
                        options={agencies?.map((e) => ({
                            label: e.name ?? '',
                            value: e.businessAgencyId ?? "",
                        }))}
                        onInputChange={function (value: string): void {
                            setParams(prev => ({
                                ...prev,
                                agencyId: value
                            }));
                        }}
                    />
                </HStack>
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={onRefresh} /> : (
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
                                            className="text-typography-900 text-base"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.returnTicketZone')}: {item.zoneName}
                                        </Text>

                                        <Divider />

                                        <Text
                                            className="text-typography-900 text-base"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.returnerName')}: {item.returnerName}
                                        </Text>

                                        <Divider />

                                        <Text
                                            className="text-typography-900 text-base"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.ticketType')}: {formatCurrency(10000)} {t('com.dong')}
                                        </Text>


                                        <Text
                                            className="text-typography-900 text-base"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.accordingRewardOrder')}: {formatCurrency(item.ticketReturnQuantity)}
                                        </Text>

                                        <HStack className='gap-2'>
                                            <Text
                                                className="text-typography-900 text-base flex-1"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('com.redundant')}: {item.surplusQuantity ? formatCurrency(item.surplusQuantity) : '_'}
                                            </Text>

                                            <Text
                                                className="text-typography-900 text-base flex-1"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('com.lack')}: {item.missingQuantity ? formatCurrency(item.missingQuantity) : '_'}
                                            </Text>
                                        </HStack>

                                    </VStack>
                                );
                            })}


                        </VStack>
                    </ScrollView>
                )
                }
                <Footer>
                    {(res && res.length) && (
                        <VStack
                            className="border-t border-border-300 rounded-lg px-4 pt-3 justify-between gap-1"
                            space="sm">
                            <HStack className="justify-evenly items-center">
                                <Pressable onPress={() => navigateToFile()}>
                                    {<VStack className="gap-2 items-center">
                                        {!isExportLoading || isExportError ? <Icon as={FileIcon} size='md' /> : <ActivityIndicator className="items-center" size="small" />}
                                        <Text className="text-md">
                                            {!isExportLoading || isExportError ? t('lottery.exportExcel') : t('lottery.theFileIsBeingCreated')}
                                        </Text>
                                    </VStack>}
                                </Pressable>
                            </HStack>
                            <Button
                                size="md"
                                variant="solid"
                                onPress={() => setShowTotal(true)}
                            >
                                <ButtonText>{t('lottery.total')}</ButtonText>
                            </Button>
                        </VStack>
                    )}
                </Footer>
                {/* {(res && res.length > 0) && <Footer>
                    <VStack className="border-t border-border-300 rounded-lg px-4 pt-3 pb-0 justify-between gap-3" space="sm">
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
                </Footer>} */}
                {showTotal && (res && res.length > 0) && <Actionsheet isOpen={showTotal} onClose={handleClose}>
                    <ActionsheetBackdrop />
                    <ActionsheetContent className="w-full ios:pb-20 android:pb-10">
                        <ActionsheetDragIndicatorWrapper>
                            <ActionsheetDragIndicator />
                        </ActionsheetDragIndicatorWrapper>
                        <VStack className=" w-full gap-3 my-3">
                            <HStack
                                className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between"
                                space="md"
                            >
                                <HStack className="items-center" space="xl">
                                    <Pressable
                                        onPress={handleClose}
                                    >
                                        <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                    </Pressable>
                                </HStack>

                            </HStack>
                        </VStack>
                        <VStack className="pt-3 pb-0 justify-between gap-3" space="sm">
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
                        <Button
                            className="w-full mx-10 mt-10  "
                            size="md"
                            variant="solid"
                            onPress={() => setShowTotal(false)}
                        >
                            <ButtonText>{t('lottery.close')}</ButtonText>
                        </Button>
                    </ActionsheetContent>
                </Actionsheet>}
            </VStack>

        </View>
    );
};

export default TicketReturnCountingByAgencyReportScreen;