import React, { useCallback, useEffect, useState } from 'react';
import { Box, Button, ButtonText, ChevronLeftIcon, HStack, Icon, Pressable, RefreshControl, Text, Textarea, TextareaInput, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t, use } from "i18next";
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
import { CommonActionSheet } from '../../components/ui/common-action-sheet/common-action-sheet';
import { useNavigation } from 'expo-router';
import { RootStackParamList } from '../../navigation/types';
import { StackNavigationProp } from '@react-navigation/stack';
import { Paths } from '../../navigation/paths';
import { CmSelectType } from '../../hooks/domain/common-code/types';
import { useCashCountingOrder } from '../../hooks/domain/cash-counting-order/useCashCountingOrder';
import { CashCountConfirmationReportRes, CashCountingOrderDetailReq, CashCountingOrderReportParam } from '../../hooks/domain/cash-counting-order/types';
import moment from 'moment';
import CustomAlertDialog from '../../components/ui/custom_dialog/custom_dialog';
import { useUser } from '../../hooks';
import AccessControl from '../../components/system/asscess-control/access-control';

const CashCountConfirmationReport = () => {
    const [cashCountingOrderDetailId, setCashCountingOrderDetailId] = useState<string>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [showConfirm, setShowConfirm] = useState(false)
    const [showActionsheet, setShowActionsheet] = useState(false)
    const [filterActionSheet, setFilterActionSheet] = useState(false)
    const handleClose = () => {
        setShowConfirm(false);
        setShowActionsheet(false);
        setFilterActionSheet(false);
        setIdSelected(null);
        setIsDialogOpen(false);
    };
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const { useGetAllAgencyQuery } = useAgency();
    const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading, refetch: getAllAgency } = useGetAllAgencyQuery({ isUsed: true });
    const [reason, setReason] = useState<string>(null);
    const [selectedData, setSelectedData] = useState<CashCountConfirmationReportRes>();
    const [idSelected, setIdSelected] = useState<string>();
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
    const [params, setParams] = useState<CashCountingOrderReportParam>(
        {
            startDate: moment().startOf('week').toISOString(),
            endDate: moment().endOf('week').toISOString(),
            textSearch: null,
            zoneId: null,
            statusId: 'CASH_COUNTING_ORDER_DETAILS_STATUS_PENDING'
        }
    );
    const [localParams, setLocalParams] = useState<CashCountingOrderReportParam>(
        {
            startDate: moment().startOf('week').toISOString(),
            endDate: moment().endOf('week').toISOString(),
            textSearch: null,
            zoneId: null,
            statusId: 'CASH_COUNTING_ORDER_DETAILS_STATUS_PENDING'
        }
    );
    // @ ------------------ Queries & Mutations ------------------ @ //

    const { useCashCountConfirmationReport, useUpdateCashCountingOrderDetail, useCashCountingOrderDetailByIdAgency } = useCashCountingOrder();
    const { data: res, error, isLoading: isGetReportLoading, isError, refetch: getReport, isSuccess } = useCashCountConfirmationReport(params);
    const { data: cashCountingOrderDetailByIdAgencyRes, isSuccess: isCashCountingOrderDetailByIdAgencySuccess, isLoading: isCashCountingOrderDetailByIdAgencyLoading, isError: CashCountingOrderDetailByIdAgencyError, refetch: getCashCountingOrderDetailByIdAgency } = useCashCountingOrderDetailByIdAgency(cashCountingOrderDetailId);
    const { useCommonCodeById } = useCommonCode();
    const { data: zones, refetch: getZone } = useCommonCodeById('ZONE');
    const { data: status, refetch: getStatus } = useCommonCodeById('CASH_COUNTING_ORDER_DETAILS_STATUS');
    const {
        mutateAsync: updateCashCountingOrderDetail,
        isPending: isUpdateCashCountingOrderDetailPending,
        isSuccess: isUpdateCashCountingOrderDetailSuccess
    } = useUpdateCashCountingOrderDetail();
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes, } = useGetCurrentUserQuery();
    // @ ------------------ Hooks ------------------ @ //
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await getReport();
            await getAllAgency();
            await getZone();
            await getStatus();
        }, 2000);
    }, []);


    // @ ------------------ Functions & Callback functions ------------------ @ //
    const handleFilter = () => {
        setParams(localParams);
        setShowActionsheet(false);
        setFilterActionSheet(false);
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
    const sumColumn = (columnName: keyof CashCountConfirmationReportRes) => {
        if (!res || !Array.isArray(res) || res.length === 0) return 0;

        return res.reduce((previousValue, currentValue) => {
            const value = Number(currentValue[columnName]);
            return isNaN(value) ? previousValue : previousValue + value;
        }, 0);
    };

    const confirmed = async (data: CashCountConfirmationReportRes) => {
        setIsLoading(true);
        try {
            // await new Promise(resolve => setTimeout(resolve, 2000)); // Đợi một chút để dữ liệu cập nhật
            const res = (await getCashCountingOrderDetailByIdAgency()).data;
            // Kiểm tra dữ liệu trả về
            if (!res && isCashCountingOrderDetailByIdAgencyLoading) {
                confirmed(selectedData);
                setIsLoading(false);
                console.log('DAOOOOOOOOOO');
                return;
            }
            // Tạo request object từ dữ liệu mới nhất
            let req: CashCountingOrderDetailReq = {
                ...res,
                reviewer2: userRes.fullName,
                review2Date: moment().toISOString(),
                statusId: "CASH_COUNTING_ORDER_DETAILS_STATUS_DONE"
            };
            // Gọi API update
            await updateCashCountingOrderDetail({
                cashCountingOrderDetailId: data.cashCountingOrderDetailId,
                req: req
            });
            setIdSelected(undefined);
            setIsLoading(false);
            setIsDialogOpen(true);
            getReport();
        } catch (e) {
            console.log(e);
        } finally {
            setIsLoading(false);
            setIdSelected(undefined);
        }
    };

    const reject = async (data: CashCountConfirmationReportRes) => {
        setIsLoading(true);
        try {
            //  await new Promise(resolve => setTimeout(resolve, 2000)); // Đợi một chút để dữ liệu cập nhật
            const res = (await getCashCountingOrderDetailByIdAgency()).data;
            // Kiểm tra dữ liệu trả về
            if (!res || isCashCountingOrderDetailByIdAgencyLoading) {
                confirmed(selectedData);
                setIsLoading(false);
                return;
            }
            // Tạo request object từ dữ liệu mới nhất
            let req: CashCountingOrderDetailReq = {
                ...res,
                reviewer2: userRes.fullName,
                reviewDate: moment().toISOString(),
                statusId: "CASH_COUNTING_ORDER_DETAILS_STATUS_REJECTED",
                reason: reason,
            };
            // Gọi API update
            await updateCashCountingOrderDetail({
                cashCountingOrderDetailId: data.cashCountingOrderDetailId,
                req: req
            });
            setIsDialogOpen(true);
            setIdSelected(undefined);
            setIsLoading(false);
            getReport();
        } catch (e) {
            console.log(e);

        } finally {
            setIsLoading(false);
            setIdSelected(undefined);
        }
    }
    const renderSummaryItem = ({ item, index }: { item: CashCountConfirmationReportRes; index: number }) => (
        <VStack className="border border-border-300 rounded-lg m-2 px-4 py-2 justify-between gap-3" space="sm">
            <Text className="text-slate-800 font-semibold text-lg"
            >
                {index + 1}. {t('lottery.cashDepositOrder')}: #{item.cashDepositOrderId}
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
                        {t('lottery.status')}
                    </Text>
                    <HStack space="md" >
                        <VStack>
                            <Box
                                style={{ backgroundColor: item.statusColor }}
                                className={`border border-border-300 rounded-lg  py-2 px-5`}
                            >
                                <Text className='text-typography-0'>
                                    {t(item.statusName)}
                                </Text>
                            </Box>
                            {item.reason && <Text className='text-red-500 text-md'>
                                {t(item.reason)}
                            </Text>}
                        </VStack>
                    </HStack>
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
                    {item?.actualCashCounted ? toDotNumberUnit(item.actualCashCounted) : '_'}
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
                        {item?.surplusCash ? toDotNumberUnit(item.surplusCash) : '_'}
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
                        {item?.missingCash ? toDotNumberUnit(item.missingCash) : '_'}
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
            <HStack className='justify-between'>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.ticketCounter')}
                    </Text>
                    <Text
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {item?.performerName ?? '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.countingDate')}
                    </Text>
                    <Text
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {item?.performDate ? moment(item?.performDate).format('DD/MM/YYYY hh:mm') : '_'}
                    </Text>
                </VStack>
            </HStack>
            <HStack className='justify-between'>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.treasurer')}
                    </Text>
                    <Text
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {item?.reviewer ?? '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.countingDate')}
                    </Text>
                    <Text
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {item?.reviewDate ? moment(item?.reviewDate).format('DD/MM/YYYY hh:mm') : '_'}
                    </Text>
                </VStack>
            </HStack>

            {
                item.statusId === "CASH_COUNTING_ORDER_DETAILS_STATUS_PENDING" && <HStack className="gap-5">
                    <AccessControl accessId="REVIEWER_APPROVED_BTN" url="cash-count-confirmation-report">
                        <Button
                            className='bg-primary flex-1'
                            size="md"
                            variant="solid"
                            onPress={() => {
                                setSelectedData(item);
                                setReason(null);
                                setShowConfirm(true)
                            }}
                            disabled={isLoading}
                        >
                            {!isLoading ? <ButtonText>{t("com.confirm")}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                        </Button>
                    </AccessControl>
                    <AccessControl accessId="REVIEWER_REJECT_BTN" url="cash-count-confirmation-report">
                        <Button
                            className='bg-red-500  flex-1'
                            size="md"
                            variant="solid"
                            onPress={() => {
                                setSelectedData(item);
                                setReason(null);
                                setIdSelected(item.cashCountingOrderDetailId);
                            }}
                            disabled={isLoading}
                        >
                            {!isLoading ? <ButtonText>{t("com.reject")}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                        </Button>
                    </AccessControl>
                </HStack>
            }

        </VStack>
    )

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.cashCountConfirmationReport')}
                    rightComponent={
                        <Pressable onPress={() => setFilterActionSheet(true)
                        }>
                            <Icon as={FilterIcon} className="text-primary" size='xl' />
                        </Pressable>
                    }
                />
                {isGetReportLoading ? <RotatingLogoLoading /> : (isError) ? <Refresh onPress={onRefresh} /> : (
                    res && <FlatList
                        data={res}
                        renderItem={renderSummaryItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    />
                )}
                {(res && Array.isArray(res)) && <Footer>
                    <HStack className="border-t border-border-300 rounded-lg px-4 pt-3 justify-around gap-1">
                        {res.length > 0 && <Button
                            className='flex-1'
                            size="md"
                            variant="solid"
                            onPress={() => setShowActionsheet(true)}
                            disabled={isGetReportLoading}
                        >
                            {!isGetReportLoading ? <ButtonText>{t('lottery.total')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                        </Button>
                        }
                    </HStack>
                </Footer>}

            </VStack>

            <CommonActionSheet isOpen={filterActionSheet} onClose={handleClose}>
                <VStack className="w-full gap-3 my-3">
                    <HStack
                        className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between"
                        space="md"
                    >
                        <HStack className="items-center" space="xl">
                            <Icon onPress={() => {
                                setShowActionsheet(false)
                            }} as={ChevronLeftIcon} className="text-slate-900" />
                            <Text className="text-slate-900 bold" size="xl">{t('com.filterKit')}</Text>
                        </HStack>
                        <Text onPress={() => {
                            setLocalParams((prevParams) => ({
                                ...prevParams,
                                agencyId: null,
                                startDate: moment().startOf('week').toISOString(),
                                endDate: moment().endOf('week').toISOString(),
                                statusId: 'CASH_COUNTING_ORDER_DETAILS_STATUS_PENDING'
                            }));
                            setParams((prevParams) => ({
                                ...prevParams,
                                agencyId: null,
                                startDate: moment().startOf('week').toISOString(),
                                endDate: moment().endOf('week').toISOString(),
                                statusId: 'CASH_COUNTING_ORDER_DETAILS_STATUS_PENDING'
                            }));
                        }}>{t("lottery.reset")}</Text>
                    </HStack>
                </VStack>
                <VStack className="w-full gap-3">
                    <HStack className="w-full justify-between gap-5 pb-3">
                        <CmInput
                            className="flex-1"
                            label={t("lottery.fromDate")}
                            type="datepicker"
                            inputText={localParams.startDate ?? ''}
                            onInputChange={function (value: string): void {
                                localParams.startDate = value;
                            }}
                        />
                        <CmInput
                            className="flex-1"
                            inputText={localParams.endDate ?? ''}
                            label={t("lottery.toDate")}
                            type="datepicker"
                            onInputChange={function (value: string): void {
                                localParams.endDate = value;
                            }}
                        />
                    </HStack>
                    <HStack className="w-full justify-between gap-5 pb-3">
                        <CmInput
                            className="flex-1"
                            placeholder={t("lottery.selectRegion")}
                            type="select"
                            defaultValue={localParams.zoneId}
                            options={zones?.map((e) => ({
                                label: e.name ?? '',
                                value: e.id ?? "",
                            }))}
                            onInputChange={function (value: string): void {
                                setLocalParams(prev => ({
                                    ...prev,
                                    zoneId: value
                                }));
                            }}
                        />
                    </HStack>
                    <HStack className="w-full justify-between gap-5 pb-3">
                        <CmInput
                            className="flex-1"
                            placeholder={t("lottery.selectCondition")}
                            type="select"
                            defaultValue={localParams.statusId}
                            options={status?.map((e) => ({
                                label: `${e.name}`,
                                value: e.id ?? "",
                            }))}
                            onInputChange={function (value: string): void {
                                setLocalParams(prev => ({
                                    ...prev,
                                    statusId: value
                                }));
                            }}
                        />
                    </HStack>
                    <Button
                        className="w-full"
                        size="md"
                        variant="solid"
                        onPress={handleFilter}
                    >
                        <ButtonText>{t('lottery.choose')}</ButtonText>
                    </Button>
                </VStack>


            </CommonActionSheet>

            <CommonActionSheet isOpen={showActionsheet} onClose={handleClose}>
                <VStack className="w-full gap-3 my-3">
                    <HStack className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between">
                        <Pressable onPress={handleClose}>
                            <Icon as={ChevronLeftIcon} className="text-slate-900" />
                        </Pressable>
                    </HStack>
                </VStack>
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
                            {toDotNumberUnit(sumColumn('actualCashCounted'))}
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
                                    {toDotNumberUnit((sumColumn('surplusCash')))}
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
                                    {toDotNumberUnit((sumColumn('missingCash')))}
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

                    </VStack>
                </VStack>
                <Button className="w-full mx-10 mt-10" size="md" variant="solid" onPress={handleClose}>
                    <ButtonText>{t('lottery.close')}</ButtonText>
                </Button>
            </CommonActionSheet>
            <CustomAlertDialog
                isOpen={showConfirm}
                onClose={() => setShowConfirm(false)}
                title={t('message.confirmApprovalOfCountingResults')}
                description={t('message.areYouSureConfirmApprovalOfCashDeposits', { codeNumber: selectedData?.cashDepositOrderId })}
                cancelText={t('lottery.close')}
                onCancel={() => { setShowConfirm(false) }}
                onConfirm={() => {
                    setCashCountingOrderDetailId(selectedData.cashCountingOrderDetailId);
                    confirmed(selectedData)
                }}
            />
            <CustomAlertDialog
                isOpen={!!idSelected}
                onClose={handleClose}
                title={t('message.confirmRejectionOfCountingResults')}
                description={t('message.areYouSureConfirmRejectionOfCashDeposits', { codeNumber: selectedData?.cashDepositOrderId })}
                cancelText={t('lottery.close')}
                onCancel={handleClose}
                onConfirm={() => {
                    setCashCountingOrderDetailId(selectedData.cashCountingOrderDetailId);
                    reject(selectedData)
                }}
            >
                <Textarea
                    size="xl"
                    isReadOnly={false}
                    isInvalid={true}
                    isDisabled={false}
                    className="w-full my-2"
                >
                    <TextareaInput placeholder={t('lottery.reason')} onChangeText={(text) => {
                        setReason(text!);
                    }} />
                </Textarea>
            </CustomAlertDialog>
            <CustomAlertDialog
                isOpen={isDialogOpen}
                onClose={handleClose}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
        </View >
    );
};

export default CashCountConfirmationReport;