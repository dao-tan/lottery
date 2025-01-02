import {
    Text,
    VStack,
    ScrollView,
    Box,
    Button,
    ButtonText,
    Textarea,
    TextareaInput,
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
    Checkbox,
    CheckboxIcon,
    CheckboxIndicator,
    CheckboxLabel,
    TrashIcon,
    useToast,
    Toast,
    ToastTitle,
    ChevronLeftIcon,
    Heading
} from "../../components/ui";

import {
    CheckIcon,
    CircleMinus,
    CirclePlus,
    QrCodeIcon,
} from "lucide-react-native";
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
import { TicketRewardOrderQueryKey, useTicketRewardOrder } from "../../hooks/domain/ticket-reward-order/use-ticket-reward-order";
import { TicketRewardedOrderDetailReq, TicketRewardedOrderReq } from "../../hooks/domain/ticket-reward-order/types";
import { useUser } from "../../hooks";
import { useTicketType } from "../../hooks/domain/ticket-type/use-ticket-type";
import { usePrizeStructure } from "../../hooks/domain/prize-structure/use-prize-structure";
import CalendarPicker from "../../components/system/calendar/calendar";
import { useAgency } from "../../hooks/domain/agency/use-agency";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import { Actions, RootStackParamList } from "../../navigation/types";
import { Paths } from "../../navigation/paths";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";
import { AgencyMemberRes } from "../../hooks/domain/agency/types";
import CurrencyInput from "../../components/system/curency-input/curency-input";


const CreateTicketRewardOrderAgencyScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketRewardOrderScreen> }) => {
    const action = route.params.action;
    const customerCreateSchema = z.object({
        ticketRewardedOrderId: z.string(),
        ticketRewardedOrderDate: z.string().min(1, t("lottery.required"),),
        businessAgencyMemberId: z.string(),
        businessAgencyId: z.string(),
        ticketTypePriceId: z.string().min(1, t("lottery.required")),
    });
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [isLoading, setIsLoading] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes, isLoading: isUserCurrentLoading, } = useGetCurrentUserQuery();
    const { useGetCurrentUserAgencyQuery } = useAgency();
    const { data: userCurrentAgency, isLoading: isUserCurrentAgencyLoading, isError: isUserCurrentAgencyError, isSuccess: isUserCurrentAgencySuccess } = useGetCurrentUserAgencyQuery();
    const { useTicketTypeByIdQuery } = useTicketType();
    const { data: ticketTypes, isLoading: isTicketTypeLoading } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');
    const [ticketRewardedOrderReq, setTicketRewardedOrderReq] = React.useState<TicketRewardedOrderReq>({
        ticketRewardedOrderId: null,
        ticketRewardedOrderDate: new Date().toISOString(),
        statusId: 'TICKET_REWARD_ORDER_STATUS_NEW',
        ticketTypePriceId: '',
        customerTypeId: 'AGENCY',
        businessAgencyId: userRes?.id!,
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
        businessAgencyMemberName: null,
    });
    const { control, handleSubmit, getValues, setValue, formState: { errors }, reset } = useForm<LoginSchemaType>({
        resolver: zodResolver(customerCreateSchema),
        defaultValues: {
            ticketRewardedOrderDate: new Date().toISOString(),
            businessAgencyId: userCurrentAgency?.name,

        },
    });
    type LoginSchemaType = z.infer<typeof customerCreateSchema>;
    const [selectedRewards, setSelectedRewards] = useState<TicketRewardedOrderDetailReq[]>([]);
    const { invalidateQuery, useTickerRewardOrderUpdateMutation, useTickerRewardOrderCreateMutation, useGetAllTicketRewardOrderQuery, useTicketRewardOrderByIdQuery } = useTicketRewardOrder();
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
        if (!ticketRewardedOrderReq.businessAgencyMemberName || !ticketRewardedOrderReq.businessAgencyId) return;
        setIsLoading(true);
        calculateTotal();
        ticketRewardedOrderReq.ticketRewardedOrderDetails = [...selectedRewards]
        ticketRewardedOrderReq.businessAgencyId = userCurrentAgency?.businessAgencyId!;

        if (action == Actions.New) {
            console.log(ticketRewardedOrderReq);
            try {
                await createTicketRewardOrderAsync({ body: ticketRewardedOrderReq })
                setIsLoading(false);
            } catch (error) {
                console.log(error);

                if (error == "message.ticketRewardedOrderIdAlreadyInSystem") {
                    console.log(error);
                    setIsDialogOpenError(true);
                    setIsLoading(false);
                }
            }
        }
        if (action == Actions.Edit && ticketRewardedOrderReq.ticketRewardedOrderId != null) {
            try {
                console.log(ticketRewardedOrderReq);
                await updateTicketRewardOrderAsync({ id: ticketRewardedOrderReq.ticketRewardedOrderId!, body: ticketRewardedOrderReq })
                setIsLoading(false);
            } catch (error) {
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

            });
            ticketRewardedOrderReq.ticketRewardedOrderDate = res.ticketRewardedOrderDate;
            ticketRewardedOrderReq.isUsed = res.isUsed;
            ticketRewardedOrderReq.businessAgencyMemberId = res.businessAgencyMemberId;
            ticketRewardedOrderReq.businessAgencyId = res?.businessAgencyId!;
            ticketRewardedOrderReq.ticketTypePriceId = res.ticketTypePriceId;
            ticketRewardedOrderReq.ticketRewardedOrderId = res.ticketRewardedOrderId;
            ticketRewardedOrderReq.customerTypeId = res.customerTypeId;
            ticketRewardedOrderReq.receivedById = res.receivedById;
            ticketRewardedOrderReq.description = res.description;
            ticketRewardedOrderReq.requestId = res.requestId;
            ticketRewardedOrderReq.businessAgencyMemberName = res.businessAgencyMemberName;
            if (res && Array.isArray(res.ticketRewardedOrderDetails)) {
                const ids = res.ticketRewardedOrderDetails.map(t => t.prizeStructureDetailId ?? '');
                setValues(ids);
                setSelectedRewards(res.ticketRewardedOrderDetails);
            }
        }


    }, [isDetailSuccess]);
    useEffect(() => {
        if (userCurrentAgency && action === Actions.New && isUserCurrentAgencySuccess) {
            setValue('businessAgencyId', userCurrentAgency?.name);
            ticketRewardedOrderReq.businessAgencyId = userCurrentAgency?.businessAgencyId!;

            // Check if userCurrentAgency.members is defined before calling find
            if (userCurrentAgency?.members) {
                var agencyMember = userCurrentAgency.members.find((e) => e.userId === userRes?.id);
                setValue('businessAgencyMemberId', agencyMember?.fullName ?? '');
                ticketRewardedOrderReq.businessAgencyMemberId = agencyMember?.businessAgencyMemberId ?? '';
            } else {
                console.warn("Members not found in userCurrentAgency");
            }
        }
    }, [isUserCurrentAgencySuccess, userCurrentAgency, userRes, action]);

    useEffect(() => {
        if (action == Actions.Edit && isUpdateSuccess) {
            setIsDialogOpen(true);
            //   invalidateQuery([TicketRewardOrderQueryKey.getByIdTicketRewardOrder]);
        }
    }, [isUpdateSuccess]);
    useEffect(() => {
        if (isCreateSuccess) {
            console.log('Ticket reward order created successfully!');
            setIsDialogOpen(true);
            reset();
            //invalidateQuery([TicketRewardOrderQueryKey.getAllTicketRewardOrder]);
        }
    }, [isCreateSuccess]);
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
            const result = await getPrizeStructure();
            if (result?.data) {

            }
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

    const [isCalendarVisible, setCalendarVisible] = useState(false);

    const showCalendar = () => {
        console.log('1');

        setCalendarVisible(true);
    };
    const calculateTotal = () => {
        // var isError = selectedRewards.some(d => d.ticketQuantity ?? 0 < 0 || isNaN(d.ticketQuantity ?? 0));
        var totalPrice = {
            //  quantity: selectedRewards.reduce((total, value) => total + (value.ticketQuantity || 0), 0),
            total: selectedRewards.reduce((total, value) => total + (value.ticketQuantity || 0) * (value.prizePrice || 0), 0),
        };
        console.log(selectedRewards);
        ticketRewardedOrderReq.totalAmount = totalPrice.total;
    }

    const filterQuantity = (prizeStructureDetailId: string) => {
        return selectedRewards.find(d => d.prizeStructureDetailId === prizeStructureDetailId)?.ticketQuantity;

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
                                {isUserCurrentAgencyLoading || isUserCurrentLoading || isTicketTypeLoading ? <ActivityIndicator className="items-center" size="small" />
                                    //: (isUserCurrentAgencyError) ? <Heading>Error fetching todos</Heading>
                                    : (
                                        <ScrollView>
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
                                                        console.log(value);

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
                                                    className="w-full"
                                                    name="businessAgencyId"
                                                    control={control}
                                                    label="lottery.customer"
                                                    handleKeyPress={handleKeyPress}
                                                    errors={errors}
                                                    isReadOnly={true}
                                                    validationSchema={customerCreateSchema}
                                                />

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

                                                <CmFormInput
                                                    className="w-full"
                                                    name="ticketTypePriceId"
                                                    control={control}
                                                    placeholder={t('lottery.faceValue')}
                                                    label="lottery.faceValue"
                                                    type="select"
                                                    isRequired={true}
                                                    isReadOnly={isLoading}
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
                                                    <TextareaInput defaultValue={ticketRewardedOrderReq.description ?? ''}

                                                        onChangeText={(value) => {
                                                            ticketRewardedOrderReq.description = value;

                                                        }}
                                                    />
                                                </Textarea>

                                            </VStack>

                                        </ScrollView>
                                    )
                                }



                            </VStack>
                        )}
                    />
                    <Tab.Screen
                        name={t('lottery.winningPrize')}
                        children={() => (
                            <ScrollView >
                                <VStack className="border border-border-300 rounded-lg p-4  gap-5 m-3" space="sm">
                                    <HStack className="flex justify-between items-center">
                                        <Text
                                            className="text-typography-900 font-bold flex-shrink"
                                        >
                                            {t('lottery.winningPrize')}
                                        </Text>
                                        <HStack className="gap-2">
                                            <Button
                                                size="md"
                                                variant="solid"
                                                onPress={handleActionSheet}
                                                disabled={isLoading}
                                            >
                                                <ButtonText>{t('lottery.choosePrize')}</ButtonText>
                                            </Button>
                                            {/* <Icon as={QrCodeIcon} className="text-typography-500 w-10 h-10" /> */}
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
                                                            <Icon as={TrashIcon} className="w-6 h-6 text-red-500" />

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
                    className="m-3 bg-blue-600"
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

export { CreateTicketRewardOrderAgencyScreen };
