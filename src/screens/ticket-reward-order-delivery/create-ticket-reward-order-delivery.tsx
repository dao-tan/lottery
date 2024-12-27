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
    Actionsheet,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    Checkbox,
    CheckboxIcon,
    CheckboxIndicator,
    CheckboxLabel,
    ArrowRightIcon,
    TrashIcon,
    ChevronLeftIcon,
    CheckIcon,
    ChevronsRightIcon,
} from "../../components/ui";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import React from "react";
import { ActivityIndicator, FlatList, Keyboard, RefreshControl, TextInput } from "react-native";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { useTicketRewardOrder } from "../../hooks/domain/ticket-reward-order/use-ticket-reward-order";
import { useUser } from "../../hooks";
import CalendarPicker from "../../components/system/calendar/calendar";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import { Actions, RootStackParamList } from "../../navigation/types";
import { Paths } from "../../navigation/paths";
import { CircleMinus, CirclePlus } from "lucide-react-native";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";
import Refresh from "../../components/ui/error/error";
import { useCommonCode } from "../../hooks/domain/common-code/use-common-code";
import { TicketRewardedOrderDeliveryCreateReq, TicketRewardedOrderDeliveryDetailRes, TicketRewardedOrderDeliveryItemDetailRes, TicketRewardedOrderDeliveryUpdateReq } from "../../hooks/domain/ticket-reward-order-delivery/types";
import { useTicketRewardOrderDeliveryAgency } from "../../hooks/domain/ticket-reward-order-delivery/use-ticket-reward-order-delivery";
import CurrencyInput from "../../components/system/curency-input/curency-input";

const CreateTicketRewardOrderDeliverScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketReturnOrderAgencyScreen> }) => {
    const action = route.params.action;
    const customerCreateSchema = z.object({
        ticketRewardedOrderDeliveryId: z.string(),//MA BANG KE
        ticketRewardedOrderDeliveryDate: z.string().min(1, t("lottery.required"),),
        zone: z.string().min(1, t("lottery.required"),),
        delivery: z.string(),
        deliveryUnit: z.string(),
        receiveBy: z.string(),
        unitReceiveBy: z.string(),
        totalNumberOfStatements: z.string(),
        totalNumberOfStatementsToBeTransferred: z.string(),
    });
    const { useGetAllUserQuery } = useUser();
    const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: userError, refetch: getAllUser } = useGetAllUserQuery();
    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);
    const [showSelected, setShowSelected] = useState(false);
    const { useGetAllTicketRewardOrderQuery } = useTicketRewardOrder();
    const { data: rewardOrders, error, isLoading: rewardOrderLoading, isError, refetch } = useGetAllTicketRewardOrderQuery(
        { isUsed: true, statusId: 'TICKET_REWARD_ORDER_STATUS_APPROVED' },
    );

    const [createReq, setCreateReq] = useState<TicketRewardedOrderDeliveryDetailRes>({
        details: [],
        ticketRewardedOrderDeliveryDate: new Date().toISOString(),
        ticketRewardedOrderDeliveryId: '',
        zoneId: '',
        statusId: 'TICKET_REWARDED_ORDER_DELIVERY_STATUS_NEW',
        receiverById: '',
        deliveryById: '',
        description: '',
    });

    const Tab = createMaterialTopTabNavigator();
    const { control, handleSubmit, setValue, formState: { errors }, reset } = useForm<LoginSchemaType>({
        resolver: zodResolver(customerCreateSchema),
        defaultValues: {
            ticketRewardedOrderDeliveryDate: new Date().toISOString(),
        },
    });
    type LoginSchemaType = z.infer<typeof customerCreateSchema>;
    const { useTicketRewardOrderDeliveryByIdQuery, useTickerRewardOrderDeliverCreateMutation, useTickerRewardOrderUpdateMutation } = useTicketRewardOrderDeliveryAgency();
    const [values, setValues] = React.useState<string[]>([])
    const { data: res, isSuccess: isDetailSuccess } =
        action === Actions.Edit ? useTicketRewardOrderDeliveryByIdQuery(route.params?.id!) : { data: null, };
    const { mutateAsync: createTicketRewardOrderDeliveryAsync } = useTickerRewardOrderDeliverCreateMutation();
    const { mutateAsync: updateTicketRewardOrderDeliveryAsync } = useTickerRewardOrderUpdateMutation();

    const { useCommonCodeById } = useCommonCode();
    const { data: zones, refetch: getZone } = useCommonCodeById('ZONE')
    const [selectedRewardOrder, setSelectedRewardOrder] = useState<TicketRewardedOrderDeliveryItemDetailRes[]>([]);
    let [selectedRewardOrderEdit, setSelectedRewardOrderEdit] = useState<TicketRewardedOrderDeliveryItemDetailRes>();
    const ticketRewardOrders = showSelected
        ? rewardOrders?.filter((e) =>
            values.includes(e.ticketRewardedOrderId)
        )
        : rewardOrders;
    const onSubmit = async () => {
        createReq.details = selectedRewardOrder;
        console.log(createReq);

        if (action == Actions.New) {
            const payload = createReq as TicketRewardedOrderDeliveryCreateReq;
            if (!payload.ticketRewardedOrderDeliveryDate || !payload.zoneId || !payload.deliveryById) { alert(t('lottery.pleaseEnterFullRequired')); return; }
            setIsLoading(true);
            try {
                await createTicketRewardOrderDeliveryAsync({ body: payload })
                setIsLoading(false);
                setIsDialogOpen(true);
                reset();
            } catch (error) {
                if (error == "error.duplicatedDeliveryId") {
                    setIsDialogOpenError(true);
                    console.log(error);
                    setIsLoading(false);
                }
            }
        }
        if (action == Actions.Edit) {
            const payload = createReq as TicketRewardedOrderDeliveryUpdateReq;
            if (!payload.ticketRewardedOrderDeliveryDate || !payload.zoneId || !payload.deliveryById) { alert(t('lottery.pleaseEnterFullRequired')); return; }
            setIsLoading(true);
            try {
                //   console.log('update', update);
                await updateTicketRewardOrderDeliveryAsync({ id: payload.ticketRewardedOrderDeliveryId!, body: payload })
                setIsLoading(false);
                setIsDialogOpen(true);
                //refetch();
            } catch (error) {
                console.error('Error updating order:', error);
                setIsLoading(false);

            }
        }

    };
    const [refreshing, setRefreshing] = React.useState(false);
    const [showActionSheet, setShowActionSheet] = React.useState(false);
    const [showActionSheetQuantity, setShowActionSheetQuantity] = React.useState(false);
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
        if (isDetailSuccess && res && action == Actions.Edit) {
            reset({
                ticketRewardedOrderDeliveryId: res.ticketRewardedOrderDeliveryId || '',
                ticketRewardedOrderDeliveryDate: res?.ticketRewardedOrderDeliveryDate || '',
                zone: res.zoneName,
                delivery: res?.deliveryFullName,
                deliveryUnit: res?.deliveryDepartmentName,
                receiveBy: res.receivedByFullName,
                unitReceiveBy: res.receivedByDepartmentName,
                totalNumberOfStatements: res?.totalTicketRewardedOrder?.toString(),
                totalNumberOfStatementsToBeTransferred: res.totalTransferred?.toString(),
            });
            setCreateReq(res);
            if (res && Array.isArray(res.details)) {
                const ids = res.details.map(t => t.ticketRewardedOrderId ?? '');
                setValues(ids);
                setSelectedRewardOrder(res.details);
            }
        }
    }, [isDetailSuccess]);

    const [isCalendarVisible, setCalendarVisible] = useState(false);

    const showCalendar = () => {
        setCalendarVisible(true);
    };

    const handleSelectedRewardOrder = () => {
        if (!ticketRewardOrders) return;
        let selectedRewardOrders = ticketRewardOrders.filter((e) =>
            values.includes(e.ticketRewardedOrderId ?? '')
        );
        let mappedDetails = selectedRewardOrders.map((e) => ({
            ticketRewardedOrderDeliveryDetailId: null,
            ticketRewardedOrderDeliveryId: createReq.ticketRewardedOrderDeliveryId,
            agencyName: e.businessAgencyName,
            totalAmount: e.totalAmount,
            ticketRewardedOrderId: e.ticketRewardedOrderId,
            ticketDetail15: action == Actions.New ? null : res?.details.find((f) => e.ticketRewardedOrderId == f.ticketRewardedOrderId)?.ticketDetail15,
            ticketDetail30: action == Actions.New ? null : res?.details.find((f) => e.ticketRewardedOrderId == f.ticketRewardedOrderId)?.ticketDetail30,
            ticketDetail50: action == Actions.New ? null : res?.details.find((f) => e.ticketRewardedOrderId == f.ticketRewardedOrderId)?.ticketDetail50,
            ticketDetail2T: action == Actions.New ? null : res?.details.find((f) => e.ticketRewardedOrderId == f.ticketRewardedOrderId)?.ticketDetail2T,
            isRequestTransferred: action == Actions.New ? null : res?.details.find((f) => e.ticketRewardedOrderId == f.ticketRewardedOrderId)?.isRequestTransferred,
            totalTicketQuantity: action == Actions.New ? null : res?.details.find((f) => e.ticketRewardedOrderId == f.ticketRewardedOrderId)?.totalTicketQuantity,
            hasBankTransferRequestOrder: e.hasBankTransferRequestOrder
        }) as unknown as TicketRewardedOrderDeliveryItemDetailRes);
        createReq.details = [...mappedDetails];
        createReq.totalTransferred = createReq.details.filter((e) => e.isRequestTransferred).length;
        createReq.totalTicketRewardedOrder = createReq.details.length;
        console.log(createReq);
        setValue('totalNumberOfStatements', createReq.totalTransferred.toString());
        setValue('totalNumberOfStatementsToBeTransferred', createReq.totalTicketRewardedOrder.toString());
        setShowActionSheet(false);
        setSelectedRewardOrder([...createReq.details]);
    };
    if (showSelected) {
        console.log(rewardOrders);

        console.log(values, ticketRewardOrders);

    }
    const handleDepartmentUserDelivery = (id: string) => {
        if (!users) return;
        var res = users!.find(d => d.id === id)?.departmentName?.toString();
        setValue('deliveryUnit', res ?? '')
    }
    const handleDepartmentUserReceive = (id: string) => {
        if (!users) return;
        var res = users!.find(d => d.id === id)?.departmentName?.toString();
        setValue('unitReceiveBy', res ?? '')
    }
    const onRefresh = () => {
        getAllUser();
        refetch();
        getZone();
    }
    const handleTotal = () => {
        return selectedRewardOrder.reduce((sum, item) => sum + (item.totalAmount || 0), 0);
    };

    return (
        <View className="h-full w-full bg-background-0">
            <Box className="md:hidden">
                <MobileHeader title={t('lottery.ticketRewardOrderDelivery')} />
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
                        <VStack className="bg-background-0 flex-1">
                            {isUserLoading ? <ActivityIndicator className="items-center" size="small" /> : (userError) ? <Refresh onPress={() => { }} /> : (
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
                                            name="ticketRewardedOrderDeliveryId"
                                            control={control}
                                            placeholder="lottery.autoGenerateCode"
                                            label="lottery.ticketRewardOrderCode"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading || action == Actions.Edit}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                createReq.ticketRewardedOrderDeliveryId = value.trim()
                                            }}
                                        />
                                        <Pressable onPress={showCalendar}>
                                            <CmFormInput
                                                className="w-full"
                                                name="ticketRewardedOrderDeliveryDate"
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
                                        <HStack className="gap-5">
                                            <CmFormInput
                                                isReadOnly={isLoading}
                                                className="flex-1 ios:pb-20 android:pb-10"
                                                name="zone"
                                                control={control}
                                                label={t("lottery.region")}
                                                type="select"
                                                isRequired={true}
                                                onInputChange={function (value: string): void {
                                                    console.log(value);

                                                    createReq.zoneId = value;
                                                }}
                                                validationSchema={customerCreateSchema}
                                                options={zones?.map((e) => ({
                                                    label: e.name ?? '',
                                                    value: e.id ?? "",
                                                }))}
                                                errors={errors}
                                            />

                                        </HStack>
                                        <CmFormInput
                                            isReadOnly={isLoading}
                                            className="flex-1 ios:pb-20 android:pb-10"
                                            name="delivery"
                                            control={control}
                                            label="lottery.shipper"
                                            type="select"
                                            isRequired={true}
                                            onInputChange={function (value: string): void {
                                                createReq.deliveryById = value;
                                                handleDepartmentUserDelivery(value);
                                            }}
                                            validationSchema={customerCreateSchema}
                                            options={users?.map((e) => ({
                                                label: e.fullName ?? '',
                                                value: e.id ?? "",
                                            }))}
                                            errors={errors}
                                        />

                                        <CmFormInput
                                            className="flex-1"
                                            name="deliveryUnit"
                                            control={control}
                                            label="lottery.deliveryUnit"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                            }}
                                        />
                                        <CmFormInput
                                            isReadOnly={isLoading}
                                            className="flex-1 ios:pb-20 android:pb-10"
                                            name="receiveBy"
                                            control={control}
                                            label="lottery.receiveBy"
                                            type="select"
                                            onInputChange={function (value: string): void {
                                                createReq.receiverById = value;
                                                handleDepartmentUserReceive(value);
                                            }}
                                            validationSchema={customerCreateSchema}
                                            options={users?.map((e) => ({
                                                label: e.fullName ?? '',
                                                value: e.id ?? "",
                                            }))}
                                            errors={errors}
                                        />


                                        <CmFormInput
                                            className="flex-1"
                                            name="unitReceiveBy"
                                            control={control}
                                            label="lottery.unitReceiveBy"
                                            handleKeyPress={handleKeyPress}
                                            // defaultValue={createReq.totalTicketRewardedOrder?.toString()}
                                            errors={errors}
                                            isReadOnly={true}
                                            validationSchema={customerCreateSchema}

                                        />
                                        <HStack className="gap-5">
                                            <CmFormInput
                                                className="flex-1"
                                                name="totalNumberOfStatements"
                                                control={control}
                                                label="lottery.totalNumberOfStatements"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                isReadOnly={true}
                                                validationSchema={customerCreateSchema}

                                            />
                                            <CmFormInput
                                                className="flex-1"
                                                name="totalNumberOfStatementsToBeTransferred"
                                                control={control}
                                                label="lottery.totalNumberOfStatementsToBeTransferred"
                                                handleKeyPress={handleKeyPress}
                                                // defaultValue={createReq.totalTransferred?.toString()}
                                                errors={errors}
                                                isReadOnly={true}
                                                validationSchema={customerCreateSchema}

                                            />
                                        </HStack>
                                        <Text className="text-lg text-black font-medium">
                                            {t('lottery.note')}
                                        </Text>
                                        <Textarea size="lg" isReadOnly={isLoading}>
                                            <TextareaInput size="xl" defaultValue={createReq.description ?? ''}
                                                onChangeText={(value) => {
                                                    createReq.description = value;
                                                }}
                                            />
                                        </Textarea>
                                    </VStack>

                                </ScrollView>

                            )}

                        </VStack>
                    )} />
                <Tab.Screen
                    name={t('lottery.handoverInformation')}
                    children={() => (
                        <VStack className="h-full w-full bg-background-0">
                            <VStack className="border border-border-300 rounded-lg p-4  gap-5 m-3" space="sm">
                                <HStack className="flex justify-between items-center">
                                    <Text
                                        className="text-typography-900 font-bold flex-shrink"
                                    >
                                        {t('lottery.ticketReward')}
                                    </Text>
                                    <HStack className="gap-2">
                                        <Button
                                            size="md"
                                            variant="solid"
                                            onPress={() => setShowActionSheet(true)}
                                        >
                                            <ButtonText>{t('lottery.add')}</ButtonText>
                                        </Button>
                                    </HStack>
                                </HStack>
                                <Divider />
                            </VStack>
                            <ScrollView>
                                {
                                    selectedRewardOrder.map((e, index) => (
                                        <VStack key={index} className="gap-5">
                                            <HStack className="gap-3  p-3 justify-between">
                                                <HStack className="flex-1 items-center">
                                                    <Pressable
                                                        onPress={() => {
                                                            setValues((prev) =>
                                                                prev.filter((item) => item !== e.ticketRewardedOrderId)
                                                            );
                                                            setSelectedRewardOrder((prevState) =>
                                                                prevState.filter(
                                                                    (item) => item.ticketRewardedOrderId !== e.ticketRewardedOrderId
                                                                )
                                                            );
                                                        }}
                                                    >
                                                        <Icon as={TrashIcon} className="m-2 w-6 h-6 text-red-500" />
                                                    </Pressable>
                                                    <Pressable onPress={() => {
                                                        setShowActionSheet(false);
                                                        setSelectedRewardOrderEdit(e);
                                                        setShowActionSheetQuantity(true);
                                                        console.log(e);

                                                    }}>
                                                        <VStack className="gap-2">
                                                            <Text numberOfLines={1} className="text-md font-medium text-typography-900">
                                                                {e.ticketRewardedOrderId}
                                                            </Text>
                                                            <Text className="text-sm">{e.agencyName}</Text>
                                                        </VStack>
                                                    </Pressable>

                                                </HStack>
                                                <Pressable onPress={() => {
                                                    setShowActionSheet(false);
                                                    setSelectedRewardOrderEdit(e);
                                                    setShowActionSheetQuantity(true);
                                                    console.log(e);

                                                }}>
                                                    <HStack className="flex-1">
                                                        <VStack className="items-end gap-2 ">
                                                            <Text className="text-md font-medium text-typography-900">
                                                                {e.hasBankTransferRequestOrder ? 'CK' : ''}
                                                            </Text>
                                                            <Text>{new Intl.NumberFormat('de-DE').format(e.totalAmount ?? 0)}</Text>
                                                        </VStack>
                                                        <Icon as={ArrowRightIcon} className="m-2 w-6 h-6" />

                                                    </HStack>
                                                </Pressable>


                                            </HStack>
                                            {index !== selectedRewardOrder.length - 1 || selectedRewardOrder.length == 1 && <Divider />}
                                        </VStack>
                                    ))
                                }
                            </ScrollView>

                            <HStack className="text-lg px-4 py-4 justify-between bg-white border-t border-border-300 fixed bottom-0 left-0 right-0">
                                <Text className="text-slate-800 font-semibold">
                                    {t('lottery.total')}
                                </Text>
                                <Text className="text-slate-800 text-base font-semibold">
                                    {new Intl.NumberFormat('de-DE').format(handleTotal())}
                                </Text>
                            </HStack>
                        </VStack>
                    )} />
            </Tab.Navigator>

            <Actionsheet isOpen={showActionSheet} onClose={handleClose}>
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
                                <Text className="text-slate-900 bold" size="xl">{t('lottery.ticketRewardOrder')}</Text>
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
                    {
                        rewardOrderLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                            <FlatList

                                data={ticketRewardOrders}
                                keyExtractor={(item, index) => item.ticketRewardedOrderId || index.toString()}
                                renderItem={({ item }) => (
                                    <VStack className="gap-3 w-full">
                                        <HStack>
                                            <HStack className="gap-3">
                                                <Checkbox
                                                    size="md"
                                                    isInvalid={false}
                                                    isChecked={values.includes(item.ticketRewardedOrderId)}
                                                    isDisabled={false}
                                                    value={'aa'}
                                                    onChange={(value) => {
                                                        if (!values.includes(item.ticketRewardedOrderId)) {
                                                            setValues([...values, item.ticketRewardedOrderId]);

                                                        } else {
                                                            setValues((prev) =>
                                                                prev.filter((i) => i !== item.ticketRewardedOrderId)
                                                            );

                                                        }
                                                    }}
                                                >
                                                    <CheckboxIndicator>
                                                        <CheckboxIcon as={CheckIcon} />
                                                    </CheckboxIndicator>
                                                </Checkbox>
                                            </HStack>
                                            <HStack className="justify-between">
                                                <VStack className="rounded-lg px-4 py-4  w-1/2">
                                                    <Text className="" numberOfLines={1}>{item.ticketRewardedOrderId}</Text>
                                                    <Text>{item.businessAgencyName}</Text>

                                                </VStack>
                                                <VStack className="rounded-lg px-4 py-4  w-1/2">
                                                    <Text> {item.ticketRewardedOrderDate ? new Date(item?.ticketRewardedOrderDate!).toLocaleDateString('vi-VN') : null}
                                                    </Text>
                                                    <Text>{new Intl.NumberFormat('de-DE').format(item.totalAmount ?? 0)}</Text>

                                                </VStack>
                                            </HStack>
                                        </HStack>
                                    </VStack>

                                )}
                                ItemSeparatorComponent={() => <Box className="h-4" />} // Adds spacing between items
                                contentContainerStyle={{ paddingVertical: 10 }}
                            />
                        )
                    }
                    <Button
                        className="w-full mx-3 mt-4 bg-blue-600"
                        size="md"
                        variant="solid"
                        onPress={handleSelectedRewardOrder}
                    >
                        <ButtonText>{t('lottery.choose')}({values.length})</ButtonText>
                    </Button>
                </ActionsheetContent>

            </Actionsheet>
            <Actionsheet isOpen={showActionSheetQuantity} onClose={() => setShowActionSheetQuantity(false)}>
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
                                        setShowActionSheetQuantity(false)
                                    }}
                                >
                                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                </Pressable>
                                <Text className="text-slate-900 bold" size="xl">{t('lottery.ticketNumberNeedsDetailedInformation')}</Text>
                            </HStack>

                        </HStack>
                    </Box>
                    <ScrollView className="w-full max-h-[90%] min-h-[90%]" scrollEnabled={true}>
                        <VStack className="gap-5 py-2">
                            <HStack className="justify-between items-center">
                                <HStack className="flex-1">
                                    <Text>
                                        {t('15 triệu')}
                                    </Text>
                                </HStack>
                                <HStack className="flex-1 gap-3 ">
                                    {/* <Pressable
                                        onPress={() => {
                                            setSelectedRewardOrder((prevState) =>
                                                prevState.map((item) =>
                                                    item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                        ? {
                                                            ...item,
                                                            ticketDetail15: Math.max((item.ticketDetail15 ?? 0) - 1, 0),
                                                        }
                                                        : item
                                                )
                                            );
                                        }}
                                    >
                                        <Icon as={CircleMinus} className="text-typography-500 w-7 h-7" />
                                    </Pressable> */}
                                    {/* <TextInput
                                        style={{
                                            width: 100,
                                            height: 35,
                                            borderWidth: 1,

                                            borderRadius: 4,
                                            paddingLeft: 10,
                                            paddingRight: 10,

                                        }}
                                        maxLength={8}
                                        // defaultValue={selectedRewardOrderEdit?.ticketDetail15?.toString()}
                                        value={
                                            selectedRewardOrder.find(
                                                (item) => item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                            )?.ticketDetail15?.toString() ?? '0'
                                        }
                                        onChangeText={(text) => {
                                            const value = parseInt(text, 10);
                                            console.log(value);

                                            if (!text) {
                                                setSelectedRewardOrder((prevState) =>
                                                    prevState.map((item) =>
                                                        item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                            ? {
                                                                ...item,
                                                                ticketDetail15: 0,
                                                            }
                                                            : item
                                                    )
                                                );
                                                return;
                                            }
                                            if (!isNaN(value)) {
                                                setSelectedRewardOrder((prevState) =>
                                                    prevState.map((item) =>
                                                        item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                            ? {
                                                                ...item,
                                                                ticketDetail15: value,
                                                            }
                                                            : item
                                                    )
                                                );
                                            }
                                        }}
                                        keyboardType="numeric"
                                    /> */}
                                    <CurrencyInput className="w-full" value={
                                        selectedRewardOrder.find(
                                            (item) => item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                        )?.ticketDetail15
                                    } onChange={(e) => {
                                        if (!e) {
                                            setSelectedRewardOrder((prevState) =>
                                                prevState.map((item) =>
                                                    item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                        ? {
                                                            ...item,
                                                            ticketDetail15: 0,
                                                        }
                                                        : item
                                                )
                                            );
                                            return;
                                        }
                                        if (!isNaN(e)) {
                                            setSelectedRewardOrder((prevState) =>
                                                prevState.map((item) =>
                                                    item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                        ? {
                                                            ...item,
                                                            ticketDetail15: e,
                                                        }
                                                        : item
                                                )
                                            );
                                        }
                                    }} />
                                    {/* <Pressable
                                        onPress={() => {
                                            setSelectedRewardOrder((prevState) =>
                                                prevState.map((item) =>
                                                    item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                        ? {
                                                            ...item,
                                                            ticketDetail15: Math.max((item.ticketDetail15 ?? 0) + 1, 0),
                                                        }
                                                        : item
                                                )
                                            );
                                        }}
                                    >
                                        <Icon as={CirclePlus} className="text-typography-500 w-7 h-7" />
                                    </Pressable> */}
                                </HStack>
                            </HStack>

                            <HStack className="justify-between items-center">
                                <HStack className="flex-1 items-center gap-3">
                                    <Text>{t('30 triệu')}</Text>
                                </HStack>
                                <HStack className="flex-1 items-center gap-3 ">
                                    {/* Nút Giảm */}
                                    {/* <Pressable
                                            onPress={() => {
                                                setSelectedRewardOrder((prevState) =>
                                                    prevState.map((item) =>
                                                        item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                            ? {
                                                                ...item,
                                                                ticketDetail30: Math.max((item.ticketDetail30 ?? 0) - 1, 0),
                                                            }
                                                            : item
                                                    )
                                                );
                                            }}
                                        >
                                            <Icon as={CircleMinus} className="text-typography-500 w-7 h-7" />
                                        </Pressable> */}

                                    {/* Input */}
                                    {/* <TextInput
                                        style={{
                                            width: 100,
                                            height: 35,
                                            borderWidth: 1,
                                            borderRadius: 4,
                                            paddingLeft: 10,
                                            paddingRight: 10,
                                        }}
                                        maxLength={8}
                                        value={
                                            selectedRewardOrder.find(
                                                (item) => item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                            )?.ticketDetail30?.toString() ?? '0'
                                        }
                                        onChangeText={(text) => {
                                            const value = parseInt(text, 10);
                                            setSelectedRewardOrder((prevState) =>
                                                prevState.map((item) =>
                                                    item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                        ? {
                                                            ...item,
                                                            ticketDetail30: isNaN(value) ? 0 : value,
                                                        }
                                                        : item
                                                )
                                            );
                                        }}
                                        keyboardType="numeric"
                                    /> */}
                                    <CurrencyInput className="w-full" value={
                                        selectedRewardOrder.find(
                                            (item) => item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                        )?.ticketDetail30
                                    } onChange={(e) => {
                                        setSelectedRewardOrder((prevState) =>
                                            prevState.map((item) =>
                                                item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                    ? {
                                                        ...item,
                                                        ticketDetail30: isNaN(e) ? 0 : e,
                                                    }
                                                    : item
                                            )
                                        );
                                    }} />
                                    {/* Nút Tăng */}
                                    {/* <Pressable
                                        onPress={() => {
                                            setSelectedRewardOrder((prevState) =>
                                                prevState.map((item) =>
                                                    item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                        ? {
                                                            ...item,
                                                            ticketDetail30: Math.max((item.ticketDetail30 ?? 0) + 1, 0),
                                                        }
                                                        : item
                                                )
                                            );
                                        }}
                                    >
                                        <Icon as={CirclePlus} className="text-typography-500 w-7 h-7" />
                                    </Pressable> */}
                                </HStack>
                            </HStack>

                            <HStack className="justify-between items-center">
                                <HStack className="flex-1 items-center gap-3">
                                    <Text>
                                        {t('50 triệu')}
                                    </Text>
                                </HStack>
                                <HStack className="flex-1 items-center gap-3">
                                    {/* <Pressable
                                        onPress={() => {
                                            setSelectedRewardOrder((prevState) =>
                                                prevState.map((item) =>
                                                    item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                        ? {
                                                            ...item,
                                                            ticketDetail50: Math.max((item.ticketDetail50 ?? 0) - 1, 0),
                                                        }
                                                        : item
                                                )
                                            );
                                        }}
                                    >
                                        <Icon as={CircleMinus} className="text-typography-500 w-7 h-7" />
                                    </Pressable> */}
                                    {/* <TextInput
                                        style={{
                                            width: 100,
                                            height: 35,
                                            borderWidth: 1,

                                            borderRadius: 4,
                                            paddingLeft: 10,
                                            paddingRight: 10,

                                        }}
                                        maxLength={8}
                                        //    defaultValue={selectedRewardOrderEdit?.ticketDetail50?.toString()}
                                        value={
                                            selectedRewardOrder.find(
                                                (item) => item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                            )?.ticketDetail50?.toString() ?? '0'
                                        }
                                        onChangeText={(text) => {
                                            const value = parseInt(text, 10);
                                            if (!text) {
                                                setSelectedRewardOrder((prevState) =>
                                                    prevState.map((item) =>
                                                        item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                            ? {
                                                                ...item,
                                                                ticketDetail50: 0,
                                                            }
                                                            : item
                                                    )
                                                );
                                                return;
                                            }
                                            if (!isNaN(value)) {
                                                setSelectedRewardOrder((prevState) =>
                                                    prevState.map((item) =>
                                                        item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                            ? {
                                                                ...item,
                                                                ticketDetail50: value,
                                                            }
                                                            : item
                                                    )
                                                );
                                            }
                                        }}
                                        keyboardType="numeric"
                                    /> */}
                                    <CurrencyInput className="w-full" value={
                                        selectedRewardOrder.find(
                                            (item) => item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                        )?.ticketDetail50
                                    } onChange={(e) => {
                                        setSelectedRewardOrder((prevState) =>
                                            prevState.map((item) =>
                                                item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                    ? {
                                                        ...item,
                                                        ticketDetail50: e,
                                                    }
                                                    : item
                                            )
                                        );
                                    }} />
                                    {/* <Pressable
                                        onPress={() => {
                                            setSelectedRewardOrder((prevState) =>
                                                prevState.map((item) =>
                                                    item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                        ? {
                                                            ...item,
                                                            ticketDetail50: Math.max((item.ticketDetail50 ?? 0) + 1, 0),
                                                        }
                                                        : item
                                                )
                                            );
                                        }}
                                    >
                                        <Icon as={CirclePlus} className="text-typography-500 w-7 h-7" />
                                    </Pressable> */}
                                </HStack>
                            </HStack>
                            <HStack className="justify-between items-center">
                                <HStack className="flex-1 items-center gap-3">
                                    <Text>
                                        {t('2 tỉ')}
                                    </Text>
                                </HStack>
                                <HStack className="flex-1 items-center gap-3 ">
                                    {/* <Pressable
                                        onPress={() => {
                                            setSelectedRewardOrder((prevState) =>
                                                prevState.map((item) =>
                                                    item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                        ? {
                                                            ...item,
                                                            ticketDetail2T: Math.max((item.ticketDetail2T ?? 0) - 1, 0),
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

                                            borderRadius: 4,
                                            paddingLeft: 10,
                                            paddingRight: 10,

                                        }}
                                        maxLength={8}
                                        //  defaultValue={selectedRewardOrderEdit?.ticketDetail2T?.toString()}
                                        value={
                                            selectedRewardOrder.find(
                                                (item) => item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                            )?.ticketDetail2T?.toString() ?? '0'
                                        }
                                        onChangeText={(text) => {
                                            const value = parseInt(text, 10);
                                            if (!text) {
                                                setSelectedRewardOrder((prevState) =>
                                                    prevState.map((item) =>
                                                        item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                            ? {
                                                                ...item,
                                                                ticketDetail2T: 0,
                                                            }
                                                            : item
                                                    )
                                                );
                                                return;
                                            }
                                            if (!isNaN(value)) {
                                                setSelectedRewardOrder((prevState) =>
                                                    prevState.map((item) =>
                                                        item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                            ? {
                                                                ...item,
                                                                ticketDetail2T: value,
                                                            }
                                                            : item
                                                    )
                                                );
                                            }
                                        }}
                                        keyboardType="numeric"
                                    />
                                    <Pressable
                                        onPress={() => {
                                            setSelectedRewardOrder((prevState) =>
                                                prevState.map((item) =>
                                                    item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                        ? {
                                                            ...item,
                                                            ticketDetail2T: Math.max((item.ticketDetail2T ?? 0) + 1, 0),
                                                        }
                                                        : item
                                                )
                                            );
                                        }}
                                    >
                                        <Icon as={CirclePlus} className="text-typography-500 w-7 h-7" />
                                    </Pressable> */}
                                    <CurrencyInput className="w-full" value={
                                        selectedRewardOrder.find(
                                            (item) => item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                        )?.ticketDetail2T
                                    } onChange={(e) => {
                                        setSelectedRewardOrder((prevState) =>
                                            prevState.map((item) =>
                                                item.ticketRewardedOrderId === selectedRewardOrderEdit?.ticketRewardedOrderId
                                                    ? {
                                                        ...item,
                                                        ticketDetail2T: e,
                                                    }
                                                    : item
                                            )
                                        );
                                    }} />
                                </HStack>
                            </HStack>
                        </VStack>
                        <Button
                            className="w-full mx-3 mt-4 bg-blue-600"
                            size="md"
                            variant="solid"
                            onPress={() => setShowActionSheetQuantity(false)}
                        >
                            <ButtonText>{t('lottery.close')}</ButtonText>
                        </Button>
                    </ScrollView>


                </ActionsheetContent>
            </Actionsheet>
            {
                <Button
                    className="m-3 bg-blue-600"
                    size="md"
                    variant="solid"
                    onPress={onSubmit}
                    disabled={isLoading}
                >
                    {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                </Button>
            }

            <CalendarPicker visible={isCalendarVisible} onClose={function (): void {
                setCalendarVisible(false)
            }} onDateSelect={function (date: string): void {
                setValue('ticketRewardedOrderDeliveryDate', date)
                createReq.ticketRewardedOrderDeliveryDate = date;
                console.log(createReq.ticketRewardedOrderDeliveryDate);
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

export { CreateTicketRewardOrderDeliverScreen };
