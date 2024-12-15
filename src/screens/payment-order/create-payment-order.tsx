import {
    Text,
    VStack,
    ScrollView,
    Input,
    InputField,
    Box,
    Button,
    ButtonText,
    FormControl,
    FormControlLabel,
    FormControlLabelText,
    Textarea,
    TextareaInput,
    HStack,
    Pressable,
    View,
    Divider,
    Icon,
    Actionsheet,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    Checkbox,
    CheckboxIcon,
    CheckboxIndicator,
    CheckboxLabel,
    TrashIcon,
    useToast,
    Toast,
    ToastTitle,
    ChevronLeftIcon,
    CheckIcon,
    Heading,
} from "../../components/ui";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import React from "react";
import { ActivityIndicator, Keyboard, TextInput } from "react-native";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { useTicketRewardOrder } from "../../hooks/domain/ticket-reward-order/use-ticket-reward-order";
import { TicketRewardedOrderDetailReq, TicketRewardedOrderReq } from "../../hooks/domain/ticket-reward-order/types";
import { useUser } from "../../hooks";
import { useTicketType } from "../../hooks/domain/ticket-type/use-ticket-type";
import { usePrizeStructure } from "../../hooks/domain/prize-structure/use-prize-structure";
import CalendarPicker from "../../components/system/calendar/calendar";
import { useAgency } from "../../hooks/domain/agency/use-agency";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import { Actions, RootStackParamList } from "../../navigation/types";
import { Paths } from "../../navigation/paths";
import { QrCodeIcon, CircleMinus, CirclePlus } from "lucide-react-native";
import { AgencyMemberRes } from "../../hooks/domain/agency/types";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";
import { mapPaymentOrderDetailResToUpdateReq, PaymentOrderCreateReq, PaymentOrderDetailRes, PaymentOrderDetailUpdateReq, PaymentOrderRes, PaymentOrderUpdateReq } from "../../hooks/domain/paymen-order/types";
import { useIncomeExpenditure } from "../../hooks/domain/income-expenditure/use-income-expenditure";
import { CmSelectType } from "../../hooks/domain/common-code/types";
import { formatCurrency } from "../../common/util/currency-format";
import CurrencyInput from "../../components/system/curency-input/curency-input";
import { usePaymentOrder } from "../../hooks/domain/paymen-order/use-payment-order";

const CreatePaymentOrderScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketRewardOrderScreen> }) => {
    const action = route.params.action;
    const customerCreateSchema = z.object({
        paymentOrderId: z.string(),//MA BANG KE
        paymentOrderDate: z.string().min(1, t("lottery.required"),),//NGAY BANG KE
        ticketRewardOrder: z.string(),
        address: z.string(),
        businessAgencyId: z.string(),
        businessAgencyMemberId: z.string(),
        customerType: z.string().min(1, t("lottery.required")),
        authorizedOfficer: z.string(),
    });
    let [createReq, setCreateReq] = useState<PaymentOrderRes>({
        paymentOrderId: '',
        paymentOrderDate: new Date().toISOString(),
        ticketRewardedOrderId: null,
        statusId: 'PAYMENT_ORDER_STATUS_NEW',
        statusName: null,
        customerTypeId: 'AGENCY',
        customerTypeName: null,
        businessAgencyId: null,
        businessAgencyName: null,
        businessAgencyMemberId: null,
        businessAgencyMemberName: null,
        customerName: null,
        citizenIdNumber: null,
        customerAddress: null,
        description: null,
        isUsed: null,
        requestId: null,
        paymentOrderDetails: [],
        ticketRewardedOrder: null,
        agency: null,
        agencyMember: null,
        bankTransferRequestOrders: []
    });
    let [updateReq, setUpdateReq] = useState<PaymentOrderUpdateReq>({
        paymentOrderId: '',
        paymentOrderDate: new Date().toISOString(),
        ticketRewardedOrderId: null,
        statusId: 'PAYMENT_ORDER_STATUS_NEW',
        customerTypeId: 'AGENCY',
        businessAgencyId: null,
        businessAgencyMemberId: null,
        customerName: null,
        citizenIdNumber: null,
        customerAddress: null,
        description: null,
        isUsed: null,
        requestId: null,
        paymentOrderDetails: [],
    });
    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [customerType, setCustomerType] = useState('AGENCY');
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);
    const { useUpdatePaymentMutation,
        useCreatePaymentMutation, usePaymentOrderByIdQuery } = usePaymentOrder();
    const { mutateAsync: create } = useCreatePaymentMutation();
    const { mutateAsync: update } = useUpdatePaymentMutation();
    const { data: res, isSuccess: isDetailSuccess } =
        action === Actions.Edit ? usePaymentOrderByIdQuery(route.params?.id!) : { data: null, };
    const incomeTotalIds = ['TOTAL_INCOME', 'RECEIVABLE', 'ACTUAL_CASH_RECEIVE', 'BANK_TRANSFERRED', 'REMAINING_DEBT'];
    const expenditureTotalIds = ['BONUS_PAYMENT', 'TOTAL_EXPENDITURE', 'PAYABLE', 'ACTUAL_CASH_PAY', 'BANK_TRANSFER_REQUEST_ODER'];
    const sortOrderIncome = [
        'TOTAL_INCOME',
        'RECEIVABLE',
        'ACTUAL_CASH_RECEIVE',
        'BANK_TRANSFERRED',
        'REMAINING_DEBT'
    ];

    const sortOrderExpenditures = [
        'BONUS_PAYMENT',
        'TOTAL_EXPENDITURE',
        'PAYABLE',
        'ACTUAL_CASH_PAY',
        'BANK_TRANSFERRED',
        'BANK_TRANSFER_REQUEST_ODER'
    ];
    const { useIncomeByTypeQuery, useExpenditureByTypeQuery, } = useIncomeExpenditure();
    const { data: incomeRes, isLoading: isIncomeLoading, isSuccess: isIncomeSuccess } = useIncomeByTypeQuery({ textSearch: '', typeId: 'INCOME' });
    const { data: expenditureRes, isLoading: isExpenditureLoading, isSuccess: isExpenditureSuccess } = useExpenditureByTypeQuery({ textSearch: '', typeId: 'EXPENDITURE' });
    const { useGetAllAgencyQuery } = useAgency();
    const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading, isError: isAgencyError } = useGetAllAgencyQuery({ isUsed: true });
    const { useTicketTypeByIdQuery } = useTicketType();
    const [expenditures, setExpenditures] = useState<PaymentOrderDetailRes[]>([
        {
            paymentOrderDetailId: '',
            paymentOrderId: '',
            incomeExpenditureId: null,
            amount: null,
            totalIncomeExpenditureId: 'BONUS_PAYMENT',
            incomeExpenditure: null,
        },
        {
            paymentOrderDetailId: '',
            paymentOrderId: '',
            incomeExpenditureId: null,
            amount: null,
            totalIncomeExpenditureId: 'TOTAL_EXPENDITURE',
            incomeExpenditure: null,
        },
        {
            paymentOrderDetailId: '',
            paymentOrderId: '',
            incomeExpenditureId: null,
            amount: null,
            totalIncomeExpenditureId: 'PAYABLE',
            incomeExpenditure: null,
        },
        {
            paymentOrderDetailId: '',
            paymentOrderId: '',
            incomeExpenditureId: null,
            amount: 0,
            totalIncomeExpenditureId: 'ACTUAL_CASH_PAY',
            incomeExpenditure: null,
        },
        {
            paymentOrderDetailId: '',
            paymentOrderId: '',
            incomeExpenditureId: null,
            amount: 0,
            totalIncomeExpenditureId: 'BANK_TRANSFER_REQUEST_ODER',
            incomeExpenditure: null,
        }
    ]);
    const [incomes, setIncomes] = useState<PaymentOrderDetailRes[]>([
        {
            paymentOrderDetailId: '',
            paymentOrderId: '',
            incomeExpenditureId: null,
            amount: null,
            totalIncomeExpenditureId: 'TOTAL_INCOME',
            incomeExpenditure: null,
        },
        {
            paymentOrderDetailId: '',
            paymentOrderId: '',
            incomeExpenditureId: null,
            amount: null,
            totalIncomeExpenditureId: 'RECEIVABLE',
            incomeExpenditure: null,
        },
        {
            paymentOrderDetailId: '',
            paymentOrderId: '',
            incomeExpenditureId: null,
            amount: null,
            totalIncomeExpenditureId: 'ACTUAL_CASH_RECEIVE',
            incomeExpenditure: null,
        },
        {
            paymentOrderDetailId: '',
            paymentOrderId: '',
            incomeExpenditureId: null,
            amount: null,
            totalIncomeExpenditureId: 'BANK_TRANSFERRED',
            incomeExpenditure: null,
        },
        {
            paymentOrderDetailId: '',
            paymentOrderId: '',
            incomeExpenditureId: null,
            amount: null,
            totalIncomeExpenditureId: 'REMAINING_DEBT',
            incomeExpenditure: null,
        }
    ]);
    const customerTypes: CmSelectType[] = [
        { id: 'AGENCY', name: 'Đại lý' },
        { id: 'CUSTOMER', name: 'Khách hàng lẻ' }
    ];
    const { control, handleSubmit, getValues, setValue, formState: { errors }, reset } = useForm<LoginSchemaType>({
        resolver: zodResolver(customerCreateSchema),
        defaultValues: {
            paymentOrderDate: new Date().toISOString(),
        },
    });
    type LoginSchemaType = z.infer<typeof customerCreateSchema>;
    const [memberAgency, setMemberAgency] = useState<AgencyMemberRes[]>([]);

    const { useGetAllTicketRewardOrderQuery } = useTicketRewardOrder();
    const { data: ticketRewardOrders, error, isLoading: isTicketRewardOrderLoading, isError, refetch } = useGetAllTicketRewardOrderQuery({ isUsed: true, statusId: 'TICKET_REWARD_ORDER_STATUS_APPROVED' });
    const [showSelected, setShowSelected] = useState(false);
    const onSubmit = async () => {
        if (!createReq.customerTypeId || !createReq.paymentOrderDate) {
            alert(t('lottery.pleaseEnterFullRequired'));
            return;
        }
        setIsLoading(true);
        if (action == Actions.New) {
            createReq.paymentOrderDetails = [...incomes, ...expenditures];
            try {
                var req = createReq as PaymentOrderCreateReq;
                await create(req);
                setIsLoading(false);
                setIsDialogOpen(true);
            } catch (error) {
                if (error == "message.ticketRewardedOrderIdAlreadyInSystem") {
                    console.log(error);
                    setIsDialogOpenError(true);
                    setIsLoading(false);
                }
            }
        }
        if (action == Actions.Edit && updateReq.paymentOrderId != null) {
            try {
                // var res = mapPaymentOrderDetailResToUpdateReq([...incomes, ...expenditures]);
                console.log('daaaaa', incomes);

                updateReq.paymentOrderDetails = [...incomes, ...expenditures];
                console.log([...incomes, ...expenditures]);

                await update({ id: updateReq.paymentOrderId, req: updateReq });
                setIsLoading(false);
                setIsDialogOpen(true);
            } catch (error) {
                console.error('Error updating order:', error);
                setIsLoading(false);
            }
        }

    };
    const [showActionSheet, setShowActionSheet] = React.useState(false)
    const [showActionSheetExpense, setShowActionSheetExpense] = React.useState(false)

    const handleClose = () => {
        setShowActionSheet(false);
        setShowActionSheetExpense(false);
        setIsDialogOpenError(false);
    }
    const Tab = createMaterialTopTabNavigator();
    const handleKeyPress = () => {
        Keyboard.dismiss();
        handleSubmit(onSubmit)();
    };
    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        navigation.goBack();
    }
    useEffect(() => {
        if (isIncomeSuccess && incomeRes) {
            const newItems = incomeRes.map(item => ({
                paymentOrderDetailId: '',
                paymentOrderId: '',
                paymentOrder: null,
                incomeExpenditureId: item.incomeExpenditureId,
                incomeExpenditure: item,
                amount: null,
                totalIncomeExpenditureId: null
            }));

            var data = [
                ...newItems.sort((a, b) => Number(a.incomeExpenditure.displayOrder) - Number(b.incomeExpenditure.displayOrder)),
                ...incomes
            ];
            console.log(data);

            setIncomes(data);

        }
    }, [isIncomeSuccess, incomeRes]);
    useEffect(() => {
        if (isExpenditureSuccess && expenditureRes) {
            const newItems = expenditureRes.map(item => ({
                paymentOrderDetailId: '',
                paymentOrderId: '',
                paymentOrder: null,
                incomeExpenditureId: item.incomeExpenditureId,
                incomeExpenditure: item,
                amount: null,
                totalIncomeExpenditureId: null
            }));

            var data = [
                ...newItems.sort((a, b) => Number(a.incomeExpenditure.displayOrder) - Number(b.incomeExpenditure.displayOrder)),
                ...expenditures
            ];
            setExpenditures(data);

        }
    }, [isExpenditureSuccess, expenditureRes]);

    useEffect(() => {
        if (res && isDetailSuccess) {
            reset({
                paymentOrderId: res?.paymentOrderId || '',
                paymentOrderDate: res?.paymentOrderDate || new Date().toISOString(),
                ticketRewardOrder: res?.ticketRewardedOrder?.ticketRewardedOrderId || '',
                address: res?.customerAddress || '',
                businessAgencyId: res?.businessAgencyName || '',
                businessAgencyMemberId: res?.businessAgencyMemberName ?? '',
                customerType: res.customerTypeName || '',
                authorizedOfficer: res.businessAgencyMemberName || ''

            });
            updateReq.paymentOrderId = res.paymentOrderId;
            updateReq.paymentOrderDate = res.paymentOrderDate;
            updateReq.ticketRewardedOrderId = res.ticketRewardedOrderId;
            updateReq.statusId = res.statusId;
            updateReq.customerTypeId = res.customerTypeId;
            updateReq.businessAgencyMemberId = res.businessAgencyMemberId;
            updateReq.customerName = res.customerName;
            updateReq.citizenIdNumber = res.citizenIdNumber;
            updateReq.description = res.description;
            updateReq.isUsed = res.isUsed;
            updateReq.requestId = res.requestId;
            // Compute incomes
            const computedIncomes = res.paymentOrderDetails
                .filter(
                    (item) =>
                        incomeTotalIds.includes(item.totalIncomeExpenditureId ?? '') || // Match totalIncomeExpenditureId
                        (item.incomeExpenditure?.typeId === 'INCOME' && !item.totalIncomeExpenditureId) // Match incomeExpenditure.typeId
                )
                .sort(
                    (a, b) =>
                        Number(a.incomeExpenditure?.displayOrder || 0) -
                        Number(b.incomeExpenditure?.displayOrder || 0)
                )
                .sort(
                    (a, b) =>
                        sortOrderIncome.indexOf(a.totalIncomeExpenditureId ?? '') - sortOrderIncome.indexOf(b.totalIncomeExpenditureId ?? "")
                );
            console.log('haha', computedIncomes);

            setIncomes(computedIncomes);
            // Compute expenditures
            const computedExpenditures = res.paymentOrderDetails
                .filter(
                    (item) =>
                        expenditureTotalIds.includes(item.totalIncomeExpenditureId ?? '') || // Match totalIncomeExpenditureId
                        (item.incomeExpenditure?.typeId === 'EXPENDITURE' && !item.totalIncomeExpenditureId) // Match incomeExpenditure.typeId
                )
                .sort(
                    (a, b) =>
                        Number(a.incomeExpenditure?.displayOrder || 0) -
                        Number(b.incomeExpenditure?.displayOrder || 0)
                )
                .sort(
                    (a, b) =>
                        sortOrderExpenditures.indexOf(a.totalIncomeExpenditureId ?? '') - sortOrderExpenditures.indexOf(b.totalIncomeExpenditureId ?? '')
                );
            setExpenditures(computedExpenditures);
            console.log('hihi', computedExpenditures);
        }
    }, [isDetailSuccess]);
    useEffect(() => {
        onChooseAgency();

    }, [isDetailSuccess, isGetAllAgencySuccess])
    const onTicketRewardedOrderChange = (ticketRewardedOrderId: string) => {
        const ticketRewardedOrder = ticketRewardOrders!.find(
            e => e.ticketRewardedOrderId === ticketRewardedOrderId
        );
        const ticketRewardedOrderAmount = ticketRewardedOrder?.totalAmount;

        setExpenditures(prevExpenditures =>
            prevExpenditures.map(e => {
                if (e.totalIncomeExpenditureId === 'BONUS_PAYMENT') {
                    return {
                        ...e,
                        amount: ticketRewardedOrderAmount ?? null,
                    };
                }
                return e;
            })
        );

        if (ticketRewardedOrder) {
            // setPaymentOrder(prev => ({
            //     ...prev,
            //     customerTypeId: ticketRewardedOrder.customerTypeId,
            //     businessAgencyId: ticketRewardedOrder.businessAgencyId,
            //     businessAgencyMemberId: ticketRewardedOrder.businessAgencyMemberId,
            // }));
            //  onSelectAgency();

            createReq.customerTypeId = ticketRewardedOrder.customerTypeId;
            createReq.businessAgencyId = ticketRewardedOrder.businessAgencyId;
            createReq.businessAgencyMemberId = ticketRewardedOrder.businessAgencyMemberId;
            onAmountChange();
        } else {
            createReq.customerTypeId = '';
            createReq.businessAgencyId = null;
            createReq.businessAgencyMemberId = null;
            setExpenditures(prevExpenditures =>
                prevExpenditures.map(e => ({
                    ...e,
                    amount: ['BONUS_PAYMENT', 'TOTAL_EXPENDITURE', 'BANK_TRANSFER_REQUEST_ODER', 'ACTUAL_CASH_PAY'].includes(
                        e.totalIncomeExpenditureId ?? ''
                    )
                        ? null
                        : e.amount,
                }))
            );
        }
    };
    const handleSaveCheckBox = () => {
        setShowActionSheet(false);
    };

    const [isCalendarVisible, setCalendarVisible] = useState(false);

    const showCalendar = () => {
        setCalendarVisible(true);
    };

    const onChooseAgency = () => {
        if (!agencies || !createReq.businessAgencyId) return;
        const selectedAgency = agencies!.find(agency => agency.businessAgencyId === createReq.businessAgencyId);
        if (selectedAgency) {
            console.log('daooooo');

            setMemberAgency([...selectedAgency.members]);
            setValue('address', selectedAgency?.address ?? '')
        }
    }

    const onAmountChangeBank = () => {
        const totalExpenditureAmount = expenditures
            .filter(detail => detail.incomeExpenditureId !== null)
            .reduce((sum, detail) => sum + (detail.amount ?? 0), 0) +
            (expenditures.find(detail => detail.totalIncomeExpenditureId === 'BONUS_PAYMENT')?.amount || 0);

        const actualCashPayDetail = expenditures.find(detail => detail.totalIncomeExpenditureId === 'ACTUAL_CASH_PAY');

        const updatedExpenditures = expenditures.map(detail => {
            if (detail.totalIncomeExpenditureId === 'BANK_TRANSFER_REQUEST_ODER') {
                const newAmount =
                    totalExpenditureAmount &&
                        actualCashPayDetail?.amount &&
                        totalExpenditureAmount - actualCashPayDetail.amount > -1
                        ? totalExpenditureAmount - actualCashPayDetail.amount
                        : 0;

                return {
                    ...detail,
                    amount: newAmount, // Update the amount for BANK_TRANSFER_REQUEST_ODER
                };
            }
            return detail; // Keep other details unchanged
        });

        setExpenditures(updatedExpenditures); // Update the state
    };
    const onAmountChange = () => {

        const totalIncomeAmount = incomes
            .filter(detail => detail.incomeExpenditureId !== null)
            .reduce((sum, detail) => sum + (detail.amount ?? 0), 0);

        setIncomes((prevIncomes) => {
            const updatedIncomes = [...prevIncomes];

            // Update TOTAL_INCOME amount
            const totalIncomeDetail = updatedIncomes.find(detail => detail.totalIncomeExpenditureId === 'TOTAL_INCOME');
            if (totalIncomeDetail) {
                totalIncomeDetail.amount = totalIncomeAmount || 0;
            }


            const totalExpenditureAmount = expenditures
                .filter(detail => detail.incomeExpenditureId !== null || detail.totalIncomeExpenditureId === 'BONUS_PAYMENT')
                .reduce((sum, detail) => sum + (detail.amount ?? 0), 0);
            // Update RECEIVABLE
            if (totalIncomeAmount && totalExpenditureAmount && totalIncomeAmount - totalExpenditureAmount > 0) {


                const receivable = updatedIncomes.find(detail => detail.totalIncomeExpenditureId === 'RECEIVABLE');
                if (receivable) {
                    console.log(totalIncomeAmount, totalExpenditureAmount);

                    receivable.amount = totalIncomeAmount - totalExpenditureAmount;
                }
            } else {
                const receivable = updatedIncomes.find(detail => detail.totalIncomeExpenditureId === 'RECEIVABLE');
                if (receivable) {
                    receivable.amount = null;
                }
            }
            // Update REMAINING_DEBT
            const receivableDetail = updatedIncomes.find(detail => detail.totalIncomeExpenditureId === 'RECEIVABLE');//PHAI THU
            const actualCashReceiveDetail = updatedIncomes.find(detail => detail.totalIncomeExpenditureId === 'ACTUAL_CASH_RECEIVE');//THUC NOP TM
            const bankTransferredDetail = updatedIncomes.find(detail => detail.totalIncomeExpenditureId === 'BANK_TRANSFERRED');//DA CHUYEN KHOAN
            const remainingDebtDetail = updatedIncomes.find(detail => detail.totalIncomeExpenditureId === 'REMAINING_DEBT');//CON NO
            const number = (receivableDetail?.amount ?? 0) - ((actualCashReceiveDetail?.amount ?? 0) + (bankTransferredDetail?.amount ?? 0));
            if (receivableDetail && actualCashReceiveDetail && bankTransferredDetail && number > 0) {
                remainingDebtDetail!.amount = number;
                console.log(remainingDebtDetail!.amount);

            } else if (remainingDebtDetail) {
                remainingDebtDetail.amount = null;
            }
            console.log(updatedIncomes);

            return updatedIncomes;
        });
        setExpenditures((prevExpenditures) => {
            const updatedExpenditures = [...prevExpenditures];

            const totalExpenditureAmount = expenditures
                .filter(detail => detail.incomeExpenditureId !== null)
                .reduce((sum, detail) => sum + (detail.amount ?? 0), 0) + (expenditures.find(detail => detail.totalIncomeExpenditureId === 'BONUS_PAYMENT')?.amount || 0);

            // Update TOTAL_EXPENDITURE
            const totalExpenditureDetail = updatedExpenditures.find(detail => detail.totalIncomeExpenditureId === 'TOTAL_EXPENDITURE');
            if (totalExpenditureDetail) {
                totalExpenditureDetail.amount = totalExpenditureAmount || 0;
            }

            // Update PAYABLE
            const payableDetail = updatedExpenditures.find(detail => detail.totalIncomeExpenditureId === 'PAYABLE');
            if (payableDetail) {
                payableDetail.amount = totalIncomeAmount && totalExpenditureAmount && totalIncomeAmount - totalExpenditureAmount < 0
                    ? (totalIncomeAmount - totalExpenditureAmount) * -1
                    : null;
            }

            // Update ACTUAL_CASH_PAY
            const bankTransferredDetailExpenditure = updatedExpenditures.find(detail => detail.totalIncomeExpenditureId === 'BANK_TRANSFER_REQUEST_ODER');
            const actualCashPayDetail = updatedExpenditures.find(detail => detail.totalIncomeExpenditureId === 'ACTUAL_CASH_PAY');
            if (bankTransferredDetailExpenditure && actualCashPayDetail) {
                actualCashPayDetail.amount = Math.max(0, totalExpenditureAmount - (bankTransferredDetailExpenditure.amount ?? 0));
            }

            return updatedExpenditures;
        });
    };

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1">
                <Box className="md:hidden">
                    <MobileHeader title={t('lottery.paymentOrder')} />
                </Box>

                <Tab.Navigator
                    screenOptions={{
                        tabBarActiveTintColor: '#2563eb',
                        tabBarInactiveTintColor: 'gray',
                        tabBarIndicatorStyle: { backgroundColor: '#2563eb' },
                        tabBarLabelStyle: { fontSize: 14 },
                        tabBarStyle: { backgroundColor: '#f8f8f8' },
                    }}>
                    <Tab.Screen
                        name={t('lottery.detail')}
                        children={() => (
                            <VStack className="h-full w-full bg-background-0">
                                {isAgencyLoading || isIncomeLoading || isExpenditureLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError || isAgencyError) ? <Heading>Error fetching todos</Heading> : (
                                    <ScrollView showsVerticalScrollIndicator={false}
                                        contentContainerStyle={{
                                            paddingBottom: 160,
                                            flexGrow: 1,
                                        }}>
                                        <VStack className="gap-4 p-4 w-full">
                                            <CmFormInput
                                                className="w-full"
                                                name="paymentOrderId"
                                                control={control}
                                                placeholder="lottery.autoGenerateCode"
                                                label="lottery.ticketRewardOrderCode"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                isReadOnly={isLoading || action == Actions.Edit}
                                                validationSchema={customerCreateSchema}
                                                onInputChange={function (value: string): void {
                                                    createReq.paymentOrderId = value
                                                }}
                                            />
                                            <CmFormInput
                                                className="w-full"
                                                name="paymentOrderDate"
                                                control={control}
                                                label="lottery.dateFounded"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                isReadOnly={isLoading}
                                                validationSchema={customerCreateSchema}
                                                isRequired={true}
                                                handleInPutPress={() => showCalendar()}
                                                type="datepicker" />
                                            <CmFormInput
                                                className="w-full ios:pb-20 android:pb-10"
                                                name="ticketRewardOrder"
                                                control={control}
                                                label="lottery.ticketRewardOrder"
                                                type="select"
                                                isReadOnly={isLoading}
                                                onInputChange={function (value: string): void {
                                                    createReq.ticketRewardedOrderId = value;
                                                    onTicketRewardedOrderChange(value);

                                                }}
                                                validationSchema={customerCreateSchema}
                                                options={ticketRewardOrders?.map((e) => ({
                                                    label: e.ticketRewardedOrderId ?? "",
                                                    value: e.ticketRewardedOrderId ?? "",
                                                }))}
                                                errors={errors}
                                            />
                                            <CmFormInput
                                                className="w-full ios:pb-20 android:pb-10"
                                                name="customerType"
                                                control={control}
                                                label="lottery.customerType"
                                                type="select"
                                                isRequired={true}
                                                isReadOnly={isLoading}
                                                onInputChange={function (value: string): void {
                                                    createReq.customerTypeId = value;
                                                    setCustomerType(value);
                                                    if (value == 'CUSTOMER') {
                                                        setValue('businessAgencyId', '');
                                                        setValue('businessAgencyMemberId', '');
                                                        createReq.businessAgencyId = null;
                                                        createReq.businessAgencyId = null;
                                                    } else {
                                                        createReq.customerAddress = null;
                                                        createReq.customerName = null;
                                                        createReq.citizenIdNumber = null;

                                                    }

                                                }}
                                                validationSchema={customerCreateSchema}
                                                options={customerTypes?.map((e) => ({
                                                    label: e.name ?? "",
                                                    value: e.id ?? "",
                                                }))}
                                                errors={errors}
                                            />
                                            {customerType === "AGENCY" && (
                                                <>
                                                    <CmFormInput
                                                        className="w-full ios:pb-20 android:pb-10"
                                                        name="businessAgencyId"
                                                        control={control}
                                                        label={t("lottery.customer")}
                                                        type="select"
                                                        isReadOnly={isLoading}
                                                        onInputChange={(value: string) => {
                                                            //  setCustomer(value);
                                                            createReq.businessAgencyId = value;
                                                            onChooseAgency();
                                                        }}
                                                        validationSchema={customerCreateSchema}
                                                        options={agencies?.map((e) => ({
                                                            label: e.name ?? "",
                                                            value: e.businessAgencyId ?? "",
                                                        }))}
                                                        errors={errors}
                                                    />
                                                    {/* Business Agency Member Select */}
                                                    <CmFormInput
                                                        className="w-full ios:pb-20 android:pb-10"
                                                        name="authorizedOfficer"
                                                        control={control}
                                                        label={t("lottery.authorizedOfficer")}
                                                        type="select"
                                                        isReadOnly={isLoading}
                                                        onInputChange={(value: string) => {
                                                            createReq.businessAgencyMemberId = value;
                                                        }}
                                                        validationSchema={customerCreateSchema}
                                                        options={memberAgency?.map((e) => ({
                                                            label: e.fullName ?? "",
                                                            value: e.businessAgencyMemberId ?? "",
                                                        }))}
                                                        errors={errors}
                                                    />
                                                </>
                                            )}

                                            {customerType === "CUSTOMER" && (
                                                <>
                                                    <FormControl isReadOnly={isLoading} size="lg">
                                                        <FormControlLabel>
                                                            <FormControlLabelText>{t('lottery.fullName')}</FormControlLabelText>
                                                        </FormControlLabel>
                                                        <Input variant="outline" size="lg" >
                                                            <InputField className='text-black text-xl'
                                                                defaultValue={createReq.customerName ?? ''}
                                                                onChangeText={(value) => {
                                                                    createReq.customerName = value;
                                                                }}
                                                            />
                                                        </Input>
                                                    </FormControl>
                                                    <FormControl isReadOnly={isLoading} size="lg">
                                                        <FormControlLabel>
                                                            <FormControlLabelText>{t('lottery.identityNumber')}</FormControlLabelText>
                                                        </FormControlLabel>
                                                        <Input variant="outline" size="lg" >
                                                            <InputField className='text-black text-xl'
                                                                defaultValue={createReq.citizenIdNumber ?? ''}
                                                                onChangeText={(value) => {
                                                                    createReq.citizenIdNumber = value;
                                                                }}
                                                            />
                                                        </Input>
                                                    </FormControl>

                                                </>
                                            )}
                                            <CmFormInput
                                                className="w-full"
                                                name="address"
                                                control={control}
                                                label="lottery.address"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                validationSchema={customerCreateSchema}
                                                onInputChange={function (value: string): void {
                                                    createReq.customerAddress = value
                                                }}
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

                        )}
                    />
                    <Tab.Screen
                        name={t('lottery.incomeExpenditure')}
                        children={() => (
                            isAgencyLoading || isIncomeLoading || isExpenditureLoading ? <ActivityIndicator className="items-center" size="small" /> :
                                <ScrollView >
                                    <VStack className="border border-border-300 rounded-lg p-4 m-3 gap-7" space="sm">
                                        <HStack className="flex justify-between items-center">
                                            <Text
                                                className="text-typography-900 font-bold flex-shrink"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.revenues')}
                                            </Text>

                                            <Button
                                                size="md"
                                                variant="solid"
                                                onPress={() => setShowActionSheet(true)}
                                            >
                                                <ButtonText>{t('lottery.choosePrize')}</ButtonText>
                                            </Button>
                                        </HStack>
                                        <Divider />
                                        {incomes.map((income, index) => {
                                            if (!income.incomeExpenditure && income.totalIncomeExpenditureId === 'TOTAL_INCOME') {
                                                return (
                                                    <Box key={index} className="bg-gray-100 p-5">
                                                        <HStack className="justify-between">
                                                            <Text className="text-typography-900 font-bold">
                                                                {t('lottery.addRevenue')}
                                                            </Text>
                                                            <Text className="text-md font-medium text-typography-900">
                                                                {new Intl.NumberFormat('de-DE').format(income.amount ?? 0)}
                                                            </Text>
                                                        </HStack>
                                                    </Box>
                                                );
                                            }
                                            if (!income.incomeExpenditure && income.totalIncomeExpenditureId === 'RECEIVABLE') {
                                                return (
                                                    <Box key={index} className="bg-gray-100 p-5">
                                                        <HStack className="justify-between">
                                                            <Text className="text-typography-900 font-bold">
                                                                {t('lottery.receivable')}
                                                            </Text>
                                                            <Text className="text-md font-medium text-typography-900">
                                                                {new Intl.NumberFormat('de-DE').format(income.amount ?? 0)}
                                                            </Text>
                                                        </HStack>

                                                    </Box>
                                                );
                                            }
                                            if (!income.incomeExpenditure && income.totalIncomeExpenditureId === 'ACTUAL_CASH_RECEIVE') {
                                                return (
                                                    <HStack key={index} className="justify-between">
                                                        <Text className="text-typography-900 font-bold">
                                                            {t('lottery.actuallyPayTM')}:
                                                        </Text>
                                                        <CurrencyInput className="w-[50%]" value={income.amount ?? 0} onChange={(value) => {
                                                            income.amount = value;
                                                            onAmountChange();
                                                        }} />
                                                    </HStack>
                                                );
                                            }
                                            if (!income.incomeExpenditure && income.totalIncomeExpenditureId === 'BANK_TRANSFERRED') {
                                                return (
                                                    <HStack key={index} className="justify-between">
                                                        <Text className="text-typography-900 font-bold">
                                                            {t('lottery.transferred')}:
                                                        </Text>
                                                        <CurrencyInput className="w-[50%]" value={income.amount ?? 0} onChange={(value) => {
                                                            income.amount = value;
                                                            onAmountChange();

                                                        }} />

                                                    </HStack>
                                                );
                                            }
                                            if (!income.incomeExpenditure && income.totalIncomeExpenditureId === 'REMAINING_DEBT') {
                                                return (
                                                    <Box key={index} className="bg-gray-100 p-5">
                                                        <HStack className="justify-between">
                                                            <Text className="text-typography-900 font-bold">
                                                                {t('lottery.inDebt')}:
                                                            </Text>
                                                            <Text className="text-md font-medium text-typography-900">
                                                                {new Intl.NumberFormat('de-DE').format(income.amount ?? 0)}
                                                            </Text>
                                                        </HStack>

                                                    </Box>
                                                );
                                            }
                                        })}
                                    </VStack>
                                    <VStack className="border border-border-300 rounded-lg p-4 m-3 gap-7" space="sm">
                                        <HStack className="flex justify-between items-center">
                                            <Text
                                                className="text-typography-900 font-bold flex-shrink"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.expenses')}
                                            </Text>

                                            <Button
                                                size="md"
                                                variant="solid"
                                                onPress={() => setShowActionSheetExpense(true)}
                                            >
                                                <ButtonText>{t('lottery.choosePrize')}</ButtonText>
                                            </Button>
                                        </HStack>
                                        <Divider />
                                        {expenditures.map((expenditure, index) => {
                                            if (expenditure.totalIncomeExpenditureId === 'TOTAL_EXPENDITURE') {
                                                return (
                                                    <Box key={index} className="bg-gray-100 p-5">
                                                        <HStack className="justify-between">
                                                            <Text className="text-typography-900 font-bold">
                                                                {t('lottery.plusExpenses')}
                                                            </Text>
                                                            <Text className="text-md font-medium text-typography-900">
                                                                {new Intl.NumberFormat('de-DE').format(expenditure.amount ?? 0)}
                                                            </Text>
                                                        </HStack>
                                                    </Box>
                                                );
                                            }
                                            if (expenditure.totalIncomeExpenditureId === 'PAYABLE') {
                                                return (
                                                    <Box key={index} className="bg-gray-100 p-5">
                                                        <HStack className="justify-between">
                                                            <Text className="text-typography-900 font-bold">
                                                                {t('lottery.payable')}
                                                            </Text>
                                                            <Text className="text-md font-medium text-typography-900">
                                                                {new Intl.NumberFormat('de-DE').format(expenditure.amount ?? 0)}
                                                            </Text>
                                                        </HStack>

                                                    </Box>
                                                );
                                            }
                                            if (expenditure.totalIncomeExpenditureId === 'ACTUAL_CASH_PAY') {
                                                return (
                                                    <HStack key={index} className="justify-between">
                                                        <Text className="text-typography-900 font-bold">
                                                            {t('lottery.actuallyExpenseTM')}:
                                                        </Text>
                                                        <CurrencyInput className="w-[50%]" value={expenditure.amount ?? 0} onChange={(value) => {
                                                            expenditure.amount = value;
                                                            onAmountChangeBank();

                                                        }} />
                                                    </HStack>
                                                );
                                            }
                                            if (expenditure.totalIncomeExpenditureId === 'BANK_TRANSFER_REQUEST_ODER') {
                                                return (
                                                    <HStack key={index} className="justify-between">
                                                        <Text className="text-typography-900 font-bold">
                                                            {t('lottery.makeTransferRequest')}:
                                                        </Text>
                                                        <CurrencyInput className="w-[50%]" value={expenditure.amount ?? 0} onChange={(value) => {
                                                            expenditure.amount = value;
                                                            onAmountChange();

                                                        }} />
                                                    </HStack>
                                                );
                                            }
                                            // if (!income.incomeExpenditure && income.totalIncomeExpenditureId === 'REMAINING_DEBT') {
                                            //     return (
                                            //         <Box key={index} className="bg-gray-100 p-5">
                                            //             <HStack className="justify-between">
                                            //                 <Text className="text-typography-900 font-bold">
                                            //                     {t('lottery.inDebt')}:
                                            //                 </Text>
                                            //                 <Text className="text-md font-medium text-typography-900">
                                            //                     {new Intl.NumberFormat('de-DE').format(income.amount ?? 0)}
                                            //                 </Text>
                                            //             </HStack>

                                            //         </Box>
                                            //     );
                                            // }
                                        })}
                                    </VStack>
                                </ScrollView>
                        )}
                    />
                </Tab.Navigator>
                <Button
                    className="m-3  bg-blue-600"
                    size="md"
                    variant="solid"
                    onPress={onSubmit}
                    disabled={isLoading}
                >
                    {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                </Button>

            </VStack>
            <Actionsheet isOpen={showActionSheet} onClose={handleClose}>
                <ActionsheetContent className="w-full ios:pb-20 android:pb-10" style={{ maxHeight: '90%', borderRadius: 12 }}>
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <Box className="md:hidden w-full">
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
                                <Text className="text-slate-900 bold" size="xl">{t('lottery.incomeExpenditure')}</Text>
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
                        {
                            incomes.map((income, index) => (
                                <VStack key={index} className="py-5">
                                    {
                                        income.incomeExpenditure ? <HStack className="justify-between items-center">
                                            <HStack className="flex-1 gap-2">
                                                <Text>{!income.incomeExpenditure?.displayOrder ? '' : income.incomeExpenditure?.displayOrder.toString()}.
                                                </Text>
                                                <Text>{income.incomeExpenditure?.content ?? ''}
                                                </Text>
                                            </HStack>
                                            <CurrencyInput className="w-[50%]" value={income.amount ?? 0} onChange={(value) => {
                                                income.amount = value;
                                                onAmountChange();
                                            }} />
                                        </HStack> : null
                                    }

                                </VStack>

                            ))
                        }
                    </ScrollView>

                    <Button
                        className="w-full mx-3 mt-4 bg-blue-600"
                        size="md"
                        variant="solid"
                        onPress={handleSaveCheckBox}
                    >
                        <ButtonText>{t('lottery.done2')}</ButtonText>
                    </Button>
                </ActionsheetContent>
            </Actionsheet>
            <Actionsheet isOpen={showActionSheetExpense} onClose={handleClose}>
                <ActionsheetContent className="w-full ios:pb-20 android:pb-10" style={{ maxHeight: '90%', borderRadius: 12 }}>
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <Box className="md:hidden w-full">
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
                                <Text className="text-slate-900 bold" size="xl">{t('lottery.incomeExpenditure')}</Text>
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
                        {
                            expenditures.map((expenditure, index) => (
                                <VStack key={index} className="py-5">
                                    {
                                        expenditure.incomeExpenditure ? <HStack className="justify-between items-center">
                                            <HStack className="flex-1 gap-2">
                                                <Text>{index + 1}.
                                                </Text>
                                                <Text>{expenditure.incomeExpenditure?.content ?? ''}
                                                </Text>
                                            </HStack>
                                            <CurrencyInput className="flex-1" value={expenditure.amount ?? 0} onChange={(value) => {
                                                expenditure.amount = value;
                                                onAmountChange();
                                            }} />
                                        </HStack> : null
                                    }
                                    {
                                        expenditure.totalIncomeExpenditureId === 'BONUS_PAYMENT' ? <HStack className="justify-between items-center">
                                            <HStack className="flex-1 gap-2">
                                                <Text>{index + 1}.
                                                </Text>
                                                <Text>{t('lottery.bonusPayment')}
                                                </Text>
                                            </HStack>
                                            <CurrencyInput className="flex-1" value={expenditure.amount ?? 0} onChange={(value) => {
                                                expenditure.amount = value;
                                                onAmountChange();
                                            }} />
                                        </HStack> : null
                                    }
                                </VStack>

                            ))
                        }
                    </ScrollView>

                    <Button
                        className="w-full mx-3 mt-4 bg-blue-600"
                        size="md"
                        variant="solid"
                        onPress={() => setShowActionSheetExpense(false)}
                    >
                        <ButtonText>{t('lottery.done2')}</ButtonText>
                    </Button>
                </ActionsheetContent>
            </Actionsheet>
            <CalendarPicker visible={isCalendarVisible} onClose={function (): void {
                setCalendarVisible(false)
            }} onDateSelect={function (date: string): void {
                setValue('paymentOrderDate', date)
                createReq.paymentOrderDate = date;
                console.log(createReq.paymentOrderDate);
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
export { CreatePaymentOrderScreen };
