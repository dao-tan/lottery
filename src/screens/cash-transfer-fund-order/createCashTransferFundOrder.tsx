import React, { useEffect, useState } from 'react';
import { RouteProp, useNavigation } from "@react-navigation/native";
import { Actions, RootStackParamList } from "@/src/navigation/types";
import { Paths } from "@/src/navigation/paths";
import { z } from "zod";
import { t } from "i18next";
import { useUser } from "@/src/hooks";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, ButtonText, Pressable, ScrollView, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { ActivityIndicator, Keyboard, RefreshControl } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmFormInput from "@/src/components/ui/cm-input/cm-form-input";
import CustomAlertDialog from "@/src/components/ui/custom_dialog/custom_dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCommonCode } from "@/src/hooks/domain/common-code/use-common-code";
import CalendarPicker from "@/src/components/system/calendar/calendar";
import { CashDepositOrderDetailCreateReq } from '../../hooks/domain/cash-deposit-order/types';
import { isNullOrWhiteSpace } from '../../common/util/util';
import { useCashTransferFundOrder } from '../../hooks/domain/cash-transfer-fund-order/useCashTransferFundOrder';
import { CashTransferFundOrderCreateReq, CashTransferFundOrderUpdateReq } from '../../hooks/domain/cash-transfer-fund-order/types';

const CreateCashTransferFundOrder = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateCashTransferFundOrder> }) => {

    // @ ------------------ Props ------------------ @ //
    const action = route.params.action;
    // @ ------------------ Props ------------------ @ //

    // @ ------------------ States ------------------ @ //
    const [typeError, setTypeError] = useState<string>(null);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState<boolean>(false);
    const [isCalendarVisible, setCalendarVisible] = useState(false);
    // @ ------------------ States ------------------ @ //


    // @ ------------------ Variables (No need to use state) ------------------ @ //
    // @ ------------------ Variables (No need to use state) ------------------ @ //


    // @ ------------------ Schemas ------------------ @ //
    const schema = z.object({
        cashTransferFundOrderId: z.string().trim().optional(),
        cashTransferFundOrderDate: z.string(), // ISO 8601,
        statusId: z.string(),
        zoneId: z.string(),
        deliveredById: z.string().optional(),
        receivedById: z.string().optional(),
        remark: z.string().optional(),
        isUsed: z.boolean().optional(),
        position: z.string().optional(),
        advanceAmount: z.number().optional(),
        totalAmount: z.number().optional(),
        actualAmountPaidFund: z.number().optional(),
        deliveredUserJobTitle: z.string().optional(),
        receivedUserJobTitle: z.string().optional(),
    });

    type SchemaType = z.infer<typeof schema>;
    // @ ------------------ Schemas ------------------ @ //



    // @ ------------------ Hooks ------------------ @ //
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>(); // use navigation

    const { control, handleSubmit, setValue, formState: { errors, isValid }, reset, getValues, getFieldState, register } = useForm<SchemaType>({
        resolver: zodResolver(schema),
        defaultValues: {
            statusId: 'CASH_TRANSFER_FUND_ORDER_STATUS_NEW',
            isUsed: true,
            cashTransferFundOrderDate: new Date().toISOString(),
        },
    });
    // @ ------------------ Hooks ------------------ @ //


    const { useCreateCashTransferFundOrder, useUpdateCashTransferFundOrder, useCashTransferFundOrderById } = useCashTransferFundOrder();
    const {
        mutateAsync: createTicketReturn1StOrderAsync
    } = useCreateCashTransferFundOrder();
    const {
        mutateAsync: updateTicketReturnOrder1StAsync
    } = useUpdateCashTransferFundOrder();

    const { useGetAllUserQuery } = useUser(); // use users
    const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: userError, refetch: getAllUser } = useGetAllUserQuery(); // use query to retrieve users

    const { useCommonCodeById } = useCommonCode();
    const { data: zones, refetch: getZone, isLoading: getZoneLoading, isError: isGetZoneError } = useCommonCodeById('ZONE')
    const { data: res, isSuccess: isDetailSuccess } =
        action === Actions.Edit ? useCashTransferFundOrderById(route.params?.id!) : { data: null, };

    // @ ------------------ Queries & Mutations ------------------ @ //


    // @ ------------------ Functions & Callback functions ------------------ @ //
    const onRefresh = () => {
        getZone();
        getAllUser();
    }

    const handleClose = () => {
        setIsDialogOpen(false);
        setIsDialogOpenError(false);
        setIsLoading(false);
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
            const payload = { ...getValues() } as unknown as CashTransferFundOrderCreateReq;
            console.log(payload);
            if (isNullOrWhiteSpace(payload.cashTransferFundOrderDate) || isNullOrWhiteSpace(payload.zoneId) || isNullOrWhiteSpace(payload.deliveredById) || isNullOrWhiteSpace(payload.receivedById)) {
                alert(t('lottery.pleaseEnterFullRequired'));
                return;
            }
            if (action == Actions.New) {
                setIsLoading(true);
                await createTicketReturn1StOrderAsync({ body: payload })
                setIsLoading(false);
                setIsDialogOpen(true);
                reset();

            }
            if (action == Actions.Edit) {
                setIsLoading(true);
                console.log(payload);
                if (!payload.cashTransferFundOrderId) { alert(t('Mã không tồn tại')); return; }
                await updateTicketReturnOrder1StAsync({ id: payload.cashTransferFundOrderId!, body: payload as CashTransferFundOrderUpdateReq })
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
                cashTransferFundOrderId: res.cashTransferFundOrderId,
                cashTransferFundOrderDate: res?.cashTransferFundOrderDate,
                statusId: res?.statusId || 'CASH_TRANSFER_FUND_ORDER_STATUS_NEW',
                zoneId: res.zoneId,
                deliveredById: res?.deliveredById,
                receivedById: res?.receivedById,
                remark: res?.remark,
                isUsed: true,
                advanceAmount: res.advanceAmount,
                totalAmount: res.advanceAmount,
                actualAmountPaidFund: res.advanceAmount,
            });
            setValue('deliveredUserJobTitle', res.deliveredUserJobTitle)
            setValue('receivedUserJobTitle', res.receivedUserJobTitle)
        }
    }, [isDetailSuccess]);
    // @ ------------------ Use Effects ------------------ @ //

    return (
        <>
            <View className="h-full w-full bg-background-0">
                <MobileHeader title={t('lottery.cashTransferFundOrder')} />
                <VStack className="bg-background-0 flex-1">
                    {isUserLoading || getZoneLoading ? <ActivityIndicator className="items-center" size="small" /> : (isGetZoneError || userError) ? <Refresh onPress={onRefresh} /> : (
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
                                    name="cashTransferFundOrderId"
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
                                <Pressable onPress={showCalendar}>
                                    <CmFormInput
                                        className="w-full"
                                        name="cashTransferFundOrderDate"
                                        control={control}
                                        label="lottery.rewardOrderDate"
                                        handleKeyPress={handleKeyPress}
                                        errors={errors}
                                        isReadOnly={true}
                                        validationSchema={schema}
                                        isRequired={true}
                                        handleInPutPress={() => { }}
                                        type="datepicker" />
                                </Pressable>
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="zoneId"
                                    control={control}
                                    label={t("lottery.zone")}
                                    type="select"
                                    isReadOnly={isLoading}
                                    isRequired={true}
                                    validationSchema={schema}
                                    options={zones?.map(u => ({
                                        label: u.name,
                                        value: u.id
                                    }))}
                                    errors={errors}
                                />
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="deliveredById"
                                    control={control}
                                    label={t("lottery.shipper")}
                                    type="select"
                                    isReadOnly={isLoading}
                                    isRequired={true}
                                    onInputChange={(value: string) => {
                                        setValue('deliveredUserJobTitle', users?.find(e => e.id == value)?.jobTitleName ?? '')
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
                                    name="deliveredUserJobTitle"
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
                                    name="receivedById"
                                    control={control}
                                    label={t("lottery.receiveBy")}
                                    type="select"
                                    isReadOnly={isLoading}
                                    isRequired={true}
                                    onInputChange={function (value: string): void {
                                        setValue('receivedUserJobTitle', users?.find(e => e.id == value)?.jobTitleName ?? '')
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
                                    name="receivedUserJobTitle"
                                    control={control}
                                    label={t("lottery.position")}
                                    isReadOnly={true}
                                    onInputChange={(value: string) => {
                                    }}
                                    validationSchema={schema}
                                    errors={errors}
                                />
                            </VStack>
                        </ScrollView>

                    )}


                </VStack>

                {
                    !isUserLoading || !getZoneLoading ? <Button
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
                    setValue('cashTransferFundOrderDate', date)
                    setCalendarVisible(false)
                }} />
                <CustomAlertDialog
                    isOpen={isDialogOpen}
                    onClose={handleCloseDialog}
                    title={t('lottery.savedSuccessfully')}
                    description={t('lottery.dataSuccessfully')}
                    cancelText={t('lottery.close')}
                    onCancel={() => handleClose}
                />
                <CustomAlertDialog
                    isOpen={isDialogOpenError}
                    onClose={handleClose}
                    title={t('lottery.notification')}
                    description={t(typeError)}
                    cancelText={t('lottery.close')}
                    onCancel={() => handleClose}
                />
            </View>
        </>
    );
};

export default CreateCashTransferFundOrder;