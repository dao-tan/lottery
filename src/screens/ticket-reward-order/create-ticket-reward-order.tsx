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
    ActionsheetBackdrop,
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
import CurrencyInput from "../../components/system/curency-input/curency-input";
import { useTicketReward } from "../../hooks/domain/ticket-reward/use-ticket-reward";
import CmScannerQrCode from "../../components/system/scanner/scaner";
import SegmentedControl from "@react-native-segmented-control/segmented-control";
import Refresh from "../../components/ui/error/error";
import { Footer } from "@expo/html-elements";

const CreateTicketRewardOrderScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketRewardOrderScreen> }) => {
    const [tabIndex, setTabIndex] = React.useState(0);
    const action = route.params.action;
    const customerCreateSchema = z.object({
        ticketRewardedOrderId: z.string(),//MA BANG KE
        ticketRewardedOrderDate: z.string().min(1, t("lottery.required"),),//NGAY BANG KE
        // businessAgencyId: z.string().min(1, t("lottery.required"),),//KHACH HANG
        // businessAgencyMemberId: z.string().min(1, t("lottery.required"),),//Nguoi giao
        businessAgencyId: z.string(),
        businessAgencyMemberId: z.string(),
        ticketTypePriceId: z.string().min(1, t("lottery.required")),
        customerTypeId: z.string().min(1, t("lottery.required")),
        receivedById: z.string().min(1, t("lottery.required")),//NGUOI NHAN
        citizenCardIssuedDate: z.string(),
    });
    const [isScannerOpen, setScannerOpen] = useState(false); // State to toggle camera
    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [customer, setCustomer] = useState('');
    const [customerType, setCustomerType] = useState('AGENCY');
    const [receivedDepartmentName, setReceivedDepartmentName] = useState('');
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);
    const { useGetAllAgencyQuery } = useAgency();
    const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading, refetch: getAllAgency } = useGetAllAgencyQuery({ isUsed: true });
    const { useTicketTypeByIdQuery } = useTicketType();
    const { useGetAllUserQuery } = useUser();
    const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, refetch: getAllUser } = useGetAllUserQuery();
    const { data: ticketTypes, refetch: getTicketType } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');
    const [ticketRewardedOrderReq, setTicketRewardedOrderReq] = React.useState<TicketRewardedOrderReq>({
        ticketRewardedOrderId: null,
        ticketRewardedOrderDate: new Date().toISOString(),
        statusId: 'TICKET_REWARD_ORDER_STATUS_NEW',
        ticketTypePriceId: '',
        customerTypeId: 'CUSTOMER',
        businessAgencyId: null,
        businessAgencyMemberId: null,
        customerName: null,
        citizenIdNumber: null,
        customerAddress: null,
        receivedById: null,
        description: null,
        isUsed: true,
        requestId: null,
        totalAmount: 0,
        ticketRewardedOrderDetails: [],
        businessAgencyMemberName: '',
        citizenCardIssuedPlace: "Bộ công an"
    });
    const { control, handleSubmit, getValues, setValue, formState: { errors }, reset } = useForm<LoginSchemaType>({
        resolver: zodResolver(customerCreateSchema),
        defaultValues: {
            ticketRewardedOrderDate: new Date().toISOString(),
        },
    });
    const [ticketId, setTicketId] = useState<string | null>(null);
    const [url, setUrl] = useState<string | null>(null);
    type LoginSchemaType = z.infer<typeof customerCreateSchema>;
    const [selectedRewards, setSelectedRewards] = useState<TicketRewardedOrderDetailReq[]>([]);
    const [memberAgency, setMemberAgency] = useState<AgencyMemberRes[]>([]);
    const { useCheckAdvancedRewardByTicketIdQuery } = useTicketReward();
    const { data: ticketReward, refetch: checkTicketAdvanceReward, isLoading: isCheckTicketAdvanceRewardLoading, isSuccess: isCheckTicketAdvanceRewardSuccess } = useCheckAdvancedRewardByTicketIdQuery(
        { id: ticketId ?? '' }
    );
    const { useGetAllCustomerTypeQuery, useTickerRewardOrderUpdateMutation, useTickerRewardOrderCreateMutation, useGetAllTicketRewardOrderQuery, useTicketRewardOrderByIdQuery } = useTicketRewardOrder();
    const { data: customerTypes, isLoading: isCustomerTypeLoading, isError: isCustomerTypeError, isSuccess: isCustomerTypeSuccess, refetch: getAllCustomerType } = useGetAllCustomerTypeQuery();
    const { data: res, isSuccess: isDetailSuccess, refetch: getTicketRewardOrderById } =
        action === Actions.Edit ? useTicketRewardOrderByIdQuery(route.params?.id!) : { data: null, };
    const { mutateAsync: updateTicketRewardOrderAsync, isSuccess: isUpdateSuccess, } = useTickerRewardOrderUpdateMutation();
    const { mutateAsync: createTicketRewardOrderAsync, isSuccess: isCreateSuccess, isError: isCreateError, error: createError } = useTickerRewardOrderCreateMutation();
    const { getByTicketTypePriceIdQuery } = usePrizeStructure();
    const [ticketTypePriceId, setTicketTypePrizeId] = useState<string>('');
    const { data: prizeStructureByIdRes, error: prizeStructureByIdIsError, isLoading: prizeStructureIsLoading, isSuccess: typePrizeSuccess, refetch: getPrizeStructure } = getByTicketTypePriceIdQuery(ticketTypePriceId);
    const [values, setValues] = React.useState<string[]>([])
    const [listOfScannedTickets, setListOfScannedTickets] = React.useState<string[]>([])
    const toast = useToast();
    const [showSelected, setShowSelected] = useState(false);
    const prizeStructureDetails = showSelected
        ? prizeStructureByIdRes?.prizeStructureDetails.filter((e) =>
            values.includes(e.prizeStructureDetailId)
        )
        : prizeStructureByIdRes?.prizeStructureDetails;
    const onSubmit = async (data: LoginSchemaType) => {
        console.log(ticketRewardedOrderReq);

        if (ticketRewardedOrderReq.customerTypeId === "AGENCY") {
            if (!ticketRewardedOrderReq.businessAgencyId || !ticketRewardedOrderReq.businessAgencyMemberName) {
                alert(t('lottery.pleaseEnterFullRequired'));
                return;
            }
        }

        if (ticketRewardedOrderReq.customerTypeId === "CUSTOMER") {
            if (!ticketRewardedOrderReq.customerName || !ticketRewardedOrderReq.citizenIdNumber || !ticketRewardedOrderReq.customerAddress || !ticketRewardedOrderReq.customerAddress) {
                alert(t('lottery.pleaseEnterFullRequired'));
                return;
            }
        }
        setIsLoading(true);
        calculateTotal();
        ticketRewardedOrderReq.ticketRewardedOrderDetails = [...selectedRewards]

        if (action == Actions.New) {
            console.log(ticketRewardedOrderReq);
            try {
                await createTicketRewardOrderAsync({ body: ticketRewardedOrderReq })
                setIsLoading(false);
            } catch (error) {
                if (error == "message.ticketRewardedOrderIdAlreadyInSystem") {
                    console.log(error);
                    setIsDialogOpenError(true);
                    setIsLoading(false);
                }
            }
        }
        if (action == Actions.Edit && ticketRewardedOrderReq.ticketRewardedOrderId != null) {
            console.log(ticketRewardedOrderReq);
            try {
                await updateTicketRewardOrderAsync({ id: ticketRewardedOrderReq.ticketRewardedOrderId!, body: ticketRewardedOrderReq })
                setIsLoading(false);

            } catch (error) {
                console.error('Error updating order:', error);
                setIsLoading(false);

            }
        }

    };
    const [showActionSheet, setShowActionSheet] = React.useState(false)
    const handleClose = () => {
        setShowActionSheet(false);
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

        if (isDetailSuccess && res && action == Actions.Edit && !isUpdateSuccess) {
            reset({
                ticketRewardedOrderId: res.ticketRewardedOrderId || '',
                ticketRewardedOrderDate: res.ticketRewardedOrderDate || new Date().toISOString(),
                businessAgencyMemberId: res.businessAgencyMemberName || '',
                businessAgencyId: res.businessAgencyName || '',
                ticketTypePriceId: res.ticketTypePriceName || '',
                customerTypeId: res.customerTypeName ?? '',
                receivedById: res.receivedUserName || '',
                citizenCardIssuedDate: res.citizenCardIssuedDate,

            });
            ticketRewardedOrderReq.ticketRewardedOrderDate = res.ticketRewardedOrderDate;
            ticketRewardedOrderReq.isUsed = true;
            ticketRewardedOrderReq.businessAgencyMemberId = res.businessAgencyMemberId;
            ticketRewardedOrderReq.businessAgencyId = res?.businessAgencyId!;
            ticketRewardedOrderReq.ticketTypePriceId = res.ticketTypePriceId;
            ticketRewardedOrderReq.ticketRewardedOrderId = res.ticketRewardedOrderId;
            ticketRewardedOrderReq.customerTypeId = res.customerTypeId;
            ticketRewardedOrderReq.receivedById = res.receivedById;
            ticketRewardedOrderReq.customerName = res.customerName;
            ticketRewardedOrderReq.citizenIdNumber = res.citizenIdNumber;
            ticketRewardedOrderReq.customerAddress = res.customerAddress;
            ticketRewardedOrderReq.requestId = res.requestId;
            ticketRewardedOrderReq.businessAgencyMemberName = res.businessAgencyMemberName;
            ticketRewardedOrderReq.citizenCardIssuedDate = res.citizenCardIssuedDate;
            ticketRewardedOrderReq.citizenCardIssuedPlace = res.citizenCardIssuedPlace;
            ticketRewardedOrderReq.customerAddress = res.customerAddress;
            ticketRewardedOrderReq.customerPhoneNumber = res.customerPhoneNumber;

            // if (res.businessAgencyMemberId) {
            //     setCustomer(res.businessAgencyMemberId!);
            //     onChooseAgency();
            // }
            setCustomerType(res.customerTypeId);
            if (Array.isArray(res.ticketRewardedOrderDetails)) {
                const ids = res.ticketRewardedOrderDetails.map(t => t.prizeStructureDetailId ?? '');
                setValues(ids);
                setSelectedRewards(res.ticketRewardedOrderDetails);
            }

        }

    }, [isDetailSuccess, isGetAllAgencySuccess, isCustomerTypeSuccess]);
    useEffect(() => {
        if (customerTypes && customerTypes.length > 0 && action == Actions.New && isCustomerTypeSuccess) {
            if (customerTypes[0].id === 'AGENCY') {
                setValue('customerTypeId', customerTypes[0].name ?? 'Đại lý');
            }
            if (customerTypes.length > 1) {
                if (customerTypes[1].id === 'CUSTOMER') {
                    setValue('customerTypeId', customerTypes[1].name);
                    setCustomerType('CUSTOMER')
                }
            }
        }
    }, [isGetAllAgencySuccess]);
    useEffect(() => {
        if (isCreateSuccess) {
            setIsDialogOpen(true);
            reset();
            //  refetch();
            //  invalidateQuery([TicketRewardOrderQueryKey.getAllTicketRewardOrder]);

        }
    }, [isCreateSuccess]);
    useEffect(() => {
        if (action == Actions.Edit && isUpdateSuccess) {
            // invalidateQuery([TicketRewardOrderQueryKey.getByIdTicketRewardOrder]);
            setIsDialogOpen(true);
        }
    }, [isUpdateSuccess]);
    useEffect(() => {
        if (isCheckTicketAdvanceRewardSuccess && ticketReward && ticketId) {
            console.log(ticketReward);

            // Vé không tồn tại trong hệ thống
            if (!ticketReward.isRealTicket) {
                toast.show({
                    placement: "top right",
                    render: ({ id }) => {
                        return (
                            <Toast nativeID={id} action="warning">
                                <ToastTitle>{t('lottery.ticketNotFoundInSystem')}</ToastTitle>
                            </Toast>
                        );
                    },
                });
                setTicketId(null);
                return;
            }
            if (!ticketReward.isOpenPrize) {
                //    this.message.create('warning', this._translocoService.translate('message.ticketNotApproachToRewardDateYet'));
                toast.show({
                    placement: "top right",
                    render: ({ id }) => {
                        return (
                            <Toast nativeID={id} action="warning">
                                <ToastTitle>{t('lottery.ticketNotApproachToRewardDateYet')}</ToastTitle>
                            </Toast>
                        );
                    },
                });
                setTicketId(null);
                return;
            }

            // case: Vé đã quá thời hạn lĩnh thưởng. Vui lòng liên hệ công ty để được hỗ trợ.
            if (ticketReward.isOverdue) {
                //  this.message.create('warning', this._translocoService.translate('message.overduePrizeTicket'));
                toast.show({
                    placement: "top right",
                    render: ({ id }) => {
                        return (
                            <Toast nativeID={id} action="warning">
                                <ToastTitle>{t('lottery.overduePrizeTicket')}</ToastTitle>
                            </Toast>
                        );
                    },
                });
                setTicketId(null);
                return;
            }

            // case: Vé đã được trả thưởng. Vui lòng liên hệ công ty để được hỗ trợ.
            if (ticketReward.isRewarded) {
                //  this.message.create('warning', this._translocoService.translate('message.ticketHasRewardedAlready'));
                toast.show({
                    placement: "top right",
                    render: ({ id }) => {
                        return (
                            <Toast nativeID={id} action="success">
                                <ToastTitle>{t('lottery.ticketHasRewardedAlready')}</ToastTitle>
                            </Toast>
                        );
                    },
                });
                setTicketId(null);
                return;
            }
            if (ticketReward.rewardDetails.length) {
                ticketReward.rewardDetails.forEach((e) => {
                    // Check if the reward detail already exists
                    let index = ticketRewardedOrderReq.ticketRewardedOrderDetails.findIndex(
                        (b) => b.prizeStructureDetailId === e.prizeStructureDetailId
                    );

                    if (index !== -1) {
                        ticketRewardedOrderReq.ticketRewardedOrderDetails[index].ticketQuantity = (ticketRewardedOrderReq.ticketRewardedOrderDetails[index].ticketQuantity ?? 0) + 1;
                    } else {
                        ticketRewardedOrderReq.ticketRewardedOrderDetails.push({
                            prizeStructureDetailId: e.prizeStructureDetailId ?? '',
                            ticketQuantity: 1,
                            prizePrice: e.prizePrice ?? 0
                        });
                        ticketRewardedOrderReq.ticketRewardedOrderDetails = [...ticketRewardedOrderReq.ticketRewardedOrderDetails]
                        setSelectedRewards([...ticketRewardedOrderReq.ticketRewardedOrderDetails]);
                        if (!values.includes(ticketId!)) {
                            const ids = ticketRewardedOrderReq.ticketRewardedOrderDetails
                                .map((e) => e.prizeStructureDetailId)
                                .filter((id) => id !== null) as string[]; // Filters out null and ensures the type is string[]
                            setValues((prev) => [...new Set([...prev, ...ids])]); // Ensures uniqueness and updates the state
                        } else {
                            setValues((prev) => prev.filter((item) => item !== ticketId!)); // Removes ticketId if it exists
                        }

                    }
                    calculateTotal();
                });
                console.log(url, ticketId);

                setListOfScannedTickets([...listOfScannedTickets, url!]);
                setTicketId(null);

                //setValues([...ticketRewardedOrderReq.ticketRewardedOrderDetails.map(e)=> e.]);

                console.log(ticketRewardedOrderReq);

                toast.show({
                    placement: "top right",
                    render: ({ id }) => {
                        return (
                            <Toast nativeID={id} action="success">
                                <ToastTitle>{t('Thêm giải trúng thành công')}</ToastTitle>
                            </Toast>
                        );
                    },
                });
                // this.message.create(
                //     'success',
                //     this._translocoService.translate('Thêm giải trúng thành công')
                // );

            } else {
                setTicketId(null);
                // this.message.create('warning', this._translocoService.translate('Giải trúng không có trong cơ cấu giải thưởng')
                // );
                toast.show({
                    placement: "top right",
                    render: ({ id }) => {
                        return (
                            <Toast nativeID={id} action="success">
                                <ToastTitle>{t('Giải trúng không có trong cơ cấu giải thưởng')}</ToastTitle>
                            </Toast>
                        );
                    },
                });
            }
        }
    }, [isCheckTicketAdvanceRewardSuccess]);
    const handleActionSheet = async () => {
        try {
            const ticketTypePriceId = ticketRewardedOrderReq.ticketTypePriceId;
            if (!ticketTypePriceId) {
                toast.show({
                    placement: "top right",
                    render: ({ id }) => {
                        return (
                            <Toast nativeID={id} action="success">
                                <ToastTitle>{t('lottery.pleaseChooseTicketType')}</ToastTitle>
                            </Toast>
                        );
                    },
                });
                return;
            }
            setTicketTypePrizeId(ticketTypePriceId);
            setShowActionSheet(true);
            await getPrizeStructure();

        } catch (error) {
            console.error("Error in handleActionSheet:", error);
        }
    };
    const handleSaveCheckBox = () => {
        const selectedItems = prizeStructureByIdRes?.prizeStructureDetails.filter((item) =>
            values.includes(item.prizeStructureDetailId)
        );
        const newSelectedRewards: TicketRewardedOrderDetailReq[] = selectedItems!.map((item) => {
            const existingReward = selectedRewards.find(
                (reward) => reward.prizeStructureDetailId === item.prizeStructureDetailId
            );
            return {
                prizeStructureDetailId: item.prizeStructureDetailId,
                ticketQuantity: existingReward ? existingReward.ticketQuantity : 0,
                prizePrice: item.prizePrice ?? 0,
                prizeName: item.prizeName,
            };
        });
        setSelectedRewards(newSelectedRewards);
        setShowActionSheet(false);
    };
    const initializeReceivedDepartment = () => {
        if (ticketRewardedOrderReq.receivedById) {
            const user = users!.find((u) => u.id === ticketRewardedOrderReq.receivedById);
            setReceivedDepartmentName(user?.departmentName ?? '')
        }
    }
    const [isCalendarVisible, setCalendarVisible] = useState(false);
    const [calendarCitizenCardIssuedDate, setCalendarCitizenCardIssuedDate] = useState(false);

    const showCalendar = () => {
        setCalendarVisible(true);
    };
    const calculateTotal = () => {
        // var isError = selectedRewards.some(d => d.ticketQuantity ?? 0 < 0 || isNaN(d.ticketQuantity ?? 0));
        var totalPrice = {
            //  quantity: selectedRewards.reduce((total, value) => total + (value.ticketQuantity || 0), 0),
            total: selectedRewards.reduce((total, value) => total + (value.ticketQuantity || 0) * (value.prizePrice || 0), 0),
            personalIncomeTax: ticketRewardedOrderReq.ticketRewardedOrderDetails ? ticketRewardedOrderReq.ticketRewardedOrderDetails.reduce(
                (tax, value) => {
                    if (value.prizePrice > 10000000) {
                        const amount = (value.ticketQuantity || 0) * (value.prizePrice - 10000000 || 0);
                        tax += amount * 0.1; // 10% of the amount above 10M
                    }
                    return tax;
                }, 0
            ) : 0,
        };
        ticketRewardedOrderReq.totalAmount = totalPrice.total;
        ticketRewardedOrderReq.tax = totalPrice.personalIncomeTax;

    }

    const filterQuantity = (prizeStructureDetailId: string) => {
        return selectedRewards.find(d => d.prizeStructureDetailId === prizeStructureDetailId)?.ticketQuantity;

    }
    const onChooseAgency = () => {
        if (!agencies || !ticketRewardedOrderReq.businessAgencyId) return;
        const selectedAgency = agencies!.find(agency => agency.businessAgencyId === ticketRewardedOrderReq.businessAgencyId);
        if (selectedAgency) {
            setMemberAgency([...selectedAgency.members]);
        }
    }
    const onScanTicket = (urlScan: string) => {
        let result = '';
        const url = urlScan;
        const pathSegments = new URL(url!).pathname.split('/');
        if (pathSegments.length > 1) {
            result = pathSegments[pathSegments.length - 1];
        } else {
            result = pathSegments[0];
        }
        if (urlScan) {
            if (result) {
                if (listOfScannedTickets.includes(urlScan)) {
                    setTicketId(null);
                    toast.show({
                        placement: "top right",
                        render: ({ id }) => {
                            return (
                                <Toast nativeID={id}>
                                    <ToastTitle>{`Vé đã quét`}</ToastTitle>
                                </Toast>
                            );
                        },
                    });
                    // message.create('error', this._translocoService.translate('Vé đã quét')
                    // );
                } else {
                    console.log('result', result);

                    setTicketId(result)

                }
            }
        } else {
            toast.show({
                placement: "top right",
                render: ({ id }) => {
                    return (
                        <Toast nativeID={id}>
                            <ToastTitle>{`Chuỗi nhập không hợp lệ`}</ToastTitle>
                        </Toast>
                    );
                },
            });
            // this.message.create('warning', 'Chuỗi nhập không hợp lệ');
        }
    };
    if (isScannerOpen) {
        return (<CmScannerQrCode isOpen={isScannerOpen} onInputChange={(e) => {
            console.log(e);
            setUrl(e);
            onScanTicket(e);
        }} onClose={() => setScannerOpen(false)} />)
    }
    const onRefresh = React.useCallback(() => {
        getAllAgency();
        getAllCustomerType();
        getAllUser();
        getTicketType();
    }, []);

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1">
                <Box className="md:hidden">
                    <MobileHeader title={t('lottery.createTicketRewardOrder')} />
                </Box>
                <SegmentedControl
                    values={[t('lottery.detail'), t('lottery.winningPrize')]}
                    selectedIndex={tabIndex}
                    onChange={(event) => {
                        setTabIndex(event.nativeEvent.selectedSegmentIndex)
                    }} style={{
                        height: 40,
                        margin: 10,
                    }}
                />
                {tabIndex == 0 && (
                    <VStack className="h-full w-full bg-background-0">
                        {isCustomerTypeLoading || isUserLoading || isAgencyLoading ? <ActivityIndicator className="items-center" size="small" /> : (isCustomerTypeError) ? <Refresh onPress={onRefresh} /> : (
                            <ScrollView showsVerticalScrollIndicator={false}
                                contentContainerStyle={{
                                    paddingBottom: 160,
                                    flexGrow: 1,
                                }}>
                                <VStack className="gap-4 p-4 w-full">
                                    <CmFormInput
                                        className="w-full"
                                        name="ticketRewardedOrderId"
                                        control={control}
                                        placeholder="lottery.autoGenerateCode"
                                        label="lottery.ticketRewardOrderCode"
                                        handleKeyPress={handleKeyPress}
                                        errors={errors}
                                        isReadOnly={isLoading || action == Actions.Edit}
                                        validationSchema={customerCreateSchema}
                                        onInputChange={function (value: string): void {
                                            ticketRewardedOrderReq.ticketRewardedOrderId = value
                                        }}
                                    />
                                    <Pressable onPress={showCalendar}>
                                        <CmFormInput
                                            className="w-full"
                                            name="ticketRewardedOrderDate"
                                            control={control}
                                            label="lottery.ticketRewardOrderDate"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={true}
                                            validationSchema={customerCreateSchema}
                                            isRequired={true}
                                            handleInPutPress={() => showCalendar()}
                                            type="datepicker" />
                                    </Pressable>
                                    <CmFormInput
                                        className="w-full ios:pb-20 android:pb-10"
                                        name="customerTypeId"
                                        control={control}
                                        label="lottery.customerType"
                                        type="select"
                                        isRequired={true}
                                        isReadOnly={isLoading}
                                        onInputChange={function (value: string): void {
                                            ticketRewardedOrderReq.customerTypeId = value;
                                            setCustomerType(value);
                                            if (value == 'CUSTOMER') {
                                                setValue('businessAgencyId', '');
                                                setValue('businessAgencyMemberId', '');
                                                ticketRewardedOrderReq.businessAgencyId = null;
                                                ticketRewardedOrderReq.businessAgencyId = null;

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
                                                isRequired={true}
                                                onInputChange={(value: string) => {
                                                    setCustomer(value);
                                                    ticketRewardedOrderReq.businessAgencyId = value;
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
                                                name="businessAgencyMemberId"
                                                control={control}
                                                label={t("lottery.shipper")}
                                                isReadOnly={isLoading}
                                                isRequired={true}
                                                onInputChange={(value: string) => {
                                                    ticketRewardedOrderReq.businessAgencyMemberName = value;
                                                }}
                                                validationSchema={customerCreateSchema}

                                                errors={errors}
                                            />
                                        </>
                                    )}

                                    {customerType === "CUSTOMER" && (
                                        <>
                                            <FormControl isReadOnly={isLoading} size="lg">
                                                <FormControlLabel>
                                                    <FormControlLabelText>{t('lottery.customer')}</FormControlLabelText>
                                                    <FormControlLabelText className="text-red-600">*</FormControlLabelText>
                                                </FormControlLabel>
                                                <Input variant="outline" size="lg" >
                                                    <InputField className='text-black text-xl'
                                                        defaultValue={ticketRewardedOrderReq.customerName ?? ''}
                                                        onChangeText={(value) => {
                                                            ticketRewardedOrderReq.customerName = value;
                                                        }}
                                                    />
                                                </Input>
                                            </FormControl>
                                            <FormControl isReadOnly={isLoading} size="lg">
                                                <FormControlLabel>
                                                    <FormControlLabelText>{t('lottery.address')}</FormControlLabelText>
                                                    <FormControlLabelText className="text-red-600">*</FormControlLabelText>
                                                </FormControlLabel>
                                                <Input variant="outline" size="lg" >
                                                    <InputField className='text-black text-xl'
                                                        defaultValue={ticketRewardedOrderReq.customerAddress ?? ''}
                                                        onChangeText={(value) => {
                                                            ticketRewardedOrderReq.customerAddress = value;
                                                        }}
                                                    />
                                                </Input>
                                            </FormControl>
                                            <FormControl isReadOnly={isLoading} size="lg">
                                                <FormControlLabel>
                                                    <FormControlLabelText>{t('lottery.phoneNumber')}</FormControlLabelText>
                                                </FormControlLabel>
                                                <Input variant="outline" size="lg" >
                                                    <InputField className='text-black text-xl'
                                                        defaultValue={ticketRewardedOrderReq.customerPhoneNumber ?? ''}
                                                        onChangeText={(value) => {
                                                            ticketRewardedOrderReq.customerPhoneNumber = value;
                                                        }}
                                                    />
                                                </Input>
                                            </FormControl>
                                            <FormControl isReadOnly={isLoading} size="lg">
                                                <FormControlLabel>
                                                    <FormControlLabelText>{t('lottery.identityNumber')}</FormControlLabelText>
                                                    <FormControlLabelText className="text-red-600">*</FormControlLabelText>
                                                </FormControlLabel>
                                                <Input variant="outline" size="lg" >
                                                    <InputField className='text-black text-xl'
                                                        defaultValue={ticketRewardedOrderReq.citizenIdNumber ?? ''}
                                                        onChangeText={(value) => {
                                                            ticketRewardedOrderReq.citizenIdNumber = value;
                                                        }}
                                                    />
                                                </Input>
                                            </FormControl>
                                            <FormControl isReadOnly={isLoading} size="lg">
                                                <FormControlLabel>
                                                    <FormControlLabelText>{t('lottery.citizenCardIssuedPlace')}</FormControlLabelText>
                                                </FormControlLabel>
                                                <Input variant="outline" size="lg" >
                                                    <InputField className='text-black text-xl'
                                                        defaultValue={ticketRewardedOrderReq.citizenCardIssuedPlace ?? ''}
                                                        onChangeText={(value) => {
                                                            ticketRewardedOrderReq.citizenCardIssuedPlace = value;
                                                        }}
                                                    />
                                                </Input>
                                            </FormControl>
                                            <Pressable onPress={() => setCalendarCitizenCardIssuedDate(true)}>
                                                <CmFormInput
                                                    className="w-full"
                                                    name="citizenCardIssuedDate"
                                                    control={control}
                                                    label="lottery.citizenCardIssuedDate"
                                                    handleKeyPress={handleKeyPress}
                                                    errors={errors}
                                                    isReadOnly={true}
                                                    validationSchema={customerCreateSchema}
                                                    handleInPutPress={() => setCalendarCitizenCardIssuedDate(true)}
                                                    type="datepicker" />
                                            </Pressable>
                                            {/* <FormControl isReadOnly={isLoading} size="lg">
                                                <FormControlLabel>
                                                    <FormControlLabelText>{t('lottery.citizenCardIssuedDate')}</FormControlLabelText>
                                                </FormControlLabel>
                                                <Input variant="outline" size="lg" >
                                                    <InputField className='text-black text-xl'
                                                        defaultValue={ticketRewardedOrderReq.citizenCardIssuedDate ?? ''}
                                                        onChangeText={(value) => {
                                                            ticketRewardedOrderReq.citizenCardIssuedDate = value;
                                                        }}
                                                    />
                                                </Input>
                                            </FormControl> */}

                                        </>
                                    )}
                                    <CmFormInput
                                        className="w-full ios:pb-20 android:pb-10"
                                        name="receivedById"
                                        control={control}
                                        isReadOnly={isLoading}
                                        label="lottery.receiveBy"
                                        type="select"
                                        isRequired={true}
                                        onInputChange={function (value: string): void {
                                            ticketRewardedOrderReq.receivedById = value;
                                            initializeReceivedDepartment()
                                        }}
                                        validationSchema={customerCreateSchema}
                                        options={users?.map((e) => ({
                                            label: e.fullName ?? "",
                                            value: e.id ?? "",
                                        }))}
                                        errors={errors}
                                    />
                                    <FormControl isReadOnly={isLoading} size="lg" >
                                        <FormControlLabel>
                                            <FormControlLabelText>{t('lottery.receivedByUnit')}</FormControlLabelText>
                                        </FormControlLabel>
                                        <Input variant="outline" size="md" isReadOnly={true} >
                                            <InputField className='text-typography-900 text-xl'
                                                value={receivedDepartmentName}
                                            />
                                        </Input>
                                    </FormControl>

                                    <CmFormInput
                                        isReadOnly={isLoading}
                                        className="w-full ios:pb-20 android:pb-10"
                                        name="ticketTypePriceId"
                                        control={control}
                                        label="lottery.faceValue"
                                        type="select"
                                        isRequired={true}
                                        onInputChange={function (value: string): void {
                                            ticketRewardedOrderReq.ticketTypePriceId = value;
                                        }}
                                        validationSchema={customerCreateSchema}
                                        options={ticketTypes?.map((e) => ({
                                            label: e.name.toString(),
                                            value: e.ticketTypePriceId ?? "",
                                        }))}
                                        errors={errors}
                                    />
                                    <Text className="text-lg text-black font-medium">
                                        {t('lottery.note')}
                                    </Text>
                                    <Textarea size="lg" isReadOnly={isLoading}>
                                        <TextareaInput className='text-black text-xl' defaultValue={ticketRewardedOrderReq.description ?? ''}
                                            onChangeText={(value) => {
                                                ticketRewardedOrderReq.description = value;

                                            }}
                                        />
                                    </Textarea>
                                </VStack>

                            </ScrollView>
                        )}

                    </VStack>

                )}

                {tabIndex == 1 && (
                    prizeStructureIsLoading ? <ActivityIndicator className="items-center" size="small" /> :
                        <ScrollView >
                            <VStack className="border border-border-300 rounded-lg p-4  gap-5 m-3" space="sm">
                                <HStack className="flex justify-between items-center">
                                    <Text
                                        className="text-typography-900 font-bold flex-shrink"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('lottery.winningPrize')}
                                    </Text>
                                    <HStack className="gap-2">
                                        <Button
                                            size="md"
                                            variant="solid"
                                            onPress={handleActionSheet}
                                        >
                                            <ButtonText>{t('lottery.choosePrize')}</ButtonText>
                                        </Button>
                                        <Pressable onPress={() => setScannerOpen(true)}>
                                            <Icon as={QrCodeIcon} className="text-typography-500 w-10 h-10" />
                                        </Pressable>
                                    </HStack>


                                </HStack>
                                <Divider />
                                {
                                    selectedRewards.map((e, index) => (
                                        <VStack key={index} className="gap-5">
                                            <HStack className="justify-between gap-4">
                                                <HStack className="items-center gap-3">
                                                    <Pressable onPress={() => {
                                                        setValues((prev) =>
                                                            prev.filter((item) => item !== e.prizeStructureDetailId)
                                                        );
                                                        setSelectedRewards((prevState) =>
                                                            prevState.filter(
                                                                (item) => item.prizeStructureDetailId !== e.prizeStructureDetailId
                                                            )
                                                        );

                                                    }}>
                                                        <Icon as={TrashIcon} className="m-2 w-6 h-6 text-red-500" />

                                                    </Pressable>
                                                    <VStack className="gap-2">
                                                        <Text className="text-md font-medium text-typography-900">
                                                            {new Intl.NumberFormat('de-DE').format(e.prizePrice ?? 0)}
                                                        </Text>
                                                        <Text className="text-sm">
                                                            {e.ticketQuantity} {t("lottery.ticket")} X {new Intl.NumberFormat('de-DE').format(e.prizePrice ?? 0)}
                                                        </Text>
                                                    </VStack>
                                                </HStack>

                                                <Text className="text-md font-medium text-typography-900">
                                                    {new Intl.NumberFormat('de-DE').format((e.ticketQuantity ?? 0) * e.prizePrice)}

                                                </Text>
                                            </HStack>
                                            {index !== selectedRewards.length - 1 && <Divider />}
                                        </VStack>
                                    ))
                                }
                            </VStack>
                        </ScrollView>
                )}
            </VStack>
            <Footer className="pt-2 bg-white border-t border-border-300">
                <Button
                    className="m-3  bg-blue-600"
                    size="md"
                    variant="solid"
                    onPress={onSubmit}
                    disabled={isLoading}
                >
                    {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                </Button>
            </Footer>
            <Actionsheet isOpen={showActionSheet} onClose={handleClose}>
                <ActionsheetBackdrop />
                <ActionsheetContent className="w-full ios:pb-20 android:pb-10" style={{ maxHeight: '90%', borderRadius: 12 }}>
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>

                    {/* <Box className="px-4 py-2">
                        <Button onPress={handleClose} variant="outline" className="self-end">
                            <ButtonText>{t('lottery.close')}</ButtonText>
                        </Button>
                    </Box> */}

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
                                <Text className="text-slate-900 bold" size="xl">{t('lottery.winningPrize')}</Text>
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
                    {/* <ScrollView className="w-full" scrollEnabled={true}>
                        {
                            prizeStructureDetails?.map((e, index) => (
                                <VStack>
                                    <Text>{e.prizeName}</Text>
                                    <Checkbox
                                        size="md"
                                        isInvalid={false}
                                        isChecked={values.includes(e.prizeStructureDetailId)}
                                        isDisabled={false}
                                        value={''}
                                        onChange={(value) => {
                                            if (!values.includes(e.prizeStructureDetailId)) {
                                                setValues([...values, e.prizeStructureDetailId]);
                                                setSelectedRewards((prevState) => [
                                                    ...prevState,
                                                    {
                                                        prizeStructureDetailId: e.prizeStructureDetailId,
                                                        ticketQuantity: 0,
                                                        prizePrice: e.prizePrice ?? 0,
                                                        prizeName: e.prizeName ?? '',
                                                    },
                                                ]);
                                            } else {
                                                setValues((prev) =>
                                                    prev.filter((item) => item !== e.prizeStructureDetailId)
                                                );
                                                setSelectedRewards((prevState) =>
                                                    prevState.filter(
                                                        (item) => item.prizeStructureDetailId !== e.prizeStructureDetailId
                                                    )
                                                );
                                            }
                                        }}
                                    >
                                        <CheckboxIndicator>
                                            <CheckboxIcon as={CheckIcon} />
                                        </CheckboxIndicator>
                                    </Checkbox>
                                </VStack>


                            ))
                        }
                    </ScrollView> */}
                    <ScrollView className="w-full" scrollEnabled={true}>
                        {prizeStructureDetails?.map((e, index) => (
                            <VStack key={index} className="p-2 gap-5">
                                <HStack className="justify-between items-center">

                                    <HStack className="flex-1">
                                        <Pressable onPress={() => {
                                            if (!values.includes(e.prizeStructureDetailId)) {
                                                setValues([...values, e.prizeStructureDetailId]);
                                                setSelectedRewards((prevState) => [
                                                    ...prevState,
                                                    {
                                                        prizeStructureDetailId: e.prizeStructureDetailId,
                                                        ticketQuantity: null,
                                                        prizePrice: e.prizePrice ?? 0,
                                                        prizeName: e.prizeName ?? '',
                                                    },
                                                ]);
                                            } else {
                                                setValues((prev) =>
                                                    prev.filter((item) => item !== e.prizeStructureDetailId)
                                                );
                                                setSelectedRewards((prevState) =>
                                                    prevState.filter(
                                                        (item) => item.prizeStructureDetailId !== e.prizeStructureDetailId
                                                    )
                                                );
                                            }
                                        }}>
                                            <HStack className="gap-3">
                                                <Checkbox
                                                    size="md"
                                                    isInvalid={false}
                                                    isChecked={values.includes(e.prizeStructureDetailId)}
                                                    isDisabled={false}
                                                    value={''}
                                                    onChange={(value) => {
                                                        if (!values.includes(e.prizeStructureDetailId)) {
                                                            setValues([...values, e.prizeStructureDetailId]);
                                                            setSelectedRewards((prevState) => [
                                                                ...prevState,
                                                                {
                                                                    prizeStructureDetailId: e.prizeStructureDetailId,
                                                                    ticketQuantity: null,
                                                                    prizePrice: e.prizePrice ?? 0,
                                                                    prizeName: e.prizeName ?? '',
                                                                },
                                                            ]);
                                                        } else {
                                                            setValues((prev) =>
                                                                prev.filter((item) => item !== e.prizeStructureDetailId)
                                                            );
                                                            setSelectedRewards((prevState) =>
                                                                prevState.filter(
                                                                    (item) => item.prizeStructureDetailId !== e.prizeStructureDetailId
                                                                )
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
                                                        {new Intl.NumberFormat('de-DE').format(e.prizePrice ?? 0)}
                                                    </Text>
                                                    <Text size="sm">{e.prizeName || ''}</Text>
                                                </VStack>
                                            </HStack>
                                        </Pressable>
                                    </HStack>
                                    <HStack className="flex-1 gap-2 items-center">
                                        {/* <Pressable
                                            onPress={() => {
                                                setSelectedRewards((prevState) =>
                                                    prevState.map((item) =>
                                                        item.prizeStructureDetailId === e.prizeStructureDetailId
                                                            ? {
                                                                ...item,
                                                                ticketQuantity: Math.max((item.ticketQuantity ?? 0) - 1, 0), // Không cho giảm dưới 0
                                                            }
                                                            : item
                                                    )
                                                );
                                            }}
                                        >
                                            <Icon as={CircleMinus} className="text-typography-500 w-7 h-7" />
                                        </Pressable>

                                        <TextInput
                                            style={{
                                                width: 100,
                                                height: 35,
                                                borderWidth: 1,
                                                borderColor: values.includes(e.prizeStructureDetailId)
                                                    ? 'gray'
                                                    : 'lightgray',
                                                borderRadius: 4,
                                                paddingLeft: 10,
                                                paddingRight: 10,
                                                backgroundColor: values.includes(e.prizeStructureDetailId)
                                                    ? 'white'
                                                    : '#f0f0f0',
                                            }}
                                            value={
                                                filterQuantity(e.prizeStructureDetailId)
                                            }
                                            editable={values.includes(e.prizeStructureDetailId)}
                                            onChangeText={(text) => {
                                                const value = parseInt(text, 10);
                                                if (!text) {
                                                    setSelectedRewards((prevState) =>
                                                        prevState.map((item) =>
                                                            item.prizeStructureDetailId === e.prizeStructureDetailId
                                                                ? { ...item, ticketQuantity: 0 }
                                                                : item
                                                        )
                                                    );
                                                    return;
                                                }
                                                if (!isNaN(value)) {
                                                    setSelectedRewards((prevState) =>
                                                        prevState.map((item) =>
                                                            item.prizeStructureDetailId === e.prizeStructureDetailId
                                                                ? { ...item, ticketQuantity: value }
                                                                : item
                                                        )
                                                    );
                                                }
                                            }}
                                            keyboardType="numeric"

                                        />
                                        <Pressable
                                            onPress={() => {
                                                setSelectedRewards((prevState) =>
                                                    prevState.map((item) =>
                                                        item.prizeStructureDetailId === e.prizeStructureDetailId
                                                            ? { ...item, ticketQuantity: (item.ticketQuantity ?? 0) + 1 }
                                                            : item
                                                    )
                                                );
                                            }}
                                        >
                                            <Icon as={CirclePlus} className="text-typography-500 w-7 h-7" />
                                        </Pressable> */}
                                        <CurrencyInput isDisabled={values.includes(e.prizeStructureDetailId)} className="w-full" value={
                                            filterQuantity(e.prizeStructureDetailId) ?? 0
                                        } onChange={(value) => {
                                            setSelectedRewards((prevState) =>
                                                prevState.map((item) =>
                                                    item.prizeStructureDetailId === e.prizeStructureDetailId
                                                        ? { ...item, ticketQuantity: value }
                                                        : item
                                                )
                                            );
                                        }} />
                                    </HStack>
                                </HStack>
                                <Divider />
                            </VStack>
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
            <CalendarPicker visible={isCalendarVisible} onClose={function (): void {
                setCalendarVisible(false)
            }} onDateSelect={function (date: string): void {
                setValue('ticketRewardedOrderDate', date)
                ticketRewardedOrderReq.ticketRewardedOrderDate = date;
                setCalendarVisible(false)
            }} />
            <CalendarPicker visible={calendarCitizenCardIssuedDate} onClose={function (): void {
                setCalendarCitizenCardIssuedDate(false)
            }} onDateSelect={function (date: string): void {
                setValue('citizenCardIssuedDate', date)
                ticketRewardedOrderReq.citizenCardIssuedDate = date;
                setCalendarCitizenCardIssuedDate(false)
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
export { CreateTicketRewardOrderScreen, };
