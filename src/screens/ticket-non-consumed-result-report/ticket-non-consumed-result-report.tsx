import {
    HStack,
    Text,
    VStack,
    ScrollView,
    Box,
    RefreshControl,
    View,
    Button,
    ButtonText,
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicatorWrapper,
    ActionsheetDragIndicator,
    Icon,
    ChevronLeftIcon,
} from '@common-ui';
import React, { useCallback, useEffect, useState } from 'react';
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, Pressable } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { toDotNumberUnit } from "@/src/common/util/util";
import { debounce } from 'lodash';
import CmScannerQrCode from '../../components/system/scanner/scaner';
import { useTicketReturnCounting2stOrder } from '../../hooks/domain/ticket-return-counting-2st-order/useTicketReturnCounting2stOrder';
import { getDefaultDates } from '../../common/time/time';
import { ReturnOrderReportParams, TicketReturnCounting2stOrderDetailRes } from '../../hooks/domain/ticket-return-counting-2st-order/types';
import { Footer } from '@expo/html-elements';
import { useTicketPeriod } from '../../hooks/domain/ticket-period/use-ticket-period';
import { FileIcon } from 'lucide-react-native';
import { RootStackParamList } from '../../navigation/types';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from 'expo-router';
import { Paths } from '../../navigation/paths';
import CustomSegmentedControl from '../../components/ui/CustomSegmentedControl/CustomerSegmentedControl';
import moment from 'moment';
import { CmSelectType } from '../../hooks/domain/common-code/types';

const TicketNonConsumedResultReport = () => {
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
    const [tabIndex, setTabIndex] = useState(0);
    const [showTotal, setShowTotal] = useState(false)
    const handleClose = () => { setShowTotal(false) };
    const [localParams, setLocalParams] = useState<ReturnOrderReportParams>({
        ticketPeriodId: null,
        startDate: null,
        endDate: null,
    }); const [isScannerOpen, setScannerOpen] = useState(false); // State to toggle camera
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isLoading: isTicketPeriodLoading, isError: isTicketPeriodError, isSuccess: isGetAllTicketPeriodSuccess, refetch: getAllTicketPeriod } = userGetAllTicketPeriod();
    // --------- USE STATES --------- //
    const [textSearch, setTextSearch] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    // --------- USE STATES --------- //

    // --------- USE QUERIES, MUTATIONS --------- //
    const { useGetNonConsumedResultReport, useExportReportByTicketPeriodExcelQuery, useExportReportByTicketPeriodPdfQuery } = useTicketReturnCounting2stOrder();
    const { data: listOfData, error, isLoading, isError, refetch, isSuccess } = useGetNonConsumedResultReport(
        localParams,
    );
    const { refetch: exportExcel, isLoading: isExportLoading, isSuccess: isExportSuccess, isError: isExportError } = useExportReportByTicketPeriodExcelQuery(
        localParams,
    );
    const { refetch: exportPdf, isLoading: isExportPdfLoading, isSuccess: isExportPdfSuccess, isError: isExportPdfError } = useExportReportByTicketPeriodPdfQuery(
        localParams,
    );
    // --------- USE QUERIES, MUTATIONS --------- //
    useEffect(() => {
        if (ticketPeriods || isGetAllTicketPeriodSuccess) {
            setLocalParams((prev) => ({ ...prev, ticketPeriodId: ticketPeriods[0]?.ticketPeriodId }));
        }
    }, [isGetAllTicketPeriodSuccess, ticketPeriods])
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const navigateToFile = async () => {
        const res = await exportExcel();
        if (res.data) {
            navigation.navigate(Paths.FileView, {
                url: res.data,
                title: t('lottery.traditionalTicketNonConsumedResultReport')
            });
            return;
        }
        // Bắt lỗi từ res.error hoặc res.failureReason
        const errorKey = (res.error || res.failureReason) as unknown as String;
        if (errorKey) {
            console.log(res.error.message);
            switch (errorKey) {
                case "error.failedFindingTemplate":
                    alert(t('message.failedFindingTemplate'));
                    break;
                case "error.noData":
                    alert(t('message.noData'));
                    break;
                default:
                    alert(t('message.thereIsNoDataToExportTheFile'));
                    break;
            }
        }
    };

    const navigateToFilePdf = async () => {
        const res = await exportPdf();
        if (res.data) {
            navigation.navigate(Paths.FileView, {
                url: res.data,
                title: t('lottery.traditionalTicketNonConsumedResultReport')
            });
            return;
        }
        // Bắt lỗi từ res.error hoặc res.failureReason
        const errorKey = (res.error || res.failureReason) as unknown as String;
        if (errorKey) {
            console.log(errorKey);
            switch (errorKey) {
                case "error.failedFindingTemplate":
                    alert(t('message.failedFindingTemplate'));
                    break;
                case "error.noData":
                    alert(t('message.noData'));
                    break;
                default:
                    alert(t('message.thereIsNoDataToExportTheFile'));
                    break;
            }
        }
    };

    // --------- USE CALLBACK --------- //
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
            await getAllTicketPeriod();
        }, 2000);
    }, []);
    // --------- USE CALLBACK --------- //

    if (isScannerOpen) {
        return (<CmScannerQrCode isOpen={isScannerOpen} onInputChange={(e) => {
            setTextSearch(e);
        }} onClose={() => setScannerOpen(false)} />)
    }

    const handleSumTotalRewardOrder = () => {
        if (!listOfData || !Array.isArray(listOfData)) {
            return {
                totalRewardOrder: 0,
                totalRealCheck: 0,
                totalRedundant: 0,
                totalLack: 0,
            };
        }
        return listOfData.reduce((totals, item) => {
            totals.totalRewardOrder += item.ticketReturnQuantity || 0;
            totals.totalRealCheck += item.countedQuantity || 0;
            totals.totalRedundant += item.surplusQuantity || 0;
            totals.totalLack += item.missingQuantity || 0;
            return totals;
        }, {
            totalRewardOrder: 0,
            totalRealCheck: 0,
            totalRedundant: 0,
            totalLack: 0,
        })
    }
    const onChangeYearMonth = (selectedYear: string, selectedMonth: string) => {
        if (!selectedYear || !selectedMonth || isNaN(Number(selectedYear)) || isNaN(Number(selectedMonth))) {
            return;
        }
        const year = parseInt(selectedYear, 10);
        const month = parseInt(selectedMonth, 10) - 1; // Moment.js months are 0-based
        setLocalParams({
            ticketPeriodId: null,
            startDate: moment().year(year).month(month).startOf('month').toISOString(),
            endDate: moment().year(year).month(month).endOf('month').toISOString(),
        });
    }
    const onChangeYearQuarter = (selectedYear: string, selectedQuarter: string) => {
        if (!selectedYear || !selectedQuarter || isNaN(Number(selectedYear)) || isNaN(Number(selectedQuarter))) {
            return;
        }

        const year = parseInt(selectedYear, 10);
        const quarter = parseInt(selectedQuarter, 10);
        setLocalParams({
            ticketPeriodId: null,
            startDate: moment().year(year).month(quarter).startOf('quarter').toISOString(),
            endDate: moment().year(year).month(quarter).endOf('quarter').toISOString(),
        });
    }
    const onChangeYear = (selectedYear: string) => {
        if (!selectedYear || isNaN(Number(selectedYear))) {
            return;
        }
        const year = parseInt(selectedYear, 10);
        setLocalParams({
            ticketPeriodId: null,
            startDate: moment().year(year).startOf('year').toISOString(),
            endDate: moment().year(year).endOf('year').toISOString(),
        });
    }
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-3">
                <MobileHeader title={t('lottery.traditionalTicketNonConsumedResultReport')} />
                <CustomSegmentedControl

                    values={[t('lottery.byTicketPeriodId'), t('lottery.byMonth'), t('lottery.byQuarter'), t('lottery.byYear')]}
                    selectedIndex={tabIndex}
                    onChange={
                        (index) => {
                            setTabIndex(index);
                            const year = moment().year();   // Lấy năm hiện tại
                            const month = moment().month(); // Lấy tháng hiện tại (0-11, cần +1 nếu cần 1-12)
                            if (index == 1) {
                                setLocalParams({
                                    ticketPeriodId: null,
                                    startDate: moment().year(year).month(month).startOf('month').toISOString(),
                                    endDate: moment().year(year).month(month).endOf('month').toISOString(),
                                });
                                return;
                            }
                            if (index == 0 && ticketPeriods) {
                                setLocalParams((prev) => ({
                                    ...prev,
                                    startDate: null,
                                    endDate: null,
                                    ticketPeriodId: ticketPeriods[0]?.ticketPeriodId
                                }));
                                return;
                            }
                            if (index == 2) {
                                setLocalParams((prev) => ({
                                    ...prev,
                                    startDate: moment().year(year).month(selectedQuarter).startOf('quarter').toISOString(),
                                    endDate: moment().year(year).month(selectedQuarter).endOf('quarter').toISOString(),
                                    ticketPeriodId: null
                                }));
                                return;
                            }
                            if (index == 3) {
                                setLocalParams({
                                    startDate: moment().year(year).month(selectedQuarter).startOf('year').toISOString(),
                                    endDate: moment().year(year).month(selectedQuarter).endOf('year').toISOString(),
                                    ticketPeriodId: null
                                });
                                return;
                            }
                        }}
                />
                <VStack className='w-full px-3'>
                    {tabIndex == 0 && <CmInput
                        className="w-full"
                        // label={t("lottery.ticketPeriod")}
                        type="select"
                        defaultValue={localParams.ticketPeriodId}
                        options={ticketPeriods?.map((e) => ({
                            label: e.ticketPeriodId ?? "",
                            value: e.ticketPeriodId ?? "",
                        }))}
                        onInputChange={function (value: string): void {
                            setLocalParams((prev) => ({ ...prev, ticketPeriodId: value }));
                        }}
                    />}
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
                                onChangeYearQuarter(value, selectedMonth);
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
                            }}
                        />}

                </VStack>
                {/* <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        type="datepicker"
                        inputText={localParams.startDate ?? ''}
                        onInputChange={function (value: string): void {
                            setLocalParams((prev) => ({ ...prev, startDate: value }));
                        }}
                    />
                    <CmInput
                        className="flex-1"
                        inputText={localParams.endDate ?? ''}
                        type="datepicker"
                        placeholder={t("lottery.toDate")}
                        onInputChange={function (value: string): void {
                            setLocalParams((prev) => ({ ...prev, endDate: value }));
                        }}
                    />
                </HStack> */}
                {isLoading || isTicketPeriodLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError || isTicketPeriodError) ? <Refresh onPress={onRefresh} /> : (
                    listOfData && <ScrollView refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>
                        <VStack className="gap-5 px-4">
                            {listOfData.map((item, index) => {
                                return (
                                    <VStack key={index} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                        <HStack className="justify-between" space="md" reversed={false}>
                                            <Text
                                                className="text-typography-900 text-md font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >{index + 1}. {item.businessAgencyName}
                                            </Text>
                                        </HStack>

                                        <HStack className="justify-between" space="md" reversed={false}>
                                            <Text
                                                className="text-typography-900 text-md "
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.quantityForRewardOrder')}: {item.ticketReturnQuantity ? toDotNumberUnit(item.ticketReturnQuantity) : '_'}
                                            </Text>
                                        </HStack>



                                        <HStack className="justify-between" space="md" reversed={false}>
                                            <Text
                                                className="text-typography-900 text-md flex-1"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('com.redundant')}: {item.surplusQuantity ? toDotNumberUnit(item.surplusQuantity) : '_'}
                                            </Text>


                                            <Text
                                                className="text-typography-900 text-md flex-1"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.lack')}: {item.missingQuantity ? toDotNumberUnit(item.missingQuantity) : '_'}
                                            </Text>

                                            <Text
                                                className="text-typography-900 text-md flex-1"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.realCheck')}: {item.countedQuantity ? toDotNumberUnit(item.countedQuantity) : '_'}
                                            </Text>
                                        </HStack>

                                    </VStack>
                                );
                            })}
                        </VStack>
                    </ScrollView>
                )
                }
                {(listOfData && listOfData.length) && <Footer>

                    <VStack
                        className="border-t border-border-300 rounded-lg px-4 pt-3 justify-between gap-1"
                        space="sm">
                        <HStack className="justify-evenly items-center gap-3">
                            {(!isExportPdfLoading) && <Pressable onPress={() => navigateToFile()}>
                                {<VStack className="gap-2 items-center">
                                    {!isExportLoading || isExportError ? <Icon as={FileIcon} size='md' /> : <ActivityIndicator className="items-center" size="small" />}
                                    <Text className="text-md">
                                        {!isExportLoading || isExportError ? t('lottery.exportExcel') : t('lottery.theFileIsBeingCreated')}
                                    </Text>
                                </VStack>}
                            </Pressable>}
                            {(!isExportLoading) && <Pressable onPress={() => navigateToFilePdf()}>
                                {<VStack className="gap-2 items-center">
                                    {!isExportPdfLoading || isExportPdfError ? <Icon as={FileIcon} size='md' /> : <ActivityIndicator className="items-center" size="small" />}
                                    <Text className="text-md">
                                        {!isExportPdfLoading || isExportPdfError ? t('lottery.exportPdf') : t('lottery.theFileIsBeingCreated')}
                                    </Text>
                                </VStack>}
                            </Pressable>}

                        </HStack>
                        <Button
                            size="md"
                            variant="solid"
                            onPress={() => setShowTotal(true)}
                        >
                            <ButtonText>{t('lottery.total')}</ButtonText>
                        </Button>
                    </VStack>
                </Footer>}
                {/* {
                    (listOfData && isSuccess) && <Footer>
                        <VStack className="border-t border-border-300 rounded-lg px-4 pt-3 pb-0 justify-between gap-3" space="sm">
                            <HStack className="justify-between" space="md" reversed={false}>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.quantityForRewardOrder')}:
                                </Text>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {toDotNumberUnit(handleSumTotalRewardOrder().totalRewardOrder || 0)}
                                </Text>
                            </HStack>
                            <HStack className="justify-between" space="md" reversed={false}>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.realCheck')}:
                                </Text>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {toDotNumberUnit(handleSumTotalRewardOrder().totalRealCheck || 0)}
                                </Text>
                            </HStack>
                            <HStack className="justify-between" space="md" reversed={false}>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.redundant')}:
                                </Text>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {toDotNumberUnit(handleSumTotalRewardOrder().totalRedundant || 0)}
                                </Text>
                            </HStack>
                            <HStack className="justify-between" space="md" reversed={false}>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.lack')}:
                                </Text>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {toDotNumberUnit(handleSumTotalRewardOrder().totalLack || 0)}
                                </Text>
                            </HStack>
                        </VStack>
                    </Footer>
                } */}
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
                        <VStack className="px-4 pt-3 pb-0 justify-between gap-3" space="sm">
                            <HStack className="justify-between" space="md" reversed={false}>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.quantityForRewardOrder')}:
                                </Text>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {toDotNumberUnit(handleSumTotalRewardOrder().totalRewardOrder || 0)}
                                </Text>
                            </HStack>
                            <HStack className="justify-between" space="md" reversed={false}>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.realCheck')}:
                                </Text>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {toDotNumberUnit(handleSumTotalRewardOrder().totalRealCheck || 0)}
                                </Text>
                            </HStack>
                            <HStack className="justify-between" space="md" reversed={false}>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.redundant')}:
                                </Text>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {toDotNumberUnit(handleSumTotalRewardOrder().totalRedundant || 0)}
                                </Text>
                            </HStack>
                            <HStack className="justify-between" space="md" reversed={false}>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.lack')}:
                                </Text>
                                <Text
                                    className="text-typography-900 text-md "
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {toDotNumberUnit(handleSumTotalRewardOrder().totalLack || 0)}
                                </Text>
                            </HStack>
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

export default TicketNonConsumedResultReport;