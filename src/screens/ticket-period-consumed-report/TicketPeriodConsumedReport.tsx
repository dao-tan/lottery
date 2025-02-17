import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Button, ButtonText, ChevronLeftIcon, Divider, HStack, Icon, Pressable, RefreshControl, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, FlatList } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { Footer } from '@expo/html-elements';
import { FileIcon, FilterIcon } from 'lucide-react-native';
import { chain, debounce, sumBy } from 'lodash';
import { useTicketReturnOrderCompany } from '../../hooks/domain/ticket-return-order-company/use-ticket-return-order-company';
import { TicketPeriodConsumedReportRes } from '../../hooks/domain/ticket-return-order-company/types';
import { toDotNumberUnit } from '../../common/util/util';
import { useAddress } from '../../hooks/domain/address/use-address';
import { useAgency } from '../../hooks/domain/agency/use-agency';
import { Paths } from '@/src/navigation/paths';
import { RootStackParamList } from '@/src/navigation/types';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from 'expo-router';
interface TicketPeriodConsumedReportGroup extends TicketPeriodConsumedReportRes {
    isHeader: boolean;
    child?: TicketPeriodConsumedReportRes[];
}
const TicketPeriodConsumedReport = () => {
    const [showActionsheet, setShowActionsheet] = useState(false)
    const [showTotal, setShowTotal] = useState(false)
    const handleClose = () => { setShowActionsheet(false); setShowTotal(false) };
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
    const { useGetTicketPeriodConsumedReport, useExportExcelTicketPeriodConsumedReportQuery } = useTicketReturnOrderCompany();
    const { data: res, error, isLoading, isError, refetch, isSuccess: getReportSuccess } = useGetTicketPeriodConsumedReport(
        params,
    );
    const { refetch: exportExcel, isLoading: isExportLoading, isSuccess: isExportSuccess, isError: isExportError } = useExportExcelTicketPeriodConsumedReportQuery(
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
    const transformData = (data: TicketPeriodConsumedReportRes[]): TicketPeriodConsumedReportGroup[] => {
        let grouped = chain(data).groupBy(d => d.zoneId).map<TicketPeriodConsumedReportGroup>((platform, id) => ({
            zoneId: id,
            zoneName: platform[0].zoneName,
            isHeader: true,
            agencyId: null,
            agencyName: null,
            child: platform,
            newStockOutQuantity: sumBy(platform, e => e.newStockOutQuantity),
            newReturnedQuantity: sumBy(platform, e => e.newReturnedQuantity),
            newConsumedQuantity: sumBy(platform, e => e.newConsumedQuantity),
            newConsumedAmount: sumBy(platform, e => e.newConsumedAmount),
            newConsumedPercent: Math.round(sumBy(platform, e => e.newConsumedQuantity) / sumBy(platform, e => e.newStockOutQuantity) * 100 * 10) / 10,
            oldReturnedQuantity: sumBy(platform, e => e.oldReturnedQuantity),
            oldConsumedQuantity: sumBy(platform, e => e.oldConsumedQuantity),
            oldConsumedAmount: sumBy(platform, e => e.oldConsumedAmount),
            oldConsumedPercent: Math.round(sumBy(platform, e => e.oldConsumedQuantity) / sumBy(platform, e => e.oldStockOutQuantity) * 100 * 10) / 10,
            oldStockOutQuantity: sumBy(platform, e => e.oldStockOutQuantity),
            consumedDiffQuantity: sumBy(platform, e => e.consumedDiffQuantity),
            consumedDiffPercent: Math.round(sumBy(platform, e => e.consumedDiffQuantity) / sumBy(platform, e => e.oldConsumedQuantity) * 100 * 10) / 10,
            consumedDiffAmount: sumBy(platform, e => e.consumedDiffAmount),
            orderIndex: platform[0].orderIndex,
        }))
            .orderBy(e => e.orderIndex)
            .value();

        return grouped.map((item) => ({
            ...item,
            newConsumedPercent: Number.isFinite(item.newConsumedPercent) ? item.newConsumedPercent : null,
            oldConsumedPercent: Number.isFinite(item.oldConsumedPercent) ? item.oldConsumedPercent : null,
            consumedDiffPercent: Number.isFinite(item.consumedDiffPercent) ? item.consumedDiffPercent : null,
        }));
    };
    const [tableData, setTableData] = useState<TicketPeriodConsumedReportGroup[]>([]);

    useEffect(() => {
        if (getReportSuccess) {
            var transformedData = transformData(res);
            setTableData(transformedData);
        }
    }, [getReportSuccess, res]);
    useEffect(() => {
        if (getTicketPeriodSuccess || ticketPeriods) {
            setLocalParams((prev) => ({ ...prev, ticketPeriodId: ticketPeriods[0]?.ticketPeriodId }));
            setParams((prev) => ({ ...prev, ticketPeriodId: ticketPeriods[0]?.ticketPeriodId }));

        }
    }, [getTicketPeriodSuccess, ticketPeriods])

    const useReportTotals = (tableData = []) => {
        const totals = useMemo(() => {
            let totalNewStockOutQuantity = 0;
            let totalNewReturnedQuantity = 0;
            let totalNewConsumedQuantity = 0;
            let totalNewConsumedAmount = 0;
            let totalOldConsumedAmount = 0;
            let totalDiffAmount = 0;
            let totalConsumedDiffQuantity = 0;
            let totalConsumedDiffAmount = 0;
            let totalOldConsumedQuantity = 0; // Cần để tính totalConsumedDiffPercent

            tableData.forEach(e => {
                totalNewStockOutQuantity += Number(e.newStockOutQuantity) || 0;
                totalNewReturnedQuantity += Number(e.newReturnedQuantity) || 0;
                totalNewConsumedQuantity += Number(e.newConsumedQuantity) || 0;
                totalNewConsumedAmount += Number(e.newConsumedAmount) || 0;
                totalOldConsumedAmount += Number(e.oldConsumedAmount) || 0;
                totalDiffAmount += Number(e.diffAmount) || 0;
                totalConsumedDiffQuantity += Number(e.consumedDiffQuantity) || 0;
                totalConsumedDiffAmount += Number(e.consumedDiffAmount) || 0;
                totalOldConsumedQuantity += Number(e.oldConsumedQuantity) || 0;
            });

            // Tính phần trăm tiêu thụ mới
            // const totalConsumedPercent = totalNewStockOutQuantity
            //     ? Math.round((totalNewConsumedQuantity / totalNewStockOutQuantity) * 1000) / 10
            //     : null;

            // Tính phần trăm chênh lệch tiêu thụ
            const totalConsumedDiffPercent = totalOldConsumedQuantity
                ? Math.round((totalConsumedDiffQuantity / totalOldConsumedQuantity) * 1000) / 10
                : null;

            // Log dữ liệu để debug nếu có lỗi
            // console.log("Debug Totals:", {
            //     totalNewStockOutQuantity,
            //     totalNewReturnedQuantity,
            //     totalNewConsumedQuantity,
            //     totalNewConsumedAmount,
            // totalConsumedPercent,
            // totalOldConsumedAmount,
            //     totalDiffAmount,
            //     totalConsumedDiffQuantity,
            //     totalConsumedDiffPercent,
            //     totalConsumedDiffAmount,
            // });

            return {
                totalNewStockOutQuantity,
                totalNewReturnedQuantity,
                totalNewConsumedQuantity,
                totalNewConsumedAmount,
                // totalConsumedPercent: Number.isFinite(totalConsumedPercent) ? totalConsumedPercent : null,
                // totalOldConsumedAmount,
                totalDiffAmount,
                totalConsumedDiffQuantity,
                totalConsumedDiffPercent: Number.isFinite(totalConsumedDiffPercent) ? totalConsumedDiffPercent : null,
                totalConsumedDiffAmount,
            };
        }, [tableData]);

        return totals;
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
    const renderSummaryItem = ({ item, index }: { item: TicketPeriodConsumedReportGroup; index: number }) => (
        <VStack key={index} className="border border-border-300 rounded-lg m-2 px-4 py-2 justify-between gap-2" space="sm">
            <Text className="text-slate-800 font-semibold text-lg"
            >
                {item?.zoneName}
            </Text>
            {
                item.child?.map((e, i) => (
                    <VStack key={i} className='gap-2'>
                        <Text
                            className="font-medium text-typography-900 italic text-lg"
                        >
                            {i + 1}. {e?.agencyName}({t('com.code')}: {e?.agencyId})
                        </Text>
                        <Text
                            className="font-medium text-typography-900"
                        >
                            {t('lottery.thisPeriod')}
                        </Text>
                        <HStack className="gap-2">
                            <VStack className="flex-1 gap-2">
                                <Text
                                    className="font-medium text-slate-800"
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
                            <VStack className="flex-1 gap-2">
                                <Text
                                    className="font-medium text-slate-800"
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
                                    {item?.newConsumedQuantity ? toDotNumberUnit(item?.newConsumedQuantity) : '_'}
                                </Text>
                            </VStack>
                            <VStack className="flex-1 gap-2">
                                <Text
                                    className="font-medium text-slate-800"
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
                        <VStack className="flex-1 gap-2">
                            <Text
                                className="font-medium text-slate-800"
                            >
                                {t('lottery.ticketCompareReleased')}
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {item?.newConsumedPercent ? item?.newConsumedPercent : '_'}
                            </Text>
                        </VStack>
                        <Text
                            className="font-medium text-typography-900"
                        >
                            {t('lottery.comparePreviousPeriod')}{"\n"}{t('lottery.increaseDecrease*')}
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
                                    {item?.consumedDiffQuantity ? toDotNumberUnit(item?.consumedDiffQuantity) : '_'}
                                </Text>
                            </VStack>
                            <VStack className="flex-1 gap-2">
                                <Text
                                    className="font-medium text-slate-800"
                                >
                                    {t('lottery.ratio')}(%)
                                </Text>
                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                >
                                    {!item.consumedDiffPercent ? '_' : toDotNumberUnit(item?.consumedDiffPercent)}
                                </Text>
                            </VStack>
                            <VStack className="flex-1 gap-2">
                                <Text
                                    className="font-medium text-slate-800"
                                >
                                    {t('lottery.intoMoney')}
                                </Text>
                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                >
                                    {item?.consumedDiffAmount ? toDotNumberUnit(item?.consumedDiffAmount) : '_'}
                                </Text>
                            </VStack>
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
                <MobileHeader title={t('lottery.ticketPeriodConsumedReport')}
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
                {isLoading || isTicketPeriodLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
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
                                className="font-medium text-slate-800"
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
                                className="font-medium text-slate-800"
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
                                className="font-medium text-slate-800"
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
                                className="font-medium text-slate-800"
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

                    <Text
                        className="font-medium text-typography-900"
                    >
                        {t('lottery.comparePreviousPeriod')}({t('lottery.increaseDecrease*')})
                    </Text>
                    <HStack className="gap-1">
                        <VStack className="flex-1 gap-1">
                            <Text
                                className="font-medium text-slate-800"
                            >
                                {t('lottery.quantity(ticket)')}
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                                className='font-bold'
                            >
                                {totals.totalConsumedDiffQuantity ? toDotNumberUnit(totals.totalConsumedDiffQuantity) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="flex-1 gap-1">
                            <Text
                                className="font-medium text-slate-800"
                            >
                                {t('lottery.ratio')}
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                                className='font-bold'
                            >
                                {totals.totalConsumedDiffPercent ? toDotNumberUnit(totals.totalConsumedDiffPercent) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="flex-1 gap-1">
                            <Text
                                className="font-medium text-slate-800"
                            >
                                {t('lottery.intoMoney')}
                            </Text>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                                className='font-bold'
                            >
                                {totals.totalConsumedDiffAmount ? toDotNumberUnit(totals.totalConsumedDiffAmount) : '_'}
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
        </View>
    );
};

export default TicketPeriodConsumedReport;