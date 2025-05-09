import React, { useCallback, useEffect, useState } from 'react';
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Button, ButtonText, ChevronLeftIcon, HStack, Icon, Pressable, RefreshControl, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { FlatList } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { FilterIcon } from 'lucide-react-native';
import { toDotNumberUnit } from '../../common/util/util';
import { useTicketType } from '../../hooks/domain/ticket-type/use-ticket-type';
import { useTicketTransferExpertise } from '../../hooks/domain/ticket-transfer-expertise-order/use-ticket-transfer-expertise-order';
import { QuantityByPrizeStructureDetailRes, StubsCompareReportRes } from '../../hooks/domain/ticket-comparison/types';
import moment from 'moment';
import { orderBy } from 'lodash';
import { RotatingLogoLoading } from '../../components/ui/rotating-logo-loading/rotating-logo-loading';
import CustomSegmentedControl from '../../components/ui/CustomSegmentedControl/CustomSegmentedControl';
import { CmSelectType } from '../../hooks/domain/common-code/types';
import { Footer } from '@expo/html-elements';
import CommonActionSheet from '../../components/ui/common-action-sheet/common-action-sheet';
const TicketRewardTransferAppriseReport = () => {
    const [selectedMonth] = useState<string>((moment().month() + 1).toString());
    const [selectedQuarter] = useState<string>(moment().quarter().toString());
    const [selectedYear] = useState<string>(moment().year().toString());
    const [listYears] = useState<CmSelectType[]>(Array.from({ length: 5 }, (_, i) => ({
        id: (moment().year() - i).toString(),
        name: `Năm ${(moment().year() - i).toString()}`,
    })));
    const [listMonths] = useState<CmSelectType[]>(Array.from({ length: 12 }, (_, i) => ({
        id: (i + 1).toString(),
        name: `Tháng ${(i + 1).toString()}`,
    })));
    const [listQuarters] = useState<CmSelectType[]>([
        { id: '1', name: t('lottery.1stQuarter') },
        { id: '2', name: t('lottery.2ndQuarter') },
        { id: '3', name: t('lottery.3rdQuarter') },
        { id: '4', name: t('lottery.4thQuarter') },
    ]);
    const [showTotal, setShowTotal] = useState(false)
    const [typeFilter, setTypeFilter] = useState<string>(null)
    const [showActionsheet, setShowActionsheet] = useState(false)
    const [showDetail, setShowDetail] = useState(false)

    const handleClose = () => {
        setShowActionsheet(false);
        setShowDetail(false);
        setShowTotal(false);
    };
    // @ ------------------ States ------------------ @ //
    const [refreshing, setRefreshing] = useState(false);
    const [tabIndex, setTabIndex] = useState(0);
    const [params, setParams] = useState<{ start?: string, end?: string, ticketTypePriceId?: string }>(
        {
            ticketTypePriceId: null,
            start: moment().startOf('week').toISOString(),
            end: moment().endOf('week').toISOString(),
        }
    );

    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetTransferExpertiseReports } = useTicketTransferExpertise();
    const { data: res, isLoading, isError, refetch, isSuccess: getReportSuccess } = useGetTransferExpertiseReports(
        params,
    );
    const { useTicketTypeByIdQuery } = useTicketType();
    const { data: ticketTypePrices, isSuccess: isGetByTicketTypeIdSuccess, isLoading: isTicketTypeLoading } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');

    const [selected, setSelected] = useState<StubsCompareReportRes>(null)
    const [result, setResult] = useState<{
        data: StubsCompareReportRes[];
        total: number;
        dynamicColumns: { prizeStructureDetailId: string, name: string, prizePrice: number }[];
        colSpanCount: number;
    }>(null);

    // @ ------------------ Hooks ------------------ @ //
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);


    // @ ------------------ Functions & Callback functions ------------------ @ //
    useEffect(() => {
        if (ticketTypePrices || isGetByTicketTypeIdSuccess) {
            setParams((prev) => ({ ...prev, ticketTypePriceId: ticketTypePrices[0]?.ticketTypePriceId }));

        }
    }, [isGetByTicketTypeIdSuccess, ticketTypePrices])
    const totalPriceReward = (): number => {
        return result.data.reduce(
            (total, data) => total + (data.totalPrice || 0),
            0
        );
    }
    const rewardScale = (price: number): number => {
        let total = totalPriceReward();
        return (price * 100) / total;
    }
    const generateDynamicColumns = (data: StubsCompareReportRes[]) => {
        let total = 0;
        let dynamicColumns = [];
        const columnsSet = new Set();

        data.forEach((kyVe) => {
            total += kyVe.totalPrice;

            kyVe.quantityByRewardType.forEach((type) => {
                const columnKey = `${type.prizeStructureName}-${type.prizeStructureValue}`;
                if (!columnsSet.has(columnKey)) {
                    columnsSet.add(columnKey);
                    dynamicColumns.push({
                        prizeStructureDetailId: type.prizeStructureDetailId,
                        name: type.prizeStructureName,
                        prizePrice: type.prizeStructureValue,
                    });
                }
            });
        });

        const colSpanCount = dynamicColumns.length;

        return { data, total, dynamicColumns, colSpanCount };
    };
    useEffect(() => {
        if (res && getReportSuccess) {
            let data = generateDynamicColumns(res);
            setResult(data);
        }
    }, [getReportSuccess, res])
    const findQuantityByPrizeStructureDetailId = (
        prizeStructureDetailId: string,
        list: QuantityByPrizeStructureDetailRes[]
    ) => {
        const foundReward = list.find(
            (reward) => reward.prizeStructureDetailId === prizeStructureDetailId
        );

        if (!foundReward) {
            return 0;
        }

        return foundReward.quantity;
    }
    const onChangeYearMonth = (selectedYear: string, selectedMonth: string) => {
        if (!selectedYear || !selectedMonth || isNaN(Number(selectedYear)) || isNaN(Number(selectedMonth))) {
            return;
        }
        const year = parseInt(selectedYear, 10);
        const month = parseInt(selectedMonth, 10) - 1; // Moment.js months are 0-based
        setParams((prev) => ({
            ...prev,
            start: moment().year(year).month(month).startOf('month').toISOString(),
            end: moment().year(year).month(month).endOf('month').toISOString(),
        }));
    }
    const onChangeYearQuarter = (selectedYear: string, selectedQuarter: string) => {
        if (!selectedYear || !selectedQuarter || isNaN(Number(selectedYear)) || isNaN(Number(selectedQuarter))) {
            return;
        }

        const year = parseInt(selectedYear, 10);
        const quarter = parseInt(selectedQuarter, 10);
        setParams((prev) => ({
            ...prev,
            start: moment().year(year).quarter(quarter).startOf('quarter').toISOString(),
            end: moment().year(year).quarter(quarter).endOf('quarter').toISOString(),
        }));
    }
    const onChangeYear = (selectedYear: string) => {
        if (!selectedYear || isNaN(Number(selectedYear))) {
            return;
        }
        const year = parseInt(selectedYear, 10);
        setParams((prev) => ({
            ...prev,
            start: moment().year(year).startOf('year').toISOString(),
            end: moment().year(year).endOf('year').toISOString(),
        }));
    }
    const sumColumn = (
        data: StubsCompareReportRes[],
        columnName: keyof StubsCompareReportRes
    ): number => {
        if (!data || data.length === 0) {
            return 0;
        }

        return data.reduce((prev, curr) => {
            const value = curr[columnName];
            if (typeof value !== 'number' || isNaN(value)) {
                return prev;
            }
            return prev + value;
        }, 0);
    };
    const renderSummaryItem = ({ item, index }: { item: StubsCompareReportRes; index: number }) => (
        <VStack key={index} className="border border-border-300 rounded-lg m-2 px-4 py-2 justify-between gap-2" space="sm">
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.ticketPeriod')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        className='text-typography-900 font-bold italic underline'
                    >
                        {item?.ticketPeriodId ?? '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.rewardDate')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.rewardDate ? moment(item.rewardDate).format('DD/MM/YYYY') : '_'}
                    </Text>
                </VStack>
            </HStack>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.value(d)')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        className='text-typography-900'
                    >
                        {item?.totalPrice ? toDotNumberUnit(item.totalPrice) : '_'}
                    </Text>
                </VStack>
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
                        {item?.totalTicket ? toDotNumberUnit(item.totalTicket) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <Text className="font-medium text-slate-800"
            >
                {t('lottery.proportionComparedToValueDuringTheBonusPeriod')}: {rewardScale(item?.totalPrice).toFixed(1)}%
            </Text>
            <Text onPress={() => {
                setSelected(item);
                setShowDetail(true)
            }} className="font-medium text-primary underline text-sm"
            >
                {t('com.winPrize')}
            </Text>
        </VStack>
    )

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center"
                space="xl">
                <MobileHeader title={t('lottery.ticketRewardTransferAppriseReport')}
                    rightComponent={
                        <Pressable onPress={() => setShowActionsheet(true)
                        }>
                            <Icon as={FilterIcon} className="text-primary" size='xl' />
                        </Pressable>
                    }
                />
                <CustomSegmentedControl
                    values={[t('lottery.byWeek'), t('lottery.byMonth'), t('lottery.byQuarter'), t('lottery.byYear')]}
                    selectedIndex={tabIndex}
                    onChange={(index) => {
                        setTabIndex(index);
                        const year = moment().year();
                        const month = moment().month(); // 0-based
                        const quarter = moment().quarter(); // 1-based

                        if (index === 0) {
                            setParams((prev) => ({
                                ...prev,
                                start: moment().startOf('week').toISOString(),
                                end: moment().endOf('week').toISOString(),
                            }));
                            setTypeFilter(`Từ ngày ${moment().startOf('week').format('DD/MM/YYYY')} đến ngày ${moment().endOf('week').format('DD/MM/YYYY')}`);
                            return;
                        }

                        if (index === 1) {
                            setParams((prev) => ({
                                ...prev,
                                start: moment().year(year).month(month).startOf('month').toISOString(),
                                end: moment().year(year).month(month).endOf('month').toISOString(),
                            }));
                            setTypeFilter(`Tháng ${month + 1}/${year}`);
                            return;
                        }

                        if (index === 2) {
                            setParams((prev) => ({
                                ...prev,
                                start: moment().year(year).quarter(quarter).startOf('quarter').toISOString(),
                                end: moment().year(year).quarter(quarter).endOf('quarter').toISOString(),
                            }));
                            setTypeFilter(`Quý ${quarter}/${year}`);
                            return;
                        }

                        if (index === 3) {
                            setParams((prev) => ({
                                ...prev,
                                start: moment().year(year).startOf('year').toISOString(),
                                end: moment().year(year).endOf('year').toISOString(),
                            }));
                            setTypeFilter(`Năm ${year}`);
                            return;
                        }
                    }}
                />
                {/* <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        type="daterangepicker"
                        inputText={`${moment(params.start).format('DD/MM/YYYY')} - ${moment(params.end).format('DD/MM/YYYY')}`}
                        onInputRangeCalendarChange={function (fromDate: string, toDate: string): void {
                            setParams((prev) => ({ ...prev, start: fromDate, end: toDate }));
                        }}
                    />
                </HStack> */}
                <VStack className='w-full px-3'>
                    {tabIndex == 0 && <HStack className='w-full'>
                        <CmInput
                            className="flex-1"
                            type="daterangepicker"
                            inputText={`${moment().startOf('week').format('DD/MM/YYYY')} - ${moment().endOf('week').format('DD/MM/YYYY')}`}
                            onInputRangeCalendarChange={function (fromDate: string, toDate: string): void {
                                setParams((prev) => ({ ...prev, start: fromDate, end: toDate }));
                                setTypeFilter(`Từ ngày ${(moment(fromDate).format('DD/MM/YYYY'))} đến ngày ${(moment(toDate).format('DD/MM/YYYY'))}`);
                            }}
                        />
                    </HStack>}
                    {tabIndex == 1 && <HStack className='w-full gap-2'>
                        <CmInput
                            className="flex-1"
                            type="select"
                            defaultValue={selectedYear}
                            options={listYears?.map((e) => ({
                                label: e.name ?? "",
                                value: e.id ?? "",
                            }))}
                            onInputChange={function (value: string): void {
                                onChangeYearMonth(value, selectedMonth);
                                setTypeFilter(`Tháng ${selectedMonth}/${value}`);
                            }}
                        />
                        <CmInput
                            className="flex-1"
                            type="select"
                            defaultValue={selectedMonth}
                            options={listMonths?.map((e) => ({
                                label: e.name ?? "",
                                value: e.id ?? "",
                            }))}
                            onInputChange={function (value: string): void {
                                onChangeYearMonth(selectedYear, value);
                                setTypeFilter(`Tháng ${value}/${selectedYear}`);
                            }}
                        />
                    </HStack>}
                    {tabIndex == 2 && <HStack className='w-full gap-2'>
                        <CmInput
                            className="flex-1"
                            type="select"
                            defaultValue={selectedYear}
                            options={listYears?.map((e) => ({
                                label: e.name ?? "",
                                value: e.id ?? "",
                            }))}
                            onInputChange={function (value: string): void {
                                onChangeYearQuarter(value, selectedQuarter);
                                setTypeFilter(`Quý ${selectedQuarter}/${value}`);
                            }}
                        />
                        <CmInput
                            className="flex-1"
                            type="select"
                            defaultValue={selectedQuarter}
                            options={listQuarters?.map((e) => ({
                                label: e.name ?? "",
                                value: e.id ?? "",
                            }))}
                            onInputChange={function (value: string): void {
                                onChangeYearQuarter(selectedYear, value);
                                setTypeFilter(`Quý ${value}/${selectedYear}`);
                            }}
                        />
                    </HStack>}
                    {tabIndex == 3 &&
                        <CmInput
                            className="w-full"
                            type="select"
                            defaultValue={selectedYear}
                            options={listYears?.map((e) => ({
                                label: e.name ?? "",
                                value: e.id ?? "",
                            }))}
                            onInputChange={function (value: string): void {
                                onChangeYear(value);
                                setTypeFilter(`Năm ${value}`);
                            }}
                        />}
                </VStack>
                {isLoading || isTicketTypeLoading ? (
                    <RotatingLogoLoading />
                ) : isError ? (
                    <Refresh onPress={refetch} />
                ) : result && result.data && getReportSuccess ? ( // Kiểm tra result trước
                    <FlatList
                        data={result.data}
                        renderItem={renderSummaryItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    />
                ) : null}
                <Footer>
                    {(Array.isArray(res)) && (
                        res.length > 0 && <VStack
                            className="border-t border-border-300 rounded-lg px-4 pt-3 justify-between gap-1"
                            space="sm">
                            <Button
                                size="md"
                                variant="solid"
                                onPress={() => setShowTotal(true)}
                                disabled={isLoading}
                            >
                                {!isLoading ? <ButtonText>{t('lottery.total')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                            </Button>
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
                        </HStack>
                    </VStack>
                    <VStack className="py-5 gap-2">
                        <HStack className="w-full justify-between gap-5 pb-3">
                            <CmInput
                                className="flex-1"
                                label={t("lottery.faceValue")}
                                type="select"
                                isShowNotSelectedOption={false}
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
                </ActionsheetContent>
            </Actionsheet>}
            {showDetail && <Actionsheet isOpen={showDetail} onClose={handleClose}>
                <ActionsheetBackdrop />
                <ActionsheetContent className="max-h-[90vh] min-h-[90vh] overflow-y-auto text-black text-xl">
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <VStack className="w-full">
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
                                <Text className="text-slate-900 bold" size="xl">{t('com.winPrize')}</Text>
                            </HStack>

                        </HStack>
                    </VStack>

                    <VStack className="py-5 gap-2 w-full flex-1">
                        <HStack className="gap-2 justify-between">
                            <VStack className="gap-2">
                                <Text
                                    className="font-medium text-typography-900"
                                >
                                    {t('lottery.prize')}
                                </Text>

                            </VStack>
                            <VStack className=" gap-2">
                                <Text
                                    className="font-medium text-typography-900"
                                >
                                    {t('lottery.quantity(ticket)')}
                                </Text>
                            </VStack>
                        </HStack>
                        <FlatList
                            data={orderBy(result.dynamicColumns, 'prizePrice', 'asc')}
                            // data={selected.quantityByRewardType}
                            renderItem={({ item, index }) => (<HStack key={index} className="gap-2 py-5 justify-between">
                                <VStack className="gap-2">
                                    <Text
                                        className="font-medium "
                                    >
                                        {item.prizePrice ? toDotNumberUnit(item.prizePrice) : '_'}
                                    </Text>
                                </VStack>
                                <VStack className="gap-2">
                                    <Text
                                        className="font-medium"
                                    >
                                        {/* {item.quantity ? toDotNumberUnit(item.quantity) : '_'} */}
                                        {
                                            findQuantityByPrizeStructureDetailId(item.prizeStructureDetailId,
                                                selected.quantityByRewardType) ? (toDotNumberUnit(findQuantityByPrizeStructureDetailId(item.prizeStructureDetailId,
                                                    selected.quantityByRewardType))) : "-"}
                                    </Text>
                                </VStack>
                            </HStack>)}
                            keyExtractor={(item, index) => `${index}`}
                            showsVerticalScrollIndicator={false}
                        />
                    </VStack>
                    <Button
                        className="w-full mx-10 mt-10  "
                        size="md"
                        variant="solid"
                        onPress={handleClose}
                    >
                        <ButtonText>{t('lottery.close')}</ButtonText>
                    </Button>
                </ActionsheetContent>
            </Actionsheet>}
            {showTotal && <CommonActionSheet title={t('lottery.total')} isOpen={showTotal} onClose={handleClose}>
                <Text className='text-lg font-bold text-slate-800 underline'>{`${t('lottery.ticketRewardTransferAppriseReport')} ${typeFilter || '-'}`}</Text>
                <HStack className="flex-1 gap-2">
                    <VStack className="flex-1 gap-2">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.value(d)')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                            className='text-typography-900'
                        >
                            {toDotNumberUnit(sumColumn(res, 'totalPrice'))}
                        </Text>
                    </VStack>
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
                            {toDotNumberUnit(sumColumn(res, 'totalTicket'))}
                        </Text>
                    </VStack>
                </HStack>

                <Text className="font-medium text-slate-800"
                >
                    {t('lottery.proportionComparedToValueDuringTheBonusPeriod')}: {rewardScale(sumColumn(res, 'totalPrice')).toFixed(1)}%
                </Text>
            </CommonActionSheet>}
        </View>
    );
};

export default TicketRewardTransferAppriseReport;