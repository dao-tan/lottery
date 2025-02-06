import {
    Text,
    VStack,
    ScrollView,
    Box,
    Button,
    ButtonText,
    Textarea,
    TextareaInput,
    Pressable,
    View,
    Heading,
    HStack,
} from "../../components/ui";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import React from "react";
import { ActivityIndicator, Keyboard } from "react-native";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";

import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { useTicketRewardOrder } from "../../hooks/domain/ticket-reward-order/use-ticket-reward-order";
import CalendarPicker from "../../components/system/calendar/calendar";
import { useAgency } from "../../hooks/domain/agency/use-agency";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import { Actions, RootStackParamList } from "../../navigation/types";
import { Paths } from "../../navigation/paths";
import { AgencyMemberRes } from "../../hooks/domain/agency/types";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";
import { CmSelectType } from "../../hooks/domain/common-code/types";
import CurrencyInput from "../../components/system/curency-input/curency-input";
import { usePaymentOrder } from "../../hooks/domain/paymen-order/use-payment-order";
import { useCommonCode } from "../../hooks/domain/common-code/use-common-code";
import { useBankTransferRequest } from "../../hooks/domain/bank-transfer-request-oder/use-bank-transfer-request-oder";
import { BankTransferRequestOrderCreateReq, BankTransferRequestOrderRes, BankTransferRequestOrderUpdateReq } from "../../hooks/domain/bank-transfer-request-oder/type";
import { Footer, Pre } from "@expo/html-elements";
import moment from "moment";

const BankTransferRequestCreateScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketRewardOrderScreen> }) => {
    const action = route.params.action;
    const bankTransferRequestCreateSchema = z.object({
        bankTransferRequestOrderId: z.string(),//MA BANG KE
        bankTransferRequestOrderDate: z.string().min(1, t("lottery.required"),),//NGAY BANG KE
        paymentOrder: z.string(),
        paymentOrderDate: z.string(),
        zone: z.string(),
        totalAmount: z.string(),
        requestByType: z.string(),
        businessAgency: z.string(),
        businessAgencyMember: z.string(),
        bankAccountName: z.string(),
        bankAccountNumber: z.string(),
        bankName: z.string(),
    });
    const [createReq, setCreateReq] = useState<BankTransferRequestOrderCreateReq>({
        bankTransferRequestOrderId: '',
        bankTransferRequestOrderDate: new Date().toISOString(),
        paymentOrderId: '',
        statusId: 'BANK_TRANSFER_REQUEST_ORDER_STATUS_NEW',
        zoneId: '',
        totalAmount: 0,
        requestByTypeId: 'AGENCY',
        businessAgencyId: '',
        businessAgencyMemberId: '',
        bankAccountName: '',
        bankAccountNumber: '',
        bankName: '',
        description: null,
        isUsed: true,
        requestId: null
    });

    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [requestByType, setRequestByType] = useState('AGENCY');
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);
    const { useGetAllPaymentOrderQuery } = usePaymentOrder();
    const { useCreateBankTransferRequestMutation, useUpdateBankTransferRequestMutation, useBankTransferRequestByIdQuery } = useBankTransferRequest();
    const { mutateAsync: create } = useCreateBankTransferRequestMutation();
    const { mutateAsync: update } = useUpdateBankTransferRequestMutation();
    const { data: res, isSuccess: isDetailSuccess, refetch } =
        action === Actions.Edit ? useBankTransferRequestByIdQuery(route.params.id!) : { data: null, };
    const { data: paymentOder, isLoading: isPaymentLoading } =
        useGetAllPaymentOrderQuery({ statusId: 'PAYMENT_ORDER_STATUS_DONE' });
    const { useCommonCodeById } = useCommonCode();
    const { data: zones, refetch: getZone } = useCommonCodeById('ZONE')
    const { useGetAllAgencyQuery } = useAgency();
    const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading, isError: isAgencyError } = useGetAllAgencyQuery({ isUsed: true });

    const requestByTypes: CmSelectType[] = [
        { id: 'AGENCY', name: 'Đại lý' },
        { id: 'AUTHORIZED_STAFF', name: 'Nhân viên uỷ quyền' }
    ];
    const { control, handleSubmit, getValues, setValue, formState: { errors }, reset } = useForm<bankTransferRequestSchemaType>({
        resolver: zodResolver(bankTransferRequestCreateSchema),
        defaultValues: {
            bankTransferRequestOrderDate: new Date().toISOString(),
            requestByType: 'Đại lý',
        },
    });
    type bankTransferRequestSchemaType = z.infer<typeof bankTransferRequestCreateSchema>;
    const [memberAgency, setMemberAgency] = useState<AgencyMemberRes[]>([]);
    const onSubmit = async () => {
        if (!createReq.paymentOrderId || !createReq.bankTransferRequestOrderDate || !createReq.zoneId || !createReq.paymentOrderId || !createReq.totalAmount || !createReq.requestByTypeId || !createReq.businessAgencyId || !createReq.bankName || !createReq.bankAccountNumber || !createReq.bankAccountName) {
            alert(t('lottery.pleaseEnterFullRequired'));
            return;
        }
        setIsLoading(true);
        if (action == Actions.New) {
            try {
                var req = createReq as BankTransferRequestOrderCreateReq;
                console.log(req);
                await create(req);
                setIsLoading(false);
                setIsDialogOpen(true);
            } catch (error) {
                if (error == "message.bankTransferRequestOrderIdExisted") {
                    console.log(error);
                    setIsDialogOpenError(true);

                }
                setIsLoading(false);
            }
        }
        if (action == Actions.Edit && createReq.paymentOrderId != null) {
            try {
                console.log(createReq);

                var reqUpdate = createReq as BankTransferRequestOrderUpdateReq;
                reqUpdate.businessAgencyMemberId = createReq.businessAgencyMemberId;
                console.log(reqUpdate);

                await update({ id: createReq.bankTransferRequestOrderId!, req: reqUpdate });
                setIsLoading(false);
                setIsDialogOpen(true);
            } catch (error) {
                console.error('Error updating order:', error);
                setIsLoading(false);
            }
        }

    };
    const handleClose = () => {
        setIsDialogOpenError(false);
    }
    const handleKeyPress = () => {
        Keyboard.dismiss();
        handleSubmit(onSubmit)();
    };
    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        navigation.goBack();
    }

    useEffect(() => {
        if (isDetailSuccess && res && action == Actions.Edit) {
            reset({
                bankTransferRequestOrderId: res.bankTransferRequestOrderId || '',
                bankTransferRequestOrderDate: res?.bankTransferRequestOrderDate || '',
                paymentOrder: res.paymentOrderId,
                paymentOrderDate:
                    res?.paymentOrderDate ? moment(res?.paymentOrderDate).format('DD/MM/YYYY') : '_',
                zone: res?.zoneName,
                requestByType: res.requestByTypeName,
                businessAgency: res?.businessAgencyName,
                businessAgencyMember: res?.businessAgencyMemberName ?? '',
                bankAccountName: res?.bankAccountName,
                bankAccountNumber: res?.bankAccountNumber,
                bankName: res?.bankName,
            });

            createReq.bankTransferRequestOrderId = res.bankTransferRequestOrderId;
            createReq.bankTransferRequestOrderDate = res.bankTransferRequestOrderDate;
            createReq.paymentOrderId = res.paymentOrderId ?? '';
            createReq.totalAmount = res.totalAmount;
            createReq.requestByTypeId = res.requestByTypeId;
            createReq.businessAgencyId = res.businessAgencyId;
            createReq.businessAgencyMemberId = res.businessAgencyMemberId;
            createReq.bankAccountName = res.bankAccountName;
            createReq.bankAccountNumber = res.bankAccountNumber;
            createReq.bankName = res.bankName;
            createReq.description = res.description;
            createReq.zoneId = res.zoneId;
            createReq.statusId = res.statusId;
            createReq.isUsed = res.isUsed;
            createReq.requestId = res.requestId;
            setCreateReq(createReq);
            onChooseAgency();
            setRequestByType(res.requestByTypeId ?? 'AGENCY');
            setValue('businessAgencyMember', res?.businessAgencyMemberName ?? '');
        }
    }, [isDetailSuccess, res]);

    const [isCalendarVisible, setCalendarVisible] = useState(false);

    const showCalendar = () => {
        setCalendarVisible(true);
    };

    const onChooseAgency = () => {
        if (!agencies || !createReq.businessAgencyId) return;
        const selectedAgency = agencies!.find(agency => agency.businessAgencyId === createReq.businessAgencyId);
        if (selectedAgency) {

            setMemberAgency([...selectedAgency.members]);
        }
    }

    const handleChoosePaymentOrder = (id: string) => {
        if (!paymentOder) return;
        var selectedOrder = paymentOder!.find(agency => agency.paymentOrderId === id);
        createReq.requestByTypeId = 'AUTHORIZED_STAFF';
        if (selectedOrder) {
            setRequestByType('AUTHORIZED_STAFF');
            // createReq.paymentOrderDate = selectedOrder.paymentOrderDate;
            const bankTransferRequestOrderAmount = selectedOrder.paymentOrderDetails.find(e => e.totalIncomeExpenditureId === "BANK_TRANSFER_REQUEST_ODER").amount;
            createReq.totalAmount = bankTransferRequestOrderAmount ?? null;
            createReq.businessAgencyId = selectedOrder.businessAgencyId ?? '';
            onChooseAgency();
            createReq.businessAgencyMemberId = selectedOrder.businessAgencyMemberId;
            setValue('paymentOrderDate', selectedOrder?.paymentOrderDate ?
                moment(selectedOrder.paymentOrderDate).format('DD/MM/YYYY')
                : '');
            setValue('requestByType', 'Nhân viên uỷ quyền');
            setValue('businessAgency', selectedOrder.businessAgencyName ?? '');
            setValue('businessAgencyMember', selectedOrder.businessAgencyMemberName ?? '');
            setCreateReq((prev) => ({
                ...prev,
                totalAmount: bankTransferRequestOrderAmount,
            }))
        } else {
            createReq.totalAmount = null;
            createReq.businessAgencyId = '';
            createReq.businessAgencyMemberId = null;
        }

    }


    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1">
                <Box>
                    <MobileHeader title={t('lottery.bankTransferRequestOrder')} />
                </Box>

                <VStack className="h-full w-full bg-background-0">
                    {isAgencyLoading || isPaymentLoading ? <ActivityIndicator className="items-center" size="small" /> : (isAgencyError) ? <Heading>Vui lòng kiểm tra kết nối</Heading> : (
                        <ScrollView showsVerticalScrollIndicator={false}
                            contentContainerStyle={{
                                paddingBottom: 160,
                                flexGrow: 1,
                            }}>
                            <VStack className="gap-4 p-4 w-full">
                                <CmFormInput
                                    className="w-full"
                                    name="bankTransferRequestOrderId"
                                    control={control}
                                    placeholder="lottery.autoGenerateCode"
                                    label="lottery.votes"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isReadOnly={isLoading || action == Actions.Edit}
                                    validationSchema={bankTransferRequestCreateSchema}
                                    onInputChange={function (value: string): void {
                                        createReq.bankTransferRequestOrderId = value.trim();
                                    }}
                                />
                                <Pressable onPress={showCalendar}>
                                    <CmFormInput
                                        className="w-full"
                                        name="bankTransferRequestOrderDate"
                                        control={control}
                                        label="lottery.dateFounded"
                                        handleKeyPress={handleKeyPress}
                                        errors={errors}
                                        isReadOnly={true}
                                        validationSchema={bankTransferRequestCreateSchema}
                                        isRequired={true}
                                        handleInPutPress={() => showCalendar()}
                                        type="datepicker" />
                                </Pressable>

                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="paymentOrder"
                                    control={control}
                                    label="lottery.paymentOrder"
                                    type="select"
                                    isRequired={true}
                                    isReadOnly={isLoading}
                                    onInputChange={function (value: string): void {
                                        createReq.paymentOrderId = value;
                                        handleChoosePaymentOrder(value);
                                    }}
                                    validationSchema={bankTransferRequestCreateSchema}
                                    options={paymentOder?.map((e) => ({
                                        label: e.paymentOrderId ?? "",
                                        value: e.paymentOrderId ?? "",
                                    }))}
                                    errors={errors}
                                />
                                <CmFormInput
                                    className="w-full"
                                    name="paymentOrderDate"
                                    control={control}
                                    label="lottery.paymentOrderDate"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isReadOnly={true}
                                    validationSchema={bankTransferRequestCreateSchema}
                                />
                                <CmFormInput
                                    isReadOnly={isLoading}
                                    className="flex-1 ios:pb-20 android:pb-10"
                                    name="zone"
                                    control={control}
                                    label={t("lottery.region")}
                                    type="select"
                                    isRequired={true}
                                    onInputChange={function (value: string): void {
                                        createReq.zoneId = value;
                                    }}
                                    validationSchema={bankTransferRequestCreateSchema}
                                    options={zones?.map((e) => ({
                                        label: e.name ?? '',
                                        value: e.id ?? "",
                                    }))}
                                    errors={errors}
                                />

                                <VStack className="gap-2">
                                    <HStack>
                                        <Text className="font-medium text-black text-lg">
                                            {t('lottery.paymentAmount')}
                                        </Text>
                                        <Text className="font-medium text-red-600 text-lg">
                                            *
                                        </Text>
                                    </HStack>
                                    <CurrencyInput label={t('lottery.paymentAmount')} value={createReq.totalAmount} isRequired={true} className="" onChange={(value) => {
                                        setCreateReq((prev) => ({
                                            ...prev,
                                            totalAmount: value,
                                        }))
                                    }} />
                                </VStack>
                                {/* <CmFormInput
                                    className="w-full"
                                    name="paymentAmount"
                                    control={control}
                                    label="lottery.paymentAmount"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isReadOnly={isLoading || action == Actions.Edit}
                                    validationSchema={bankTransferRequestCreateSchema}
                                    onInputChange={(value: string): void => {
                                        const parsedValue = parseFloat(value); // Use parseFloat to convert to a number
                                        createReq.totalAmount = isNaN(parsedValue) ? 0 : parsedValue; // Set to 0 if the input is invalid
                                    }}

                                    keyboardType="numeric"
                                /> */}
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="requestByType"
                                    control={control}
                                    label="lottery.proponent"
                                    type="select"
                                    isRequired={true}
                                    isReadOnly={isLoading}
                                    onInputChange={function (value: string): void {
                                        createReq.requestByTypeId = value;
                                        if (value == 'AGENCY') {
                                            setRequestByType('AGENCY');
                                            createReq.businessAgencyMemberId = null;
                                            createReq.businessAgencyMemberName = null;
                                            setValue('businessAgencyMember', '');
                                        } else {
                                            setRequestByType('AUTHORIZED_STAFF');
                                        }
                                    }}
                                    validationSchema={bankTransferRequestCreateSchema}
                                    options={requestByTypes?.map((e) => ({
                                        label: e.name ?? "",
                                        value: e.id ?? "",
                                    }))}
                                    errors={errors}
                                />
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="businessAgency"
                                    control={control}
                                    label={t("lottery.customer")}
                                    type="select"
                                    isRequired={true}
                                    isReadOnly={isLoading}
                                    onInputChange={(value: string) => {
                                        if (createReq.businessAgencyId != value) {
                                            createReq.businessAgencyId = value;
                                            createReq.businessAgencyMemberId = null;
                                            setValue('businessAgencyMember', '');
                                            // onChooseAgency();
                                        }
                                    }}
                                    validationSchema={bankTransferRequestCreateSchema}
                                    options={agencies?.map((e) => ({
                                        label: `[${e.businessAgencyId}] ${e.name}`,
                                        value: e.businessAgencyId ?? "",
                                    }))}
                                    errors={errors}
                                />
                                {/* Business Agency Member Select */}
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="businessAgencyMember"
                                    control={control}
                                    label={t("lottery.authorizedOfficer")}
                                    //  type="select"
                                    isReadOnly={isLoading || requestByType === 'AGENCY'}
                                    onInputChange={(value: string) => {
                                        console.log(value);
                                        createReq.businessAgencyMemberName = value;
                                    }}
                                    validationSchema={bankTransferRequestCreateSchema}
                                    // options={memberAgency?.map((e) => ({
                                    //     label: e.fullName ?? "",
                                    //     value: e.businessAgencyMemberId ?? "",
                                    // }))}
                                    errors={errors}
                                />
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="bankAccountName"
                                    control={control}
                                    label={t("lottery.nameOfAccountOwner")}
                                    isRequired={true}
                                    isReadOnly={isLoading}
                                    onInputChange={(value: string) => {
                                        createReq.bankAccountName = value;
                                    }}
                                    validationSchema={bankTransferRequestCreateSchema}
                                    errors={errors}
                                />
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="bankAccountNumber"
                                    control={control}
                                    label={t("lottery.bankAccountNumber")}
                                    isRequired={true}
                                    isReadOnly={isLoading}
                                    onInputChange={(value: string) => {
                                        createReq.bankAccountNumber = value;
                                    }}
                                    validationSchema={bankTransferRequestCreateSchema}
                                    errors={errors}
                                    keyboardType="numeric"
                                />
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="bankName"
                                    control={control}
                                    label={t("lottery.bankName")}
                                    isRequired={true}
                                    isReadOnly={isLoading}
                                    onInputChange={(value: string) => {
                                        createReq.bankName = value;
                                    }}
                                    validationSchema={bankTransferRequestCreateSchema}
                                    errors={errors}
                                />
                                <Text className="text-lg text-black font-medium">
                                    {t('lottery.note')}
                                </Text>
                                <Textarea size="lg" isReadOnly={isLoading}>
                                    <TextareaInput className='text-black text-xl' defaultValue={createReq.description ?? ''}
                                        onChangeText={(value) => {
                                            createReq.description = value;

                                        }}
                                    />
                                </Textarea>
                            </VStack>

                        </ScrollView>
                    )}

                </VStack>
            </VStack>
            <Footer className="pt-2 bg-white border-t border-border-300">
                <Button
                    className="m-3 bg-primary"
                    size="md"
                    variant="solid"
                    onPress={onSubmit}
                    disabled={isLoading}
                >
                    {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                </Button>
            </Footer>
            <CalendarPicker visible={isCalendarVisible} onClose={function (): void {
                setCalendarVisible(false)
            }} onDateSelect={function (date: string): void {
                setValue('bankTransferRequestOrderDate', date)
                createReq.bankTransferRequestOrderDate = date;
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
                title={t('lottery.idExit')}
                description={t('lottery.ticketRewardedOrderIdAlreadyInSystem')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
        </View>
    );
};
export { BankTransferRequestCreateScreen };
