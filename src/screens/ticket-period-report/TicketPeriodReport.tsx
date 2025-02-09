import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Box, Button, ButtonText, ChevronLeftIcon, Divider, HStack, Icon, Pressable, RefreshControl, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, FlatList } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { formatCurrency } from "@/src/common/util/currency-format";
import {
    useTicketReturnCountingScreen
} from "@/src/hooks/domain/return-ticket-counting-screen/useTicketReturnCountingScreen";
import { TicketReturnCounting2stOrderDetailReturnCountingScreenRes } from "@/src/hooks/domain/return-ticket-counting-screen/types";
import { Footer } from '@expo/html-elements';
import { FilterIcon } from 'lucide-react-native';
import moment from 'moment';
import { useUser } from '../../hooks';
import { useCommonCode } from '../../hooks/domain/common-code/use-common-code';
import { chain, debounce, sumBy } from 'lodash';
import { useTicketReturnOrderCompany } from '../../hooks/domain/ticket-return-order-company/use-ticket-return-order-company';
import { ReturnedTicketZonePeriodReportRes } from '../../hooks/domain/ticket-return-order-company/types';
import { toDotNumberUnit } from '../../common/util/util';
import { useAddress } from '../../hooks/domain/address/use-address';
import { useAgency } from '../../hooks/domain/agency/use-agency';
interface ReturnedTicketZonePeriodReportGroup extends ReturnedTicketZonePeriodReportRes {
    isHeader: boolean;
    child?: ReturnedTicketZonePeriodReportRes[];
}
const TicketPeriodReport = () => {
    const [showActionsheet, setShowActionsheet] = useState(false)
    const { useCommonCodeById } = useCommonCode();
    const { data: statuses, refetch: getZone } = useCommonCodeById('CODE_NUMBER_STATUS')
    const handleClose = () => setShowActionsheet(false);
    const { useGetAllUserQuery } = useUser();
    const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: userError, refetch: getAllUser } = useGetAllUserQuery();
    // @ ------------------ States ------------------ @ //
    const [refreshing, setRefreshing] = useState(false);
    const [params, setParams] = useState<{ ticketPeriodId?: string, agencyId?: string, provinceId?: string }>(
        {
            ticketPeriodId: null,
            agencyId: null,
            provinceId: null,
        }
    );
    const [localParams, setLocalParams] = useState<{ ticketPeriodId?: string, agencyId?: string, provinceId?: string }>({
        ticketPeriodId: null,
        agencyId: null,
        provinceId: null,
    });
    const { useGetProvinceCitiesQuery } = useAddress();
    const { data: zones, isSuccess: isGetAllZoneSuccess, isLoading: isZoneLoading } = useGetProvinceCitiesQuery();
    const { useGetAllAgencyQuery } = useAgency();
    const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading } = useGetAllAgencyQuery({ isUsed: true });

    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetReturnedTicketZonePeriodReport } = useTicketReturnOrderCompany();
    const { data: res, error, isLoading, isError, refetch, isSuccess: getReportSuccess } = useGetReturnedTicketZonePeriodReport(
        params,
    );
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isLoading: isTicketPeriodLoading, isError: isTicketPeriodError, isSuccess: getTicketPeriodSuccess } = userGetAllTicketPeriod();
    // @ ------------------ Queries & Mutations ------------------ @ //



    // @ ------------------ Hooks ------------------ @ //
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);


    // @ ------------------ Functions & Callback functions ------------------ @ //
    const handleFilter = () => {
        setParams(localParams);
        setShowActionsheet(false);
    };
    const transformData = (data: ReturnedTicketZonePeriodReportRes[]): ReturnedTicketZonePeriodReportGroup[] => {
        let grouped = chain(data)
            .groupBy(d => d.zoneId)
            .map<ReturnedTicketZonePeriodReportGroup>((platform, id) => ({
                zoneId: id,
                zoneName: platform[0].zoneName,
                isHeader: true,
                agencyId: null,
                agencyName: null,
                child: platform,
                newConsumedQuantity: sumBy(platform, e => e.newConsumedQuantity),
                newStockOutQuantity: sumBy(platform, e => e.newStockOutQuantity),
                oldConsumedAmount: sumBy(platform, e => e.oldConsumedAmount),
                diffAmount: sumBy(platform, e => e.diffAmount),
                consumedPercent: sumBy(platform, e => e.newStockOutQuantity) !== 0
                    ? Math.round((sumBy(platform, e => e.newConsumedQuantity) / sumBy(platform, e => e.newStockOutQuantity)) * 1000) / 10
                    : null,
                newReturnedQuantity: sumBy(platform, e => e.newReturnedQuantity),
                newConsumedAmount: sumBy(platform, e => e.newConsumedAmount),
                orderIndex: platform[0].orderIndex,
            }))
            .orderBy(e => e.orderIndex)
            .value();

        return grouped.map(item => ({
            ...item,
            consumedPercent: Number.isFinite(item.consumedPercent) ? item.consumedPercent : null,
        }));
    };
    const [tableData, setTableData] = useState<ReturnedTicketZonePeriodReportGroup[]>([]);

    useEffect(() => {
        if (getReportSuccess) {
            var transformedData = transformData(res);
            setTableData(transformedData);
        }
    }, [getReportSuccess, res]);
    // useEffect(() => {
    //     if (ticketPeriods) {
    //         setLocalParams((prev) => ({ ...prev, ticketPeriodId: ticketPeriods[0]?.ticketPeriodId }));
    //         setLocalParams((prev) => ({ ...prev, ticketPeriodId: ticketPeriods[0]?.ticketPeriodId }));

    //     }
    // }, [ticketPeriods])
    const useReportTotals = (tableData) => {
        if (!tableData) return;
        const totalNewStockOutQuantity = useMemo(() => {
            return tableData.reduce((sum, e) => sum + (e.newStockOutQuantity || 0), 0);
        }, [tableData]);

        const totalNewReturnedQuantity = useMemo(() => {
            return tableData.reduce((sum, e) => sum + (e.newReturnedQuantity || 0), 0);
        }, [tableData]);

        const totalNewConsumedQuantity = useMemo(() => {
            return tableData.reduce((sum, e) => sum + (e.newConsumedQuantity || 0), 0);
        }, [tableData]);

        const totalNewConsumedAmount = useMemo(() => {
            return tableData.reduce((sum, e) => sum + (e.newConsumedAmount || 0), 0);
        }, [tableData]);

        const totalConsumedPercent = useMemo(() => {
            const totalConsumed = tableData.reduce((sum, e) => sum + (e.newConsumedQuantity || 0), 0);
            const totalStockOut = tableData.reduce((sum, e) => sum + (e.newStockOutQuantity || 0), 0);
            const percent = totalStockOut ? Math.round((totalConsumed / totalStockOut) * 1000) / 10 : null;
            return Number.isFinite(percent) ? percent : null;
        }, [tableData]);

        const totalOldConsumedAmount = useMemo(() => {
            return tableData.reduce((sum, e) => sum + (e.oldConsumedAmount || 0), 0);
        }, [tableData]);

        const totalDiffAmount = useMemo(() => {
            return tableData.reduce((sum, e) => sum + (e.diffAmount || 0), 0);
        }, [tableData]);

        return {
            totalNewStockOutQuantity,
            totalNewReturnedQuantity,
            totalNewConsumedQuantity,
            totalNewConsumedAmount,
            totalConsumedPercent,
            totalOldConsumedAmount,
            totalDiffAmount,
        };
    };
    const debouncedSetTextSearch = useCallback(
        debounce((value) => {
            setParams(prev => ({
                ...prev,
                codeNumber: value
            }));
        }, 300), // 300ms debounce
        []
    );
    const renderSummaryItem = ({ item, index }: { item: ReturnedTicketZonePeriodReportGroup; index: number }) => (
        <VStack key={index} className="border border-border-300 rounded-lg m-2 px-4 py-2 justify-between gap-3" space="sm">
            <Text className="text-slate-800 font-semibold text-lg"
            >
                {item?.zoneName}
            </Text>
            {
                item.child?.map((e, i) => (
                    <VStack key={i} className='gap-3'>
                        <Text
                            className="font-medium text-typography-900 italic"
                        >
                            {i + 1}. {e?.agencyName}(Mã: {e?.agencyId})
                        </Text>
                        <Text
                            className="font-medium text-typography-900"
                        >
                            {t('lottery.thisPeriod')}
                        </Text>
                        <HStack className="gap-3">
                            <VStack className="flex-1 gap-3">
                                <Text
                                    className="font-medium text-slate-500"
                                >
                                    {t('lottery.releasedAmount')}
                                </Text>
                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                >
                                    {item?.newStockOutQuantity ? toDotNumberUnit(item?.newStockOutQuantity) : '_'}
                                </Text>
                            </VStack>
                            <VStack className="flex-1 gap-3">
                                <Text
                                    className="font-medium text-slate-500"
                                >
                                    {t('lottery.ticketReturnAmount')}
                                </Text>
                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                >
                                    {item?.newReturnedQuantity ? toDotNumberUnit(item?.newReturnedQuantity) : '_'}
                                </Text>
                            </VStack>

                        </HStack>
                        <HStack className="gap-3">
                            <VStack className="flex-1 gap-3">
                                <Text
                                    className="font-medium text-slate-500"
                                >
                                    {t('lottery.quantity(ticket)')}
                                </Text>
                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                >
                                    {item?.newConsumedQuantity ? toDotNumberUnit(item?.newConsumedQuantity) : '_'}
                                </Text>
                            </VStack>
                            <VStack className="flex-1 gap-3">
                                <Text
                                    className="font-medium text-slate-500"
                                >
                                    {t('lottery.intoMoney')}
                                </Text>
                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                >
                                    {item?.newConsumedAmount ? toDotNumberUnit(item?.newConsumedAmount) : '_'}
                                </Text>
                            </VStack>
                        </HStack>
                        <VStack className="flex-1 gap-3">
                            <Text
                                className="font-medium text-slate-500"
                            >
                                {t('lottery.ticketCompareReleased')}
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {item?.consumedPercent ? item?.consumedPercent : '_'}
                            </Text>
                        </VStack>
                        <Text
                            className="font-medium text-typography-900"
                        >
                            {t('lottery.prevPeriod')}
                        </Text>
                        <VStack className="flex-1 gap-3">
                            <Text
                                className="font-medium text-slate-500"
                            >
                                {t('lottery.consumedRevenue')}
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {item?.oldConsumedAmount ? toDotNumberUnit(item?.oldConsumedAmount) : '_'}
                            </Text>
                        </VStack>
                        <HStack className="flex-1 gap-3">
                            <Text
                                className="font-medium text-slate-500"
                            >
                                {t('lottery.diffRevenueFromLastPeriod')}:
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {item?.diffAmount ? toDotNumberUnit(item?.diffAmount) : '_'}
                            </Text>
                        </HStack>
                        <Divider />
                    </VStack>
                ))
            }

        </VStack>
    )
    const totals = useReportTotals(res || []);

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center"
                space="xl">
                <MobileHeader title={t('lottery.detailedReportTallyingReturnedTickets')}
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
                        label={t("lottery.ticketPeriod")}
                        type="select"
                        onInputChange={function (value: string): void {
                            setParams(prev => ({
                                ...prev,
                                ticketPeriodId: value
                            }));
                        }}
                        defaultValue={params.ticketPeriodId}
                        options={ticketPeriods?.map((e) => ({
                            label: e.ticketPeriodId ?? '',
                            value: e.ticketPeriodId ?? "",
                        }))} />

                </HStack>
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
                    res && <FlatList
                        data={tableData}
                        renderItem={renderSummaryItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    >

                    </FlatList>
                )}
                <Footer>
                    {(res && res.length) && (
                        <VStack
                            className="border-t border-border-300 rounded-lg px-4 pt-3 pb-0 justify-between gap-1"
                            space="sm">
                            <Text className="text-slate-800 font-semibold text-lg">
                                {t('lottery.total')}
                            </Text>
                            <HStack>
                                <VStack className="flex-1 gap-1">
                                    <Text
                                        className="font-medium text-slate-500"
                                    >
                                        {t('lottery.releasedAmount')}
                                    </Text>
                                    <Text
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                        className='font-bold'
                                    >
                                        {totals.totalNewStockOutQuantity ? formatCurrency(totals.totalNewStockOutQuantity) : '_'}
                                    </Text>
                                </VStack>
                                <VStack className="flex-1 gap-1">
                                    <Text
                                        className="font-medium text-slate-500"
                                    >
                                        {t('lottery.ticketReturnAmount')}
                                    </Text>
                                    <Text
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                        className='font-bold'
                                    >
                                        {totals.totalNewReturnedQuantity ? formatCurrency(totals.totalNewReturnedQuantity) : '_'}
                                    </Text>
                                </VStack>

                            </HStack>
                            <HStack className="gap-1 justify-end">
                                <VStack className="flex-1 gap-1">
                                    <Text
                                        className="font-medium text-slate-500"
                                    >
                                        {t('lottery.quantity(ticket)')}
                                    </Text>
                                    <Text
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                        className='font-bold'
                                    >
                                        {totals.totalNewConsumedQuantity ? formatCurrency(totals.totalNewConsumedQuantity) : '_'}
                                    </Text>
                                </VStack>
                                <VStack className="flex-1 gap-1">
                                    <Text
                                        className="font-medium text-slate-500"
                                    >
                                        {t('lottery.intoMoney')}
                                    </Text>
                                    <Text
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                        className='font-bold'
                                    >
                                        {totals.totalNewConsumedAmount ? formatCurrency(totals.totalNewConsumedAmount) : '_'}
                                    </Text>
                                </VStack>
                            </HStack>
                            <HStack className="gap-1 justify-end">
                                <VStack className="flex-1 gap-1">
                                    <Text
                                        className="font-medium text-slate-500"
                                    >
                                        {t('lottery.ticketCompareReleased')}
                                    </Text>
                                    <Text
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                        className='font-bold'
                                    >
                                        {totals.totalConsumedPercent ? formatCurrency(totals.totalConsumedPercent) : '_'}
                                    </Text>
                                </VStack>
                                <VStack className="flex-1 gap-1">
                                    <Text
                                        className="font-medium text-slate-500"
                                    >
                                        {t('lottery.consumedRevenue')}
                                    </Text>
                                    <Text
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                        className='font-bold'
                                    >
                                        {totals?.totalOldConsumedAmount ? toDotNumberUnit(totals?.totalOldConsumedAmount) : '_'}
                                    </Text>
                                </VStack>
                            </HStack>
                            <VStack className="gap-1">
                                <Text
                                    className="font-medium text-slate-500"
                                >
                                    {t('lottery.diffRevenueFromLastPeriod')}
                                </Text>
                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                    className='font-bold'
                                >
                                    {totals.totalDiffAmount ? formatCurrency(totals.totalDiffAmount) : '_'}
                                </Text>

                            </VStack>
                        </VStack>
                    )}
                </Footer>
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
                                    provinceId: null,
                                    ticketPeriodId: null,
                                    agencyId: null
                                }));
                            }}>{t("lottery.reset")}</Text>
                        </HStack>
                    </VStack>
                    <VStack className="py-5 gap-3">
                        <HStack className="w-full justify-between gap-5 pb-3">
                            <CmInput
                                isReadOnly={isLoading}
                                className="flex-1"
                                type="select"
                                onInputChange={function (value: string): void {
                                    localParams.provinceId = value;
                                    setLocalParams((prev) => ({ ...prev, provinceId: value }));
                                }}
                                defaultValue={params.provinceId}
                                placeholder={t("lottery.selectZone")}
                                options={zones?.map((e) => ({
                                    label: e.name.toString(),
                                    value: e.provinceCityId ?? "",
                                }))}
                            />
                        </HStack>
                        <HStack>
                            <CmInput
                                className="flex-1"
                                inputText={localParams.agencyId ?? ''}
                                type="select"
                                placeholder={t("lottery.selectAgency")}
                                defaultValue={params.agencyId}
                                onInputChange={function (value: string): void {
                                    localParams.agencyId = value;
                                    setLocalParams((prev) => ({ ...prev, agencyId: value }));
                                }}
                                options={agencies?.map((e) => ({
                                    label: e.name.toString(),
                                    value: e.businessAgencyId ?? "",
                                }))}
                            />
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

        </View>
    );
};

export default TicketPeriodReport;