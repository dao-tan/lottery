import React, { useCallback, useEffect, useState } from 'react';
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Box, Button, ButtonText, ChevronLeftIcon, Divider, HStack, Icon, Pressable, RefreshControl, Text, Toast, ToastTitle, useToast, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, FlatList } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { FilterIcon, QrCodeIcon } from 'lucide-react-native';
import { toDotNumberUnit } from '../../common/util/util';
import { useTicketType } from '../../hooks/domain/ticket-type/use-ticket-type';
import { getDefaultDates } from '../../common/time/time';
import { useTicketTransferExpertise } from '../../hooks/domain/ticket-transfer-expertise-order/use-ticket-transfer-expertise-order';
import { QuantityByPrizeStructureDetailRes, StubsCompareReportRes } from '../../hooks/domain/ticket-comparison/types';
import moment from 'moment';
import { orderBy } from 'lodash';
import { RotatingLogoLoading } from '../../components/ui/rotating-logo-loading/rotating-logo-loading';
import CustomSegmentedControl from '../../components/ui/CustomSegmentedControl/CustomSegmentedControl';
import { CmSelectType } from '../../hooks/domain/common-code/types';
import { useTicketPeriod } from '../../hooks/domain/ticket-period/use-ticket-period';
import { useTicketRewardedInventory } from '../../hooks/domain/ticket-rewarded-inventory/use-ticket-rewarded-inventory';
import { TicketRewardedInventoryRes } from '../../hooks/domain/ticket-rewarded-inventory/type';
import { useCommonCode } from '../../hooks/domain/common-code/use-common-code';
import { Div, Footer } from '@expo/html-elements';
import CommonActionSheet from '../../components/ui/common-action-sheet/common-action-sheet';
import CmScannerQrCode from '../../components/system/scanner/scaner';
import { Paths } from '../../navigation/paths';
import { useNavigation } from 'expo-router';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/types';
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
const TicketRewardInventory = () => {
    const [data, setData] = useState<TicketRewardedInventoryRes[]>([]);
    const [totalDataQuantity, setTotalDataQuantity] = useState(0);
    const [totalDataAmount, setTotalDataAmount] = useState(0);
    const [uniquePrizes, setUniquePrizes] = useState<number[]>([]);
    // const [selectedMonth] = useState<string>((moment().month() + 1).toString());
    // const [selectedQuarter] = useState<string>(moment().quarter().toString());
    // const [selectedYear] = useState<string>(moment().year().toString());
    // const [listYears] = useState<CmSelectType[]>(Array.from({ length: 5 }, (_, i) => ({
    //     id: (moment().year() - i).toString(),
    //     name: `Năm ${(moment().year() - i).toString()}`,
    // })));
    // const [listMonths] = useState<CmSelectType[]>(Array.from({ length: 12 }, (_, i) => ({
    //     id: (i + 1).toString(),
    //     name: `Tháng ${(i + 1).toString()}`,
    // })));
    // const [listQuarters] = useState<CmSelectType[]>([
    //     { id: '1', name: t('lottery.1stQuarter') },
    //     { id: '2', name: t('lottery.2ndQuarter') },
    //     { id: '3', name: t('lottery.3rdQuarter') },
    //     { id: '4', name: t('lottery.4thQuarter') },
    // ]);
    const [showActionsheet, setShowActionsheet] = useState(false)
    const [showDetail, setShowDetail] = useState(false)
    const [showTotal, setShowTotal] = useState(false)
    const [isScannerOpen, setScannerOpen] = useState(false); // State to toggle camera
    const [ticketRewardedInventoryId, setTicketRewardedInventoryId] = useState<string>(null)
    const [detail, setDetail] = useState<TicketRewardedInventoryRes>(null)

    const handleClose = () => {
        setShowActionsheet(false);
        setShowDetail(false);
        setShowTotal(false);
        setTicketRewardedInventoryId(null);
    };
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    // @ ------------------ States ------------------ @ //
    const [refreshing, setRefreshing] = useState(false);
    const [params, setParams] = useState<{ startDate?: string, endDate?: string, ticketPeriodId?: string, statusId?: string }>(
        {
            startDate: moment().startOf('month').toISOString(),
            endDate: moment().endOf('month').toISOString(),
            ticketPeriodId: null,
            statusId: null,
        }
    );
    const toast = useToast()
    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetAllTicketRewardedInventory, useGetTicketRewardedInventoryById } = useTicketRewardedInventory();
    const { data: res, error, isLoading, isError, refetch, isSuccess: isGetTicketRewardInventorySuccess } = useGetAllTicketRewardedInventory(
        params,
    );
    const { data: detailRes, isSuccess: isGetDetailSuccess, isLoading: isGetDetailLoading, isError: isGetDetailError, refetch: getDetail } = useGetTicketRewardedInventoryById(ticketRewardedInventoryId);
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isSuccess: isGetByTicketTypeIdSuccess, isLoading: isTicketTypeLoading, } = userGetAllTicketPeriod({ ticketPeriodStatusId: 'TICKET_PERIOD_STATUS_CONFIRMED' });
    const [selected, setSelected] = useState<TicketRewardedInventoryRes>(null)
    const {
        useCommonCodeById
    } = useCommonCode();
    const { data: status } = useCommonCodeById('TICKET_REWARDED_INVENTORIES')

    // @ ------------------ Hooks ------------------ @ //
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    useEffect(() => {
        if (detailRes) setDetail(detailRes)
    }, [detailRes])
    useEffect(() => {
        if (isGetTicketRewardInventorySuccess && res) {
            const transformedData = res.map(item => ({
                ...item,
                totalQuantity: item.ticketRewardedInventoryDetails.reduce((sum, d) => sum + d.quantity, 0),
                totalAmount: item.ticketRewardedInventoryDetails.reduce((sum, d) => sum + (d.quantity * d.prizePrice), 0),
            }));

            setData(transformedData);
            setTotalDataQuantity(transformedData.reduce((sum, inv) => sum + inv.totalQuantity, 0));
            setTotalDataAmount(transformedData.reduce((sum, inv) => sum + inv.totalAmount, 0));
            extractUniquePrizes();
        }
    }, [res, isGetTicketRewardInventorySuccess]);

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
            startDate: moment().year(year).month(month).startOf('month').toISOString(),
            endDate: moment().year(year).month(month).endOf('month').toISOString(),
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
            startDate: moment().year(year).quarter(quarter).startOf('quarter').toISOString(),
            endDate: moment().year(year).quarter(quarter).endOf('quarter').toISOString(),
        }));
    }
    const onChangeYear = (selectedYear: string) => {
        if (!selectedYear || isNaN(Number(selectedYear))) {
            return;
        }
        const year = parseInt(selectedYear, 10);

        setParams((prev) => ({
            ...prev,
            startDate: moment().year(year).startOf('year').toISOString(),
            endDate: moment().year(year).endOf('year').toISOString(),
        }));
    }


    const extractUniquePrizes = useCallback(() => {
        if (!data) return;

        const uniquePrizes = Array.from(
            new Set(
                data.flatMap(item =>
                    item.ticketRewardedInventoryDetails.map(detail => detail.prizePrice)
                )
            )
        ).sort((a, b) => a - b);
        setUniquePrizes(uniquePrizes);
    }, [data]);

    useEffect(() => {
        extractUniquePrizes();
    }, [data, extractUniquePrizes]);
    const getQuantityForPrize = (inventory: TicketRewardedInventoryRes, prizePrice: number) => {
        const detail = inventory.ticketRewardedInventoryDetails.find(d => d.prizePrice === prizePrice);
        return detail ? detail.quantity : 0;
    }
    const getTotalQuantity = (prizePrice) => {
        if (!data) return;
        return data.reduce((sum, inventory) =>
            sum + getQuantityForPrize(inventory, prizePrice), 0);
    }
    if (isScannerOpen) {
        return (<CmScannerQrCode isOpen={isScannerOpen} onInputChange={(e) => {
            const value = typeof e === 'string' && e.includes('/') ? e.split('/').pop() : null;
            if (value) {
                console.log(value, ticketRewardedInventoryId);
                setTicketRewardedInventoryId(value);
            } else {
                console.warn('Invalid ticket ID:', e);
            }
        }}
            onClose={() => setScannerOpen(false)} />)
    }
    const renderSummaryItem = ({ item, index }: { item: TicketRewardedInventoryRes; index: number }) => (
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
                        {t('lottery.warehouseEntryDate')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.inventoryDate ? moment(item.inventoryDate).format('DD/MM/YYYY') : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <HStack className="justify-between" space="md" reversed={false} >
                        <Box
                            // className="border border-border-300 rounded-lg bg-primary-500 py-2 px-5"
                            className={`border border-border-300 rounded-lg  py-2 px-5 ${item.statusId === 'TICKET_REWARDED_INVENTORIES_NEW'
                                ? "bg-gray-700" : item.statusId === 'TICKET_REWARDED_INVENTORIES_APPROVED' ? "bg-cyan-700" : item.statusId === 'TICKET_REWARDED_INVENTORIES_DONE' ? "bg-green-600"
                                    : ""
                                }`}
                        >
                            <Text className='text-typography-0'>
                                {t(item.statusName ?? '_')}
                            </Text>
                        </Box>
                    </HStack>
                </VStack>
            </HStack>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-800"
                    >
                        {t('lottery.quantity')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.totalQuantity ? toDotNumberUnit(item?.totalQuantity) : '_'}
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
                        {item?.totalAmount ? toDotNumberUnit(item?.totalAmount) : '_'}
                    </Text>
                </VStack>
            </HStack>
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
                <MobileHeader title={t('lottery.totalAppraisedTicketInventory')}
                    rightComponent={
                        <Pressable onPress={() => setShowActionsheet(true)
                        }>
                            <Icon as={FilterIcon} className="text-primary" size='xl' />
                        </Pressable>
                    }
                />

                <HStack className='w-full px-3 gap-2'>
                    <CmInput
                        className="flex-1"
                        type="daterangepicker"
                        inputText={`${moment(params.startDate).format('DD/MM/YYY')} - ${moment(params.endDate).format('DD/MM/YYY')}`}
                        onInputRangeCalendarChange={function (fromDate: string, toDate: string): void {
                            setParams((prev) => ({ ...prev, start: fromDate, end: toDate }));
                        }}
                    />
                    <Pressable className='border border-border-300 rounded-lg px-4 py-3 items-center'
                        onPress={() => {
                            setScannerOpen(true)
                        }}
                    >
                        <Icon as={QrCodeIcon} className="text-slate-900" />
                    </Pressable>
                    {/* {tabIndex == 1 && <HStack className='w-full gap-2'>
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
                        />} */}

                </HStack>
                {isLoading || isTicketTypeLoading ? (
                    <RotatingLogoLoading />
                ) : isError ? (
                    <Refresh onPress={refetch} />
                ) : Array.isArray(data) && isGetTicketRewardInventorySuccess ? ( // Kiểm tra result trước
                    <FlatList
                        data={data}
                        renderItem={renderSummaryItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    />
                ) : null}
                <Footer>
                    {(Array.isArray(data)) && (
                        data.length > 0 && <VStack
                            className="border-t border-border-300 rounded-lg px-4 pt-3 justify-between gap-1"
                            space="sm">
                            {/* <HStack className="justify-evenly items-center">
                                <Pressable onPress={() => navigateToFile()}>
                                    {<VStack className="gap-2 items-center">
                                        {!isExportLoading || isExportError ? <Icon as={FileIcon} size='md' /> : <ActivityIndicator className="items-center" size="small" />}
                                        <Text className="text-md">
                                            {!isExportLoading || isExportError ? t('lottery.exportExcel') : t('lottery.theFileIsBeingCreated')}
                                        </Text>
                                    </VStack>}
                                </Pressable>
                            </HStack> */}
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
            </VStack>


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
                            data={uniquePrizes}
                            // data={selected.quantityByRewardType}
                            renderItem={({ item, index }) => (<HStack key={index} className="gap-2 py-5 justify-between">
                                <VStack className="gap-2">
                                    <Text
                                        className="font-medium "
                                    >
                                        {item ? toDotNumberUnit(item) : '_'}
                                    </Text>
                                </VStack>
                                <VStack className="gap-2">
                                    <Text
                                        className="font-medium"
                                    >
                                        {/* {item.quantity ? toDotNumberUnit(item.quantity) : '_'} */}
                                        {
                                            getQuantityForPrize(selected, item)}
                                    </Text>
                                </VStack>
                            </HStack>)}
                            keyExtractor={(item, index) => `${index}`}
                        >

                        </FlatList>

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

            {showActionsheet && <CommonActionSheet isShowReset={true} isOpen={showActionsheet} onClose={handleClose} title={t('com.filterKit')} onReset={() => {
                setParams(prev => ({
                    ...prev,
                    ticketPeriodId: null,
                    statusId: null
                }));
            }}>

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

                <CmInput
                    className="flex-1"
                    label={t("lottery.status")}
                    type="select"
                    onInputChange={function (value: string): void {
                        setParams(prev => ({
                            ...prev,
                            statusId: value
                        }));
                    }}
                    defaultValue={params.statusId}
                    options={status?.map((e) => ({
                        label: e.name ?? '',
                        value: e.id ?? "",
                    }))} />
            </CommonActionSheet>
            }
            {showTotal && <CommonActionSheet title={t('com.filterKit')} isOpen={showTotal} onClose={handleClose}>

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
                    data={uniquePrizes}
                    scrollEnabled={false}
                    // data={selected.quantityByRewardType}
                    renderItem={({ item, index }) => (<HStack key={index} className="gap-2 py-5 justify-between">
                        <VStack className="gap-2">
                            <Text
                                className="font-medium "
                            >
                                {item ? toDotNumberUnit(item) : '_'}
                            </Text>
                        </VStack>
                        <VStack className="gap-2">
                            <Text
                                className="font-medium"
                            >
                                {/* {item.quantity ? toDotNumberUnit(item.quantity) : '_'} */}
                                {
                                    getTotalQuantity(item)}
                            </Text>
                        </VStack>
                    </HStack>)}
                    keyExtractor={(item, index) => `${index}`}
                />

                <HStack className="gap-2">
                    <VStack className="flex-1 gap-2">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.quantity')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {totalDataQuantity ? toDotNumberUnit(totalDataQuantity) : '_'}
                        </Text>
                    </VStack>
                    <VStack className="flex-1 gap-2 items-end">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.intoMoney')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {totalDataAmount ? toDotNumberUnit(totalDataAmount) : '_'}
                        </Text>
                    </VStack>
                </HStack>
                {/* <Button
                    className="w-full mx-10 mt-10  "
                    size="md"
                    variant="solid"
                    onPress={handleClose}
                >
                    <ButtonText>{t('lottery.close')}</ButtonText>
                </Button> */}
            </CommonActionSheet>}
            {ticketRewardedInventoryId && (
                <CustomAlertDialog
                    isOpen={!!ticketRewardedInventoryId}
                    onClose={null} // Ensure this function exists
                    title={t("lottery.ticketDetails")}
                    description=""
                    cancelText={t("lottery.close")}
                    onCancel={handleClose}
                >
                    {isGetDetailLoading ? (
                        <RotatingLogoLoading />
                    ) : isGetDetailError ? (
                        <Refresh onPress={getDetail} />
                    ) : detail ? ( // Ensure `detail` exists
                        <VStack className="gap-3">
                            <HStack className="justify-between">
                                <VStack className="gap-1">
                                    <Text numberOfLines={1} ellipsizeMode="tail" className="font-medium text-slate-800">
                                        {t("lottery.ticketPeriod")}
                                    </Text>
                                    <Text numberOfLines={1} ellipsizeMode="tail">
                                        {detail?.ticketPeriodId ?? "_"}
                                    </Text>
                                </VStack>
                                <VStack className="gap-1">
                                    <Text numberOfLines={1} ellipsizeMode="tail" className="font-medium text-slate-800">
                                        {t("lottery.rewardDate")}
                                    </Text>
                                    <Text numberOfLines={1} ellipsizeMode="tail">
                                        {detail?.rewardDate ? moment(detail.rewardDate).format("DD/MM/YYYY") : "_"}
                                    </Text>
                                </VStack>
                                <VStack className="gap-1">
                                    <Text numberOfLines={1} ellipsizeMode="tail" className="font-medium text-slate-800">
                                        {t("lottery.warehouseEntryDate")}
                                    </Text>
                                    <Text numberOfLines={1} ellipsizeMode="tail">
                                        {detail?.inventoryDate ? moment(detail.inventoryDate).format("DD/MM/YYYY") : "_"}
                                    </Text>
                                </VStack>
                            </HStack>

                            <HStack className="justify-between">
                                <Text className="w-20 text-lg font-medium text-typography-900">STT</Text>
                                <Text className="text-lg font-medium text-typography-900">{t("com.winPrize")}</Text>
                                <Text className="text-lg font-medium text-typography-900">{t("lottery.ticketPrize")}</Text>
                            </HStack>
                            <Divider />

                            {Array.isArray(detail?.ticketRewardedInventoryDetails) && detail.ticketRewardedInventoryDetails.length > 0 ? (
                                <FlatList
                                    scrollEnabled={false}
                                    data={detail.ticketRewardedInventoryDetails}
                                    keyExtractor={(item, index) =>
                                        item?.ticketRewardedInventoryDetailId
                                            ? item.ticketRewardedInventoryDetailId.toString()
                                            : `index-${index}`
                                    }
                                    renderItem={({ item, index }) => (
                                        <HStack key={index} className="justify-between py-3">
                                            <Text className="text-xl font-medium">{index + 1}</Text>
                                            <Text className="text-xl font-medium">
                                                {item?.prizePrice ? toDotNumberUnit(item.prizePrice) : "_"}
                                            </Text>
                                            <Text className="text-xl font-medium">
                                                {item?.quantity ? toDotNumberUnit(item.quantity) : "_"}
                                            </Text>
                                        </HStack>
                                    )}
                                    ItemSeparatorComponent={() => <Divider style={{ backgroundColor: "#ccc", height: 1 }} />}
                                    refreshControl={
                                        refreshing !== undefined && onRefresh ? (
                                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                        ) : null
                                    }
                                />
                            ) : (
                                <Text className="text-center py-4 text-lg">Không có dữ liệu</Text>
                            )}

                            <Divider />
                            <HStack className="justify-between">
                                <Text className="text-lg font-medium text-typography-900">{t("lottery.total")}</Text>
                                <Text className="text-xl font-bold text-typography-900">
                                    {detail?.totalQuantity ? toDotNumberUnit(detail.totalQuantity) : "_"}
                                </Text>
                            </HStack>
                        </VStack>
                    ) : null}
                </CustomAlertDialog>
            )}

        </View>
    );
};

export default TicketRewardInventory;