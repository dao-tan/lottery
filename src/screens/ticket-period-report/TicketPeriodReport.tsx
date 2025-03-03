import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Button, ButtonText, ChevronLeftIcon, Divider, HStack, Icon, Pressable, RefreshControl, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, FlatList } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { Footer } from '@expo/html-elements';
import { FileIcon, FilterIcon, ViewIcon } from 'lucide-react-native';
import { chain, sumBy } from 'lodash';
import { useTicketReturnOrderCompany } from '../../hooks/domain/ticket-return-order-company/use-ticket-return-order-company';
import { ReturnedTicketZonePeriodReportRes } from '../../hooks/domain/ticket-return-order-company/types';
import { toDotNumberUnit } from '../../common/util/util';
import { useAddress } from '../../hooks/domain/address/use-address';
import { useAgency } from '../../hooks/domain/agency/use-agency';
import { RootStackParamList } from '../../navigation/types';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from 'expo-router';
import { Paths } from '../../navigation/paths';
import { AxiosError } from 'axios';
import { CommonActionSheet } from '../../components/ui/common-action-sheet/common-action-sheet';
import { RotatingLogoLoading } from '../../components/ui/rotating-logo-loading/rotating-logo-loading';
interface ReturnedTicketZonePeriodReportGroup extends ReturnedTicketZonePeriodReportRes {
    isHeader: boolean;
    child?: ReturnedTicketZonePeriodReportRes[];
}
const TicketPeriodReport = () => {
    const [showActionsheet, setShowActionsheet] = useState(false)
    const [showTotal, setShowTotal] = useState(false);
    const [isShowTotalZone, setIsShowTotalZone] = useState(false);
    const [agencyDetail, setShowTotalZone] = useState<ReturnedTicketZonePeriodReportRes>(null)
    const handleClose = () => { setShowActionsheet(false); setShowTotal(false); setIsShowTotalZone(false) };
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
    const { useGetReturnedTicketZonePeriodReport, useExportExcelReturnedTicketZonePeriodReportQuery } = useTicketReturnOrderCompany();
    const { data: res, error, isLoading, isError, refetch, isSuccess: getReportSuccess } = useGetReturnedTicketZonePeriodReport(
        params,
    );
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isLoading: isTicketPeriodLoading, isError: isTicketPeriodError, isSuccess: getTicketPeriodSuccess } = userGetAllTicketPeriod();
    // @ ------------------ Queries & Mutations ------------------ @ //

    const { refetch: exportExcel, isLoading: isExportLoading, isSuccess: isExportSuccess, isError: isExportError } = useExportExcelReturnedTicketZonePeriodReportQuery(
        params,
    );
    const { useGetProvinceCitiesQuery } = useAddress();
    const { data: zones, isSuccess: isGetAllZoneSuccess, isLoading: isZoneLoading, } = useGetProvinceCitiesQuery();
    const { useGetAllAgencyQuery } = useAgency();
    const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading } = useGetAllAgencyQuery({ isUsed: true });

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
    useEffect(() => {
        if (ticketPeriods) {
            setLocalParams((prev) => ({ ...prev, ticketPeriodId: ticketPeriods[0]?.ticketPeriodId }));
            setParams((prev) => ({ ...prev, ticketPeriodId: ticketPeriods[0]?.ticketPeriodId }));
        }
    }, [ticketPeriods])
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
    const totals = useReportTotals(res || []);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const navigateToFile = async () => {
        const res = await exportExcel();
        if (res.data) {
            navigation.navigate(Paths.FileView, {
                url: res.data,
                title: t('lottery.ticketPeriodReport')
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
    const renderItemAgency = ({ agencyDetail, }: { agencyDetail: ReturnedTicketZonePeriodReportRes; }) => {
        return <VStack className='gap-2'>
            <Text
                className="font-medium text-typography-900"
            >
                {t('lottery.thisPeriod')}
            </Text>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.releasedAmount')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {agencyDetail?.newStockOutQuantity ? toDotNumberUnit(agencyDetail?.newStockOutQuantity) : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.ticketReturnAmount')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {agencyDetail?.newReturnedQuantity ? toDotNumberUnit(agencyDetail?.newReturnedQuantity) : '_'}
                    </Text>
                </VStack>

            </HStack>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.quantity(ticket)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {agencyDetail?.newConsumedQuantity ? toDotNumberUnit(agencyDetail?.newConsumedQuantity) : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.intoMoney')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {agencyDetail?.newConsumedAmount ? toDotNumberUnit(agencyDetail?.newConsumedAmount) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <VStack className="flex-1 gap-2">
                <Text
                    className="font-medium text-slate-500"
                >
                    {t('lottery.ticketCompareReleased')}
                </Text>
                <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                >
                    {agencyDetail?.consumedPercent ? agencyDetail?.consumedPercent : '_'}
                </Text>
            </VStack>
            <Text
                className="font-medium text-typography-900"
            >
                {t('lottery.prevPeriod')}
            </Text>
            <VStack className="flex-1 gap-2">
                <Text
                    className="font-medium text-slate-500"
                >
                    {t('lottery.consumedRevenue')}
                </Text>
                <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                >
                    {agencyDetail?.oldConsumedAmount ? toDotNumberUnit(agencyDetail?.oldConsumedAmount) : '_'}
                </Text>
            </VStack>
            <VStack className="flex-1 gap-2">
                <Text
                    className="font-medium text-slate-500"
                >
                    {t('lottery.diffRevenueFromLastPeriod')}:
                </Text>
                <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                >
                    {agencyDetail?.diffAmount ? toDotNumberUnit(agencyDetail?.diffAmount) : '_'}
                </Text>
            </VStack>
            <Divider />
        </VStack>
    }
    const renderSummaryItem = ({ item, index }: { item: ReturnedTicketZonePeriodReportGroup; index: number }) => {
        return <VStack key={index} className="border border-border-300 rounded-lg m-2 px-4 py-2 gap-2" space="sm">
            <HStack>
                <Text className="text-slate-800 font-semibold text-lg"
                >
                    {item?.zoneName}
                </Text>
                <Text onPress={() => {
                    setIsShowTotalZone(true);
                    setShowTotalZone(item);
                }} className="text-blue-500 underline">
                    ({t('lottery.detailView')})
                </Text>
            </HStack>
            {
                item.child?.map((agencyDetail, i) => <VStack key={i}>
                    <Text
                        className="font-medium text-typography-900 italic text-lg"
                    >
                        {i + 1}. {agencyDetail?.agencyName}({t('com.code')}: {agencyDetail?.agencyId})
                    </Text>

                    {renderItemAgency({ agencyDetail })}
                </VStack>)
            }
        </VStack>
    }


    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center"
                space="xl">
                <MobileHeader title={t('lottery.ticketPeriodReport')}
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
                    <Button
                        className="mt-5"
                        size="md"
                        variant="solid"
                        onPress={() => setShowTotal(true)}
                    >
                        <ButtonText>{t('lottery.total')}</ButtonText>
                    </Button>
                </HStack>
                {isLoading || isTicketPeriodLoading ? <RotatingLogoLoading /> : (isError) ? <Refresh onPress={onRefresh} /> : (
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
                    <VStack className="py-5 gap-2">
                        <HStack className="w-full justify-between gap-5 pb-3">
                            <CmInput
                                isReadOnly={isLoading}
                                className="flex-1"
                                type="select"
                                onInputChange={function (value: string): void {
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
            {showTotal && <Actionsheet isOpen={showTotal} onClose={handleClose}>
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
                                {totals.totalNewStockOutQuantity ? toDotNumberUnit(totals.totalNewStockOutQuantity) : '_'}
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
                                {totals.totalNewReturnedQuantity ? toDotNumberUnit(totals.totalNewReturnedQuantity) : '_'}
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
                                {totals.totalNewConsumedQuantity ? toDotNumberUnit(totals.totalNewConsumedQuantity) : '_'}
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
                                {totals.totalNewConsumedAmount ? toDotNumberUnit(totals.totalNewConsumedAmount) : '_'}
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
                                {totals.totalConsumedPercent ? toDotNumberUnit(totals.totalConsumedPercent) : '_'}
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
                    <HStack>
                        <VStack className="gap-1 flex-1">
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
                                {totals.totalDiffAmount ? toDotNumberUnit(totals.totalDiffAmount) : '_'}
                            </Text>
                        </VStack>
                    </HStack>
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
            <CommonActionSheet isOpen={isShowTotalZone} onClose={handleClose}>
                <VStack className=" w-full">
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

                <VStack className='w-full items-start justify-start'>
                    <Text
                        className="font-medium text-typography-900"
                    >
                        {t('lottery.thisPeriod')}
                    </Text>
                    <HStack className="gap-2">
                        <VStack className="flex-1 gap-2">
                            <Text
                                className="font-medium text-slate-500"
                            >
                                {t('lottery.releasedAmount')}
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {agencyDetail?.newStockOutQuantity ? toDotNumberUnit(agencyDetail?.newStockOutQuantity) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="flex-1 gap-2">
                            <Text
                                className="font-medium text-slate-500"
                            >
                                {t('lottery.ticketReturnAmount')}
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {agencyDetail?.newReturnedQuantity ? toDotNumberUnit(agencyDetail?.newReturnedQuantity) : '_'}
                            </Text>
                        </VStack>

                    </HStack>
                    <HStack className="gap-2">
                        <VStack className="flex-1 gap-2">
                            <Text
                                className="font-medium text-slate-500"
                            >
                                {t('lottery.quantity(ticket)')}
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {agencyDetail?.newConsumedQuantity ? toDotNumberUnit(agencyDetail?.newConsumedQuantity) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="flex-1 gap-2">
                            <Text
                                className="font-medium text-slate-500"
                            >
                                {t('lottery.intoMoney')}
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {agencyDetail?.newConsumedAmount ? toDotNumberUnit(agencyDetail?.newConsumedAmount) : '_'}
                            </Text>
                        </VStack>
                    </HStack>

                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.ticketCompareReleased')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {agencyDetail?.consumedPercent ? agencyDetail?.consumedPercent : '_'}
                    </Text>

                    <Text
                        className="font-medium text-typography-900"
                    >
                        {t('lottery.prevPeriod')}
                    </Text>
                    <HStack>
                        <VStack className="flex-1 gap-2">
                            <Text
                                className="font-medium text-slate-500"
                            >
                                {t('lottery.consumedRevenue')}
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {agencyDetail?.oldConsumedAmount ? toDotNumberUnit(agencyDetail?.oldConsumedAmount) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="flex-1 gap-2">
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                                className="font-medium text-slate-500"
                            >
                                {t('lottery.diffRevenueFromLastPeriod')}:
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {agencyDetail?.diffAmount ? toDotNumberUnit(agencyDetail?.diffAmount) : '_'}
                            </Text>
                        </VStack>
                    </HStack>
                </VStack>
                <Button
                    className="w-full mx-10 mt-10  "
                    size="md"
                    variant="solid"
                    onPress={() => setIsShowTotalZone(false)}
                >
                    <ButtonText>{t('lottery.close')}</ButtonText>
                </Button>
            </CommonActionSheet>
        </View >
    );
};

export default TicketPeriodReport;