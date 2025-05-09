import React, { useCallback, useState } from 'react';
import { Button, ButtonText, ChevronLeftIcon, HStack, Icon, Pressable, RefreshControl, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, FlatList } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { Footer } from '@expo/html-elements';
import { FileIcon, FilterIcon } from 'lucide-react-native';
import { useCommonCode } from '../../hooks/domain/common-code/use-common-code';
import { debounce } from 'lodash';
import { useAgency } from '../../hooks/domain/agency/use-agency';
import { useCashDepositOrder } from '../../hooks/domain/cash-deposit-order/useCashDepositOrder';
import { CashDifferenceSummaryReportRes } from '../../hooks/domain/cash-deposit-order/types';
import { toDotNumberUnit } from '../../common/util/util';
import { RotatingLogoLoading } from '../../components/ui/rotating-logo-loading/rotating-logo-loading';
import { getDefaultDates } from '../../common/time/time';
import { useNavigation } from 'expo-router';
import { RootStackParamList } from '../../navigation/types';
import { StackNavigationProp } from '@react-navigation/stack';
import { Paths } from '../../navigation/paths';
import { CmSelectType } from '../../hooks/domain/common-code/types';
import CommonActionSheet from '../../components/ui/common-action-sheet/common-action-sheet';
import moment from 'moment';

const CashDifferenceSummaryReport = () => {
    const { startOfMonth, endOfMonth } = getDefaultDates();
    const [showActionsheet, setShowActionsheet] = useState(false)
    const [filterActionSheet, setFilterActionSheet] = useState(false)
    const handleClose = () => { setShowActionsheet(false); setFilterActionSheet(false) };
    const { useGetAllAgencyQuery } = useAgency();
    const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading, refetch: getAllAgency } = useGetAllAgencyQuery({ isUsed: true });
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const differenceTypes: CmSelectType[] = [{
        id: '1',
        name: 'Thừa',
    },
    {
        id: '2',
        name: 'Thiếu',
    },
    {
        id: '3',
        name: 'Giả',
    }];
    const [refreshing, setRefreshing] = useState(false);
    const [params, setParams] = useState<{
        start?: string,
        end?: string,
        agencyId?: string,
        differenceType?: string,
    }>(
        {
            start: startOfMonth,
            end: endOfMonth,
            agencyId: null,
            differenceType: null,
        }
    );

    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useCashDifferenceSummaryReport, useExportExcelCashDifferenceSummaryReport } = useCashDepositOrder()
    const { data: res, error, isLoading, isError, refetch } = useCashDifferenceSummaryReport(params);
    const { refetch: exportExcel, isLoading: isExportLoading, isSuccess: isExportSuccess, isError: isExportError, } = useExportExcelCashDifferenceSummaryReport(params);

    // @ ------------------ Hooks ------------------ @ //
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
            await getAllAgency();
        }, 2000);
    }, []);


    // @ ------------------ Functions & Callback functions ------------------ @ //

    const debouncedSetTextSearch = useCallback(
        debounce((value) => {
            setParams(prev => ({
                ...prev,
                codeNumber: value
            }));
        }, 300), // 300ms debounce
        []
    );
    const sumColumn = (columnName: keyof CashDifferenceSummaryReportRes) => {
        if (!res || !Array.isArray(res) || res.length === 0) return 0;

        return res.reduce((previousValue, currentValue) => {
            const value = Number(currentValue[columnName]);
            return isNaN(value) ? previousValue : previousValue + value;
        }, 0);
    };

    const navigateToFile = async () => {
        const res = await exportExcel();
        if (res.data) {
            navigation.navigate(Paths.FileView, {
                url: res.data,
                title: t('lottery.ticketReturnByZoneReport')
            });
            return;
        }
        // Bắt lỗi từ res.error hoặc res.failureReason
        const errorKey = (res.error || res.failureReason) as unknown as String;
        if (errorKey) {
            console.log(res.error);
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
    const renderSummaryItem = ({ item, index }: { item: CashDifferenceSummaryReportRes; index: number }) => (
        <VStack className="border border-border-300 rounded-lg m-2 px-4 py-2 justify-between gap-3" space="sm">
            <Text className="text-slate-800 font-semibold text-lg"
            >
                {t('lottery.general')}
            </Text>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.agency')}
                    </Text>
                    <Text
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {item?.agencyName} [{item?.agencyId}]
                    </Text>
                </VStack>

                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.address')}
                    </Text>
                    <Text
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {item?.province ?? '_'}
                    </Text>
                </VStack>
            </HStack>
            <VStack className="flex-1 gap-2">
                <Text
                    className="font-medium text-slate-500"
                >
                    {t('lottery.cashAccordingToStatement')}
                </Text>
                <Text
                    numberOfLines={2}
                    ellipsizeMode="tail"
                >
                    {item?.cashDepositTotalAmount ? toDotNumberUnit(item.cashDepositTotalAmount) : '_'}
                </Text>
            </VStack>
            <VStack className="flex-1 gap-2">
                <Text
                    className="font-medium text-slate-500"
                >
                    {t('lottery.actualTotalCashCount')}
                </Text>
                <Text
                    numberOfLines={2}
                    ellipsizeMode="tail"
                >
                    {item?.actualTotalAmount ? toDotNumberUnit(item.actualTotalAmount) : '_'}
                </Text>
            </VStack>
            <Text
                className="font-bold text-typography-900"
            >
                {t('lottery.totalAmountOverUnderTheStatement')}
            </Text>
            <HStack className='justify-between'>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.redundant')}
                    </Text>
                    <Text
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {item?.surplusTotalAmount ? toDotNumberUnit(item.surplusTotalAmount) : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.lack')}
                    </Text>
                    <Text
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {item?.misingTotalAmount ? toDotNumberUnit(item.misingTotalAmount) : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.fake')}
                    </Text>
                    <Text
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {item?.counterfeitMoney ? toDotNumberUnit(item.counterfeitMoney) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <Text
                className="font-bold text-typography-900"
            >
                {t('lottery.handle')}
            </Text>
            <Text
                className="font-bold text-typography-900"
            >
                {t('lottery.calcNextPayment50kPlus')}
            </Text>
            <HStack className='justify-between'>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.redundant')}
                    </Text>
                    <Text
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {item?.calcNextPayment50kPlusRedundant ? toDotNumberUnit(item.calcNextPayment50kPlusRedundant) : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.lack')}
                    </Text>
                    <Text
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {item?.calcNextPayment50kPlusLack ? toDotNumberUnit(item.calcNextPayment50kPlusLack) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <Text
                className="font-bold text-typography-900"
            >
                {t('lottery.treasuryAdjustUnder50k')}
            </Text>
            <HStack className='justify-between'>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.redundant')}
                    </Text>
                    <Text
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {item?.treasuryAdjustUnder50kRedundant ? toDotNumberUnit(item.treasuryAdjustUnder50kRedundant) : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.lack')}
                    </Text>
                    <Text
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {item?.treasuryAdjustUnder50kLack ? toDotNumberUnit(item.treasuryAdjustUnder50kLack) : '_'}
                    </Text>
                </VStack>
            </HStack>
        </VStack>
    )

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.cashDifferenceSummaryReport')}
                    rightComponent={
                        <Pressable onPress={() => setFilterActionSheet(true)
                        }>
                            <Icon as={FilterIcon} className="text-primary" size='xl' />
                        </Pressable>
                    }
                />
                {isLoading ? <RotatingLogoLoading /> : (isError) ? <Refresh onPress={onRefresh} /> : (
                    res && <FlatList
                        className='w-full'
                        data={res}
                        renderItem={renderSummaryItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    />
                )}
                {(res && Array.isArray(res)) && <Footer>
                    <HStack className="border-t border-border-300 rounded-lg px-4 pt-3 justify-around gap-1">
                        <Button
                            size="md"
                            variant="solid"
                            onPress={() => setShowActionsheet(true)}
                            disabled={isLoading}
                        >
                            {!isLoading ? <ButtonText>{t('lottery.total')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                        </Button>
                        <Pressable onPress={() => navigateToFile()}>
                            <VStack className="gap-2 items-center">
                                {!isExportLoading || isExportError ?
                                    <Icon as={FileIcon} size='md' />
                                    :
                                    <ActivityIndicator className="items-center" size="small" />
                                }
                                <Text numberOfLines={2} ellipsizeMode="tail" className="text-md">
                                    {!isExportLoading || isExportError ?
                                        t('lottery.exportExcel')
                                        :
                                        t('lottery.theFileIsBeingCreated')
                                    }
                                </Text>
                            </VStack>
                        </Pressable>
                    </HStack>
                </Footer>}

            </VStack>

            <CommonActionSheet isShowReset={true} title={t('com.filterKit')} isOpen={filterActionSheet} onClose={handleClose} onReset={() => {
                setParams((prevParams) => ({
                    ...prevParams,
                    agencyId: null,
                    start: startOfMonth,
                    end: endOfMonth,
                }));
            }}>
                <CmInput
                    className="flex-1"
                    type="daterangepicker"
                    inputText={`${moment(params.start).format('DD/MM/YYYY')} - ${moment(params.end).format('DD/MM/YYYY')}`}
                    onInputRangeCalendarChange={function (fromDate: string, toDate: string): void {
                        setParams((prev) => ({ ...prev, start: fromDate, end: toDate }));
                    }}
                />
                <CmInput
                    className="flex-1"
                    placeholder={t("lottery.selectAgency")}
                    type="select"
                    defaultValue={params.agencyId}
                    options={agencies?.map((e) => ({
                        label: `[${e.businessAgencyId}] ${e.name}`,
                        value: e.businessAgencyId ?? "",
                    }))}
                    onInputChange={function (value: string): void {
                        setParams(prev => ({
                            ...prev,
                            agencyId: value
                        }));
                    }}
                />
                <CmInput
                    className="flex-1"
                    placeholder={t("lottery.chooseDifferenceType")}
                    type="select"
                    defaultValue={params.differenceType}
                    options={differenceTypes?.map((e) => ({
                        label: `${e.name}`,
                        value: e.id ?? "",
                    }))}
                    onInputChange={function (value: string): void {
                        setParams(prev => ({
                            ...prev,
                            differenceType: value
                        }));
                    }}
                />
                {/* <Button
                        className="w-full"
                        size="md"
                        variant="solid"
                        onPress={handleFilter}
                    >
                        <ButtonText>{t('lottery.choose')}</ButtonText>
                    </Button> */}
            </CommonActionSheet>

            <CommonActionSheet isOpen={showActionsheet} onClose={handleClose}>
                <VStack className="w-full gap-3 my-3">

                    <VStack className="w-full gap-1">
                        <Text className="font-medium text-slate-500">{t('lottery.cashAccordingToStatement')}</Text>
                        <Text numberOfLines={1} ellipsizeMode="tail" className="font-bold">
                            {toDotNumberUnit(sumColumn('cashDepositTotalAmount'))}
                        </Text>
                    </VStack>
                    <VStack className="w-full gap-1">
                        <Text className="font-medium text-slate-500">{t('lottery.actualTotalCashCount')}</Text>
                        <Text numberOfLines={1} ellipsizeMode="tail" className="font-bold">
                            {toDotNumberUnit(sumColumn('actualTotalAmount'))}
                        </Text>
                    </VStack>
                    <VStack className="w-full gap-1">
                        <Text
                            className="font-bold text-typography-900"
                        >
                            {t('lottery.totalAmountOverUnderTheStatement')}
                        </Text>
                        <HStack className='justify-between'>
                            <VStack className="flex-1 gap-2">
                                <Text
                                    className="font-medium text-slate-500"
                                >
                                    {t('lottery.redundant')}
                                </Text>
                                <Text
                                    numberOfLines={2}
                                    ellipsizeMode="tail"
                                >
                                    {toDotNumberUnit((sumColumn('surplusTotalAmount')))}
                                </Text>
                            </VStack>
                            <VStack className="flex-1 gap-2">
                                <Text
                                    className="font-medium text-slate-500"
                                >
                                    {t('lottery.lack')}
                                </Text>
                                <Text
                                    numberOfLines={2}
                                    ellipsizeMode="tail"
                                >
                                    {toDotNumberUnit((sumColumn('misingTotalAmount')))}
                                </Text>
                            </VStack>
                            <VStack className="flex-1 gap-2">
                                <Text
                                    className="font-medium text-slate-500"
                                >
                                    {t('lottery.fake')}
                                </Text>
                                <Text
                                    numberOfLines={2}
                                    ellipsizeMode="tail"
                                >
                                    {toDotNumberUnit((sumColumn('counterfeitMoney')))}
                                </Text>
                            </VStack>
                        </HStack>
                        <Text
                            className="font-bold text-typography-900"
                        >
                            {t('lottery.handle')}
                        </Text>
                        <Text
                            className="font-bold text-typography-900"
                        >
                            {t('lottery.calcNextPayment50kPlus')}
                        </Text>
                        <HStack className='justify-between'>
                            <VStack className="flex-1 gap-2">
                                <Text
                                    className="font-medium text-slate-500"
                                >
                                    {t('lottery.redundant')}
                                </Text>
                                <Text
                                    numberOfLines={2}
                                    ellipsizeMode="tail"
                                >
                                    {toDotNumberUnit((sumColumn('calcNextPayment50kPlusRedundant')))}
                                </Text>
                            </VStack>
                            <VStack className="flex-1 gap-2">
                                <Text
                                    className="font-medium text-slate-500"
                                >
                                    {t('lottery.lack')}
                                </Text>
                                <Text
                                    numberOfLines={2}
                                    ellipsizeMode="tail"
                                >
                                    {toDotNumberUnit((sumColumn('calcNextPayment50kPlusLack')))}
                                </Text>
                            </VStack>
                        </HStack>
                        <Text
                            className="font-bold text-typography-900"
                        >
                            {t('lottery.treasuryAdjustUnder50k')}
                        </Text>
                        <HStack className='justify-between'>
                            <VStack className="flex-1 gap-2">
                                <Text
                                    className="font-medium text-slate-500"
                                >
                                    {t('lottery.redundant')}
                                </Text>
                                <Text
                                    numberOfLines={2}
                                    ellipsizeMode="tail"
                                >
                                    {toDotNumberUnit((sumColumn('treasuryAdjustUnder50kRedundant')))}
                                </Text>
                            </VStack>
                            <VStack className="flex-1 gap-2">
                                <Text
                                    className="font-medium text-slate-500"
                                >
                                    {t('lottery.lack')}
                                </Text>
                                <Text
                                    numberOfLines={2}
                                    ellipsizeMode="tail"
                                >
                                    {toDotNumberUnit((sumColumn('treasuryAdjustUnder50kLack')))}
                                </Text>
                            </VStack>
                        </HStack>
                    </VStack>
                </VStack>
                {/* <Button className="w-full mx-10 mt-10" size="md" variant="solid" onPress={handleClose}>
                    <ButtonText>{t('lottery.close')}</ButtonText>
                </Button> */}
            </CommonActionSheet>
        </View >
    );
};

export default CashDifferenceSummaryReport;