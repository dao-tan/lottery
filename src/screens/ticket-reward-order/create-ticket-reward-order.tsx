import {
    Text,
    VStack,
    ScrollView,
    SafeAreaView,
    Input,
    InputField,
    Box,
    Button,
    ButtonText,
    FormControl,
    FormControlError,
    FormControlErrorIcon,
    FormControlErrorText,
    FormControlLabel,
    FormControlLabelText,
    Textarea,
    TextareaInput,
    Select,
    SelectBackdrop,
    SelectContent,
    SelectDragIndicator,
    SelectDragIndicatorWrapper,
    SelectIcon,
    SelectInput,
    SelectItem,
    SelectPortal,
    SelectTrigger,
    HStack,
    Pressable,
    View,
    Divider,
    Icon,
    ActionsheetBackdrop,
    Actionsheet,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    ActionsheetItem,
    ActionsheetItemText,
    Checkbox,
    CheckboxIcon,
    CheckboxIndicator,
    CheckboxLabel,
    CheckboxGroup,
    ArrowRightIcon,
    TrashIcon,
    useToast,
    Toast,
    ToastTitle,
    Modal,
    EditIcon,
    ButtonIcon,
    CloseIcon,
    ChevronLeftIcon,
    CheckIcon,
    ChevronDownIcon,
    Heading,
} from "../../components/ui";

import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCustomer } from "../../hooks/domain/customer/use-customer";
import { useCallback, useEffect, useRef, useState } from "react";
import React from "react";
import { ActivityIndicator, Keyboard, TextInput } from "react-native";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { NavigationContainer, NavigationIndependentTree, RouteProp, useFocusEffect, useNavigation } from "@react-navigation/native";
import { createStackNavigator, StackNavigationProp } from "@react-navigation/stack";
import { TicketRewardOrderQueryKey, useTicketRewardOrder } from "../../hooks/domain/ticket-reward-order/use-ticket-reward-order";
import { TicketRewardedOrderDetailReq, TicketRewardedOrderReq } from "../../hooks/domain/ticket-reward-order/types";
import { useUser } from "../../hooks";
import { useTicketType } from "../../hooks/domain/ticket-type/use-ticket-type";
import { usePrizeStructure } from "../../hooks/domain/prize-structure/use-prize-structure";
import { PrizeStructureDetailRes } from "../../hooks/domain/prize-structure/types";
import { Calendar, LocaleConfig } from 'react-native-calendars';
import CalendarPicker from "../../components/system/calendar/calendar";
import { useAgency } from "../../hooks/domain/agency/use-agency";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import { Actions, RootStackParamList } from "../../navigation/types";
import { Paths } from "../../navigation/paths";
import { AlertTriangle, QrCodeIcon, CircleMinus, CirclePlus } from "lucide-react-native";
import { AgencyMemberRes } from "../../hooks/domain/agency/types";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";

const CreateTicketRewardOrderScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketRewardOrderScreen> }) => {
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
    });
    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [customer, setCustomer] = useState('');
    const [customerType, setCustomerType] = useState('AGENCY');
    const [receivedDepartmentName, setReceivedDepartmentName] = useState('');
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);
    const { useGetAllAgencyQuery } = useAgency();
    const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading } = useGetAllAgencyQuery({ isUsed: true });
    const { useTicketTypeByIdQuery } = useTicketType();
    const { useGetAllUserQuery } = useUser();
    const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading } = useGetAllUserQuery();
    const { data: ticketTypes } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');
    const [ticketRewardedOrderReq, setTicketRewardedOrderReq] = React.useState<TicketRewardedOrderReq>({
        ticketRewardedOrderId: null,
        ticketRewardedOrderDate: new Date().toISOString(),
        statusId: 'TICKET_REWARD_ORDER_STATUS_NEW',
        ticketTypePriceId: '',
        customerTypeId: 'AGENCY',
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
    });
    const { control, handleSubmit, getValues, setValue, formState: { errors }, reset } = useForm<LoginSchemaType>({
        resolver: zodResolver(customerCreateSchema),
        defaultValues: {
            ticketRewardedOrderDate: new Date().toISOString(),
        },
    });
    type LoginSchemaType = z.infer<typeof customerCreateSchema>;
    const [selectedRewards, setSelectedRewards] = useState<TicketRewardedOrderDetailReq[]>([]);
    const [memberAgency, setMemberAgency] = useState<AgencyMemberRes[]>([]);

    const { invalidateQuery, useGetAllCustomerTypeQuery, useTickerRewardOrderUpdateMutation, useTickerRewardOrderCreateMutation, useGetAllTicketRewardOrderQuery, useTicketRewardOrderByIdQuery } = useTicketRewardOrder();
    const { refetch } = useGetAllTicketRewardOrderQuery({
        isUsed: true,
    });
    const { data: customerTypes, isLoading: isCustomerTypeLoading, isError: isCustomerTypeError, isSuccess: isCustomerTypeSuccess } = useGetAllCustomerTypeQuery();
    const { data: res, isSuccess: isDetailSuccess, refetch: getTicketRewardOrderById } =
        action === Actions.Edit ? useTicketRewardOrderByIdQuery(route.params?.id!) : { data: null, };

    const { mutateAsync: updateTicketRewardOrderAsync, isSuccess: isUpdateSuccess, } = useTickerRewardOrderUpdateMutation();
    const { mutateAsync: createTicketRewardOrderAsync, isSuccess: isCreateSuccess, isError: isCreateError, error: createError } = useTickerRewardOrderCreateMutation();
    const { getByTicketTypePriceIdQuery } = usePrizeStructure();
    const [ticketTypePriceId, setTicketTypePrizeId] = useState<string>('');
    const { data: prizeStructureByIdRes, error: prizeStructureByIdIsError, isLoading: prizeStructureIsLoading, isSuccess: typePrizeSuccess, refetch: getPrizeStructure } = getByTicketTypePriceIdQuery(ticketTypePriceId);
    const [values, setValues] = React.useState<string[]>([])
    const debounceTimeout = useRef<NodeJS.Timeout | null>(null);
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
            if (!ticketRewardedOrderReq.businessAgencyId || !ticketRewardedOrderReq.businessAgencyMemberId) {
                alert(t('lottery.pleaseEnterFullRequired'));
                return;
            }
        }

        if (ticketRewardedOrderReq.customerTypeId === "CUSTOMER") {
            if (!ticketRewardedOrderReq.customerName || !ticketRewardedOrderReq.citizenIdNumber || !ticketRewardedOrderReq.customerAddress) {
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

        if (isDetailSuccess && res && action == Actions.Edit && !isUpdateSuccess) {
            reset({
                ticketRewardedOrderId: res.ticketRewardedOrderId || '',
                ticketRewardedOrderDate: res.ticketRewardedOrderDate || new Date().toISOString(),
                businessAgencyMemberId: res.businessAgencyMemberName || '',
                businessAgencyId: res.businessAgencyName || '',
                ticketTypePriceId: res.ticketTypePriceName || '',
                customerTypeId: res.customerTypeName ?? '',
                receivedById: res.receivedUserName || '',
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
            if (res.businessAgencyMemberId) {
                setCustomer(res.businessAgencyMemberId!);
                onChooseAgency();
            }
            setCustomerType(res.customerTypeId);
            if (res && Array.isArray(res.ticketRewardedOrderDetails)) {
                const ids = res.ticketRewardedOrderDetails.map(t => t.prizeStructureDetailId ?? '');
                setValues(ids);
                setSelectedRewards(res.ticketRewardedOrderDetails);
            }

        }

    }, [isDetailSuccess, isGetAllAgencySuccess, isCustomerTypeSuccess]);
    useEffect(() => {
        if (customerTypes && customerTypes.length > 0 && action == Actions.New && isCustomerTypeSuccess) {
            setValue('customerTypeId', customerTypes[0].name ?? 'AGENCY');
        }
    }, [isGetAllAgencySuccess]);
    useEffect(() => {
        if (isCreateSuccess) {
            setIsDialogOpen(true);
            reset();
            refetch();
            invalidateQuery([TicketRewardOrderQueryKey.getAll]);

        }
    }, [isCreateSuccess]);
    useEffect(() => {
        if (action == Actions.Edit && isUpdateSuccess) {
            invalidateQuery([TicketRewardOrderQueryKey.getById]);
            setIsDialogOpen(true);
        }
    }, [isUpdateSuccess]);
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
                }); return;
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

    const showCalendar = () => {
        setCalendarVisible(true);
    };
    const calculateTotal = () => {
        // var isError = selectedRewards.some(d => d.ticketQuantity ?? 0 < 0 || isNaN(d.ticketQuantity ?? 0));
        var totalPrice = {
            //  quantity: selectedRewards.reduce((total, value) => total + (value.ticketQuantity || 0), 0),
            total: selectedRewards.reduce((total, value) => total + (value.ticketQuantity || 0) * (value.prizePrice || 0), 0),
        };
        ticketRewardedOrderReq.totalAmount = totalPrice.total;
    }

    const filterQuantity = (prizeStructureDetailId: string) => {
        return selectedRewards.find(d => d.prizeStructureDetailId === prizeStructureDetailId)?.ticketQuantity?.toString();

    }
    const onChooseAgency = () => {
        if (!agencies || !ticketRewardedOrderReq.businessAgencyId) return;
        const selectedAgency = agencies!.find(agency => agency.businessAgencyId === ticketRewardedOrderReq.businessAgencyId);
        if (selectedAgency) {
            setMemberAgency([...selectedAgency.members]);
        }
    }
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1">
                <Box className="md:hidden">
                    <MobileHeader title={t('lottery.createTicketRewardOrder')} />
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
                                {isCustomerTypeLoading || isUserLoading || isAgencyLoading ? <ActivityIndicator className="items-center" size="small" /> : (isCustomerTypeError) ? <Heading>Error fetching todos</Heading> : (
                                    <ScrollView showsVerticalScrollIndicator={false}
                                        contentContainerStyle={{
                                            paddingBottom: 160,
                                            flexGrow: 1,
                                        }}>
                                        <VStack className="gap-3 p-4 w-full">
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
                                            <CmFormInput
                                                className="w-full"
                                                name="ticketRewardedOrderDate"
                                                control={control}
                                                label="lottery.ticketRewardOrderDate"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                isReadOnly={isLoading}
                                                validationSchema={customerCreateSchema}
                                                isRequired={true}
                                                handleInPutPress={() => showCalendar()}
                                                type="datepicker" />
                                            <CmFormInput
                                                className="w-full ios:pb-20 android:pb-10"
                                                name="customerTypeId"
                                                control={control}
                                                placeholder={t('lottery.customerType')}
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
                                                        placeholder={t('lottery.customer')}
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
                                                            label: e.name ?? "",
                                                            value: e.businessAgencyId ?? "",
                                                        }))}
                                                        errors={errors}
                                                    />
                                                    {/* Business Agency Member Select */}
                                                    <CmFormInput
                                                        className="w-full ios:pb-20 android:pb-10"
                                                        name="businessAgencyMemberId"
                                                        control={control}
                                                        placeholder={t('lottery.shipper')}
                                                        label={t("lottery.shipper")}
                                                        type="select"
                                                        isReadOnly={isLoading}
                                                        isRequired={true}
                                                        onInputChange={(value: string) => {
                                                            ticketRewardedOrderReq.businessAgencyMemberId = value;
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
                                                    <FormControl isReadOnly={isLoading}>
                                                        <FormControlLabel>
                                                            <FormControlLabelText>{t('lottery.fullName')}</FormControlLabelText>
                                                            <FormControlLabelText className="text-red-600">*</FormControlLabelText>
                                                        </FormControlLabel>
                                                        <Input variant="outline" size="md" >
                                                            <InputField
                                                                defaultValue={ticketRewardedOrderReq.customerName ?? ''}
                                                                placeholder={t('lottery.fullName')} onChangeText={(value) => {
                                                                    ticketRewardedOrderReq.customerName = value;
                                                                }}
                                                            />
                                                        </Input>
                                                    </FormControl>
                                                    <FormControl isReadOnly={isLoading}>
                                                        <FormControlLabel>
                                                            <FormControlLabelText>{t('lottery.identityNumber')}</FormControlLabelText>
                                                            <FormControlLabelText className="text-red-600">*</FormControlLabelText>
                                                        </FormControlLabel>
                                                        <Input variant="outline" size="md" >
                                                            <InputField
                                                                defaultValue={ticketRewardedOrderReq.citizenIdNumber ?? ''}
                                                                placeholder={t('lottery.identityNumber')} onChangeText={(value) => {
                                                                    ticketRewardedOrderReq.citizenIdNumber = value;
                                                                }}
                                                            />
                                                        </Input>
                                                    </FormControl>
                                                    <FormControl isReadOnly={isLoading}>
                                                        <FormControlLabel>
                                                            <FormControlLabelText>{t('lottery.address')}</FormControlLabelText>
                                                            <FormControlLabelText className="text-red-600">*</FormControlLabelText>
                                                        </FormControlLabel>
                                                        <Input variant="outline" size="md" >
                                                            <InputField
                                                                defaultValue={ticketRewardedOrderReq.customerAddress ?? ''}
                                                                placeholder={t('lottery.address')} onChangeText={(value) => {
                                                                    ticketRewardedOrderReq.customerAddress = value;
                                                                }}
                                                            />
                                                        </Input>
                                                    </FormControl>

                                                </>
                                            )}
                                            <CmFormInput
                                                className="w-full ios:pb-20 android:pb-10"
                                                name="receivedById"
                                                control={control}
                                                isReadOnly={isLoading}
                                                placeholder={t('lottery.receiveBy')}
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
                                            <FormControl isReadOnly={isLoading} >
                                                <FormControlLabel>
                                                    <FormControlLabelText>{t('lottery.receivedByUnit')}</FormControlLabelText>
                                                </FormControlLabel>
                                                <Input variant="outline" size="md" isReadOnly={true} >
                                                    <InputField
                                                        placeholder={t('lottery.receivedByUnit')} value={receivedDepartmentName}
                                                    />
                                                </Input>
                                            </FormControl>

                                            <CmFormInput
                                                isReadOnly={isLoading}
                                                className="w-full ios:pb-20 android:pb-10"
                                                name="ticketTypePriceId"
                                                control={control}
                                                placeholder={t('lottery.faceValue')}
                                                label="lottery.faceValue"
                                                type="select"
                                                isRequired={true}
                                                onInputChange={function (value: string): void {
                                                    ticketRewardedOrderReq.ticketTypePriceId = value;
                                                }}
                                                validationSchema={customerCreateSchema}
                                                options={ticketTypes?.map((e) => ({
                                                    label: e.price.toString(),
                                                    value: e.ticketTypePriceId ?? "",
                                                }))}
                                                errors={errors}
                                            />
                                            <Text className="font-medium text-black">
                                                {t('lottery.note')}
                                            </Text>
                                            <Textarea size="sm" isReadOnly={isLoading}>
                                                <TextareaInput defaultValue={ticketRewardedOrderReq.description ?? ''}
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
                    />
                    <Tab.Screen
                        name={t('lottery.winningPrize')}
                        children={() => (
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
                                                <Icon as={QrCodeIcon} className="text-typography-500 w-10 h-10" />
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
                    />
                </Tab.Navigator>
                <Button
                    className="mx-3 bg-blue-600"
                    size="md"
                    variant="solid"
                    onPress={handleSubmit(onSubmit)}
                    disabled={isLoading}
                >
                    {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                </Button>

            </VStack>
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
                    <ScrollView className="w-full" scrollEnabled={true}>
                        {prizeStructureDetails?.map((e, index) => (
                            <VStack key={index} className="p-2 gap-5">
                                <HStack className="justify-between items-center">
                                    <HStack className="gap-3">
                                        <Checkbox
                                            size="md"
                                            isInvalid={false}
                                            isChecked={values.includes(e.prizeStructureDetailId)}
                                            isDisabled={false}
                                            value={'aa'}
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
                                        <VStack>
                                            <Text className="text-base text-typography-900">
                                                {new Intl.NumberFormat('de-DE').format(e.prizePrice ?? 0)}
                                            </Text>
                                            <Text size="sm">{e.prizeName || ''}</Text>
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-2 items-center">
                                        <Pressable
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
                                        {/* Nút tăng */}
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
                                        </Pressable>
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
                console.log(ticketRewardedOrderReq.ticketRewardedOrderDate);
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
export { CreateTicketRewardOrderScreen, };
