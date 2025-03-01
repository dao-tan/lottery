import React, { useEffect, useState } from 'react';
import { RouteProp, useNavigation } from "@react-navigation/native";
import { Actions, RootStackParamList } from "@/src/navigation/types";
import { Paths } from "@/src/navigation/paths";
import { z } from "zod";
import { t } from "i18next";
import { useUser } from "@/src/hooks";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, ButtonText, ScrollView, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { ActivityIndicator, Keyboard, RefreshControl } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmFormInput from "@/src/components/ui/cm-input/cm-form-input";
import CustomAlertDialog from "@/src/components/ui/custom_dialog/custom_dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCommonCode } from "@/src/hooks/domain/common-code/use-common-code";
import CalendarPicker from "@/src/components/system/calendar/calendar";
import { isNullOrWhiteSpace } from '../../common/util/util';
import moment from 'moment';
import { RotatingLogoLoading } from '../../components/ui/rotating-logo-loading/rotating-logo-loading';
import { useSummaryCashPaymentOrderInternal } from '../../hooks/domain/summary-cash-payment-order-internal/useSummaryCashPaymentOrderInternal';
import { SummaryCashPaymentOrderInternalCreateReq, SummaryCashPaymentOrderInternalUpdateReq } from '../../hooks/domain/summary-cash-payment-order-internal/types';

const CreateSummaryCashPaymentOrderInternal = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateSummaryCashPaymentOrderInternal> }) => {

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
    const [isTypeCalendarDate, setIsTypeStartDate] = useState<string>(null);
    // @ ------------------ States ------------------ @ //


    // @ ------------------ Variables (No need to use state) ------------------ @ //
    // @ ------------------ Variables (No need to use state) ------------------ @ //


    // @ ------------------ Schemas ------------------ @ //
    const schema = z.object({
        summaryCashPaymentOrderInternalId: z.string().trim().optional(),
        summaryCashPaymentOrderInternalDate: z.string(), // ISO 8601,
        statusId: z.string(),
        remark: z.string().optional(),
        isUsed: z.boolean().optional(),
        summaryStartDate: z.string(),
        summaryEndDate: z.string(),

    });

    type SchemaType = z.infer<typeof schema>;
    // @ ------------------ Schemas ------------------ @ //



    // @ ------------------ Hooks ------------------ @ //
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>(); // use navigation

    const { control, handleSubmit, setValue, formState: { errors, isValid }, reset, getValues, getFieldState, register } = useForm<SchemaType>({
        resolver: zodResolver(schema),
        defaultValues: {
            statusId: 'SUMMARY_CASH_PAYMENT_ORDER_INTERNAL_STATUS_NEW',
            isUsed: true,
            summaryCashPaymentOrderInternalDate: new Date().toISOString(),
            summaryStartDate: moment().startOf('isoWeek').toISOString(),
            summaryEndDate: moment().endOf('isoWeek').toISOString(),
        },
    });
    // @ ------------------ Hooks ------------------ @ //


    const { useCreateSummaryCashPaymentOrderInternal,
        useUpdateSummaryCashPaymentOrderInternal, useSummaryCashPaymentOrderInternalById } = useSummaryCashPaymentOrderInternal();
    const {
        mutateAsync: createSummaryCashPaymentOrderInternalAsync
    } = useCreateSummaryCashPaymentOrderInternal();
    const {
        mutateAsync: updateSummaryCashPaymentOrderInternalAsync
    } = useUpdateSummaryCashPaymentOrderInternal();

    const { useGetAllUserQuery } = useUser(); // use users
    const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: userError, refetch: getAllUser } = useGetAllUserQuery(); // use query to retrieve users

    const { useCommonCodeById } = useCommonCode();
    const { data: zones, refetch: getZone, isLoading: getZoneLoading, isError: isGetZoneError } = useCommonCodeById('ZONE')
    const { data: res, isSuccess: isDetailSuccess } =
        action === Actions.Edit ? useSummaryCashPaymentOrderInternalById(route.params?.id!) : { data: null, };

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

    const showCalendar = (typeCalendar: 'summaryCashPaymentOrderInternalDate' | 'summaryStartDate' | 'summaryEndDate') => {
        setCalendarVisible(true);
        setIsTypeStartDate(typeCalendar);

    };


    const onSubmit = async () => {
        try {
            const payload = { ...getValues() } as unknown as SummaryCashPaymentOrderInternalCreateReq;

            if (isNullOrWhiteSpace(payload.summaryCashPaymentOrderInternalDate) || isNullOrWhiteSpace(payload.summaryStartDate) || isNullOrWhiteSpace(payload.summaryEndDate)) {
                alert(t('lottery.pleaseEnterFullRequired'));
                return;
            }
            if (action == Actions.New) {
                console.log(payload);
                setIsLoading(true);
                await createSummaryCashPaymentOrderInternalAsync({ body: payload })
                setIsLoading(false);
                setIsDialogOpen(true);
                reset();

            }
            if (action == Actions.Edit) {
                console.log(payload);
                if (!route.params.id) { alert(t('Mã không tồn tại')); return; }
                setIsLoading(true);
                await updateSummaryCashPaymentOrderInternalAsync({ id: route.params.id!, req: payload as SummaryCashPaymentOrderInternalUpdateReq })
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
                summaryCashPaymentOrderInternalId: res.summaryCashPaymentOrderInternalId,
                summaryCashPaymentOrderInternalDate: res?.summaryCashPaymentOrderInternalDate,
                statusId: res?.statusId || 'SUMMARY_CASH_PAYMENT_ORDER_INTERNAL_STATUS_NEW',
                remark: res?.remark,
                isUsed: true,
                summaryStartDate: res.summaryStartDate,
                summaryEndDate: res.summaryEndDate
            });
            // setValue('deliveredUserJobTitle', res.deliveredUserJobTitle)
            // setValue('receivedUserJobTitle', res.receivedUserJobTitle)
        }
    }, [isDetailSuccess]);
    // @ ------------------ Use Effects ------------------ @ //

    return (
        <View className="h-full w-full bg-background-0">
            <MobileHeader title={t('lottery.cashPaymentOrderInternal')} />
            <VStack className="bg-background-0 flex-1">
                {isUserLoading || getZoneLoading ? <RotatingLogoLoading /> : (isGetZoneError || userError) ? <Refresh onPress={onRefresh} /> : (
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
                                name="summaryCashPaymentOrderInternalId"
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
                                name="summaryCashPaymentOrderInternalDate"
                                control={control}
                                label="lottery.dateFounded"
                                handleKeyPress={handleKeyPress}
                                errors={errors}
                                isReadOnly={true}
                                validationSchema={schema}
                                isRequired={true}
                                handleInPutPress={() => showCalendar('summaryCashPaymentOrderInternalDate')}
                                type="datepicker" />
                            <CmFormInput
                                className="w-full"
                                name="summaryStartDate"
                                control={control}
                                label="lottery.summaryStartDate"
                                handleKeyPress={handleKeyPress}
                                errors={errors}
                                isReadOnly={true}
                                validationSchema={schema}
                                isRequired={true}
                                handleInPutPress={() => showCalendar('summaryStartDate')}
                                type="datepicker" />
                            <CmFormInput
                                className="w-full"
                                name="summaryEndDate"
                                control={control}
                                label="lottery.summaryEndDate"
                                handleKeyPress={handleKeyPress}
                                errors={errors}
                                isReadOnly={true}
                                validationSchema={schema}
                                isRequired={true}
                                handleInPutPress={() => showCalendar('summaryEndDate')}
                                type="datepicker" />
                            {/* <CmInput label={t('lottery.summaryDate')} className={''} type='daterangepicker'
                                onInputRangeCalendarChange={(from, to) => {

                                }} /> */}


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
                setCalendarVisible(false)
                if (isTypeCalendarDate === 'summaryCashPaymentOrderInternalDate') {
                    setValue('summaryCashPaymentOrderInternalDate', date)
                    return;
                }
                if (isTypeCalendarDate === 'summaryStartDate') {
                    setValue('summaryStartDate', date)
                    return;
                }
                if (isTypeCalendarDate === 'summaryEndDate') {
                    setValue('summaryEndDate', date)
                    return;
                }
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
    );
};

export default CreateSummaryCashPaymentOrderInternal;