import { getDefaultDates } from "@/src/common/time/time";
import { toDotNumberUnit } from "@/src/common/util/util";
import { VStack, HStack, Text, Icon } from "@/src/components/ui";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { useTicketReturnOrderCompany } from "@/src/hooks/domain/ticket-return-order-company/use-ticket-return-order-company";
import { Paths } from "@/src/navigation/paths";
import { RootStackParamList } from "@/src/navigation/types";
import { Footer } from "@expo/html-elements";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "expo-router";
import { t } from "i18next";
import { FileIcon } from "lucide-react-native";
import moment from "moment";
import React, { useCallback, useEffect, useState } from "react";
import { View, ActivityIndicator, ScrollView, RefreshControl, Pressable } from "react-native";
import CustomSegmentedControl from "../../components/ui/CustomSegmentedControl/CustomSegmentedControl";
import { CmSelectType } from "../../hooks/domain/common-code/types";
import { RotatingLogoLoading } from "../../components/ui/rotating-logo-loading/rotating-logo-loading";

const TicketConsumptionResultSummaryReportScreen = () => {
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
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isSuccess: isGetAllTicketPeriodSuccess, isLoading: isTicketPeriodLoading } = userGetAllTicketPeriod({ ticketPeriodStatusId: "TICKET_PERIOD_STATUS_CONFIRMED" });
    const [params, setParams] = useState<{
        ticketPeriodId?: string,
        startDate?: string,
        endDate?: string,
        type: string
    }>({
        ticketPeriodId: null,
        type: 'ticketPeriod',
    });
    const { useGetTicketConsumptionResultSummaryReport, useExportExcelTicketConsumptionResultSummaryReportQuery } = useTicketReturnOrderCompany();

    const { data: res, error, isLoading, isError, refetch } = useGetTicketConsumptionResultSummaryReport(
        params,
    );
    const { refetch: exportExcel, isLoading: isExportLoading, isSuccess: isExportSuccess, isError: isExportError } = useExportExcelTicketConsumptionResultSummaryReportQuery(
        params,
    );
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [refreshing, setRefreshing] = useState(false);

    const handleSearch = async () => {
        await refetch();
    };
    const [tabIndex, setTabIndex] = useState(0);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);

    const navigateToFile = async () => {
        const res = await exportExcel();
        if (res.data) {
            navigation.navigate(Paths.FileView, {
                url: res.data,
                title: t('lottery.ticketReturnCountingOrderReport')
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
    const onChangeYearMonth = (selectedYear: string, selectedMonth: string) => {
        if (!selectedYear || !selectedMonth || isNaN(Number(selectedYear)) || isNaN(Number(selectedMonth))) {
            return;
        }
        const year = parseInt(selectedYear, 10);
        const month = parseInt(selectedMonth, 10) - 1; // Moment.js months are 0-based
        setParams({
            ticketPeriodId: null,
            startDate: moment().year(year).month(month).startOf('month').toISOString(),
            endDate: moment().year(year).month(month).endOf('month').toISOString(),
            type: 'month',

            // type:'month'
        });
    }
    const onChangeYearQuarter = (selectedYear: string, selectedQuarter: string) => {
        if (!selectedYear || !selectedQuarter || isNaN(Number(selectedYear)) || isNaN(Number(selectedQuarter))) {
            return;
        }

        const year = parseInt(selectedYear, 10);
        const quarter = parseInt(selectedQuarter, 10);
        setParams({
            ticketPeriodId: null,
            startDate: moment().year(year).quarter(quarter).startOf('quarter').toISOString(),
            endDate: moment().year(year).quarter(quarter).endOf('quarter').toISOString(),
            type: 'quarter'
        });
    }
    const onChangeYear = (selectedYear: string) => {
        if (!selectedYear || isNaN(Number(selectedYear))) {
            return;
        }
        const year = parseInt(selectedYear, 10);
        setParams({
            ticketPeriodId: null,
            startDate: moment().year(year).startOf('year').toISOString(),
            endDate: moment().year(year).endOf('year').toISOString(),
            type: 'year'
        });
    }

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.ticketConsumptionResultSummaryReport')} />
                <CustomSegmentedControl
                    values={[t('lottery.byTicketPeriodId'), t('lottery.byMonth'), t('lottery.byQuarter'), t('lottery.byYear')]}
                    selectedIndex={tabIndex}
                    onChange={
                        (index) => {
                            setTabIndex(index);
                            const year = moment().year();
                            const month = moment().month(); // 0-based
                            const quarter = moment().quarter(); // 1-based
                            if (index == 0 && ticketPeriods) {
                                setParams((prev) => ({
                                    ...prev,
                                    ticketPeriodId: ticketPeriods[0].ticketPeriodId,
                                    startDate: null,
                                    endDate: null,
                                    type: 'ticketPeriod'
                                }));
                                return;
                            }
                            if (index === 1) {
                                setParams((prev) => ({
                                    ...prev,
                                    startDate: moment().year(year).month(month).startOf('month').toISOString(),
                                    endDate: moment().year(year).month(month).endOf('month').toISOString(),
                                    type: 'month',
                                    ticketPeriodId: null
                                }));
                                return;
                            }

                            if (index === 2) {
                                setParams((prev) => ({
                                    ...prev,
                                    startDate: moment().year(year).quarter(quarter).startOf('quarter').toISOString(),
                                    endDate: moment().year(year).quarter(quarter).endOf('quarter').toISOString(),
                                    type: 'quarter',
                                    ticketPeriodId: null
                                }));
                                return;
                            }

                            if (index === 3) {
                                setParams((prev) => ({
                                    ...prev,
                                    startDate: moment().year(year).startOf('year').toISOString(),
                                    endDate: moment().year(year).endOf('year').toISOString(),
                                    type: 'year',
                                    ticketPeriodId: null
                                }));
                                return;
                            }
                        }}
                />
                <VStack className='w-full px-3'>
                    {tabIndex == 0 && <CmInput
                        className="w-full"
                        // label={t("lottery.ticketPeriod")}
                        isShowNotSelectedOption={false}
                        type="select"
                        inputText={params.ticketPeriodId}
                        options={ticketPeriods?.map((e) => ({
                            label: e.ticketPeriodId ?? "",
                            value: e.ticketPeriodId ?? "",
                        }))}
                        onInputChange={function (value: string): void {
                            setParams((prev) => ({ ...prev, ticketPeriodId: value }));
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
                                onChangeYearQuarter(value, selectedQuarter);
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
                {isLoading ? <RotatingLogoLoading /> : (isError) ? <Refresh onPress={refetch} /> : (
                    res && <ScrollView refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>
                        <VStack className="gap-5 px-4">
                            <VStack className="border border-border-300 rounded-lg px-4 py-3 justify-between gap-3" space="sm">
                                <Text
                                    className="text-typography-900 text-base font-semibold text-md"
                                    numberOfLines={2}
                                    ellipsizeMode="tail"
                                >
                                    SL vé in ấn
                                </Text>
                                <HStack className="items-center flex-wrap">
                                    <Text className="text-base text-secondary-400 font-medium">
                                        {t('lottery.amount(ticket)')}:
                                    </Text>
                                    <Text className="text-base text-black font-medium">
                                        {res.totalPrintedQuantity ? toDotNumberUnit(res.totalPrintedQuantity) : '_'}
                                    </Text>
                                </HStack>

                                <HStack className="items-center flex-wrap">
                                    <Text className="text-base text-secondary-400 font-medium">
                                        {t('lottery.price(tax)(vnd)')}:
                                    </Text>
                                    <Text className="text-base text-black font-medium">
                                        {res.totalPrintedAmount ? toDotNumberUnit(res.totalPrintedAmount) : '_'}
                                    </Text>
                                </HStack>
                            </VStack>

                            {/* SL vé chưa đưa vào lưu thông (vé tồn kho) */}
                            <VStack className="border border-border-300 rounded-lg px-4 py-3 justify-between gap-3" space="sm">
                                <Text
                                    className="text-typography-900 text-base font-semibold text-md"
                                    numberOfLines={2}
                                    ellipsizeMode="tail"
                                >
                                    SL vé chưa đưa vào lưu thông (vé tồn kho)
                                </Text>
                                <VStack className="justify-between" space="md" reversed={false} >
                                    <HStack className="items-center flex-wrap">
                                        <Text className="text-base text-secondary-400 font-medium">
                                            {t('lottery.amount(ticket)')}:
                                        </Text>
                                        <Text className="text-base text-black font-medium">
                                            {res.totalStockQuantity ? toDotNumberUnit(res.totalStockQuantity) : '_'}
                                        </Text>
                                    </HStack>

                                    <HStack className="items-center flex-wrap">
                                        <Text className="text-base text-secondary-400 font-medium">
                                            {t('lottery.price(tax)(vnd)')}:
                                        </Text>
                                        <Text className="text-base text-black font-medium">
                                            {res.totalStockAmount ? toDotNumberUnit(res.totalStockAmount) : '_'}
                                        </Text>
                                    </HStack>
                                </VStack>
                            </VStack>

                            {/* SL vé đưa vào lưu thông (vé phát hành) */}
                            <VStack className="border border-border-300 rounded-lg px-4 py-3 justify-between gap-3" space="sm">
                                <Text
                                    className="text-typography-900 text-base font-semibold text-md"
                                    numberOfLines={2}
                                    ellipsizeMode="tail"
                                >
                                    SL vé đưa vào lưu thông (vé phát hành)
                                </Text>
                                <VStack className="justify-between" space="md" reversed={false} >
                                    <HStack className="items-center flex-wrap">
                                        <Text className="text-base text-secondary-400 font-medium">
                                            {t('lottery.amount(ticket)')}:
                                        </Text>
                                        <Text className="text-base text-black font-medium">
                                            {res.totalStockOutQuantity ? toDotNumberUnit(res.totalStockOutQuantity) : '_'}
                                        </Text>
                                    </HStack>

                                    <HStack className="items-center flex-wrap">
                                        <Text className="text-base text-secondary-400 font-medium">
                                            {t('lottery.price(tax)(vnd)')}:
                                        </Text>
                                        <Text className="text-base text-black font-medium">
                                            {res.totalStockOutAmount ? toDotNumberUnit(res.totalStockOutAmount) : '_'}
                                        </Text>
                                    </HStack>
                                </VStack>
                            </VStack>

                            {/* SL vé đã phát hành không tiêu thụ hết (vé ế) */}
                            <VStack className="border border-border-300 rounded-lg px-4 py-3 justify-between gap-3" space="sm">
                                <Text
                                    className="text-typography-900 text-base font-semibold text-md"
                                    numberOfLines={2}
                                    ellipsizeMode="tail"
                                >
                                    SL vé đã phát hành không tiêu thụ hết (vé ế)
                                </Text>
                                <VStack className="justify-between" space="md" reversed={false} >
                                    <HStack className="items-center flex-wrap">
                                        <Text className="text-base text-secondary-400 font-medium">
                                            {t('lottery.amount(ticket)')}:
                                        </Text>
                                        <Text className="text-base text-black font-medium">
                                            {toDotNumberUnit(res.totalReturnedQuantity)}
                                        </Text>
                                    </HStack>

                                    <HStack className="items-center flex-wrap">
                                        <Text className="text-base text-secondary-400 font-medium">
                                            {t('lottery.price(tax)(vnd)')}:
                                        </Text>
                                        <Text className="text-base text-black font-medium">
                                            {toDotNumberUnit(res.totalReturnedAmount)}
                                        </Text>
                                    </HStack>
                                </VStack>
                            </VStack>

                            {/* SL vé tiêu thụ */}
                            <VStack className="border border-border-300 rounded-lg px-4 py-3 justify-between gap-3" space="sm">
                                <Text
                                    className="text-typography-900 text-base font-semibold text-md"
                                    numberOfLines={2}
                                    ellipsizeMode="tail"
                                >
                                    SL vé tiêu thụ
                                </Text>
                                <VStack className="justify-between" space="md" reversed={false} >
                                    <HStack className="items-center flex-wrap">
                                        <Text className="text-base text-secondary-400 font-medium">
                                            {t('lottery.amount(ticket)')}:
                                        </Text>
                                        <Text className="text-base text-black font-medium">
                                            {toDotNumberUnit(res.totalConsumedQuantity)}
                                        </Text>
                                    </HStack>

                                    <HStack className="items-center flex-wrap">
                                        <Text className="text-base text-secondary-400 font-medium">
                                            {t('lottery.price(tax)(vnd)')} :
                                        </Text>
                                        <Text className="text-base text-black font-medium">
                                            {toDotNumberUnit(res.totalConsumedAmount)}
                                        </Text>
                                    </HStack>
                                </VStack>
                            </VStack>
                        </VStack>
                    </ScrollView>
                )
                }
                <Footer>
                    {(res) && (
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

        </View>

    );

};



export default TicketConsumptionResultSummaryReportScreen;