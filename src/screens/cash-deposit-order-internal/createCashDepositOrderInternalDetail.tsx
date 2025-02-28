import CalendarPicker from "@/src/components/system/calendar/calendar";
import CmFormInput from "@/src/components/ui/cm-input/cm-form-input";
import CustomAlertDialog from "@/src/components/ui/custom_dialog/custom_dialog";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { useUser } from "@/src/hooks";
import { Paths } from "@/src/navigation/paths";
import { Actions, RootStackParamList } from "@/src/navigation/types";
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Box, Button, ButtonText, Checkbox, CheckboxIcon, CheckboxIndicator, CheckboxLabel, CheckIcon, ChevronLeftIcon, Divider, HStack, Icon, Pressable, ScrollView, Text, View, VStack } from "@common-ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { t } from "i18next";
import React, { useEffect, useState } from 'react';
import { useForm } from "react-hook-form";
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, RefreshControl } from "react-native";
import { z } from "zod";
import { isNullOrWhiteSpace, toDotNumberUnit } from '../../common/util/util';
import CurrencyInput from '../../components/system/curency-input/curency-input';
import CustomSegmentedControl from '../../components/ui/CustomSegmentedControl/CustomSegmentedControl';
import { useAgency } from '../../hooks/domain/agency/use-agency';
import { CashDepositOrderCreateReq, CashDepositOrderDetailCreateReq, CashDepositOrderUpdateReq } from '../../hooks/domain/cash-deposit-order/types';
import { useCashDepositOrder } from '../../hooks/domain/cash-deposit-order/useCashDepositOrder';
import { useMoneyType } from '../../hooks/domain/money-type/use-activity';
import { useCashTransferFundOrder } from "../../hooks/domain/cash-transfer-fund-order/useCashTransferFundOrder";
import { CashDepositOrderInternalCreateReq, CashDepositOrderInternalDetailItemRes, CashDepositOrderInternalRes, CashDepositOrderInternalUpdateReq } from "../../hooks/domain/cash-deposit-order-internal/types";
import moment from "moment";
import { cloneDeep } from "lodash";
import { useCashDepositOrderInternal } from "../../hooks/domain/cash-deposit-order-internal/useCashDepositOrderInternal";
import { router } from "expo-router";
import { useIncomeExpenditure } from "../../hooks/domain/income-expenditure/use-income-expenditure";
import { RotatingLogoLoading } from "../../components/ui/rotating-logo-loading/rotating-logo-loading";

const CreateCashDepositOrderInternalDetail = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateCashDepositOrderInternalDetail> }) => {

    // @ ------------------ Props ------------------ @ //
    const action = route.params.action;
    // @ ------------------ Props ------------------ @ //

    // @ ------------------ States ------------------ @ //
    const [typeError, setTypeError] = useState<string>(null);
    const [showSelected, setShowSelected] = useState(false);
    const [values, setValues] = useState<string[]>([])
    const [tabIndex, setTabIndex] = useState(0);
    const [cashDepositOrderSelected, setCashDepositOrderSelected] = useState<CashDepositOrderInternalDetailItemRes[]>([]);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [showActionSheet, setShowActionSheet] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState<boolean>(false);
    const [isCalendarVisible, setCalendarVisible] = useState(false);
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes, } = useGetCurrentUserQuery();
    const req: CashDepositOrderInternalRes = {
        cashDepositOrderInternalId: null,
        cashDepositOrderInternalDate: moment().toISOString(),
        statusId: 'CASH_DEPOSIT_ORDER_INTERNAL_STATUS_APPROVED',
        statusName: 'com.confirmed',
        statusColor: '#0E7490',
        receivedById: null,
        receivedByFullName: null,
        receivedByPosition: null,
        deliveryById: "",
        incomeExpenditureId: null,
        deliveryByPosition: null,
        remark: null,
        isUsed: true,
        cashDepositOrderInternalTotalAmount: null,
        cashDepositOrderInternalDetails: [],
        odd: null,
    }
    // @ ------------------ States ------------------ @ //


    // @ ------------------ Variables (No need to use state) ------------------ @ //
    // @ ------------------ Variables (No need to use state) ------------------ @ //


    // @ ------------------ Schemas ------------------ @ //
    const schema = z.object({
        cashDepositOrderInternalId: z.string().trim().optional(),
        cashDepositOrderInternalDate: z.string(), // ISO 8601,
        incomeExpenditureId: z.string(),
        receivedById: z.string(),
        deliveryById: z.string(),
        remark: z.string().optional(),
        receivedByPosition: z.string().optional(),
        deliveryByPosition: z.string().optional(),
        odd: z.number().optional(),
    });

    type SchemaType = z.infer<typeof schema>;
    // @ ------------------ Schemas ------------------ @ //



    // @ ------------------ Hooks ------------------ @ //
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>(); // use navigation

    const { control, handleSubmit, setValue, formState: { errors, isValid }, reset, getValues, getFieldState, register } = useForm<SchemaType>({
        resolver: zodResolver(schema),
        defaultValues: {
            cashDepositOrderInternalDate: new Date().toISOString(),
        },
    });
    // @ ------------------ Hooks ------------------ @ //


    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useIncomeByTypeQuery } = useIncomeExpenditure();
    const { data: incomeExpenditureTypes, isLoading: isIncomeExpenditureLoading, isSuccess: isIncomeExpenditureSuccess } = useIncomeByTypeQuery({ typeId: 'INCOME' });
    const { useGetAllMoneyType } = useMoneyType()
    const { data: moneyTypes, isLoading: isMoneyTypeLoading, isError, refetch: getAllMoneyType } = useGetAllMoneyType({
        moneyTypeId: null,
        moneyTypeName: null
    });
    const { useAddDetailCashDepositOrder } = useCashTransferFundOrder();
    const {
        mutateAsync: useAddDetailAsync
    } = useAddDetailCashDepositOrder();
    const { useCashDepositOrderInternalGetOrder, useCreateCashDepositOrderInternalOrder,
        useUpdateCashDepositOrderInternalOrder } = useCashDepositOrderInternal();
    const {
        mutateAsync: createCashDepositOrderAsync
    } = useCreateCashDepositOrderInternalOrder();
    const {
        mutateAsync: updateCashDepositOrderAsync
    } = useUpdateCashDepositOrderInternalOrder();

    const { useGetAllUserQuery } = useUser(); // use users
    const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: userError, refetch: getAllUser } = useGetAllUserQuery(); // use query to retrieve users

    const { useGetAllAgencyQuery } = useAgency()
    const { data: agencies, isLoading: isAgencyLoading, isError: isGetAllAgencyError, refetch: getAllAgency } = useGetAllAgencyQuery({ isUsed: true })
    const { data: res, isSuccess: isDetailSuccess } =
        action === Actions.Edit ? useCashDepositOrderInternalGetOrder(
            route.params.summaryCashDepositOrderInternalId,
            route.params.id
        ) : { data: null, };
    const moneyTypeFilter = showSelected
        ? moneyTypes.filter((e) =>
            values.includes(e.moneyTypeId)
        )
        : moneyTypes;
    // @ ------------------ Queries & Mutations ------------------ @ //


    // @ ------------------ Functions & Callback functions ------------------ @ //
    const onRefresh = () => {
        getAllAgency();
        getAllUser();
        getAllMoneyType();
    }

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
            payload.cashDepositOrderInternalDetails = [
                ...cashDepositOrderSelected
            ];
            console.log(payload.cashDepositOrderInternalDetails);
            if (isNullOrWhiteSpace(payload.cashDepositOrderInternalDate)
                || isNullOrWhiteSpace(payload.incomeExpenditureId)
                || isNullOrWhiteSpace(payload.receivedById)
                || isNullOrWhiteSpace(payload.deliveryById)) {
                alert(t('lottery.pleaseEnterFullRequired'));
                return;
            }
            const isInvalid = payload.cashDepositOrderInternalDetails.some(e => e.moneyQuantity <= 0 || isNaN(e.moneyQuantity))
            if (isInvalid) {
                alert(t('lottery.pleaseEnterFullRequired'));
                return;
            }
            payload.cashDepositOrderInternalTotalAmount = payload.cashDepositOrderInternalDetails.reduce((total, value) => total + (value.moneyQuantity || 0) * (value.moneyValue || 0), 0) + payload.odd;
            if (action == Actions.New) {
                setIsLoading(true);
                await createCashDepositOrderAsync({
                    summaryCashDepositOrderInternalId: route.params.summaryCashDepositOrderInternalId,
                    req: payload as CashDepositOrderInternalCreateReq
                })
                setIsLoading(false);
                setIsDialogOpen(true);
                //  reset();
            }
            if (action == Actions.Edit && route.params.id) {
                setIsLoading(true);
                // if (!payload.cashDepositOrderDate) { alert(t('Mã không tồn tại')); return; }
                //  console.log(payload);
                await updateCashDepositOrderAsync({
                    cashDepositOrderInternalId: route.params.id,
                    summaryCashDepositOrderInternalId: route.params.summaryCashDepositOrderInternalId,
                    req: payload as CashDepositOrderInternalUpdateReq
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
            setValue('receivedById', userRes.id);
            var res = handleUserDepartment(userRes.id);
            setValue('receivedByPosition', res);
        }
    }, [action == Actions.Edit, userRes, users])
    useEffect(() => {
        if (isDetailSuccess && res && action == Actions.Edit) {
            reset({
                cashDepositOrderInternalId: res.cashDepositOrderInternalId,
                cashDepositOrderInternalDate: res?.cashDepositOrderInternalDate,
                incomeExpenditureId: res.incomeExpenditureId,
                receivedById: res?.receivedById,
                deliveryById: res.deliveryById,
                remark: res.remark,
                receivedByPosition: res.receivedByPosition,//nguoi nhan
                deliveryByPosition: res.deliveryByPosition,//nguoi nop
                odd: res.odd
            });
            // Chuyển đổi danh sách CashDepositOrderDetailRes thành CashDepositOrderDetailCreateReq
            // const detailReqList: CashDepositOrderInternalDetailItemRes[] = res.cashDepositOrderInternalDetails.map(detail => ({
            //     cashDepositOrderDetailId: detail.cashDepositOrderDetailId,
            //     cashDepositOrderInternalId: detail.cashDepositOrderInternalId,
            //     moneyTypeId: detail.moneyTypeId,
            //     moneyQuantity: detail.moneyQuantity,
            //     totalAmount: detail.totalAmount,
            //     moneyTypeName: detail.moneyTypeName,
            //     moneyValue: detail.moneyValue,
            // }));
            //   setValue('position', res.receivedByPosition);
            setCashDepositOrderSelected(res.cashDepositOrderInternalDetails);
            setValues(res.cashDepositOrderInternalDetails.map((e) => e.moneyTypeId));
        }
    }, [isDetailSuccess]);
    // @ ------------------ Use Effects ------------------ @ //


    const handleSaveCheckBox = () => {
        const moneyTypesReq: CashDepositOrderInternalDetailItemRes[] = moneyTypeFilter!.filter((e) =>
            values.includes(e.moneyTypeId)
        ).map((item) => {
            const existingReward = cashDepositOrderSelected.find(
                (reward) => reward.moneyTypeId === item.moneyTypeId
            );
            return {
                cashDepositOrderInternalDetailId: existingReward ? existingReward.cashDepositOrderInternalDetailId : null,
                cashDepositOrderInternalId: action === Actions.Edit ? res.cashDepositOrderInternalId : null,
                moneyQuantity: existingReward ? existingReward.moneyQuantity : 0,
                totalAmount: existingReward ? existingReward.totalAmount : 0,
                moneyTypeName: item.moneyTypeName,
                moneyValue: item.value,
                moneyTypeId: item.moneyTypeId,
                orderIndex: item.orderIndex
            };
        });
        setCashDepositOrderSelected(moneyTypesReq);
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
                <MobileHeader title={t('lottery.cashDepositOrder')} />
                <CustomSegmentedControl
                    values={[t('lottery.detail'), t('lottery.moneyType')]}
                    selectedIndex={tabIndex}
                    onChange={
                        setTabIndex}
                />
                {tabIndex == 0 && (<VStack className="bg-background-0 flex-1">
                    {isUserLoading || isAgencyLoading ? <ActivityIndicator className="items-center" size="small" /> : (isGetAllAgencyError || userError) ? <Refresh onPress={onRefresh} /> : (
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
                                    name="cashDepositOrderInternalId"
                                    control={control}
                                    placeholder="lottery.autoGenerateCode"
                                    label="lottery.recordCode"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isReadOnly={true}
                                    isRequired={true}
                                    validationSchema={schema}
                                    onInputChange={function (value: string): void {
                                    }}
                                />
                                <CmFormInput
                                    className="w-full"
                                    name="cashDepositOrderInternalDate"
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
                                    label={t("lottery.incomeExpenditureType")}
                                    type="select"
                                    isReadOnly={isLoading}
                                    isRequired={true}
                                    onInputChange={(value: string) => {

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
                                    label={t("lottery.depositor")}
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
                                    name="receivedById"
                                    control={control}
                                    label={t("lottery.receiveBy")}
                                    type="select"
                                    isReadOnly={isLoading}
                                    isRequired={true}
                                    onInputChange={(value: string) => {
                                        var res = handleUserDepartment(value);
                                        setValue('receivedByPosition', res);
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
                                    name="receivedByPosition"
                                    control={control}
                                    label={t("lottery.position")}
                                    isReadOnly={true}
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
                                        {t('lottery.moneyType')}
                                    </Text>
                                    <HStack className="gap-2">
                                        <Button
                                            size="md"
                                            variant="solid"
                                            onPress={() => setShowActionSheet(true)}
                                        >
                                            <ButtonText>{t('lottery.add')}</ButtonText>
                                        </Button>
                                        {/* <Pressable onPress={() => setScannerOpen(true)}>
                                            <Icon as={QrCodeIcon} className="text-typography-500 w-10 h-10" />
                                        </Pressable> */}
                                    </HStack>


                                </HStack>
                                <Divider />
                                {
                                    cashDepositOrderSelected.map((item, index) => (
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
                                                setCashDepositOrderSelected(prev =>
                                                    prev.map((order, i) =>
                                                        i === index ? { ...order, moneyQuantity: value, totalAmount: (order.moneyValue ?? 0) * value } : order
                                                    )
                                                );
                                            }} />
                                            <Divider />
                                        </VStack>
                                    ))
                                }
                                {cashDepositOrderSelected.length > 0 && <VStack className="gap-1">
                                    <Text className="text-typography-900 font-bold">
                                        {t('lottery.odd(dong)')}:
                                    </Text>
                                    <CurrencyInput value={getValues('odd')} onChange={function (value: number): void {
                                        setValue('odd', value);
                                    }} />
                                </VStack>}
                            </VStack>
                        </ScrollView>
                    </KeyboardAvoidingView>
                )}
                {
                    !isUserLoading || !isAgencyLoading ? <Button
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
                    setValue('cashDepositOrderInternalDate', date)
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
                    <ActionsheetContent className="w-full ios:pb-20 android:pb-10" style={{ maxHeight: '90%', borderRadius: 12 }}>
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
                                    <Text className="text-slate-900 bold" size="xl">{t('lottery.moneyType')}</Text>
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
                                                    onChange={(value) => {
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
                                                    <Text size="sm">{e.moneyTypeName || ''}</Text>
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

export default CreateCashDepositOrderInternalDetail;