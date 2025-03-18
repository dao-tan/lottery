import React, { useEffect, useState } from 'react';
import { RouteProp, useNavigation } from "@react-navigation/native";
import { Actions, RootStackParamList } from "@/src/navigation/types";
import { Paths } from "@/src/navigation/paths";
import { z } from "zod";
import { t, use } from "i18next";
import { useUser } from "@/src/hooks";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, ButtonText, Divider, HStack, Pressable, ScrollView, Text, TextareaInput, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { ActivityIndicator, FlatList, Keyboard, RefreshControl } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmFormInput from "@/src/components/ui/cm-input/cm-form-input";
import CustomAlertDialog from "@/src/components/ui/custom_dialog/custom_dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import CalendarPicker from "@/src/components/system/calendar/calendar";
import { handleMoney, isNullOrWhiteSpace, toDotNumberUnit } from '../../common/util/util';
import { useCashTransferFundOrder } from '../../hooks/domain/cash-transfer-fund-order/useCashTransferFundOrder';
import { CashTransferFundOrderCreateReq, CashTransferFundOrderUpdateReq } from '../../hooks/domain/cash-transfer-fund-order/types';
import { CashCountingOrderCreateReq, CashCountingOrderDetailReq, CashCountingOrderDetailRes, CashCountingOrderMemberReq, CashCountingOrderUpdateReq } from '../../hooks/domain/cash-counting-order/types';
import CustomSegmentedControl from '../../components/ui/CustomSegmentedControl/CustomSegmentedControl';
import CmInput from '../../components/ui/cm-input/cm-input';
import DepartmentUser from '../../components/system/department-user/department-user';
import { UserRes } from '../../hooks/domain/user/types';
import moment from 'moment';
import { useCashCountingOrder } from '../../hooks/domain/cash-counting-order/useCashCountingOrder';

const CreateCashCountingOrder = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateCashCountingOrder> }) => {

    // @ ------------------ Props ------------------ @ //
    const action = route.params.action;
    // @ ------------------ Props ------------------ @ //

    // @ ------------------ States ------------------ @ //
    const [tabIndex, setTabIndex] = useState<number>(0);
    const [typeError, setTypeError] = useState<string>(null);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState<boolean>(false);
    const [isCalendarVisible, setCalendarVisible] = useState(false);
    const [details, setDetails] = useState<CashCountingOrderDetailReq[]>();
    const [members, setMembers] = useState<CashCountingOrderMemberReq[]>([]);
    const [req, setReq] = useState<CashCountingOrderCreateReq>({
        cashCountingOrderDate: new Date().toISOString(),
        cashTransferFundOrderId: null,
        statusId: "CASH_COUNTING_ORDER_STATUS_NEW",
        statusColor: "#475569",
        statusName: "Tạo mới",
        isUsed: true,
        details: [],
        members: []
    });
    // const { useGetAllCashCountingOrder } = useCashCountingOrder();
    // const { data: res, error, isLoading, isError, refetch } = useGetAllCashCountingOrder(params);
    // @ ------------------ States ------------------ @ //


    // @ ------------------ Variables (No need to use state) ------------------ @ //
    // @ ------------------ Variables (No need to use state) ------------------ @ //


    // @ ------------------ Schemas ------------------ @ //
    const schema = z.object({
        cashCountingOrderId: z.string().optional(),
        cashTransferFundOrderId: z.string().trim(),
        cashCountingOrderDate: z.string(), // ISO 8601,
        statusId: z.string().optional(),
        statusColor: z.string().optional(),
        statusName: z.string().optional(),
        remark: z.string().optional(),
        isUsed: z.boolean().optional(),
    });

    type SchemaType = z.infer<typeof schema>;
    // @ ------------------ Schemas ------------------ @ //



    // @ ------------------ Hooks ------------------ @ //
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>(); // use navigation

    const { control, handleSubmit, setValue, formState: { errors, isValid }, reset, getValues, getFieldState, register } = useForm<SchemaType>({
        resolver: zodResolver(schema),
        defaultValues: {
            statusId: 'CASH_COUNTING_ORDER_STATUS_NEW',
            isUsed: true,
            cashCountingOrderDate: new Date().toISOString(),
        },
    });
    // @ ------------------ Hooks ------------------ @ //
    const { useGetAllCashTransferFundOrder } = useCashTransferFundOrder();
    const { data: cashTransferFundOrders, isLoading: isCashTransferFundOrderLoading, isError, refetch } = useGetAllCashTransferFundOrder({
        "status": "CASH_TRANSFER_FUND_ORDER_STATUS_DONE",
        "isUsed": true,
        "hasCashCountingOrder": false
    });


    const { useCreateCashCountingOrder, useUpdateCashCountingOrder, useCashCountingOrderById } = useCashCountingOrder();
    const {
        mutateAsync: createCashCountingOrderAsync
    } = useCreateCashCountingOrder();
    const {
        mutateAsync: updateCashCountingOrderAsync
    } = useUpdateCashCountingOrder();
    const { data: res, isSuccess: isDetailSuccess, refetch: getById, isLoading: isDetailLoading, isError: isDetailError } =
        action === Actions.Edit ? useCashCountingOrderById(route.params?.id!) : { data: null, };

    // @ ------------------ Queries & Mutations ------------------ @ //


    // @ ------------------ Functions & Callback functions ------------------ @ //
    const onRefresh = async () => {
        await refetch();
        if (action === Actions.Edit) {
            await getById();
        }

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
        var payload = { ...getValues() } as unknown as CashCountingOrderCreateReq;
        console.log(payload);

        req.cashCountingOrderDate = payload.cashCountingOrderDate;
        req.remark = payload.remark;
        try {
            console.log(req);

            if (!req.cashCountingOrderDate || !req.cashTransferFundOrderId
                || req.members.length === 0) {
                alert(t('lottery.pleaseEnterFullRequired'));
                console.log('1');

                return
            }
            req.members.forEach((e) => {
                if (!e.userId) {
                    console.log('2');
                    alert(t('lottery.pleaseEnterFullRequired'));
                    return
                }
            })
            if (action == Actions.New) {
                setIsLoading(true);
                await createCashCountingOrderAsync({ body: req })
                setIsLoading(false);
                setIsDialogOpen(true);
                reset();

            }
            if (action == Actions.Edit) {
                setIsLoading(true);
                console.log(req);
                if (!req.cashCountingOrderId) { alert(t('Mã không tồn tại')); return; }
                await updateCashCountingOrderAsync({ id: req.cashCountingOrderId, body: req as CashCountingOrderUpdateReq })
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
    // useEffect(() => {
    //     setReq(prevReq => ({
    //         ...prevReq,
    //     }));
    // }, [req]);

    const onChooseCashTransferFundOrder = (cashTransferFundOrderId: string | null) => {
        if (!cashTransferFundOrderId) {
            console.log("Resetting req...");

            const updatedReq = {
                ...req,
                cashTransferFundOrderId: null,
                zoneName: null,
                cashDepositOrderQuantity: 0,
                cashDepositTotalAmount: 0,
                actualAmountPaidFund: 0,
                details: []
            };

            setReq(updatedReq);
            console.log("Updated req:", updatedReq);
            return;
        }

        const selectedItem = cashTransferFundOrders.find(t => t.cashTransferFundOrderId === cashTransferFundOrderId);

        if (!selectedItem) {
            return;
        }

        // ✅ Cập nhật `req` ngay lập tức trước khi setState
        const updatedReq = {
            ...req,
            cashTransferFundOrderId,
            zoneName: selectedItem.zoneName,
            cashDepositOrderQuantity: selectedItem.details.length,
            actualAmountPaidFund: selectedItem.actualAmountPaidFund,
            cashDepositTotalAmount: selectedItem.details.reduce((sum, e) => sum + e.cashDepositTotalAmount, 0),
            details: selectedItem.details.map(e => ({
                cashCountingOrderDetailId: null,
                cashCountingOrderId: null,
                cashDepositOrderId: e.cashDepositOrderId,
                cashDepositTotalAmount: e.cashDepositTotalAmount,
                actualCashCounted: null,
                paymentOther: e.paymentOther,
                remark: e.remark,
                paymentOtherReason: e.paymentOtherReason,
                agencyId: e.businessAgencyId,
                agencyName: e.businessAgencyName,
                surplusCash: null,
                missingCash: null,
                performerId: null,
                performDate: null,
                statusId: "CASH_COUNTING_ORDER_DETAILS_STATUS_NEW",
                isReviewerApproved: false,
                cashPaymentOrders: e.cashPaymentOrders,
                cashCountingOrderCounterfeitMoneyDetails: [],
                cashCountingOrderCountingDetails: [],
                cashCountingOrderSurplusMissingDetails: []
            }))
        };

        setReq(updatedReq);
        // console.log("Updated req:", updatedReq);
    };


    useEffect(() => {
        console.log(res, isDetailSuccess, action);
        if (isDetailSuccess && res && action == Actions.Edit) {
            console.log(res);
            reset({
                cashTransferFundOrderId: res.cashTransferFundOrderId,
                cashCountingOrderDate: res?.cashCountingOrderDate,
                cashCountingOrderId: res.cashCountingOrderId,
                statusId: res.statusId,
                statusName: res.statusName,
                statusColor: res.statusColor,
                remark: res.remark,
                isUsed: res.isUsed
            });
            req.cashCountingOrderId = res.cashCountingOrderId;
            req.cashCountingOrderDate = res.cashCountingOrderDate;
            req.cashTransferFundOrderId = res.cashTransferFundOrderId;
            req.statusId = res.statusId;
            req.statusName = res.statusName;
            req.statusColor = res.statusColor;
            req.remark = res.remark;
            req.isUsed = res.isUsed;
            req.members = res.members;
            req.details = res.details;
            req.actualAmountPaidFund = res.actualAmountPaidFund;
            req.cashDepositOrderQuantity = res.cashDepositOrderQuantity;
            req.cashDepositTotalAmount = res.cashDepositTotalAmount;
            req.zoneName = req.zoneName;
            setReq(req);
            setReq(prevReq => ({
                ...prevReq,
                members: res.members.map(m => ({
                    cashCountingOrderMemberId: null,
                    cashCountingOrderId: prevReq.cashCountingOrderId,
                    userId: m.userId,
                    jobtitleName: m.jobTitleName,
                    userName: m.userName,
                }))
            }));
            console.log('ahjahjhjashjas', req);

            onChooseCashTransferFundOrder(res.cashTransferFundOrderId);
        }
    }, [isDetailSuccess]);
    // @ ------------------ Use Effects ------------------ @ //
    const renderSummaryItem = ({ item, index }: { item: CashCountingOrderDetailReq; index: number }) => (
        <VStack key={index} className="justify-between gap-3" space="sm">
            <Text className="text-md font-medium text-typography-900">
                {index + 1}. {t('lottery.rewardedOrder')}: {item.cashDepositOrderId ?? '_'}
            </Text>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text className="font-medium text-slate-500">
                        {t('lottery.agencyName')}
                    </Text>
                    <Text className="text-typography-800" numberOfLines={2} ellipsizeMode="tail">
                        [{item.agencyId}] {item?.agencyName ?? '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text className="font-medium text-slate-500">
                        {t('lottery.cash')}(1)
                    </Text>
                    <Text className="text-typography-800" numberOfLines={2} ellipsizeMode="tail">
                        {item.cashDepositTotalAmount ? toDotNumberUnit(item.cashDepositTotalAmount) : '_'}
                    </Text>
                </VStack>
            </HStack>

            <Text className="text-slate-800 font-semibold text-md italic">
                {t('lottery.recordAccordingToCashStatement')}
            </Text>

            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text className="font-medium text-slate-500">
                        {t('lottery.payForAgency')}(2)
                    </Text>

                    <Text className="text-typography-800" numberOfLines={2} ellipsizeMode="tail">
                        {item.paymentOtherReason ? item.paymentOtherReason : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text className="font-medium text-slate-500">
                        {t('lottery.moneyAmount')}(3)
                    </Text>

                    <Text className="text-typography-800" numberOfLines={2} ellipsizeMode="tail">
                        {item.paymentOther ? toDotNumberUnit(item.paymentOther) : '_'}
                    </Text>
                </VStack>
            </HStack>
            <HStack className="gap-2">
                <Text className="font-medium text-slate-500">
                    {t('lottery.moneyAmount')}:
                </Text>
                <Text className="font-medium text-typography-800">
                    {item.actualCashCounted ? toDotNumberUnit(item.actualCashCounted) : '_'}
                </Text>
            </HStack>
            <Text className="text-slate-800 font-semibold text-md italic">
                {t('lottery.compareRewardOrder')}:
            </Text>
            <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text className="font-medium text-slate-500">
                        {t('lottery.redundant')}
                    </Text>

                    <Text className="text-typography-800" numberOfLines={2} ellipsizeMode="tail">
                        {item.surplusCash ? toDotNumberUnit(item.surplusCash) : '_'}
                    </Text>
                </VStack>
                {/* <VStack className="flex-1 gap-2">
                    <Text className="font-medium text-slate-00">
                        {t('lottery.lack')}
                    </Text>

                    <Text className="text-typography-800" numberOfLines={2} ellipsizeMode="tail">
                        {!item.missingCash || !item.counterfeitCash ? '_' : toDotNumberUnit((item.missingCash ?? 0) + (item.counterfeitCash ?? 0))}
                    </Text>
                </VStack> */}
            </HStack>
            {/* <HStack className="gap-2">
                <VStack className="flex-1 gap-2">
                    <Text className="font-medium text-slate-500">
                        {t('lottery.ticketCounter')}
                    </Text>

                    <Text className="text-typography-800" numberOfLines={2} ellipsizeMode="tail">
                        {item.performerName ?? '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-2">
                    <Text className="font-medium text-slate-500">
                        {t('lottery.performDate')}
                    </Text>

                    <Text className="text-typography-800" numberOfLines={2} ellipsizeMode="tail">
                        {item.performDate ? moment(item.performDate).format('DD/MM/YYYY') : '_'}
                    </Text>
                </VStack>
            </HStack> */}

            <Divider className="mb-5" />
        </VStack>
    );
    return (
        <>
            <View className="h-full w-full bg-background-0">
                <MobileHeader title={t('lottery.cashCountingOrder')} />
                <CustomSegmentedControl
                    values={[
                        t('lottery.general'),
                        t('lottery.handoverInformation*'),
                    ]}
                    selectedIndex={tabIndex}
                    onChange={setTabIndex}
                />
                <VStack className="bg-background-0 flex-1">
                    {(action == Actions.Edit ? isDetailLoading : false) || isCashTransferFundOrderLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError || isDetailError) ? <Refresh onPress={onRefresh} /> : (
                        <ScrollView showsVerticalScrollIndicator={false}
                            refreshControl={
                                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                            }
                            contentContainerStyle={{
                                paddingBottom: 160,
                                flexGrow: 1,
                            }}>
                            {
                                tabIndex == 0 && <VStack className="gap-4 p-4 w-full">
                                    <CmFormInput
                                        className="w-full"
                                        name="cashCountingOrderId"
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
                                        name="cashCountingOrderDate"
                                        formatDate='DD/MM/YYYY HH:mm'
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
                                        name="cashTransferFundOrderId"
                                        control={control}
                                        label={t("lottery.cashTransferFundOrder")}
                                        type="select"
                                        isReadOnly={isLoading}
                                        isRequired={true}
                                        validationSchema={schema}
                                        onInputChange={(value: string) => {
                                            console.log(value);
                                            onChooseCashTransferFundOrder(value)
                                        }
                                        }
                                        options={cashTransferFundOrders?.map(e => ({
                                            label: `[${e.zoneName}] ${e.cashTransferFundOrderId}`,
                                            value: e.cashTransferFundOrderId
                                        }))}
                                        errors={errors}
                                    />
                                    {/* <CmInput
                                        className="w-full ios:pb-20 android:pb-10"
                                        label={t("lottery.numberOfStatements")}
                                        isReadOnly={true}
                                        validationSchema={schema}
                                        defaultValue={Array.isArray(req.details) ? req.details.length.toString() : null}
                                    />
                                    <CmInput
                                        className="w-full ios:pb-20 android:pb-10"
                                        label={t("lottery.totalAmountAccordingToTheStatement")}
                                        isReadOnly={true}
                                        validationSchema={schema}
                                        defaultValue={req.cashDepositTotalAmount != null ? toDotNumberUnit(req.cashDepositTotalAmount).toString() : null}
                                    /> */}
                                    <CmFormInput
                                        type='textarea'
                                        className="w-full ios:pb-20 android:pb-10"
                                        name="remark"
                                        control={control}
                                        label={t("lottery.note")}
                                        isReadOnly={isLoading}
                                        validationSchema={schema}
                                        errors={errors}
                                    />
                                    <DepartmentUser title={t('lottery.companyRepresentative')} typeView='custom' isRequired={true} onSelectChange={function (data: UserRes[]): void {
                                        console.log('data', data);
                                        if (!data) {
                                            return;
                                        }
                                        setReq(prevReq => ({
                                            ...prevReq,
                                            members: data.map(m => ({
                                                cashCountingOrderMemberId: null,
                                                cashCountingOrderId: prevReq.cashCountingOrderId,
                                                userId: m.id,
                                                jobtitleName: m.jobTitleName,
                                            }))
                                        }));
                                    }}
                                        defaultValues={req.members.map((e) => ({
                                            id: e.userId,
                                            fullName: e.userName,
                                            imageUrl: null,
                                            jobTitleName: e.jobtitleName
                                        })) as UserRes[]}
                                    />
                                </VStack>
                            }
                            {tabIndex == 1 &&
                                <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                                    <Text className="text-slate-800 font-semibold text-lg">
                                        {t('lottery.ticketHandoverInformationLacking')}
                                    </Text>
                                    <Divider />
                                    {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
                                        req.details &&
                                        <FlatList
                                            scrollEnabled={false}
                                            data={req.details}
                                            renderItem={renderSummaryItem}
                                            keyExtractor={(item, index) => `${index}`}
                                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                                        />
                                    )}
                                    <Text className="text-slate-800 font-semibold text-md italic">
                                        {t('lottery.actualAmountPaidFund')}(7=1-3): {req.actualAmountPaidFund ? toDotNumberUnit(req.actualAmountPaidFund) : '_'}({req.actualAmountPaidFund ? handleMoney(req.actualAmountPaidFund).charAt(0).toUpperCase() + handleMoney(req.actualAmountPaidFund).slice(1) : '_'})
                                    </Text>
                                </VStack>
                            }
                        </ScrollView>
                    )}
                </VStack>
                {
                    (action == Actions.Edit ? !isDetailLoading : false) || !isCashTransferFundOrderLoading ? <Button
                        className="m-3 "
                        size="md"
                        variant="solid"
                        onPress={onSubmit}
                        disabled={isLoading}
                    >
                        {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                    </Button> : null
                }
                <CalendarPicker selectedDate={getValues('cashCountingOrderDate')} visible={isCalendarVisible} onClose={function (): void {
                    setCalendarVisible(false)
                }} onDateSelect={function (date: string): void {
                    setValue('cashCountingOrderDate', date)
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

export default CreateCashCountingOrder;