import {
    Box,
    Button,
    ButtonText,
    Divider,
    HStack,
    Icon,
    Menu,
    ScrollView,
    Text,
    Toast,
    ToastTitle,
    TrashIcon,
    VStack,
    View,
    useToast
} from "@common-ui";
import { t } from "i18next";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl } from "react-native";
import MobileHeader from "../../components/ui/header/header";

import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomSegmentedControl";
import { Footer } from "@expo/html-elements";
import { RouteProp } from "@react-navigation/native";
import moment from "moment/moment";
import { isNullOrWhiteSpace, toDotNumberUnit } from "../../common/util/util";
import Refresh from "../../components/ui/error/error";
import { Paths } from "../../navigation/paths";
import { RootStackParamList } from "../../navigation/types";
import CurrencyInput from "../../components/system/curency-input/curency-input";
import CmInput from "../../components/ui/cm-input/cm-input";
import { useCashCountingOrder } from "../../hooks/domain/cash-counting-order/useCashCountingOrder";
import { CashCountingOrderCounterfeitMoneyDetailRes, CashCountingOrderCountingDetailRes, CashCountingOrderDetailPerformReq, CashCountingOrderDetailReq, CashCountingOrderSurplusMissingDetailRes } from "../../hooks/domain/cash-counting-order/types";
import { useUser } from "../../hooks";
import { MoneyTypeRes } from "../../hooks/domain/money-type/types";
import { v4 } from "react-native-uuid/dist/v4";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import { useMoneyType } from "../../hooks/domain/money-type/use-activity";
import { RotatingLogoLoading } from "../../components/ui/rotating-logo-loading/rotating-logo-loading";
const DetailCashCountingOrderAgency = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailCashCountingOrderAgency> }) => {
    const [isLoadingEdit, setIsLoading] = useState<boolean>(false);
    const [tabIndex, setTabIndex] = useState<number>(0);
    const [isLoadingPerform, setIsLoadingPerform] = useState<boolean>(false);
    const { useCashCountingOrderDetailByIdAgency, useUpdateDetailStatusCashCountingOrder, useUpdatePerformCounting, useUpdateCashCountingOrderDetail } = useCashCountingOrder();
    const { data: res, error, isLoading, isError, refetch, isSuccess } = useCashCountingOrderDetailByIdAgency(route.params.id);
    const { useGetAllMoneyType } = useMoneyType()
    const { data: moneyTypesRes, isLoading: isMoneyTypeLoading, isError: isMoneyTypeError, refetch: getAllMoneyType } = useGetAllMoneyType({
        moneyTypeId: null,
        moneyTypeName: null
    });
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes, } = useGetCurrentUserQuery();
    const {
        mutateAsync: updateStatusAsync,
        isPending: isUpdatePending,
        isSuccess: isUpdateSuccess
    } = useUpdateDetailStatusCashCountingOrder();
    const {
        mutateAsync: updateCashCountingOrderDetail,
        isPending: isUpdateCashCountingOrderDetailPending,
        isSuccess: isUpdateCashCountingOrderDetailSuccess
    } = useUpdateCashCountingOrderDetail();
    const {
        mutateAsync: updatePerformCounting,
        isPending: isUpdatePerformCountingPending,
        isSuccess: isUpdatePerformCountingSuccess
    } = useUpdatePerformCounting();
    let performReq: CashCountingOrderDetailPerformReq
        = {
        performerId: null,
        performDate: moment().toISOString(),
    }
    const toast = useToast()
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
    const [isConfirm, setIsConfirm] = useState<boolean>(false);
    const [checkStatus, setCheckStatus] = useState<boolean>(false);
    const [isView, setIsView] = useState(true);
    const [detailCounterfeitData, setDetailCounterfeitData] = useState<CashCountingOrderCounterfeitMoneyDetailRes[]>([]);
    const [detailCountingData, setDetailCountingData] = useState<CashCountingOrderCountingDetailRes[]>([]);
    const [detailMissingSurplusData, setDetailMissingSurplusData] = useState<CashCountingOrderSurplusMissingDetailRes[]>([]);
    const [totalCounterfeitAmount, setTotalCounterfeitAmount] = useState<number>(0);
    const [totalDetailQuantity, setTotalDetailQuantity] = useState({
        quantity: 0,
        total: 0,
        actualQuantity: 0,
        actualTotal: 0,
        cashPaymentQuantity: 0,
        cashPaymentTotal: 0,
    });
    useEffect(() => {
        setCheckStatus(false);
        if (res && isSuccess) {
            handelDataCashCountingOrderDetail();
        }
    }, [res, isSuccess, !isView]);
    const handelDataCashCountingOrderDetail = () => {
        setDetailCountingData(res.cashCountingOrderCountingDetails);
        console.log('aaa');

        setDetailMissingSurplusData(res.cashCountingOrderSurplusMissingDetails);
        setDetailCounterfeitData(res.cashCountingOrderCounterfeitMoneyDetails);
        if (res.cashCountingOrderCountingDetails.find((data) => data.actualQuantity !== null)) {
            setCheckStatus(true);
        }
        if (!isView) {
            setDetailCountingData(prevData =>
                prevData.map(data => ({
                    ...data,
                    actualQuantity: data.actualQuantity ?? (data.moneyQuantity - data.cashPaymentQuantity),
                    actualTotalAmount: (data.actualQuantity ?? (data.moneyQuantity - data.cashPaymentQuantity)) * data.moneyTypeValue
                }))
            );
        }
    }
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    const updateDetailStatus = async () => {
        try {
            setIsLoadingPerform(true);
            performReq.statusId = "CASH_COUNTING_ORDER_DETAILS_STATUS_PENDING";
            await updateStatusAsync({ cashCountingOrderDetailId: route.params.id!, req: performReq });
            setIsLoadingPerform(false);
        } catch (e) {
            setIsLoadingPerform(false);
        }
    }
    const performCounting = async () => {
        try {
            setIsLoadingPerform(true);
            performReq.performerId = userRes.id;
            performReq.statusId = "CASH_COUNTING_ORDER_DETAILS_STATUS_NEW";
            await updatePerformCounting({ cashCountingOrderDetailId: route.params.id!, req: performReq });
            setIsView(false);//chuyen sang edit
            setIsLoadingPerform(false);
        } catch (e) {
            setIsLoadingPerform(false);
        }
    }
    const
        handleCloseDialog = () => {
            setIsDialogOpen(false);
            setIsConfirm(false);
            setIsView(true);
        }



    const [totalMissingSurplusQuantity, setTotalMissingSurplusQuantity] = useState({
        missingQuantity: 0,
        missingAmount: 0,
        surplusQuantity: 0,
        surplusAmount: 0,
    });


    const calculateCountingDetailPrice = (newQuantity: number, cashCountingOrderCountingDetailId: string) => {
        setDetailCountingData((prevData) =>
            prevData.map((detail) =>
                detail.cashCountingOrderCountingDetailId === cashCountingOrderCountingDetailId
                    ? { ...detail, actualQuantity: newQuantity, actualTotalAmount: detail.moneyTypeValue * newQuantity }
                    : detail
            )
        );
        calculateCountingDetailTotal();
    };

    const calculateMissingPrice = (newQuantity: number, cashCountingOrderSurplusMissingDetailId: string) => {
        setDetailMissingSurplusData((prevData) =>
            prevData.map((detail) => {
                if (detail.cashCountingOrderSurplusMissingDetailId === cashCountingOrderSurplusMissingDetailId) {
                    const moneyType = moneyTypesRes.find((type) => type.moneyTypeId === detail.moneyTypeId);
                    const value = moneyType ? moneyType.value : 0;
                    return { ...detail, missingQuantity: newQuantity, misingTotalAmount: value * newQuantity };
                }
                return detail;
            })
        );
    };

    const calculateSurplusPrice = (newQuantity: number, cashCountingOrderSurplusMissingDetailId: string) => {
        setDetailMissingSurplusData((prevData) =>
            prevData.map((detail) => {
                if (detail.cashCountingOrderSurplusMissingDetailId === cashCountingOrderSurplusMissingDetailId) {
                    const moneyType = moneyTypesRes.find((type) => type.moneyTypeId === detail.moneyTypeId);
                    const value = moneyType ? moneyType.value : 0;
                    return { ...detail, surplusQuantity: newQuantity, surplusTotalAmount: value * newQuantity };
                }
                return detail;
            })
        );
    };




    const calculateCountingDetailTotal = () => {
        let res = {
            totalCounterfeitAmount: detailCounterfeitData.reduce((total, value) => total + (value.moneyTypeValue || 0), 0),
            totalDetailQuantity: {
                quantity: detailCountingData.reduce((total, value) => total + (value.moneyQuantity || 0), 0),
                total: detailCountingData.reduce((total, value) => total + (value.totalAmount || 0), 0),
                actualQuantity: detailCountingData.reduce((total, value) => total + (value.actualQuantity || 0), 0),
                actualTotal: detailCountingData.reduce((total, value) => total + (value.actualTotalAmount || 0), 0),
                cashPaymentQuantity: detailCountingData.reduce((total, value) => total + (value.cashPaymentQuantity || 0), 0),
                cashPaymentTotal: detailCountingData.reduce(
                    (total, value) => total + ((value.cashPaymentQuantity || 0) * value.moneyTypeValue),
                    0
                ),
            },
        };
        return res;

    };

    const calculateSurplusAndMissingTotals = () => {
        return {
            totalMissingSurplusQuantity: {
                missingQuantity: detailMissingSurplusData.reduce((total, value) => total + (value.missingQuantity || 0), 0),
                missingAmount: detailMissingSurplusData.reduce((total, value) => total + (value.misingTotalAmount || 0), 0),
                surplusQuantity: detailMissingSurplusData.reduce((total, value) => total + (value.surplusQuantity || 0), 0),
                surplusAmount: detailMissingSurplusData.reduce((total, value) => total + (value.surplusTotalAmount || 0), 0),
            },
        };
    };

    // Memoize the calculations
    const countingTotals = useMemo(() => calculateCountingDetailTotal(), [detailCountingData, detailCounterfeitData]);
    const surplusTotals = useMemo(() => calculateSurplusAndMissingTotals(), [detailMissingSurplusData]);
    const addMissingSurplusRow = () => {
        if (!isView) {
            let newMissingSurplusData = [];
            detailCountingData.forEach((item) => {
                if (item.actualQuantity !== null) {
                    const totalMissingSurplus = (item.actualQuantity + item.cashPaymentQuantity) - item.moneyQuantity;

                    if (totalMissingSurplus < 0) {
                        const missingQuantity = Math.abs(totalMissingSurplus);
                        newMissingSurplusData.push({
                            cashCountingOrderSurplusMissingDetailId: v4(),
                            cashCountingOrderDetailId: route.params.id,
                            moneyTypeId: item.moneyTypeId,
                            moneyTypeName: item.moneyTypeName,
                            surplusQuantity: 0,
                            surplusTotalAmount: 0,
                            missingQuantity: missingQuantity,
                            misingTotalAmount: missingQuantity * item.moneyTypeValue,
                            reason: `Thiếu ${missingQuantity} tờ ${item.moneyTypeName}`,
                        });
                    } else if (totalMissingSurplus > 0) {
                        newMissingSurplusData.push({
                            cashCountingOrderSurplusMissingDetailId: v4(),
                            cashCountingOrderDetailId: route.params.id,
                            moneyTypeId: item.moneyTypeId,
                            moneyTypeName: item.moneyTypeName,
                            surplusQuantity: totalMissingSurplus,
                            surplusTotalAmount: totalMissingSurplus * item.moneyTypeValue,
                            missingQuantity: 0,
                            misingTotalAmount: 0,
                            reason: `Thừa ${totalMissingSurplus} tờ ${item.moneyTypeName}`,
                        });
                    }
                }
            });

            setDetailMissingSurplusData(newMissingSurplusData);

            if (newMissingSurplusData.length === 0) {
                toast.show({
                    placement: "top right",
                    render: ({ id }) => {
                        return (
                            <Toast nativeID={id} action="warning">
                                <ToastTitle>{t('message.noExcessOrMissingMoneyInformationFound')}</ToastTitle>
                            </Toast>
                        );
                    },
                });
            } else {
                toast.show({
                    placement: "top right",
                    render: ({ id }) => {
                        return (
                            <Toast nativeID={id} action="success">
                                <ToastTitle>{t('message.retrieveMissingChangeInformationSuccessfully')}</ToastTitle>
                            </Toast>
                        );
                    },
                });
                // ToastAndroid.show(translate("message.retrieveMissingChangeInformationSuccessfully"), ToastAndroid.SHORT);
            }
        }
    };
    const onSave = async () => {
        let reqData: CashCountingOrderDetailReq;
        reqData = {
            ...res,
            actualCashCounted: detailCountingData.reduce(
                (total, value) => total + (value.actualTotalAmount || 0),
                0
            ),
            cashCountingOrderCountingDetails: detailCountingData,
            cashCountingOrderSurplusMissingDetails: detailMissingSurplusData,
            cashCountingOrderCounterfeitMoneyDetails: detailCounterfeitData,
        };

        if (detailMissingSurplusData.length > 0) {
            reqData.surplusCash = 0;
            reqData.missingCash = 0;
            const cash =
                detailMissingSurplusData.reduce(
                    (total, value) => total + (value.surplusTotalAmount || 0),
                    0
                ) -
                detailMissingSurplusData.reduce(
                    (total, value) => total + (value.misingTotalAmount || 0),
                    0
                ) -
                detailCounterfeitData.reduce(
                    (total, value) => total + (value.moneyTypeValue || 0),
                    0
                );
            if (cash > 0) {
                reqData.surplusCash = cash;
            } else if (cash < 0) {
                reqData.missingCash = Math.abs(cash);
            }
        }

        // Kiểm tra hợp lệ dữ liệu
        const isMissingMoneyTypeId =
            reqData.cashCountingOrderSurplusMissingDetails.some((detail) =>
                isNullOrWhiteSpace(detail.moneyTypeId)
            ) ||
            reqData.cashCountingOrderCounterfeitMoneyDetails.some((detail) =>
                isNullOrWhiteSpace(detail.moneyTypeId)
            );
        const isMissingReason = reqData.cashCountingOrderSurplusMissingDetails.some((e) =>
            isNullOrWhiteSpace(e.reason)
        );

        if (isMissingMoneyTypeId || isMissingReason) {
            alert(t("message.pleaseInputRequiredData"));
            return;
        }
        setIsLoading(true);
        try {
            await updateCashCountingOrderDetail({ cashCountingOrderDetailId: route.params.id!, req: reqData });
            setIsLoading(false);
            setIsView(true);
            setIsDialogOpen(true);
        } catch (error) {
            console.error("API Error:", error);
            setIsLoading(false);
            setIsDialogOpen(false);
            alert(t("message.pleaseTryAgain"));
        }
    };

    const addCounterfeitRow = () => {
        setDetailCounterfeitData((prevData) => [
            ...prevData,
            {
                cashCountingOrderCounterfeitMoneyDetailId: v4(),
                cashCountingOrderDetailId: route.params.id,
                moneyTypeId: null,
                serialNumber: null,
            },
        ]);

    };
    const removeCounterfeitRow = (index) => {
        let data = detailCounterfeitData.filter((_, i) => i !== index);
        setDetailCounterfeitData([...data]);
    };
    useEffect(() => {
        setTotalCounterfeitAmount(countingTotals.totalCounterfeitAmount);
        setTotalDetailQuantity(countingTotals.totalDetailQuantity);
    }, [countingTotals]);

    useEffect(() => {
        setTotalMissingSurplusQuantity(surplusTotals.totalMissingSurplusQuantity);
    }, [surplusTotals]);

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-2">
                <Box>
                    <MobileHeader
                        title={t('lottery.tallyInformation')}

                    />

                </Box>

                <CustomSegmentedControl
                    values={[
                        t('lottery.counting'),
                        t('lottery.excess/lack'),
                        t('lottery.suspectedCounterfeitMoney'),
                    ]}
                    selectedIndex={tabIndex}
                    onChange={setTabIndex}
                />
                {/* <Button
                    className="mx-3"
                    size="md"
                    variant="solid"
                    onPress={performCounting}
                    disabled={isLoadingPerform}
                >
                    {isLoadingPerform ? <ActivityIndicator className="items-center" size="small" /> : <ButtonText>{t('lottery.performCounting')}</ButtonText>}
                </Button> */}
                {(!isView && tabIndex === 1) && <Button
                    className="mx-3"
                    size="md"
                    variant="solid"
                    onPress={addMissingSurplusRow}
                    disabled={isLoading}
                >
                    {isLoading ? <ActivityIndicator className="items-center" size="small" /> : <ButtonText>{t('lottery.getRedundantInformation')}</ButtonText>}
                </Button>}
                {(!isView && tabIndex === 2) && <Button
                    className="mx-3"
                    size="md"
                    variant="solid"
                    onPress={addCounterfeitRow}
                    disabled={isLoading}
                >
                    {isLoading ? <ActivityIndicator className="items-center" size="small" /> : <ButtonText>{t('lottery.add')}</ButtonText>}
                </Button>}
                {isLoading ? <RotatingLogoLoading /> : isError ? <Refresh onPress={onRefresh} /> : !isSuccess ? null : (
                    <VStack className="h-full flex-1 gap-3 m-3">
                        <ScrollView refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                        }>
                            {
                                tabIndex == 0 && <VStack className="border border-border-300 rounded-lg p-4 justify-between" space="sm">
                                    <HStack>
                                        <VStack className="flex-1 gap-1">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.cashAccordingToStatement')}
                                            </Text>
                                            <Text className="text-typography-800"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {totalDetailQuantity.total ? toDotNumberUnit(totalDetailQuantity.total) : '_'}
                                            </Text>
                                        </VStack>
                                        <VStack className="flex-1 gap-1">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.getAnAgent')}
                                            </Text>
                                            <Text className="text-typography-800"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {totalDetailQuantity.cashPaymentTotal ? toDotNumberUnit(totalDetailQuantity.cashPaymentTotal) : '_'}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <HStack>
                                        <VStack className="flex-1 gap-1">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.actualCashCount')}
                                            </Text>
                                            <Text className="text-typography-800"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {totalDetailQuantity.actualTotal ? toDotNumberUnit(totalDetailQuantity.actualTotal) : '_'}
                                            </Text>
                                        </VStack>
                                        <VStack className="flex-1 gap-1">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.redundant')}
                                            </Text>
                                            <Text className="text-typography-800"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {totalMissingSurplusQuantity.surplusAmount ? toDotNumberUnit(totalMissingSurplusQuantity.surplusAmount) : '_'}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <HStack>
                                        <VStack className="flex-1 gap-1">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.lack')}
                                            </Text>
                                            <Text className="text-typography-800"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {totalMissingSurplusQuantity.missingAmount ? toDotNumberUnit(totalMissingSurplusQuantity.missingAmount) : '_'}
                                            </Text>
                                        </VStack>
                                        <VStack className="flex-1 gap-1">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.fake')}
                                            </Text>
                                            <Text className="text-typography-800"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {totalCounterfeitAmount ? toDotNumberUnit(totalCounterfeitAmount) : '_'}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <Divider />
                                    {detailCountingData && <FlatList
                                        scrollEnabled={false}
                                        data={detailCountingData}
                                        renderItem={({ item, index }) => {
                                            return <VStack className="gap-2 py-2">
                                                <Text className="text-slate-800 font-semibold text-md">
                                                    {index + 1}. {t('lottery.moneyTypeCashCountingOrder')}: {item?.moneyTypeName ?? '_'}
                                                </Text>
                                                <Text className="text-slate-800 font-semibold text-md italic">
                                                    {t('lottery.accordingRewardOrder')}
                                                </Text>
                                                <HStack>
                                                    <VStack className="flex-1 gap-2">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.moneyQuantity')}
                                                        </Text>
                                                        <Text className="text-typography-800"
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {item?.moneyQuantity ?? '_'}
                                                        </Text>
                                                    </VStack>
                                                    <VStack className="flex-1 gap-2">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.amount(d)')}
                                                        </Text>
                                                        <Text className="text-typography-800"
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {item?.totalAmount ? toDotNumberUnit(item?.totalAmount) : '_'}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                <Text className="text-slate-800 font-semibold text-md italic">
                                                    {t('lottery.getAnAgent')}
                                                </Text>
                                                <HStack>
                                                    <VStack className="flex-1 gap-2">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.moneyQuantity')}
                                                        </Text>
                                                        <Text className="text-typography-800"
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {item?.cashPaymentQuantity ?? '_'}
                                                        </Text>
                                                    </VStack>
                                                    <VStack className="flex-1 gap-2">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.amount(d)')}
                                                        </Text>
                                                        <Text className="text-typography-800"
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {item?.cashPaymentQuantity ? toDotNumberUnit((item.cashPaymentQuantity ?? 0) * item.moneyTypeValue) : '_'}
                                                        </Text>
                                                    </VStack>
                                                </HStack>
                                                <Text className="text-slate-800 font-semibold text-md italic">
                                                    {t('lottery.actualTally')}
                                                </Text>
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.moneyQuantity')}
                                                </Text>
                                                {isView ? <HStack>
                                                    <VStack className="flex-1 gap-2">
                                                        <Text className="text-typography-800"
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {item.actualQuantity ?? '_'}
                                                        </Text>
                                                    </VStack>
                                                    <VStack className="flex-1 gap-2">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.amount(d)')}
                                                        </Text>
                                                        <Text className="text-typography-800"
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {item.actualTotalAmount ? toDotNumberUnit(item.actualTotalAmount) : '0'}
                                                        </Text>
                                                    </VStack>
                                                </HStack> : <VStack className="gap-1">
                                                    <VStack className="flex-1 gap-2">

                                                        <CurrencyInput value={item.actualQuantity} onChange={function (value: number): void {
                                                            calculateCountingDetailPrice(value, item.cashCountingOrderCountingDetailId);
                                                        }} />
                                                    </VStack>
                                                    <VStack className="flex-1 gap-2">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.amount(d)')}
                                                        </Text>
                                                        <Text className="text-typography-800"
                                                            numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {item.actualTotalAmount ? toDotNumberUnit(item.actualTotalAmount) : '0'}
                                                        </Text>
                                                    </VStack>
                                                </VStack>}
                                                <Divider />
                                            </VStack>
                                        }}
                                        keyExtractor={(item, index) => `${index}`}
                                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                                    />}
                                </VStack>

                            }
                            {
                                tabIndex == 1 && <VStack>
                                    {detailMissingSurplusData.length > 0 && <VStack className="border border-border-300 rounded-lg p-4 justify-between" space="sm">
                                        <FlatList
                                            scrollEnabled={false}
                                            data={detailMissingSurplusData}
                                            renderItem={({ item, index }) => {
                                                return <VStack className="gap-2 py-2">
                                                    <Text className="text-slate-800 font-semibold text-md">
                                                        {index + 1}. {t('lottery.moneyTypeCashCountingOrder')}: {item?.moneyTypeName ?? '_'}
                                                    </Text>
                                                    <HStack>
                                                        <VStack className="flex-1 gap-2">
                                                            <Text
                                                                className="font-medium text-slate-500"
                                                            >
                                                                {t('lottery.redundant(ticket)')}
                                                            </Text>
                                                            <Text className="text-typography-800"
                                                                numberOfLines={2} // Limit to 2 lines
                                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                            >
                                                                {item?.surplusQuantity ?? '_'}
                                                            </Text>
                                                        </VStack>
                                                        <VStack className="flex-1 gap-2">
                                                            <Text
                                                                className="font-medium text-slate-500"
                                                            >
                                                                {t('lottery.amount(d)')}
                                                            </Text>
                                                            <Text className="text-typography-800"
                                                                numberOfLines={2} // Limit to 2 lines
                                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                            >
                                                                {item?.surplusTotalAmount ? toDotNumberUnit((item.surplusTotalAmount ?? 0)) : '_'}
                                                            </Text>
                                                        </VStack>
                                                    </HStack>
                                                    <HStack>
                                                        <VStack className="flex-1 gap-2">
                                                            <Text
                                                                className="font-medium text-slate-500"
                                                            >
                                                                {t('lottery.missing(ticket)')}
                                                            </Text>
                                                            <Text className="text-typography-800"
                                                                numberOfLines={2} // Limit to 2 lines
                                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                            >
                                                                {item?.missingQuantity ?? '_'}
                                                            </Text>
                                                        </VStack>
                                                        <VStack className="flex-1 gap-2">
                                                            <Text
                                                                className="font-medium text-slate-500"
                                                            >
                                                                {t('lottery.amount(d)')}
                                                            </Text>
                                                            <Text className="text-typography-800"
                                                                numberOfLines={2} // Limit to 2 lines
                                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                            >
                                                                {item?.misingTotalAmount ? toDotNumberUnit((item.misingTotalAmount ?? 0)) : '_'}
                                                            </Text>
                                                        </VStack>
                                                    </HStack>
                                                    <VStack className="flex-1 gap-2">
                                                        <Text
                                                            className="font-medium text-slate-500"
                                                        >
                                                            {t('lottery.reason')}
                                                        </Text>
                                                        {!isView &&
                                                            <CmInput className={"w-full"} defaultValue={item.reason} />
                                                        }
                                                        {isView &&
                                                            <Text className="text-typography-800"
                                                                numberOfLines={5} // Limit to 2 lines
                                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                            >
                                                                {item?.reason ?? '_'}
                                                            </Text>
                                                        }
                                                    </VStack>
                                                    <Divider />
                                                </VStack>
                                            }}
                                            keyExtractor={(item, index) => `${index}`}
                                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                                        />
                                    </VStack>}
                                </VStack>
                            }
                            {
                                tabIndex == 2 && <VStack>
                                    {detailCounterfeitData.length > 0 &&
                                        <FlatList
                                            scrollEnabled={false}
                                            data={detailCounterfeitData}
                                            extraData={detailCounterfeitData} // 🔥 Bắt buộc re-render khi data thay đổi
                                            renderItem={({ item, index }) => (
                                                <VStack className="border border-border-300 rounded-lg p-4 justify-between my-2" space="sm">
                                                    <HStack className="justify-between">
                                                        <Text className="text-slate-800 font-semibold text-md">
                                                            {t("Số thứ tự")}: {index + 1}
                                                        </Text>
                                                        {!isView && <Icon as={TrashIcon} className="text-red-600" size="xl" onPress={() => removeCounterfeitRow(index)} />
                                                        }
                                                    </HStack>
                                                    {isView && <HStack>
                                                        <VStack className="flex-1 gap-2">
                                                            <Text
                                                                className="font-medium text-slate-500"
                                                            >
                                                                {t('lottery.typeOfMoneySuspectedToBeCounterfeit')}
                                                            </Text>
                                                            <Text className="text-typography-800"
                                                                numberOfLines={2} // Limit to 2 lines
                                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                            >
                                                                {item?.moneyTypeName ?? '_'}
                                                            </Text>
                                                        </VStack>
                                                        <VStack className="flex-1 gap-2">
                                                            <Text
                                                                className="font-medium text-slate-500"
                                                            >
                                                                {t('lottery.seri')}
                                                            </Text>
                                                            <Text className="text-typography-800"
                                                                numberOfLines={2} // Limit to 2 lines
                                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                            >
                                                                {item?.serialNumber ?? '_'}
                                                            </Text>
                                                        </VStack>
                                                    </HStack>}
                                                    {/* Cập nhật moneyTypeId */}
                                                    {!isView && <CmInput
                                                        className="w-full ios:pb-20 android:pb-10"
                                                        label={t("lottery.typeOfMoneySuspectedToBeCounterfeit")}
                                                        type="select"
                                                        keyboardType="numeric"
                                                        isRequired={true}
                                                        isReadOnly={isLoading}
                                                        defaultValue={item.moneyTypeId}
                                                        onInputChange={(value: string) => {
                                                            setDetailCounterfeitData((prevData) =>
                                                                prevData.map((data, i) => (i === index ? { ...data, moneyTypeId: value } : data))
                                                            );
                                                        }}
                                                        options={moneyTypesRes?.map((e) => ({
                                                            label: e.moneyTypeName,
                                                            value: e.moneyTypeId ?? "",
                                                        }))}
                                                    />
                                                    }
                                                    {/* Cập nhật serialNumber */}
                                                    {!isView && <CmInput
                                                        isReadOnly={isLoading}
                                                        label={t("lottery.seri")}
                                                        className="w-full"
                                                        defaultValue={item.serialNumber}
                                                        onInputChange={(value: string) => {
                                                            setDetailCounterfeitData((prevData) =>
                                                                prevData.map((data, i) => (i === index ? { ...data, serialNumber: value } : data))
                                                            );
                                                        }}
                                                    />}
                                                </VStack>
                                            )}
                                            keyExtractor={(item) => item.cashCountingOrderCounterfeitMoneyDetailId} // 🔥 Sử dụng ID thay vì index
                                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                                        />

                                    }
                                </VStack>
                            }
                        </ScrollView>
                    </VStack>
                )
                }
            </VStack>
            {res && <Footer>
                <HStack className="w-full">

                    {(isView && checkStatus && (res.statusId === 'CASH_COUNTING_ORDER_DETAILS_STATUS_NEW' || res.statusId === 'CASH_COUNTING_ORDER_DETAILS_STATUS_REJECTED')) && <Button
                        className="mx-3 bg-green-500 text-white flex-1"
                        size="md"
                        variant="solid"
                        onPress={() => setIsConfirm(true)}
                        disabled={isLoadingPerform || isLoading}
                    >
                        {isLoadingPerform ? <ActivityIndicator className="items-center" size="small" /> : <ButtonText>{t('lottery.confirmCompletion')}</ButtonText>}
                    </Button>}
                    {isView && (res.statusId === 'CASH_COUNTING_ORDER_DETAILS_STATUS_NEW' || res.statusId === 'CASH_COUNTING_ORDER_DETAILS_STATUS_REJECTED') && <Button
                        className="mx-3 flex-1"
                        size="md"
                        variant="solid"
                        onPress={performCounting}
                        disabled={isLoadingPerform || isLoading}
                    >
                        {isLoadingPerform ? <ActivityIndicator className="items-center" size="small" /> : <ButtonText>{t('lottery.performCounting')}</ButtonText>}
                    </Button>}
                    {!isView && <HStack className="w-full" >
                        <Button
                            className="mx-3 flex-1"
                            size="md"
                            variant="solid"
                            onPress={() => { setIsView(true); handelDataCashCountingOrderDetail(); }}
                            disabled={isLoadingPerform || isLoading}
                        >
                            {isLoadingPerform ? <ActivityIndicator className="items-center" size="small" /> : <ButtonText>{t('lottery.cancel')}</ButtonText>}
                        </Button>
                        <Button
                            className="mx-3 flex-1"
                            size="md"
                            variant="solid"
                            onPress={onSave}
                            disabled={isLoadingPerform || isLoading}
                        >
                            {isLoadingPerform || isLoading ? <ActivityIndicator className="items-center" size="small" /> : <ButtonText>{t('lottery.save')}</ButtonText>}
                        </Button>
                    </HStack>}
                </HStack>
            </Footer>}
            <CustomAlertDialog
                isOpen={isDialogOpen}
                onClose={handleCloseDialog}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
                cancelText={t('lottery.close')}
                onCancel={handleCloseDialog}
            />
            <CustomAlertDialog
                isOpen={isConfirm}
                onClose={handleCloseDialog}
                title={t('lottery.confirmCompletion')}
                description={t('lottery.confirmCompletionDescription')}
                cancelText={t('lottery.close')}
                confirmText={t('lottery.confirm')}
                onConfirm={updateDetailStatus}
                onCancel={handleCloseDialog}
            />
        </View>

    );


    const StatusMenu = ({ statusName, statusId, onStatusChange }) => {
        return (
            <Menu
                isOpen={false}
                key={statusId}
                placement="top"
                offset={5}
                defaultIsOpen={false}
                disabledKeys={[statusId]}
                trigger={({ ...triggerProps }) => (
                    <Button
                        className={`border border-border-300 rounded-lg py-2 px-5 ${statusId === 'CASH_COUNTING_ORDER_STATUS_NEW'
                            ? 'bg-gray-700'
                            : statusId === 'CASH_COUNTING_ORDER_STATUS_APPROVED'
                                ? 'bg-cyan-700'
                                : statusId === 'CASH_COUNTING_ORDER_STATUS_DONE'
                                    ? 'bg-green-600' : statusId === 'CASH_COUNTING_ORDER_STATUS_INPROGRESS'
                                        ? 'bg-yellow-600'
                                        : ''
                            }`}
                        {...triggerProps}
                    >
                        <ButtonText className="text-typography-0">{t(statusName)}</ButtonText>
                    </Button>
                )}
            >

            </Menu>
        );
    };
}
export default DetailCashCountingOrderAgency;
