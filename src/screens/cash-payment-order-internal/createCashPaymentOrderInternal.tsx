import {
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    Box,
    Button,
    ButtonText,
    Checkbox,
    CheckboxIcon,
    CheckboxIndicator,
    CheckboxLabel,
    CheckIcon,
    ChevronLeftIcon,
    Divider,
    FormControl,
    FormControlLabel,
    FormControlLabelText,
    HStack,
    Icon,
    Input,
    InputField,
    Pressable,
    ScrollView,
    Text,
    Textarea,
    TextareaInput,
    Toast,
    ToastTitle,
    TrashIcon,
    useToast,
    View,
    VStack
} from "../../components/ui";

import { zodResolver } from "@hookform/resolvers/zod";
import { t } from "i18next";
import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, RefreshControl } from "react-native";
import { number, z } from "zod";
import MobileHeader from "../../components/ui/header/header";

import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomSegmentedControl";
import { Footer } from "@expo/html-elements";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import CalendarPicker from "../../components/system/calendar/calendar";
import CurrencyInput from "../../components/system/curency-input/curency-input";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import Refresh from "../../components/ui/error/error";
import { useUser } from "../../hooks";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import { isNullOrWhiteSpace, toDotNumberUnit } from "../../common/util/util";
import { Platform } from "react-native";
import { useIncomeExpenditure } from "@/src/hooks/domain/income-expenditure/use-income-expenditure";
import moment from "moment";
import { useMoneyType } from "@/src/hooks/domain/money-type/use-activity";
import { cloneDeep } from "lodash";
import { RotatingLogoLoading } from "@/src/components/ui/rotating-logo-loading/rotating-logo-loading";
import { CashPaymentOrderInternalDetailItemRes } from "@/src/hooks/domain/summary-cash-payment-order-internal/types";
import { CashPaymentOrderInternalCreateReq, CashPaymentOrderInternalRes, CashPaymentOrderInternalUpdateReq } from "@/src/hooks/domain/cash-payment-order-internal/types";
import { useCommonCode } from "@/src/hooks/domain/common-code/use-common-code";
import { useCashPaymentOrderInternal } from "@/src/hooks/domain/cash-payment-order-internal/useCashPaymentOrderInternalRepo";

const CreateCashPaymentOrderInternalScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateCashPaymentOrderInternalScreen> }) => {
    // @ ------------------ Props ------------------ @ //
    const action = route.params.action;
    // @ ------------------ Props ------------------ @ //

    // @ ------------------ States ------------------ @ //
    const [typeError, setTypeError] = useState<string>(null);
    const [showSelected, setShowSelected] = useState(false);
    const [total, setTotal] = useState(0);
    const [incomeExpenditureId, setIncomeExpenditureId] = useState<string>(null);
    const [values, setValues] = useState<string[]>([])
    const [tabIndex, setTabIndex] = useState(0);
    const [cashPaymentOrderInternalDetailSelected, setCashPaymentOrderInternalDetailSelected] = useState<CashPaymentOrderInternalDetailItemRes[]>([]);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [showActionSheet, setShowActionSheet] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState<boolean>(false);
    const [isCalendarVisible, setCalendarVisible] = useState(false);
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes, } = useGetCurrentUserQuery();
    const req: CashPaymentOrderInternalRes = {
        cashPaymentOrderInternalId: null,
        cashPaymentOrderInternalDate: moment().toISOString(),
        statusId: 'CASH_PAYMENT_ORDER_INTERNAL_STATUS_NEW',
        statusName: 'com.new',
        statusColor: '#475569',
        receivedById: null,
        receivedByFullName: null,
        receivedByPosition: null,
        deliveryById: "",
        incomeExpenditureId: null,
        remark: null,
        isUsed: true,
        masterBankId: null,
        masterBankName: null,
        receivedByName: null,
        cashPaymentOrderInternalTotalAmount: null,
        cashPaymentOrderInternalDetails: [],
        odd: null,
    }
    // @ ------------------ States ------------------ @ //


    // @ ------------------ Variables (No need to use state) ------------------ @ //
    // @ ------------------ Variables (No need to use state) ------------------ @ //


    // @ ------------------ Schemas ------------------ @ //
    const schema = z.object({
        cashPaymentOrderInternalId: z.string().trim().optional(),
        cashPaymentOrderInternalDate: z.string(), // ISO 8601,
        incomeExpenditureId: z.string(),
        receivedById: z.string().optional(),
        deliveryById: z.string(),
        remark: z.string().optional(),
        receivedByPosition: z.string().optional(),
        deliveryByPosition: z.string().optional(),
        receivedByName: z.string().optional(),
        masterBankId: z.string().optional(),
        masterBankName: z.string().optional(),
        odd: z.number().optional(),
    });

    type SchemaType = z.infer<typeof schema>;
    // @ ------------------ Schemas ------------------ @ //



    // @ ------------------ Hooks ------------------ @ //
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>(); // use navigation

    const { control, handleSubmit, setValue, formState: { errors }, reset, getValues } = useForm<SchemaType>({
        resolver: zodResolver(schema),
        defaultValues: {
            cashPaymentOrderInternalDate: new Date().toISOString(),
        },
    });
    // @ ------------------ Hooks ------------------ @ //


    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useIncomeByTypeQuery } = useIncomeExpenditure();
    const { useCommonCodeById } = useCommonCode();
    const { data: incomeExpenditureTypes, isLoading: isIncomeExpenditureLoading, refetch: getExpenditureType, isError: isIncomeExpenditureError } = useIncomeByTypeQuery({ typeId: 'EXPENDITURE' });
    const { data: banks, isLoading: isBankLoading, refetch: getBank, isError: isBankError } = useCommonCodeById('MASTER_BANK_ID');
    const { useGetAllMoneyType } = useMoneyType()
    const { data: moneyTypes, isLoading: isMoneyTypeLoading, isError, refetch: getAllMoneyType } = useGetAllMoneyType({
        moneyTypeId: null,
        moneyTypeName: null
    });
    const { useCashPaymentOrderInternalByIdQuery, useCashPaymentOrderInternalCreateMutation,
        useCashPaymentOrderInternalUpdateMutation } = useCashPaymentOrderInternal();
    const {
        mutateAsync: createCashPaymentOrderAsync
    } = useCashPaymentOrderInternalCreateMutation();
    const {
        mutateAsync: updateCashPaymentOrderAsync
    } = useCashPaymentOrderInternalUpdateMutation();

    const { useGetAllUserQuery } = useUser(); // use users
    const { data: users, isLoading: isUserLoading, isError: userError, refetch: getAllUser } = useGetAllUserQuery(); // use query to retrieve users
    const { data: res, isSuccess: isDetailSuccess, refetch: getOrder } =
        action === Actions.Edit ? useCashPaymentOrderInternalByIdQuery(
            route.params.id
        ) : { data: null, };
    const moneyTypeFilter = showSelected
        ? moneyTypes.filter((e) =>
            values.includes(e.moneyTypeId)
        )
        : moneyTypes;
    // @ ------------------ Queries & Mutations ------------------ @ //


    // @ ------------------ Functions & Callback functions ------------------ @ //

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            getAllUser();
            getAllMoneyType();
            getExpenditureType();
            if (action == Actions.Edit) await getOrder();
        }, 2000);
    }, []);
    const handleClose = () => {
        setShowActionSheet(false);
        setIsDialogOpenError(false);
        setIsLoading(false);
        setIsDialogOpen(false);
    }

    const handleKeyPress = () => {
        Keyboard.dismiss();
        handleSubmit(onSubmit)();
    };

    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        navigation.goBack();
    }

    const showCalendar = () => {
        setCalendarVisible(true);
    };


    const onSubmit = async () => {
        try {
            let dataForm = { ...getValues() };
            let payload = cloneDeep({ ...req, ...dataForm });
            payload.cashPaymentOrderInternalDetails = [
                ...cashPaymentOrderInternalDetailSelected
            ];
            if (payload.incomeExpenditureId !== "TGNH")
            {
                payload.masterBankId = null;
            }
            console.log(payload);
            if (isNullOrWhiteSpace(payload.cashPaymentOrderInternalDate)
                || isNullOrWhiteSpace(payload.incomeExpenditureId)
                || isNullOrWhiteSpace(payload.deliveryById)) {
                alert(t('lottery.pleaseEnterFullRequired'));
                return;
            }
            const isInvalid = payload.cashPaymentOrderInternalDetails.some(e => e.moneyQuantity <= 0 || isNaN(e.moneyQuantity))
            if (isInvalid) {
                alert(t('lottery.pleaseEnterFullRequired'));
                return;
            }
            payload.cashPaymentOrderInternalTotalAmount = payload.cashPaymentOrderInternalDetails.reduce((total, value) => total + (value.moneyQuantity || 0) * (value.moneyValue || 0), 0) + payload.odd;
            if (action == Actions.New) {
                setIsLoading(true);
                await createCashPaymentOrderAsync({
                    body: payload as CashPaymentOrderInternalCreateReq
                })
                setIsLoading(false);
                setIsDialogOpen(true);
                //  reset();
            }
            if (action == Actions.Edit && route.params.id) {
                setIsLoading(true);
                await updateCashPaymentOrderAsync({
                    id: route.params.id,
                    body: payload as CashPaymentOrderInternalUpdateReq
                })
                setIsLoading(false);
                setIsDialogOpen(true);
            }

        } catch (error) {
            //  if (error == "message.errorDeleteCashDepositOrder") {
            setIsDialogOpenError(true);
            console.log(error);
            setTypeError(error);
            //  }
            setIsLoading(false);
        }

    };
    useEffect(() => {
        if (action == Actions.New && userRes && users) {
            setValue('receivedById', userRes.user.id);
            var res = handleUserDepartment(userRes.user.id);
            setValue('receivedByPosition', res);
        }
    }, [action == Actions.Edit, userRes, users])
    useEffect(() => {
        if (isDetailSuccess && res && action == Actions.Edit) {
            reset({
                cashPaymentOrderInternalId: res.cashPaymentOrderInternalId,
                cashPaymentOrderInternalDate: res?.cashPaymentOrderInternalDate,
                incomeExpenditureId: res.incomeExpenditureId,
                receivedById: res?.receivedById,
                deliveryById: res.deliveryById,
                remark: res.remark,
                receivedByPosition: res.receivedByPosition,//nguoi nhan
                deliveryByPosition: res.deliveryByPosition,//nguoi nop
                masterBankId: res.masterBankId,
                receivedByName: res.receivedByName,
                masterBankName: res.masterBankName,
                odd: res.odd
            });
            setCashPaymentOrderInternalDetailSelected(res.cashPaymentOrderInternalDetails);
            setValues(res.cashPaymentOrderInternalDetails.map((e) => e.moneyTypeId));
            totalAmount(res.cashPaymentOrderInternalDetails)
        }
    }, [isDetailSuccess]);
    // @ ------------------ Use Effects ------------------ @ //
    const totalQuantity = (listOfData: CashPaymentOrderInternalDetailItemRes[]): number => {
            if (!listOfData)
            {
                return 0;
            } else {
                return listOfData.reduce(
                    (total, data) => total + (data.moneyQuantity || 0),
                    0
                );
            }
        }
    
    const totalAmount = (listOfData: CashPaymentOrderInternalDetailItemRes[]): number => {
        let odd = getValues('odd') ?? 0;
        if (!listOfData)
        {
            return 0;
        } else {
            let totalAmount = 0;
            totalAmount = listOfData.reduce(
                (total, data) => total + ((data.moneyQuantity??0) *( data.moneyValue??0) || 0),
                0
            )??0;
            setTotal(totalAmount + odd);
            return totalAmount + odd
        }
    }

    useEffect(()=>{
        if(!cashPaymentOrderInternalDetailSelected)return;
        totalAmount(cashPaymentOrderInternalDetailSelected);
    }, [cashPaymentOrderInternalDetailSelected])

    const handleSaveCheckBox = () => {
        const moneyTypesReq: CashPaymentOrderInternalDetailItemRes[] = moneyTypeFilter!.filter((e) =>
            values.includes(e.moneyTypeId)
        ).map((item) => {
            const existingReward = cashPaymentOrderInternalDetailSelected.find(
                (reward) => reward.moneyTypeId === item.moneyTypeId
            );
            return {
                cashPaymentOrderInternalDetailId: existingReward ? existingReward.cashPaymentOrderInternalDetailId : null,
                cashPaymentOrderInternalId: action === Actions.Edit ? res.cashPaymentOrderInternalId : null,
                moneyQuantity: existingReward ? existingReward.moneyQuantity : 0,
                totalAmount: existingReward ? existingReward.totalAmount : 0,
                moneyTypeName: item.moneyTypeName,
                moneyValue: item.value,
                moneyTypeId: item.moneyTypeId,
                orderIndex: item.orderIndex
            };
        });
        setCashPaymentOrderInternalDetailSelected(moneyTypesReq);
        setShowActionSheet(false);
    };
    const handleUserDepartment = (id: string) => {
        if (id) {
            const user = users.find((u) => u.id === id);
            return user.jobTitleName;
        }
    }
    return (
        <>
            <View className="h-full w-full bg-background-0">
                {action == Actions.New && <MobileHeader title={t('lottery.createCashPaymentOrderInternal')} />}
                {action == Actions.Edit && <MobileHeader title={t('lottery.editCashPaymentOrderInternal')} />}
                <CustomSegmentedControl
                    values={[t('lottery.detail'), t('lottery.cash')]}
                    selectedIndex={tabIndex}
                    onChange={
                        setTabIndex}
                />
                {tabIndex == 0 && (<VStack className="bg-background-0 flex-1">
                    {isUserLoading || isIncomeExpenditureLoading ? <RotatingLogoLoading /> : (userError || isIncomeExpenditureError) ? <Refresh onPress={onRefresh} /> : (
                        <ScrollView showsVerticalScrollIndicator={false}
                            refreshControl={
                                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                            }
                            contentContainerStyle={{
                                paddingBottom: 160,
                                flexGrow: 1,
                            }}>
                            <VStack className="gap-4 p-4 w-full">
                                <CmFormInput
                                    className="w-full"
                                    name="cashPaymentOrderInternalId"
                                    control={control}
                                    placeholder="lottery.autoGenerateCode"
                                    label="lottery.recordCode"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isReadOnly={true}
                                    isRequired={true}
                                    validationSchema={schema}
                                    onInputChange={function (): void {
                                    }}
                                />
                                <CmFormInput
                                    className="w-full"
                                    name="cashPaymentOrderInternalDate"
                                    control={control}
                                    label="lottery.rewardOrderDate"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isReadOnly={true}
                                    validationSchema={schema}
                                    isRequired={true}
                                    handleInPutPress={showCalendar}
                                    type="datepicker" />
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="incomeExpenditureId"
                                    control={control}
                                    label={t("lottery.genusType")}
                                    type="select"
                                    isReadOnly={isLoading}
                                    isRequired={true}
                                    onInputChange={(value: string) => {
                                        setIncomeExpenditureId(value);
                                    }}
                                    validationSchema={schema}
                                    options={incomeExpenditureTypes?.map((e) => ({
                                        label: `${e.content}`,
                                        value: e.incomeExpenditureId ?? "",
                                    }))}
                                    errors={errors}
                                />
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="deliveryById"
                                    control={control}
                                    label={t("lottery.deliver")}
                                    type="select"
                                    isReadOnly={isLoading}
                                    isRequired={true}
                                    onInputChange={(value: string) => {
                                        var res = handleUserDepartment(value);
                                        setValue('deliveryByPosition', res);
                                    }}
                                    validationSchema={schema}
                                    options={users?.map((e) => ({
                                        label: `${e.fullName}`,
                                        value: e.id ?? "",
                                    }))}
                                    errors={errors}
                                />
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="deliveryByPosition"
                                    control={control}
                                    label={t("lottery.position")}
                                    isReadOnly={true}
                                />
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="receivedByName"
                                    control={control}
                                    label={t("lottery.receiveBy")}
                                    isReadOnly={isLoading}
                                    onInputChange={(value: string) => {
                                        req.receivedByName = value;
                                    }}
                                    validationSchema={schema}
                                    errors={errors}
                                />
                                {incomeExpenditureId === "TGNH" && <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="masterBankId"
                                    control={control}
                                    label={t("lottery.bankName")}
                                    type="select"
                                    isReadOnly={isLoading}
                                    onInputChange={() => {

                                    }}
                                    validationSchema={schema}
                                    options={banks?.map((e) => ({
                                        label: `${e.name}`,
                                        value: e.id ?? "",
                                    }))}
                                    errors={errors}
                                />}
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="remark"
                                    control={control}
                                    type='textarea'
                                    label={t("lottery.description")}
                                    isReadOnly={isLoading}
                                    onInputChange={(value: string) => {
                                    }}
                                    validationSchema={schema}
                                    errors={errors}
                                />
                            </VStack>
                        </ScrollView>

                    )}


                </VStack>
                )}

                {tabIndex == 1 && (
                    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
                        style={{ flex: 1 }}>
                        <ScrollView >
                            <VStack className="border border-border-300 rounded-lg p-4  gap-5 m-3" space="sm">
                                <HStack className="flex justify-between items-center">
                                    <Text
                                        className="text-typography-900 font-bold flex-shrink"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('lottery.cash')}
                                    </Text>
                                    <HStack className="gap-2">
                                        <Button
                                            size="md"
                                            variant="solid"
                                            onPress={() => setShowActionSheet(true)}
                                        >
                                            <ButtonText>{t('lottery.selectCurrency')}</ButtonText>
                                        </Button>
                                        {/* <Pressable onPress={() => setScannerOpen(true)}>
                                            <Icon as={QrCodeIcon} className="text-typography-500 w-10 h-10" />
                                        </Pressable> */}
                                    </HStack>


                                </HStack>
                                <Divider />
                                {
                                    cashPaymentOrderInternalDetailSelected.map((item, index) => (
                                        <VStack key={index} className="gap-3">
                                            <HStack className="justify-between gap-2">
                                                <VStack className="gap-2">
                                                    <Text className="text-md font-medium text-typography-900">
                                                        {item.moneyTypeName ?? '_'}
                                                    </Text>
                                                    <Text className="text-sm">
                                                        {toDotNumberUnit(item.moneyQuantity ?? 0)} {t("tờ")} X {toDotNumberUnit(item.moneyValue ?? 0)}
                                                    </Text>
                                                </VStack>
                                                <Text className="text-slate-500 font-medium text-typography-900">
                                                    {new Intl.NumberFormat('de-DE').format((item.totalAmount ?? 0))}
                                                </Text>
                                            </HStack>
                                            <CurrencyInput value={item.moneyQuantity} onChange={function (value: number): void {
                                                setCashPaymentOrderInternalDetailSelected(prev =>
                                                    prev.map((order, i) =>
                                                        i === index ? { ...order, moneyQuantity: value, totalAmount: (order.moneyValue ?? 0) * value } : order
                                                    )
                                                );
                                            }} />
                                            <Divider />
                                        </VStack>
                                    ))
                                }
                                {cashPaymentOrderInternalDetailSelected.length > 0 && <VStack className="gap-1">
                                    <Text className="text-typography-900 font-bold">
                                        {t('lottery.odd(dong)')}:
                                    </Text>
                                    <CurrencyInput value={getValues('odd')} onChange={function (value: number): void {
                                        setValue('odd', value);
                                        totalAmount(cashPaymentOrderInternalDetailSelected);
                                    }} />
                                </VStack>}
                                {cashPaymentOrderInternalDetailSelected.length > 0 && <VStack className="gap-1">
                                    <Divider />
                                    <Text className="text-slate-800 font-medium text-lg py-3 px-4">
                                        {t('lottery.total*')}
                                    </Text>
                                    <Divider />
                                    <HStack className="text-lg justify-between py-3 px-4">
                                        <Text className="text-slate-800 text-base">
                                            {t('lottery.quantity*')}
                                        </Text>
                                        <Text className="text-slate-800 text-base font-semibold">
                                            {new Intl.NumberFormat('de-DE').format(totalQuantity(cashPaymentOrderInternalDetailSelected))}
                                        </Text>
                                    </HStack>
                                    <Divider />
                                    <HStack className="text-lg justify-between py-3 px-4">
                                        <Text className="text-slate-800 text-base">
                                            {t('lottery.intoMoney')}
                                        </Text>
                                        <Text className="text-slate-800 text-base font-semibold">
                                            {toDotNumberUnit(total)}
                                        </Text>
                                    </HStack>
                                </VStack>}
                            </VStack>
                        </ScrollView>
                    </KeyboardAvoidingView>
                )}
                {
                    !isUserLoading || !isIncomeExpenditureLoading ? <Button
                        className="m-3 "
                        size="md"
                        variant="solid"
                        onPress={onSubmit}
                        disabled={isLoading}
                    >
                        {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                    </Button> : null
                }

                <CalendarPicker visible={isCalendarVisible} onClose={function (): void {
                    setCalendarVisible(false)
                }} onDateSelect={function (date: string): void {
                    setValue('cashPaymentOrderInternalDate', date)
                    setCalendarVisible(false)
                }} />
                <CustomAlertDialog
                    isOpen={isDialogOpen}
                    onClose={handleCloseDialog}
                    title={t('lottery.savedSuccessfully')}
                    description={t('lottery.dataSuccessfully')}
                    cancelText={t('lottery.close')}
                    onCancel={() => handleCloseDialog}
                />
                <CustomAlertDialog
                    isOpen={isDialogOpenError}
                    onClose={handleClose}
                    title={t('lottery.notification')}
                    description={t(typeError)}
                    cancelText={t('lottery.close')}
                    onCancel={() => handleClose}
                />
                <Actionsheet isOpen={showActionSheet} onClose={handleClose}>
                    <ActionsheetBackdrop />
                    <ActionsheetContent className="w-full ios:pb-20 android:pb-10" style={{ maxHeight: '90%', minHeight: '90%', borderRadius: 12 }}>
                        <ActionsheetDragIndicatorWrapper>
                            <ActionsheetDragIndicator />
                        </ActionsheetDragIndicatorWrapper>
                        <Box className=" w-full">
                            <HStack
                                className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between"
                                space="md"
                            >
                                <HStack className="items-center" space="xl">
                                    <Pressable
                                        onPress={() => {
                                            setShowActionSheet(false)
                                        }}
                                    >
                                        <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                    </Pressable>
                                    <Text className="text-slate-900 bold" size="xl">{t('lottery.moneyTypeList')}</Text>
                                </HStack>
                                <HStack className="items-center">
                                    <Checkbox
                                        size="md"
                                        isInvalid={false}
                                        isDisabled={false}
                                        isChecked={showSelected}
                                        onChange={(value) => setShowSelected(value)}
                                        value=""
                                    >
                                        <CheckboxIndicator>
                                            <CheckboxIcon as={CheckIcon} />
                                        </CheckboxIndicator>
                                        <CheckboxLabel>{t('lottery.showSelected')}</CheckboxLabel>
                                    </Checkbox>
                                </HStack>
                            </HStack>
                        </Box>
                        {isMoneyTypeLoading ? <RotatingLogoLoading /> : (isError) ? <Refresh onPress={onRefresh} /> : < ScrollView className="w-full" scrollEnabled={true}
                            refreshControl={
                                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                            }
                        >
                            {moneyTypeFilter?.map((e, index) => (
                                <Pressable key={index} onPress={() => {
                                    if (!values.includes(e.moneyTypeId)) {
                                        setValues([...values, e.moneyTypeId]);

                                    } else {
                                        setValues((prev) =>
                                            prev.filter((item) => item !== e.moneyTypeId)
                                        );
                                    }
                                }}>
                                    <VStack className="p-2 gap-5">
                                        <HStack className="justify-between items-center">

                                            <HStack className="gap-3">
                                                <Checkbox
                                                    size="md"
                                                    isInvalid={false}
                                                    isChecked={values.includes(e.moneyTypeId)}
                                                    isDisabled={false}
                                                    value={''}
                                                    onChange={() => {
                                                        if (!values.includes(e.moneyTypeId)) {
                                                            setValues([...values, e.moneyTypeId]);

                                                        } else {
                                                            setValues((prev) =>
                                                                prev.filter((item) => item !== e.moneyTypeId)
                                                            );

                                                        }
                                                    }}
                                                >
                                                    <CheckboxIndicator>
                                                        <CheckboxIcon as={CheckIcon} />
                                                    </CheckboxIndicator>
                                                </Checkbox>
                                                <VStack>
                                                    <Text className="text-base text-typography-900">
                                                        {new Intl.NumberFormat('de-DE').format(e.value ?? 0)}
                                                    </Text>
                                                    {/* <Text size="sm">{e.moneyTypeName || ''}</Text> */}
                                                </VStack>
                                            </HStack>
                                        </HStack>
                                        <Divider />
                                    </VStack>
                                </Pressable>

                            ))}
                        </ScrollView>}
                        <Button
                            className="w-full mx-3 mt-4"
                            size="md"
                            variant="solid"
                            onPress={handleSaveCheckBox}
                        >
                            <ButtonText>{t('lottery.choose')}({values.length})</ButtonText>
                        </Button>
                    </ActionsheetContent>
                </Actionsheet>

            </View >
        </>
    );
};
export { CreateCashPaymentOrderInternalScreen };