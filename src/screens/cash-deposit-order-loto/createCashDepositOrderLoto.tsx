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
import { RotatingLogoLoading } from "../../components/ui/rotating-logo-loading/rotating-logo-loading";

const CreateCashDepositOrderLoto = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateCashDepositOrderLoto> }) => {
    
        // @ ------------------ Props ------------------ @ //
        const action = route.params.action;
        // @ ------------------ Props ------------------ @ //
    
        // @ ------------------ States ------------------ @ //
        const [typeError, setTypeError] = useState<string>(null);
        const [showSelected, setShowSelected] = useState(false);
        const [values, setValues] = useState<string[]>([])
        const [tabIndex, setTabIndex] = useState(0);
        const [cashDepositOrderSelected, setCashDepositOrderSelected] = useState<CashDepositOrderDetailCreateReq[]>([]);
        const [refreshing, setRefreshing] = useState<boolean>(false);
        const [showActionSheet, setShowActionSheet] = useState<boolean>(false);
        const [isLoading, setIsLoading] = useState<boolean>(false);
        const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
        const [isDialogOpenError, setIsDialogOpenError] = useState<boolean>(false);
        const [isCalendarVisible, setCalendarVisible] = useState(false);
        // @ ------------------ States ------------------ @ //
    
    
        // @ ------------------ Variables (No need to use state) ------------------ @ //
        // @ ------------------ Variables (No need to use state) ------------------ @ //
    
    
        // @ ------------------ Schemas ------------------ @ //
        const schema = z.object({
            cashDepositOrderId: z.string().trim().optional(),
            cashDepositOrderDate: z.string(), // ISO 8601,
            statusId: z.string(),
            businessAgencyId: z.string(),
            businessAgencyMemberName: z.string().optional(),
            receivedById: z.string(),
            cashDepositTotalAmount: z.number().optional(),
            remark: z.string().optional(),
            isUsed: z.boolean().optional(),
            isLoTo: z.boolean().optional(),
            position: z.string().optional(),
        });
    
        type SchemaType = z.infer<typeof schema>;
        // @ ------------------ Schemas ------------------ @ //
    
    
    
        // @ ------------------ Hooks ------------------ @ //
        const navigation = useNavigation<StackNavigationProp<RootStackParamList>>(); // use navigation
    
        const { control, handleSubmit, setValue, formState: { errors, isValid }, reset, getValues, getFieldState, register } = useForm<SchemaType>({
            resolver: zodResolver(schema),
            defaultValues: {
                businessAgencyMemberName: null,
                statusId: 'CASH_DEPOSIT_ORDER_STATUS_NEW',
                isUsed: true,
                isLoTo: true,
                cashDepositOrderDate: new Date().toISOString(),
            },
        });
        // @ ------------------ Hooks ------------------ @ //
    
    
        // @ ------------------ Queries & Mutations ------------------ @ //
        const { useGetAllMoneyType } = useMoneyType()
        const { data: moneyTypes, isLoading: isMoneyTypeLoading, isError, refetch: getAllMoneyType } = useGetAllMoneyType({
            moneyTypeId: null,
            moneyTypeName: null
        });
        const { useAddDetailCashDepositOrder } = useCashTransferFundOrder();
        const {
            mutateAsync: useAddDetailAsync
        } = useAddDetailCashDepositOrder();
        const { useCreateCashDepositOrder, useUpdateCashDepositOrder, useCashDepositOrderById } = useCashDepositOrder();
        const {
            mutateAsync: createCashDepositOrderAsync
        } = useCreateCashDepositOrder();
        const {
            mutateAsync: updateCashDepositOrderAsync
        } = useUpdateCashDepositOrder();
    
        const { useGetAllUserQuery } = useUser(); // use users
        const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: userError, refetch: getAllUser } = useGetAllUserQuery(); // use query to retrieve users
    
        const { useGetAllAgencyQuery } = useAgency()
        const { data: agencies, isLoading: isAgencyLoading, isError: isGetAllAgencyError, refetch: getAllAgency } = useGetAllAgencyQuery({ isUsed: true })
        const { data: res, isSuccess: isDetailSuccess } =
            action === Actions.Edit ? useCashDepositOrderById(route.params?.id!) : { data: null, };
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
                const payload = { ...getValues() } as unknown as CashDepositOrderCreateReq;
                payload.cashDepositOrderDetails = [
                    ...cashDepositOrderSelected
                ];
                if (isNullOrWhiteSpace(payload.cashDepositOrderDate) || isNullOrWhiteSpace(payload.businessAgencyId) || isNullOrWhiteSpace(payload.businessAgencyMemberName) || isNullOrWhiteSpace(payload.receivedById)) {
                    alert(t('lottery.pleaseEnterFullRequired'));
                    return;
                }
                payload.cashDepositTotalAmount = payload.cashDepositOrderDetails.reduce((total, value) => total + (value.moneyQuantity || 0) * (value.moneyValue || 0), 0)
                if (action == Actions.New) {
                    setIsLoading(true);
                    if (route.params.type == 'ADD-DETAIL' && !isNullOrWhiteSpace(route.params.cashDepositOrderId)) {
                        await useAddDetailAsync({ id: route.params.cashDepositOrderId, body: payload })
                    } else {
                        await createCashDepositOrderAsync({ body: payload })
                    }
                    setIsLoading(false);
                    setIsDialogOpen(true);
                    reset();
                }
                if (action == Actions.Edit) {
                    setIsLoading(true);
                    if (!payload.cashDepositOrderId) { alert(t('Mã không tồn tại')); return; }
                    console.log(payload);
                    await updateCashDepositOrderAsync({ id: payload.cashDepositOrderId!, body: payload as CashDepositOrderUpdateReq })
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
            if (isDetailSuccess && res && action == Actions.Edit) {
                reset({
                    cashDepositOrderId: res.cashDepositOrderId,
                    cashDepositOrderDate: res?.cashDepositOrderDate,
                    statusId: res?.statusId || 'CASH_DEPOSIT_ORDER_STATUS_NEW',
                    businessAgencyId: res.businessAgencyId,
                    businessAgencyMemberName: res?.businessAgencyMemberName || '',
                    isUsed: true,
                    isLoTo: true,
                    receivedById: res?.receivedById,
                    cashDepositTotalAmount: res.cashDepositTotalAmount,
                    remark: res.remark,
                });
                // Chuyển đổi danh sách CashDepositOrderDetailRes thành CashDepositOrderDetailCreateReq
                const detailReqList: CashDepositOrderDetailCreateReq[] = res.cashDepositOrderDetails.map(detail => ({
                    cashDepositOrderDetailId: detail.cashDepositOrderDetailId,
                    cashDepositOrderId: detail.cashDepositOrderId,
                    moneyTypeId: detail.moneyTypeId,
                    moneyQuantity: detail.moneyQuantity,
                    totalAmount: detail.totalAmount,
                    moneyTypeName: detail.moneyTypeName,
                    moneyValue: detail.moneyValue,
                }));
                setValue('position', res.receivedByPosition);
                setCashDepositOrderSelected(detailReqList);
                setValues(res.cashDepositOrderDetails.map((e) => e.moneyTypeId));
            }
        }, [isDetailSuccess]);
        // @ ------------------ Use Effects ------------------ @ //
    
    
        const handleSaveCheckBox = () => {
            const moneyTypesReq: CashDepositOrderDetailCreateReq[] = moneyTypeFilter!.filter((e) =>
                values.includes(e.moneyTypeId)
            ).map((item) => {
                const existingReward = cashDepositOrderSelected.find(
                    (reward) => reward.moneyTypeId === item.moneyTypeId
                );
                return {
                    cashDepositOrderDetailId: existingReward ? existingReward.cashDepositOrderDetailId : null,
                    cashDepositOrderId: action === Actions.Edit ? res.cashDepositOrderId : null,
                    moneyQuantity: existingReward ? existingReward.moneyQuantity : 0,
                    totalAmount: existingReward ? existingReward.totalAmount : 0,
                    moneyTypeName: item.moneyTypeName,
                    moneyValue: item.value,
                    moneyTypeId: item.moneyTypeId
                };
            });
            setCashDepositOrderSelected(moneyTypesReq);
            setShowActionSheet(false);
        };
    
        return (
            <>
                <View className="h-full w-full bg-background-0">
                    {action == Actions.New && <MobileHeader title={t('lottery.addCashDepositOrderLoTo')} />}
                    {action == Actions.Edit && <MobileHeader title={t('lottery.updateCashDepositOrderLoTo')} />}
                    <CustomSegmentedControl
                        values={[t('lottery.detail'), t('lottery.moneyType')]}
                        selectedIndex={tabIndex}
                        onChange={
                            setTabIndex}
                    />
                    {tabIndex == 0 && (<VStack className="bg-background-0 flex-1">
                        {isUserLoading || isAgencyLoading ? <RotatingLogoLoading /> : (isGetAllAgencyError || userError) ? <Refresh onPress={onRefresh} /> : (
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
                                        name="cashDepositOrderId"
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
                                        name="cashDepositOrderDate"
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
                                        name="businessAgencyId"
                                        control={control}
                                        label={t("lottery.customer")}
                                        type="select"
                                        isReadOnly={isLoading}
                                        isRequired={true}
                                        onInputChange={(value: string) => {
    
                                        }}
                                        validationSchema={schema}
                                        options={agencies?.map((e) => ({
                                            label: `[${e.businessAgencyId}] ${e.name}`,
                                            value: e.businessAgencyId ?? "",
                                        }))}
                                        errors={errors}
                                    />
                                    <CmFormInput
                                        className="w-full ios:pb-20 android:pb-10"
                                        name="businessAgencyMemberName"
                                        control={control}
                                        label={t("lottery.submitter")}
                                        isReadOnly={isLoading}
                                        isRequired={true}
                                        onInputChange={(value: string) => {
                                        }}
                                        validationSchema={schema}
    
                                        errors={errors}
                                    />
                                    <CmFormInput
                                        className="w-full ios:pb-20 android:pb-10"
                                        name="receivedById"
                                        control={control}
                                        label={t("lottery.receiveBy")}
                                        type="select"
                                        isReadOnly={isLoading}
                                        isRequired={true}
                                        onInputChange={function (value: string): void {
                                            setValue('position', users?.find(e => e.id == value)?.jobTitleName ?? '')
                                        }}
                                        validationSchema={schema}
                                        options={users?.map(u => ({
                                            label: u.fullName,
                                            value: u.id
                                        }))}
                                        errors={errors}
                                    />
                                    <CmFormInput
                                        className="w-full ios:pb-20 android:pb-10"
                                        name="position"
                                        control={control}
                                        label={t("lottery.position")}
                                        isReadOnly={true}
                                        onInputChange={(value: string) => {
                                        }}
                                        validationSchema={schema}
                                        errors={errors}
                                    />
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
                        console.log(date);
    
                        setValue('cashDepositOrderDate', date)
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
                            <ScrollView className="w-full" scrollEnabled={true}>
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
                                                        {/* <Text size="sm">{e.moneyTypeName || ''}</Text> */}
                                                    </VStack>
                                                </HStack>
                                            </HStack>
                                            <Divider />
                                        </VStack>
                                    </Pressable>
    
                                ))}
                            </ScrollView>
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
    
                </View>
            </>
        );
};

export default CreateCashDepositOrderLoto;