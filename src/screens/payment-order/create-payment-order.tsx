import {
    Actionsheet,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    Box,
    Button,
    ButtonText,

    Checkbox,
    CheckboxGroup,
    CheckboxIcon,
    CheckboxIndicator,
    CheckboxLabel,
    CheckIcon,
    ChevronDownIcon,
    ChevronLeftIcon,
    Divider,
    FormControl,
    FormControlLabel,
    FormControlLabelText,
    Heading,
    HStack,
    Icon,
    Input,
    InputField,
    MenuItemLabel,
    Pressable,
    ScrollView,
    Select,
    SelectBackdrop,
    SelectContent,
    SelectInput,
    SelectPortal,
    SelectTrigger,
    Text,
    Textarea,
    TextareaInput,
    View,
    VStack
} from "../../components/ui";

import { zodResolver } from "@hookform/resolvers/zod";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ActivityIndicator, Keyboard, KeyboardAvoidingView } from "react-native";
import { z } from "zod";
import MobileHeader from "../../components/ui/header/header";

import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import CalendarPicker from "../../components/system/calendar/calendar";
import CurrencyInput from "../../components/system/curency-input/curency-input";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import { AgencyMemberRes } from "../../hooks/domain/agency/types";
import { useAgency } from "../../hooks/domain/agency/use-agency";
import { CmSelectType } from "../../hooks/domain/common-code/types";
import { PaymentOrderCreateReq, PaymentOrderDetailRes, PaymentOrderRes } from "../../hooks/domain/paymen-order/types";
import { usePaymentOrder } from "../../hooks/domain/paymen-order/use-payment-order";
import { useTicketRewardOrder } from "../../hooks/domain/ticket-reward-order/use-ticket-reward-order";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";

import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomSegmentedControl";
import { Footer } from "@expo/html-elements";
import { TicketRewardedOrderRes } from "@/src/hooks/domain/ticket-reward-order/types";
import moment from "moment";
import { toDotNumberUnit } from "@/src/common/util/util";
import { sumBy } from "lodash";
import { Platform } from "react-native";
import { RotatingLogoLoading } from "../../components/ui/rotating-logo-loading/rotating-logo-loading";

const CreatePaymentOrderScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketRewardOrderScreen> }) => {
    const [tabIndex, setTabIndex] = React.useState(0);
    const action = route.params.action;
    const customerCreateSchema = z.object({
        paymentOrderId: z.string(),//MA BANG KE
        paymentOrderDate: z.string().min(1, t("lottery.required"),),//NGAY BANG KE
        ticketRewardOrder: z.array(z.string()),//MA BANG KE THUONG
        address: z.string(),
        businessAgencyId: z.string(),
        businessAgencyMemberId: z.string(),
        customerType: z.string().min(1, t("lottery.required")),
        authorizedOfficer: z.string(),
    });
    let [createReq, setCreateReq] = useState<PaymentOrderRes>({
        paymentOrderId: '',
        paymentOrderDate: new Date().toISOString(),
        ticketRewardedOrderIds: null,
        statusId: 'PAYMENT_ORDER_STATUS_NEW',
        statusName: null,
        customerTypeId: 'AGENCY',
        customerTypeName: 'Đại lý',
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

    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [customerType, setCustomerType] = useState('AGENCY');
    const [selectedData, setSelectedData] = useState<TicketRewardedOrderRes[] | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);
    const { useUpdatePaymentMutation,
        useCreatePaymentMutation, usePaymentOrderByIdQuery } = usePaymentOrder();
    const { mutateAsync: create } = useCreatePaymentMutation();
    const { mutateAsync: update } = useUpdatePaymentMutation();
    const { data: res, isSuccess: isDetailSuccess } =
        action === Actions.Edit ? usePaymentOrderByIdQuery(route.params?.id!) : { data: null, };
    const incomeTotalIds = [
        'INFLOW_LOTTERY_PRICE',
        'INFLOW_AUTHORITY_PAY_TAX',
        'INFLOW_IRREGULAR_TAX',
        'INFLOW_UNUSUAL_PRICE',
        'INFLOW_OTHER_DEBT',
        'INFLOW_OTHER',
        'TOTAL_INCOME',
        'RECEIVABLE',
        'ACTUAL_CASH_RECEIVE',
        'BANK_TRANSFERRED',
        'REMAINING_DEBT',
    ];
    const expenditureTotalIds = [
        'BONUS_PAYMENT',
        'OUTFLOW_AUTHORITY_PAY',
        'OUTFLOW_OTHER_1',
        'OUTFLOW_OTHER_2',
        'TOTAL_EXPENDITURE',
        'PAYABLE',
        'ACTUAL_CASH_PAY',
        'BANK_TRANSFER_REQUEST_ODER',
    ];
    const sortOrderIncome = [
        "INFLOW_LOTTERY_PRICE",
        "INFLOW_AUTHORITY_PAY_TAX",
        "INFLOW_IRREGULAR_TAX",
        "INFLOW_UNUSUAL_PRICE",
        "INFLOW_OTHER_DEBT",
        "INFLOW_OTHER",
        'TOTAL_INCOME',
        'RECEIVABLE',
        'ACTUAL_CASH_RECEIVE',
        'BANK_TRANSFERRED',
        'REMAINING_DEBT'
    ];

    const sortOrderExpenditures = [
        'BONUS_PAYMENT',
        "OUTFLOW_AUTHORITY_PAY",
        "OUTFLOW_OTHER_1",
        "OUTFLOW_OTHER_2",
        'TOTAL_EXPENDITURE',
        'PAYABLE',
        'ACTUAL_CASH_PAY',
        'BANK_TRANSFER_REQUEST_ODER'
    ];
    const shouldFetchData = action === Actions.New;
    // const { data: incomeRes, isLoading: isIncomeLoading, isSuccess: isIncomeSuccess } =
    //     useIncomeByTypeQuery(
    //         { textSearch: '', typeId: 'INCOME' },
    //         { enabled: shouldFetchData } // Chỉ thực thi khi `shouldFetchData` là `true`
    //     );
    // const { data: expenditureRes, isLoading: isExpenditureLoading, isSuccess: isExpenditureSuccess } =
    //     useExpenditureByTypeQuery(
    //         { textSearch: '', typeId: 'EXPENDITURE' },
    //         { enabled: shouldFetchData }
    //     );
    const { useGetAllAgencyQuery } = useAgency();
    const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading, isError: isAgencyError } = useGetAllAgencyQuery({ isUsed: true });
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
            totalIncomeExpenditureId: 'OUTFLOW_AUTHORITY_PAY',
            incomeExpenditure: null,
            content: null
        },
        {
            paymentOrderDetailId: '',
            paymentOrderId: '',
            incomeExpenditureId: null,
            amount: null,
            totalIncomeExpenditureId: 'OUTFLOW_OTHER_1',
            incomeExpenditure: null,
            content: null
        },
        {
            paymentOrderDetailId: '',
            paymentOrderId: '',
            incomeExpenditureId: null,
            amount: null,
            totalIncomeExpenditureId: 'OUTFLOW_OTHER_2',
            incomeExpenditure: null,
            content: null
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
        //
        {
            paymentOrderDetailId: '',
            paymentOrderId: '',
            incomeExpenditureId: null,
            amount: null,
            totalIncomeExpenditureId: 'INFLOW_LOTTERY_PRICE',
            incomeExpenditure: null,
            content: null
        },
        {
            paymentOrderDetailId: '',
            paymentOrderId: '',
            incomeExpenditureId: null,
            amount: null,
            totalIncomeExpenditureId: 'INFLOW_AUTHORITY_PAY_TAX',
            incomeExpenditure: null,
            content: null
        },
        {
            paymentOrderDetailId: '',
            paymentOrderId: '',
            incomeExpenditureId: null,
            amount: null,
            totalIncomeExpenditureId: 'INFLOW_IRREGULAR_TAX',
            incomeExpenditure: null,
            content: null
        },
        {
            paymentOrderDetailId: '',
            paymentOrderId: '',
            incomeExpenditureId: null,
            amount: null,
            totalIncomeExpenditureId: 'INFLOW_UNUSUAL_PRICE',
            incomeExpenditure: null,
            content: null
        },
        {
            paymentOrderDetailId: '',
            paymentOrderId: '',
            incomeExpenditureId: null,
            amount: null,
            totalIncomeExpenditureId: 'INFLOW_OTHER_DEBT',
            incomeExpenditure: null,
            content: null
        },
        {
            paymentOrderDetailId: '',
            paymentOrderId: '',
            incomeExpenditureId: null,
            amount: null,
            totalIncomeExpenditureId: 'INFLOW_OTHER',
            incomeExpenditure: null,
            content: ''
        },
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
            customerType: 'Đại lý'
        },
    });
    type LoginSchemaType = z.infer<typeof customerCreateSchema>;
    const [memberAgency, setMemberAgency] = useState<AgencyMemberRes[]>([]);
    const [customerId, setCustomerId] = useState<string | null>(null);
    const { useGetAllTicketRewardOrderQuery } = useTicketRewardOrder();
    const { data: ticketRewardOrders, error, isLoading: isTicketRewardOrderLoading, isError, refetch } = useGetAllTicketRewardOrderQuery({
        isUsed: true,
        statusId: 'TICKET_REWARD_ORDER_STATUS_APPROVED',
        customerId: customerId,
    });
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
                if (error == "message.paymentOrderIdExisted") {
                    setIsDialogOpenError(true);

                }
                setIsLoading(false);
            }
        }
        if (action == Actions.Edit && createReq.paymentOrderId != null) {
            try {
                // var res = mapPaymentOrderDetailResToUpdateReq([...incomes, ...expenditures]);
                createReq.paymentOrderDetails = [...incomes, ...expenditures]


                //     .map((detail) => ({
                //     ...detail,
                //     paymentOrderId: updateReq.paymentOrderId || createReq.paymentOrderId,
                //     paymentOrderDetailId: detail.paymentOrderDetailId,
                // }));


                await update({ id: createReq.paymentOrderId, req: createReq });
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

    const handleKeyPress = () => {
        Keyboard.dismiss();
        handleSubmit(onSubmit)();
    };
    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        navigation.goBack();
    }
    // useEffect(() => {
    //     if (isIncomeSuccess && incomeRes && action == Actions.New) {
    //         const newItems = incomeRes.map(item => ({
    //             paymentOrderDetailId: '',
    //             paymentOrderId: '',
    //             paymentOrder: null,
    //             incomeExpenditureId: item.incomeExpenditureId,
    //             incomeExpenditure: item,
    //             amount: null,
    //             totalIncomeExpenditureId: null
    //         }));

    //         var data = [
    //             ...newItems.sort((a, b) => Number(a.incomeExpenditure.displayOrder) - Number(b.incomeExpenditure.displayOrder)),
    //             ...incomes
    //         ];
    //         console.log(data);

    //         setIncomes(data);

    //     }
    // }, [isIncomeSuccess, incomeRes]);
    // useEffect(() => {
    //     if (isExpenditureSuccess && expenditureRes && action == Actions.New) {
    //         const newItems = expenditureRes.map(item => ({
    //             paymentOrderDetailId: '',
    //             paymentOrderId: '',
    //             paymentOrder: null,
    //             incomeExpenditureId: item.incomeExpenditureId,
    //             incomeExpenditure: item,
    //             amount: null,
    //             totalIncomeExpenditureId: null
    //         }));

    //         var data = [
    //             ...newItems.sort((a, b) => Number(a.incomeExpenditure.displayOrder) - Number(b.incomeExpenditure.displayOrder)),
    //             ...expenditures
    //         ];
    //         setExpenditures(data);

    //     }
    // }, [isExpenditureSuccess, expenditureRes]);

    useEffect(() => {
        if (res && isDetailSuccess && action == Actions.Edit) {
            setCreateReq(res);
            setSelectedData(ticketRewardOrders?.filter(e => res?.ticketRewardedOrderIds?.includes(e.ticketRewardedOrderId)));
            reset({
                paymentOrderId: res?.paymentOrderId || '',
                paymentOrderDate: res?.paymentOrderDate || new Date().toISOString(),
                ticketRewardOrder: Array.isArray(res?.ticketRewardedOrderIds) ? res?.ticketRewardedOrderIds : [],
                address: res?.customerAddress || '',
                businessAgencyId: res?.businessAgencyName || '',
                businessAgencyMemberId: res?.businessAgencyMemberName ?? '',
                customerType: res.customerTypeName || '',
                authorizedOfficer: res.businessAgencyMemberName || ''

            });
            createReq.businessAgencyId = res.businessAgencyId;
            setCustomerId(res.businessAgencyId)
            setCustomerType(res.customerTypeId);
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
            //  console.log('haha', computedIncomes);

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
            // console.log('hihi', computedExpenditures);
        }
    }, [isDetailSuccess]);
    useEffect(() => {
        onChooseAgency();

    }, [isDetailSuccess, isGetAllAgencySuccess])
    const onTicketRewardedOrderChange = (selectedData: TicketRewardedOrderRes[]) => {
        const ticketRewardedOrderAmount = sumBy(selectedData, e => e?.totalAmount);
        // const ticketRewardedOrder = ticketRewardOrders!.find(
        //     e => e.ticketRewardedOrderId === ticketRewardedOrderId
        // );
        // const ticketRewardedOrderAmount = ticketRewardedOrder?.totalAmount;
        const tax = selectedData?.reduce((totalTax, ticketRewardedOrder) => {
            const orderTax = ticketRewardedOrder.ticketRewardedOrderDetails.reduce(
                (tax, value) => {
                    if (value.prizePrice > 10000000) {
                        const amount =
                            (value.ticketQuantity || 0) *
                            (value.prizePrice - 10000000 || 0);
                        tax += amount * 0.1; // 10% of the amount above 10M
                    }
                    return tax;
                },
                0
            );
            return totalTax + orderTax;
        }, 0);
        const updatedIncomes = [...incomes];
        const updatedExpenditures = [...expenditures];

        if (ticketRewardedOrderAmount) {
            const bonusPayment = updatedExpenditures.find(
                (e) => e.totalIncomeExpenditureId === 'BONUS_PAYMENT'
            );
            if (bonusPayment) {
                bonusPayment.amount = ticketRewardedOrderAmount;
            }
            const inflowIrregularTax =
                updatedIncomes.find(
                    (e) => e.totalIncomeExpenditureId === 'INFLOW_IRREGULAR_TAX'
                )
            if (inflowIrregularTax) {
                inflowIrregularTax.amount = tax;
            }
        } else {
            updatedExpenditures.find(
                (e) => e.totalIncomeExpenditureId === 'BONUS_PAYMENT'
            )!.amount = null;
            updatedIncomes.find(
                (e) => e.totalIncomeExpenditureId === 'INFLOW_IRREGULAR_TAX'
            )!.amount = null;
        }
        setIncomes(updatedIncomes);
        setExpenditures(updatedExpenditures);
        // if (ticketRewardedOrder) {
        //     createReq.customerTypeId = ticketRewardedOrder.customerTypeId;
        //     createReq.businessAgencyId = ticketRewardedOrder.businessAgencyId;
        //     createReq.businessAgencyMemberId = ticketRewardedOrder.businessAgencyMemberId;
        //     setValue('businessAgencyId', ticketRewardedOrder.businessAgencyName ?? '');
        //     setValue('address', ticketRewardedOrder.businessAgencyAddress ?? '');

        //     onAmountChange();
        // } else {
        //     createReq.customerTypeId = '';
        //     createReq.businessAgencyId = null;
        //     createReq.businessAgencyMemberId = null;

        // }
        onAmountChange();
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
            setMemberAgency([...selectedAgency.members]);
            setValue('address', selectedAgency?.address ?? '')
        }
    }

    // const onAmountChangeBank = () => {
    //     const totalExpenditureAmount = expenditures
    //         .filter(detail => detail.incomeExpenditureId !== null)
    //         .reduce((sum, detail) => sum + (detail.amount ?? 0), 0) +
    //         (expenditures.find(detail => detail.totalIncomeExpenditureId === 'BONUS_PAYMENT')?.amount || 0);

    //     const actualCashPayDetail = expenditures.find(detail => detail.totalIncomeExpenditureId === 'ACTUAL_CASH_PAY');

    //     const updatedExpenditures = expenditures.map(detail => {
    //         if (detail.totalIncomeExpenditureId === 'BANK_TRANSFER_REQUEST_ODER') {
    //             const newAmount =
    //                 totalExpenditureAmount &&
    //                     actualCashPayDetail?.amount &&
    //                     totalExpenditureAmount - actualCashPayDetail.amount > -1
    //                     ? totalExpenditureAmount - actualCashPayDetail.amount
    //                     : 0;

    //             return {
    //                 ...detail,
    //                 amount: newAmount, // Update the amount for BANK_TRANSFER_REQUEST_ODER
    //             };
    //         }
    //         return detail; // Keep other details unchanged
    //     });

    //     setExpenditures(updatedExpenditures); // Update the state
    // };
    const onAmountChangeBank = () => {
        var updateExpenditures = [...expenditures]
        const payable = updateExpenditures.find(
            (detail) => detail.totalIncomeExpenditureId === 'PAYABLE'
        )?.amount;
        const actualCashPayDetail = updateExpenditures.find(
            (detail) => detail.totalIncomeExpenditureId === 'ACTUAL_CASH_PAY'
        );
        // Find the necessary items for the BANK_TRANSFER_REQUEST_ODER calculation

        if (
            payable &&
            actualCashPayDetail?.amount &&
            payable - actualCashPayDetail.amount > -1
        ) {
            updateExpenditures.find(
                (detail) =>
                    detail.totalIncomeExpenditureId ===
                    'BANK_TRANSFER_REQUEST_ODER'
            )!.amount = payable - actualCashPayDetail.amount;
        } else {
            updateExpenditures.find(
                (detail) =>
                    detail.totalIncomeExpenditureId ===
                    'BANK_TRANSFER_REQUEST_ODER'
            )!.amount = 0;
        }
        setExpenditures(updateExpenditures)
    }
    const onAmountChange = () => {
        const totalIncomeAmount = incomes
            .filter(detail =>
                detail.totalIncomeExpenditureId === 'INFLOW_LOTTERY_PRICE' ||
                detail.totalIncomeExpenditureId === 'INFLOW_AUTHORITY_PAY_TAX' ||
                detail.totalIncomeExpenditureId === 'INFLOW_IRREGULAR_TAX' ||
                detail.totalIncomeExpenditureId === 'INFLOW_UNUSUAL_PRICE' ||
                detail.totalIncomeExpenditureId === 'INFLOW_OTHER_DEBT' ||
                detail.totalIncomeExpenditureId === 'INFLOW_OTHER'
            )
            .reduce((sum, detail) => sum + (detail.amount ?? 0), 0);
        const updatedIncomes = [...incomes];

        // Update TOTAL_INCOME
        const totalIncomeDetail = updatedIncomes.find(
            (detail) => detail.totalIncomeExpenditureId === 'TOTAL_INCOME'
        );
        if (totalIncomeDetail) {
            totalIncomeDetail.amount = totalIncomeAmount || null;
        }

        // Update RECEIVABLE and REMAINING_DEBT
        const receivableDetail = updatedIncomes.find(
            (detail) => detail.totalIncomeExpenditureId === 'RECEIVABLE'
        );
        const actualCashReceiveDetail = updatedIncomes.find(
            (detail) => detail.totalIncomeExpenditureId === 'ACTUAL_CASH_RECEIVE'
        );
        const bankTransferredDetail = updatedIncomes.find(
            (detail) => detail.totalIncomeExpenditureId === 'BANK_TRANSFERRED'
        );
        const remainingDebtDetail = updatedIncomes.find(
            (detail) => detail.totalIncomeExpenditureId === 'REMAINING_DEBT'
        );

        if (receivableDetail) {
            if (totalIncomeAmount > 0) {
                receivableDetail.amount = totalIncomeAmount;
            } else {
                receivableDetail.amount = null;
            }

            const remainingDebtAmount =
                (receivableDetail.amount ?? 0) -
                ((actualCashReceiveDetail?.amount ?? 0) + (bankTransferredDetail?.amount ?? 0));

            if (remainingDebtDetail) {
                remainingDebtDetail.amount = remainingDebtAmount > 0 ? remainingDebtAmount : null;
            }
        }

        // Update incomes state
        setIncomes(updatedIncomes);

        setExpenditures((prevExpenditures) => {
            const updatedExpenditures = [...prevExpenditures];

            const totalExpenditureAmount = updatedExpenditures
                .filter(detail => detail.totalIncomeExpenditureId === 'BONUS_PAYMENT' ||
                    detail.totalIncomeExpenditureId === 'OUTFLOW_AUTHORITY_PAY' ||
                    detail.totalIncomeExpenditureId === 'OUTFLOW_OTHER_1' ||
                    detail.totalIncomeExpenditureId === 'OUTFLOW_OTHER_2'
                )
                .reduce((sum, detail) => sum + (detail.amount ?? 0), 0);


            // Find the necessary items for the RECEIVABLE calculation
            if (
                totalIncomeAmount &&
                totalExpenditureAmount &&
                totalIncomeAmount - totalExpenditureAmount > 0
            ) {
                setIncomes(preIncomes =>
                    preIncomes.map(e => ({
                        ...e,
                        amount: e.totalIncomeExpenditureId === 'RECEIVABLE'
                            ? totalIncomeAmount - totalExpenditureAmount
                            : e.amount,
                    }))
                );

            } else {
                setIncomes(preIncomes =>
                    preIncomes.map(e => ({
                        ...e,
                        amount: e.totalIncomeExpenditureId === 'RECEIVABLE'
                            ? null
                            : e.amount,
                    }))
                );
            }
            if (totalExpenditureAmount == null) {
                updatedExpenditures.find(
                    (detail) =>
                        detail.totalIncomeExpenditureId === 'TOTAL_EXPENDITURE'
                )!.amount = 0;
            } else {
                updatedExpenditures.find(
                    (detail) =>
                        detail.totalIncomeExpenditureId === 'TOTAL_EXPENDITURE'
                )!.amount = totalExpenditureAmount;
            }
            var payable
            if (
                // totalIncomeAmount &&
                // totalExpenditureAmount &&
                totalIncomeAmount - totalExpenditureAmount < 0
            ) {
                updatedExpenditures.find(
                    (detail) => detail.totalIncomeExpenditureId === 'PAYABLE'
                )!.amount = (totalIncomeAmount - totalExpenditureAmount) * -1;
                payable = (totalIncomeAmount - totalExpenditureAmount) * -1;
            } else {
                updatedExpenditures.find(
                    (detail) => detail.totalIncomeExpenditureId === 'PAYABLE'
                )!.amount = null;
                payable = null;
            }
            const bankTransferredDetailExpenditure = updatedExpenditures.find(detail => detail.totalIncomeExpenditureId === 'BANK_TRANSFER_REQUEST_ODER');
            // const payable = updatedExpenditures.find(
            //     (detail) => detail.totalIncomeExpenditureId === 'PAYABLE'
            // )!.amount!;

            if (
                payable &&
                // bankTransferredDetailExpenditure?.amount &&
                payable - bankTransferredDetailExpenditure.amount > -1
            ) {
                updatedExpenditures.find(
                    (detail) =>
                        detail.totalIncomeExpenditureId === 'ACTUAL_CASH_PAY'
                )!.amount = payable - bankTransferredDetailExpenditure.amount;
            } else {
                updatedExpenditures.find(
                    (detail) =>
                        detail.totalIncomeExpenditureId === 'ACTUAL_CASH_PAY'
                )!.amount = 0;
            }

            const actualCashPayDetail = updatedExpenditures.find(detail => detail.totalIncomeExpenditureId === 'ACTUAL_CASH_PAY');
            if (
                payable &&
                actualCashPayDetail?.amount &&
                payable - actualCashPayDetail.amount > -1
            ) {
                updatedExpenditures.find(
                    (detail) =>
                        detail.totalIncomeExpenditureId ===
                        'BANK_TRANSFER_REQUEST_ODER'
                )!.amount = payable - actualCashPayDetail.amount;
            } else {
                updatedExpenditures.find(
                    (detail) =>
                        detail.totalIncomeExpenditureId ===
                        'BANK_TRANSFER_REQUEST_ODER'
                )!.amount = 0;
            }

            return updatedExpenditures;
        });
    };
    const onAmountChange2 = () => {
        const updatedIncomes = [...incomes];
        const updatedExpenditures = [...expenditures];

        const getAmount = (list, id) =>
            list.find((detail) => detail.totalIncomeExpenditureId === id)?.amount || 0;

        const setAmount = (list, id, value) => {
            const detail = list.find((item) => item.totalIncomeExpenditureId === id);
            if (detail) detail.amount = value ?? null;
        };
        const totalIncomeAmount =
            getAmount(updatedIncomes, 'INFLOW_LOTTERY_PRICE') +
            getAmount(updatedIncomes, 'INFLOW_AUTHORITY_PAY_TAX') +
            getAmount(updatedIncomes, 'INFLOW_IRREGULAR_TAX') +
            getAmount(updatedIncomes, 'INFLOW_UNUSUAL_PRICE') +
            getAmount(updatedIncomes, 'INFLOW_OTHER_DEBT') +
            getAmount(updatedIncomes, 'INFLOW_OTHER');
        setAmount(updatedIncomes, 'TOTAL_INCOME', totalIncomeAmount);
        // Tính tổng chi phí
        const totalExpenditureAmount =
            getAmount(updatedIncomes, 'BONUS_PAYMENT') +
            getAmount(updatedIncomes, 'OUTFLOW_AUTHORITY_PAY') +
            getAmount(updatedIncomes, 'OUTFLOW_OTHER_1') +
            getAmount(updatedIncomes, 'OUTFLOW_OTHER_2');
        setAmount(updatedIncomes, 'TOTAL_EXPENDITURE', totalExpenditureAmount);

        // Tính số phải thu
        const receivableAmount =
            totalIncomeAmount > totalExpenditureAmount
                ? totalIncomeAmount - totalExpenditureAmount
                : null;
        setAmount(updatedIncomes, 'RECEIVABLE', receivableAmount);

        // Tính số phải trả
        const payableAmount =
            totalIncomeAmount < totalExpenditureAmount
                ? totalExpenditureAmount - totalIncomeAmount
                : null;
        setAmount(updatedIncomes, 'PAYABLE', payableAmount);

        // Tính tiền mặt thực trả
        const bankTransferRequest = getAmount(updatedIncomes, 'BANK_TRANSFER_REQUEST_ODER');
        var actualCashPay = getAmount(updatedIncomes, 'ACTUAL_CASH_PAY');
        if (payableAmount === null || payableAmount === 0) {
            setAmount(updatedIncomes, 'ACTUAL_CASH_PAY', 0);
            setAmount(updatedIncomes, 'BANK_TRANSFER_REQUEST_ODER', 0);
        } else if (bankTransferRequest === 0 || bankTransferRequest === null) {
            setAmount(updatedIncomes, 'ACTUAL_CASH_PAY', payableAmount);
        } else {
            actualCashPay =
                payableAmount && bankTransferRequest
                    ? Math.max(payableAmount - bankTransferRequest, 0)
                    : null;
            setAmount(updatedIncomes, 'ACTUAL_CASH_PAY', actualCashPay);
        }

        // Tính nợ còn lại
        const receivable = getAmount(updatedIncomes, 'RECEIVABLE');
        const actualCashReceive = getAmount(updatedIncomes, 'ACTUAL_CASH_RECEIVE');
        const bankTransferred = getAmount(updatedIncomes, 'BANK_TRANSFERRED');
        const remainingDebt = receivable - (actualCashReceive + bankTransferred);
        if (receivable === 0 || receivable === null) {
            setAmount(updatedIncomes, 'REMAINING_DEBT', 0);
        } else {
            setAmount(updatedIncomes, 'REMAINING_DEBT', remainingDebt);
        }
        setIncomes(updatedIncomes);
        setIncomes(updatedExpenditures);
        console.log(updatedIncomes, updatedExpenditures);

    };
    const TicketRewardOrders = ({ originData }: { originData?: TicketRewardedOrderRes[] }) => {
        const [value, setValue] = useState<string[]>(selectedData?.map(e => e.ticketRewardedOrderId) || []);
        const [data, setData] = useState<TicketRewardedOrderRes[]>(originData || []);
        const [searchTerm, setSearchTerm] = useState<string>('');
        // const [isSelectOpen, setIsSelectOpen] = useState(true);
        useEffect(() => {
            if (originData)
                setData(originData);
        }, [originData]);
        useEffect(() => {
            setData(originData?.filter((item) => item.ticketRewardedOrderId?.toLowerCase().includes(searchTerm.toLowerCase())));
        }, [searchTerm]);
        const handleConfirm = () => {
            createReq.ticketRewardedOrderIds = value;
            setSelectedData(data?.filter(e => value.includes(e.ticketRewardedOrderId || '')));
            onTicketRewardedOrderChange(data?.filter(e => value.includes(e.ticketRewardedOrderId || '')));
        }
        const handleCancel = () => {
            setValue(selectedData?.map((e) => e.ticketRewardedOrderId) || []);
        }
        return (
            <Select selectedValue={selectedData?.map((e) => e.ticketRewardedOrderId).join(', ')} className="w-full" onClose={() => { handleCancel() }}
            >
                <SelectTrigger className="w-full justify-between" variant="outline" size="md" >
                    <SelectInput placeholder={t('')} />
                    <Icon className="mr-3" as={ChevronDownIcon} size="md" />
                </SelectTrigger>

                {(<SelectPortal preventScroll={true}>
                    <SelectBackdrop />
                    <SelectContent className="max-h-[80%] min-h-[80%] overflow-y-auto text-black text-xl w-full">
                        <Input className='my-3 mx-3' variant="outline" size="md">
                            <InputField
                                size='md'
                                onChangeText={(text) => {
                                    setSearchTerm(text);
                                }}
                            />
                        </Input>
                        <CheckboxGroup
                            className="w-full"
                            value={value || []}
                            onChange={(keys) => {
                                setValue(keys);
                            }}
                        >
                            {data ? (<ScrollView className="max-h-[90%] min-h-[90%] ">
                                <View className="flex flex-1 ">
                                    {data?.map((option, index) => (
                                        <Box key={index} className="flex p-2 m-3 border rounded-md " >
                                            <Checkbox value={option.ticketRewardedOrderId}>
                                                <CheckboxIndicator>
                                                    <CheckboxIcon as={CheckIcon} />
                                                </CheckboxIndicator>
                                                <CheckboxLabel>{option.ticketRewardedOrderId}</CheckboxLabel>
                                                <VStack>
                                                    <HStack space="md">
                                                        <Text>{t('lottery.rewardOrderDate')}:</Text>
                                                        <Text>{option.ticketRewardedOrderDate ? moment(option.ticketRewardedOrderDate).format('DD/MM/YYYY') : '_'}</Text>
                                                    </HStack>
                                                    <HStack space="md">
                                                        <Text>{t('lottery.customer')}:</Text>
                                                        <Text>{option.customerName ? option.customerName : '_'}</Text>
                                                    </HStack>
                                                    <HStack space="md">
                                                        <Text>{t('lottery.intoMoney')}:</Text>
                                                        <Text>{option.totalAmount ? toDotNumberUnit(option.totalAmount) : '_'}</Text>
                                                    </HStack>
                                                </VStack>
                                            </Checkbox>

                                        </Box>)
                                    )}
                                </View>
                            </ScrollView>) : null}
                            <Box className="flex flex-row gap-2 border-t border border-slate-200">
                                {/* <Button className="flex-1 bg-slate-100" onPress={handleCancel}>
                                    <Text className="">
                                         {t('lottery.cancel')}
                                   </Text>
                                </Button> */}
                                <Button className="flex-1" onPress={handleConfirm}>
                                    <Text className="text-white">
                                        {t('lottery.confirm')}
                                    </Text>
                                </Button>
                            </Box>
                        </CheckboxGroup>
                    </SelectContent>
                </SelectPortal>
                )}
            </Select>
        )
    }
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1">
                <Box>
                    <MobileHeader title={t('lottery.paymentOrder')} />
                </Box>
                <CustomSegmentedControl
                    values={[t('lottery.detail'), t('lottery.incomeExpenditure')]}
                    selectedIndex={tabIndex}
                    onChange={setTabIndex}
                />
                {tabIndex == 0 && (
                    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
                        style={{ flex: 1 }}>
                        <VStack className="h-full w-full bg-background-0">
                            {isAgencyLoading ? <RotatingLogoLoading /> : (isError || isAgencyError) ? <Heading>Vui lòng kiểm tra kết nối</Heading> : (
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
                                            isReadOnly={true}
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
                                            isReadOnly={true}
                                            validationSchema={customerCreateSchema}
                                            isRequired={true}
                                            handleInPutPress={showCalendar}
                                            type="datepicker" />

                                        {/* <CmFormInput
                                        className="w-full ios:pb-20 android:pb-10"
                                        name="ticketRewardOrder"
                                        control={control}
                                        label="lottery.ticketRewardOrder"
                                        type="select"
                                        isReadOnly={isLoading}
                                        onInputChange={function (value: string): void {
                                            createReq.ticketRewardedOrderIds = value;
                                            onTicketRewardedOrderChange(value);

                                        }}
                                        validationSchema={customerCreateSchema}
                                        options={ticketRewardOrders?.map((e) => ({
                                            label: e.ticketRewardedOrderId ?? "",
                                            value: e.ticketRewardedOrderId ?? "",
                                        }))}
                                        errors={errors}
                                    /> */}
                                        <VStack>
                                            <Text className="font-medium text-typography-900 text-lg">{t('lottery.listOfWinningTickets')}</Text>
                                            <TicketRewardOrders originData={ticketRewardOrders}></TicketRewardOrders>
                                        </VStack>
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
                                                    setValue('authorizedOfficer', '');
                                                    createReq.businessAgencyId = null;
                                                    createReq.businessAgencyId = null;
                                                    setValue('address', '');
                                                } else {
                                                    createReq.customerAddress = null;
                                                    createReq.customerName = null;
                                                    createReq.citizenIdNumber = null;
                                                    setValue('address', '');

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
                                                        setCustomerId(value);
                                                        setValue('ticketRewardOrder', []);
                                                        onChooseAgency();
                                                    }}
                                                    validationSchema={customerCreateSchema}
                                                    options={agencies?.map((e) => ({
                                                        label: `[${e.businessAgencyId}] ${e.name}`,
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
                                                <FormControl isReadOnly={isLoading} size="md">
                                                    <FormControlLabel>
                                                        <FormControlLabelText>{t('lottery.fullName')}</FormControlLabelText>
                                                    </FormControlLabel>
                                                    <Input variant="outline" size="md" >
                                                        <InputField className='text-black text-xl'
                                                            defaultValue={createReq.customerName ?? ''}
                                                            onChangeText={(value) => {
                                                                createReq.customerName = value;
                                                            }}
                                                        />
                                                    </Input>
                                                </FormControl>
                                                <FormControl isReadOnly={isLoading} size="md">
                                                    <FormControlLabel>
                                                        <FormControlLabelText>{t('lottery.identityNumber')}</FormControlLabelText>
                                                    </FormControlLabel>
                                                    <Input variant="outline" size="md" >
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
                                            isReadOnly={true}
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
                    </KeyboardAvoidingView>
                )}
                {tabIndex == 1 && (
                    isAgencyLoading ? <ActivityIndicator className="items-center" size="small" /> :
                        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
                            style={{ flex: 1 }}>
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
                                            <ButtonText>{t('lottery.detail')}</ButtonText>
                                        </Button>
                                    </HStack>
                                    <Divider />
                                    {incomes.map((income, index) => {
                                        if (!income.incomeExpenditure && income.totalIncomeExpenditureId === 'TOTAL_INCOME') {
                                            return (
                                                <Box key={index} className="bg-gray-100 p-3">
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
                                                <Box key={index} className="bg-gray-100 p-3">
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
                                                <HStack key={index} className="justify-between flex flex-1">
                                                    <Text className="text-typography-900 font-bold">
                                                        {t('lottery.actuallyPayTM')}:
                                                    </Text>
                                                    <CurrencyInput className="w-[60%] items-end" value={income.amount ?? 0} onChange={(value) => {
                                                        income.amount = value;
                                                        onAmountChange();
                                                    }} />
                                                </HStack>
                                            );
                                        }
                                        if (!income.incomeExpenditure && income.totalIncomeExpenditureId === 'BANK_TRANSFERRED') {
                                            return (
                                                <HStack key={index} className="justify-between flex flex-1">
                                                    <Text className="text-typography-900 font-bold">
                                                        {t('lottery.transferred')}:
                                                    </Text>
                                                    <CurrencyInput className="w-[60%] items-end" value={income.amount ?? 0} onChange={(value) => {
                                                        income.amount = value;
                                                        onAmountChange();

                                                    }} />

                                                </HStack>
                                            );
                                        }
                                        if (!income.incomeExpenditure && income.totalIncomeExpenditureId === 'REMAINING_DEBT') {
                                            return (
                                                <Box key={index} className="bg-gray-100 p-3">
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
                                            <ButtonText>{t('lottery.detail')}</ButtonText>
                                        </Button>
                                    </HStack>
                                    <Divider />
                                    {expenditures.map((expenditure, index) => {
                                        if (expenditure.totalIncomeExpenditureId === 'TOTAL_EXPENDITURE') {
                                            return (
                                                <Box key={index} className="bg-gray-100 p-3">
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
                                                <Box key={index} className="bg-gray-100 p-3">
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
                                                    <CurrencyInput className="w-[60%] items-end" value={expenditure.amount ?? 0} onChange={(value) => {
                                                        expenditure.amount = value;
                                                        onAmountChangeBank();
                                                    }} />
                                                </HStack>
                                            );
                                        }
                                        if (expenditure.totalIncomeExpenditureId === 'BANK_TRANSFER_REQUEST_ODER') {
                                            console.log('amount', expenditure.amount);
                                            return (
                                                <HStack key={index} className="justify-between">
                                                    <Text className="text-typography-900 font-bold">
                                                        {t('lottery.makeTransferRequest')}:
                                                    </Text>
                                                    <CurrencyInput className="w-[60%] items-end" value={expenditure.amount ?? 10} onChange={(value) => {
                                                        expenditure.amount = value;
                                                        onAmountChange();
                                                    }} />
                                                </HStack>
                                            );
                                        }
                                    })}
                                </VStack>
                            </ScrollView>
                        </KeyboardAvoidingView>
                )}


            </VStack>
            <Footer className="pt-2 bg-white border-t border-border-300">
                <Button
                    className="m-3  bg-primary"
                    size="md"
                    variant="solid"
                    onPress={onSubmit}
                    disabled={isLoading}
                >
                    {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                </Button>
            </Footer>
            <Actionsheet isOpen={showActionSheet} onClose={handleClose}>
                <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={{ flex: 1 }}>
                    <ActionsheetContent className="w-full ios:pb-20 android:pb-10 h-screen-95 " >
                        <ActionsheetDragIndicatorWrapper>
                            <ActionsheetDragIndicator />
                        </ActionsheetDragIndicatorWrapper>
                        <Box className="w-full">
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

                            </HStack>
                        </Box>
                        <ScrollView className="w-full" scrollEnabled={true}>
                            {
                                incomes.map((income, index) => (
                                    <VStack key={index}>
                                        {
                                            income.totalIncomeExpenditureId === 'INFLOW_LOTTERY_PRICE' ? <HStack className="justify-between items-center py-5">
                                                <HStack className="flex-1 gap-2">
                                                    <Text>{t('lottery.collectTicketMoney')}
                                                    </Text>
                                                    <Text>{income.content}
                                                    </Text>
                                                </HStack>
                                                <CurrencyInput className="w-[50%]" value={income.amount ?? 0} onChange={(value) => {
                                                    income.amount = value;
                                                    onAmountChange();
                                                }} />
                                            </HStack> :
                                                income.totalIncomeExpenditureId === 'INFLOW_AUTHORITY_PAY_TAX' ? <HStack className="justify-between items-center py-5">
                                                    <HStack className="flex-1 gap-2">
                                                        <Text>{t('lottery.taxUQTT')}
                                                        </Text>
                                                        <Text>{income.content}
                                                        </Text>
                                                    </HStack>
                                                    <CurrencyInput className="w-[50%]" value={income.amount ?? 0} onChange={(value) => {
                                                        income.amount = value;
                                                        onAmountChange();
                                                    }} />
                                                </HStack> : income.totalIncomeExpenditureId === 'INFLOW_IRREGULAR_TAX' ? <HStack className="justify-between items-center py-5">
                                                    <HStack className="flex-1 gap-2">
                                                        <Text>{t('lottery.taxTNKTX')}
                                                        </Text>
                                                        <Text>{income.content}
                                                        </Text>
                                                    </HStack>
                                                    <CurrencyInput className="w-[50%]" value={income.amount ?? 0} onChange={(value) => {
                                                        income.amount = value;
                                                        onAmountChange();
                                                    }} />
                                                </HStack> : income.totalIncomeExpenditureId === 'INFLOW_UNUSUAL_PRICE' ? <HStack className="justify-between items-center py-5">
                                                    <HStack className="flex-1 gap-2">
                                                        <Text>{t('lottery.inflowUnusualPrice')}
                                                        </Text>
                                                        <Text>{income.content}
                                                        </Text>
                                                    </HStack>
                                                    <CurrencyInput className="w-[50%]" value={income.amount ?? 0} onChange={(value) => {
                                                        income.amount = value;
                                                        onAmountChange();
                                                    }} />
                                                </HStack> : income.totalIncomeExpenditureId === 'INFLOW_OTHER_DEBT' ? <HStack className="justify-between items-center py-5">
                                                    <HStack className="flex-1 gap-2">
                                                        <Text>{t('lottery.inflowOTherDept')}
                                                        </Text>
                                                        <Text>{income.content}
                                                        </Text>
                                                    </HStack>
                                                    <CurrencyInput className="w-[50%]" value={income.amount ?? 0} onChange={(value) => {
                                                        income.amount = value;
                                                        onAmountChange();
                                                    }} />
                                                </HStack> : income.totalIncomeExpenditureId === 'INFLOW_OTHER' ? <HStack className="justify-between items-center">
                                                    <HStack className="flex-1 gap-2">
                                                        <Text>{t('lottery.inflowOTher')}
                                                        </Text>
                                                        <Text>{income.content}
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
                            className="w-full mx-3 mt-4 "
                            size="md"
                            variant="solid"
                            onPress={handleSaveCheckBox}
                        >
                            <ButtonText>{t('lottery.done2')}</ButtonText>
                        </Button>
                    </ActionsheetContent>
                </KeyboardAvoidingView>
            </Actionsheet>
            <Actionsheet isOpen={showActionSheetExpense} onClose={handleClose}>
                <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={{ flex: 1 }}>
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
                                    <Text className="text-slate-900 bold" size="xl">{t('lottery.incomeExpenditure')}</Text>
                                </HStack>

                            </HStack>
                        </Box>
                        <ScrollView className="w-full" scrollEnabled={true}>
                            {
                                expenditures.map((expenditure, index) => (
                                    <VStack key={index} >
                                        {
                                            expenditure.totalIncomeExpenditureId == 'BONUS_PAYMENT' ? <HStack className="justify-between items-center py-5">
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
                                            </HStack> : expenditure.totalIncomeExpenditureId == 'OUTFLOW_AUTHORITY_PAY' ? <HStack className="justify-between items-center py-5">
                                                <HStack className="flex-1 gap-2">
                                                    <Text>{index + 1}.
                                                    </Text>
                                                    <Text>{t('lottery.expenseUQTT')}
                                                    </Text>
                                                </HStack>
                                                <CurrencyInput className="flex-1" value={expenditure.amount ?? 0} onChange={(value) => {
                                                    expenditure.amount = value;
                                                    onAmountChange();
                                                }} />
                                            </HStack> : expenditure.totalIncomeExpenditureId == 'OUTFLOW_OTHER_1' ? <HStack className="justify-between items-center py-5">
                                                <HStack className="flex-1 gap-2">
                                                    <Text>{index + 1}.
                                                    </Text>
                                                    <Text>{t('lottery.outflowOther1')}
                                                    </Text>
                                                </HStack>
                                                <CurrencyInput className="flex-1" value={expenditure.amount ?? 0} onChange={(value) => {
                                                    expenditure.amount = value;
                                                    onAmountChange();
                                                }} />
                                            </HStack> : expenditure.totalIncomeExpenditureId == 'OUTFLOW_OTHER_2' ? <HStack className="justify-between items-center py-5">
                                                <HStack className="flex-1 gap-2">
                                                    <Text>{index + 1}.
                                                    </Text>
                                                    <Text>{t('lottery.outflowOther2')}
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
                            className="w-full mx-3 mt-4 "
                            size="md"
                            variant="solid"
                            onPress={() => setShowActionSheetExpense(false)}
                        >
                            <ButtonText>{t('lottery.done2')}</ButtonText>
                        </Button>
                    </ActionsheetContent>
                </KeyboardAvoidingView>
            </Actionsheet>
            <CalendarPicker visible={isCalendarVisible} onClose={function (): void {
                setCalendarVisible(false)
            }} onDateSelect={function (date: string): void {
                setValue('paymentOrderDate', date)
                createReq.paymentOrderDate = date;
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

