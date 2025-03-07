import React, { useCallback, useEffect, useState } from 'react';
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Button, ButtonText, ChevronLeftIcon, HStack, Icon, Pressable, RefreshControl, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, FlatList } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { FilterIcon } from 'lucide-react-native';
import { isNullOrWhiteSpace, toDotNumberUnit } from '../../common/util/util';
import { useTicketType } from '../../hooks/domain/ticket-type/use-ticket-type';
import { PrizeStructureTotalRewardReportRes } from '../../hooks/domain/prize-structure/types';
import { useTicketRewardWorkOrder } from '../../hooks/domain/ticket-reward-work-order/use-ticket-reward-work-order';
import moment from 'moment';
import { useAgency } from '@/src/hooks/domain/agency/use-agency';
import CustomAlertDialog from '../../components/ui/custom_dialog/custom_dialog';
const sortOrder = [
    'REWARD_TYPE_8',
    'REWARD_TYPE_7',
    'REWARD_TYPE_6',
    'REWARD_TYPE_5',
    'REWARD_TYPE_4',
    'REWARD_TYPE_3',
    'REWARD_TYPE_2',
    'REWARD_TYPE_1',
    'REWARD_TYPE_DB',
    'REWARD_TYPE_PDB',
    'REWARD_TYPE_KK'
];
const TotalRewardReportAgency = () => {
    const [isDialogOpenUserNotExistAgency, setIsDialogOpenUserNotExistAgency] = useState(false);
    const [showActionsheet, setShowActionsheet] = useState(false)
    const handleClose = () => setShowActionsheet(false);
    // @ ------------------ States ------------------ @ //
    const [refreshing, setRefreshing] = useState(false);
    const [params, setParams] = useState<{ ticketTypePriceId?: string, startDate?: string, endDate?: string, agencyId?: string, isAgency?: boolean }>(
        {
            isAgency: true,
            agencyId: null,
            ticketTypePriceId: null,
            startDate: moment().startOf('month').toISOString(),
            endDate: moment().endOf('month').toISOString(),
        }
    );
    const [localParams, setLocalParams] = useState<{ ticketTypePriceId?: string, startDate?: string, endDate?: string }>({
        ticketTypePriceId: null,
        startDate: moment().startOf('month').toISOString(),
        endDate: moment().endOf('month').toISOString(),
    });
    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetCurrentUserAgencyQuery } = useAgency();
    const { data: currentAgency, isError: isCurrentAgencyError, error: userAgencyError, isSuccess: isCurrentAgencySuccess } = useGetCurrentUserAgencyQuery()
    const { useTicketTypeByIdQuery } = useTicketType();
    const { data: ticketTypePrices, isSuccess: isGetByTicketTypeIdSuccess, isLoading: isTicketTypeLoading, refetch: getTicketType } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');
    const { useGetTotalRewardReportAgency } = useTicketRewardWorkOrder();
    const { data: res, error, isLoading, isError, refetch, isSuccess: getReportSuccess } = useGetTotalRewardReportAgency(
        params,
    );
    // @ ------------------ Queries & Mutations ------------------ @ //



    // @ ------------------ Hooks ------------------ @ //
    useEffect(() => {
        if (isCurrentAgencyError && userAgencyError.message.includes("lottery.userNotInAgency")) {
            setIsDialogOpenUserNotExistAgency(true);
        }
        if (isCurrentAgencySuccess && currentAgency) {
            setParams(prev => ({
                ...prev,
                agencyId: currentAgency.businessAgencyId
            }));
        }
    }, [isCurrentAgencyError, isCurrentAgencySuccess]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
            await getTicketType();
        }, 2000);
    }, []);


    // @ ------------------ Functions & Callback functions ------------------ @ //
    const handleFilter = () => {
        setParams(localParams);
        setShowActionsheet(false);
    };
    const [tableData, setTableData] = useState<PrizeStructureTotalRewardReportRes[]>([]);

    useEffect(() => {
        if (currentAgency && !isNullOrWhiteSpace(currentAgency.businessAgencyId)) {
            setParams(prev => ({
                ...prev,
                agencyId: currentAgency.businessAgencyId
            }))
            params.agencyId = currentAgency.businessAgencyId;
        }

    }, [currentAgency]);

    useEffect(() => {
        if (ticketTypePrices || isGetByTicketTypeIdSuccess) {
            setLocalParams((prev) => ({ ...prev, ticketTypePriceId: ticketTypePrices[0]?.ticketTypePriceId }));
            setParams((prev) => ({ ...prev, ticketTypePriceId: ticketTypePrices[0]?.ticketTypePriceId }));

        }
    }, [isGetByTicketTypeIdSuccess, ticketTypePrices])
    useEffect(() => {
        if (res && getReportSuccess) {
            const dataSort = [...res].filter(item => item.ticketQuantity && item.ticketAmount)
                .sort((a, b) => {
                    const indexA = sortOrder.indexOf(a.rewardTypeId);
                    const indexB = sortOrder.indexOf(b.rewardTypeId);
                    if (a.rewardTypeId === null) return 1;
                    if (b.rewardTypeId === null) return -1;
                    return indexA - indexB;
                });
            setTableData(dataSort);
        }
    }, [getReportSuccess, res]);
    const totalPrice = () => {
        if (!tableData) return;
        return tableData.reduce(
            (total, data) => total + (data.ticketExpenseAmount || 0),
            0
        );
    }
    const rewardScale = (price: number): number => {
        let total = totalPrice();
        return (price * 100) / total;
    }
    const renderSummaryItem = ({ item, index }: { item: PrizeStructureTotalRewardReportRes; index: number }) => (
        <VStack key={index} className="border border-border-300 rounded-lg m-2 px-4 py-2 justify-between gap-2" space="sm">
            {/* <Text className="text-slate-800 font-semibold text-lg"
            >
                {index + 1}. {item?.prizeName}
            </Text> */}
            <Text
                className="font-medium text-typography-900 text-lg"
            >
                {t('lottery.prizeStructureDetail')}
            </Text>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.prize')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        className='text-typography-900 font-bold italic underline'
                    >
                        {item?.prizeName ?? '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.value(d)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.prizePrice ? toDotNumberUnit(item?.prizePrice) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <Text
                className="font-medium text-typography-900 text-lg"
            >
                {t('lottery.ticketRewardByOrder')}
            </Text>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.quantity(ticket)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        className='text-typography-900 font-bold'
                    >
                        {item?.ticketQuantity ? toDotNumberUnit(item?.ticketQuantity) : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.value(d)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.ticketAmount ? toDotNumberUnit(item?.ticketAmount) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <Text
                className="font-medium text-typography-900 text-lg"
            >
                {t('lottery.ticketRewardNotMeetCondition')}
            </Text>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.quantity(ticket)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.ticketQuantityNotEligable ? toDotNumberUnit(item?.ticketQuantityNotEligable) : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.value(d)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.ticketNotEligableAmount ? toDotNumberUnit(item?.ticketNotEligableAmount) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <Text
                className="font-medium text-typography-900 text-lg"
            >
                {t('lottery.ticketRewardRealExpense')}
            </Text>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.quantity(ticket)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.ticketQuantityExpense ? toDotNumberUnit(item?.ticketQuantityExpense) : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.value(d)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.ticketExpenseAmount ? toDotNumberUnit(item?.ticketExpenseAmount) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <HStack className="flex-1 gap-2">
                <Text
                    className="font-medium text-slate-800"
                >
                    {t('lottery.ticketRewardRealExpense')}(%):
                </Text>
                <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    className='text-typography-900 font-bold'
                >
                    {item.ticketExpenseAmount ? rewardScale(item.ticketExpenseAmount).toFixed(1) : '_'}
                </Text>
            </HStack>
            <HStack className="flex-1 gap-2">
                <Text
                    className="font-medium text-slate-800"
                >
                    {t('lottery.prizeWinnerPersonalIncomeTax')}:
                </Text>
                <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    className='text-typography-900 font-bold'
                >
                    {item?.winnerPersonalIncomeTax ? toDotNumberUnit(item?.winnerPersonalIncomeTax) : '_'}
                </Text>
            </HStack>
        </VStack>
    )


    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.totalRewardReport')}
                    rightComponent={
                        <Pressable onPress={() => setShowActionsheet(true)
                        }>
                            <Icon as={FilterIcon} className="text-primary" size='xl' />
                        </Pressable>
                    }
                />
                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        type="datepicker"
                        inputText={localParams.startDate ?? ''}
                        onInputChange={function (value: string): void {
                            // localParams.startDate = value;
                            setParams((prev) => ({ ...prev, startDate: value }));
                            console.log(params);

                        }}
                    />
                    <CmInput
                        className="flex-1"
                        inputText={localParams.endDate ?? ''}
                        type="datepicker"
                        placeholder={t("lottery.toDate")}
                        onInputChange={function (value: string): void {
                            // localParams.endDate = value;
                            setParams((prev) => ({ ...prev, endDate: value }));
                        }}
                    />
                </HStack>

                {isLoading || isTicketTypeLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={onRefresh} /> : (
                    res && <FlatList
                        data={tableData}
                        renderItem={renderSummaryItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    >

                    </FlatList>
                )}
                {/* <Footer>
                    <View className="pt-4  bg-white border-t border-border-300">
                        {
                            <HStack className="justify-evenly items-center">
                                <Pressable onPress={() => navigateToFile('https://uat.quantri.xosobinhphuoc.vn/Exports/BC_Nhanh1739499392468.xlsx')}>
                                    {<VStack className="gap-2 items-center">
                                        <Icon as={FileIcon} size='md' />
                                        <Text className="text-sm">
                                            {t('lottery.share')}
                                        </Text>
                                    </VStack>}
                                </Pressable>
                            </HStack>
                        }
                    </View>
                </Footer> */}
            </VStack>
            {showActionsheet && <Actionsheet isOpen={showActionsheet} onClose={handleClose}>
                <ActionsheetBackdrop />
                <ActionsheetContent className="w-full ios:pb-20 android:pb-10">
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <VStack className=" w-full">
                        <HStack
                            className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between"
                            space="md"
                        >
                            <HStack className="items-center" space="xl">
                                <Pressable
                                    onPress={() => {

                                        setShowActionsheet(false)
                                    }}
                                >
                                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                </Pressable>
                                <Text className="text-slate-900 bold" size="xl">{t('com.filterKit')}</Text>
                            </HStack>
                            <Text onPress={() => {
                                setLocalParams((prevParams) => ({
                                    ...prevParams,
                                    startDate: moment().startOf('month').toISOString(),
                                    endDate: moment().endOf('month').toISOString(),
                                }));
                            }}>{t("lottery.reset")}</Text>
                        </HStack>
                    </VStack>
                    <VStack className="py-5 gap-2">
                        <HStack className="w-full justify-between gap-5 pb-3">
                            <CmInput
                                isShowNotSelectedOption={false}
                                className="flex-1"
                                label={t("lottery.faceValue")}
                                type="select"
                                onInputChange={function (value: string): void {
                                    setParams(prev => ({
                                        ...prev,
                                        ticketPeriodId: value
                                    }));
                                }}
                                defaultValue={params.ticketTypePriceId}
                                options={ticketTypePrices?.map((e) => ({
                                    label: e.name ?? '',
                                    value: e.ticketTypePriceId ?? "",
                                }))} />
                        </HStack>

                    </VStack>
                    <Button
                        className="w-full mx-10 mt-10  "
                        size="md"
                        variant="solid"
                        onPress={handleFilter}
                    >
                        <ButtonText>{t('lottery.choose')}</ButtonText>
                    </Button>
                </ActionsheetContent>

            </Actionsheet>}
            <CustomAlertDialog
                isOpen={isDialogOpenUserNotExistAgency}
                onClose={() => setIsDialogOpenUserNotExistAgency(false)}
                title={t('lottery.userIsNotInTheAgent')}
                description={t('lottery.uerCurrentlyLoggedInIsNotInTheAgent')}
                cancelText={t('lottery.close')}
                onCancel={() => { setIsDialogOpenUserNotExistAgency(false) }}
            />
        </View>
    );
};

export default TotalRewardReportAgency;