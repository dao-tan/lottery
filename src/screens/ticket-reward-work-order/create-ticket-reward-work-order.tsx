import {
    Actionsheet,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    Box,
    Button,
    ButtonText,
    Checkbox,
    CheckboxIcon,
    CheckboxIndicator,
    CheckIcon,
    ChevronLeftIcon,
    Divider,
    Heading,
    HStack,
    Icon,
    Input,
    InputField,
    Pressable,
    ScrollView,
    Text,
    Textarea,
    TextareaInput,
    TrashIcon,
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

import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomSegmentedControl";
import { Footer } from "@expo/html-elements";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Plus } from "lucide-react-native";
import { isNullOrWhiteSpace } from "../../common/util/util";
import CalendarPicker from "../../components/system/calendar/calendar";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import { useUser } from "../../hooks";
import { TicketRewardedOrderDeliveryRes } from "../../hooks/domain/ticket-reward-order-delivery/types";
import { useTicketRewardOrderDeliveryAgency } from "../../hooks/domain/ticket-reward-order-delivery/use-ticket-reward-order-delivery";
import { TicketRewardedWorkOrderCreateReq, TicketRewardedWorkOrderDetailRes, TicketRewardedWorkOrderUpdateReq } from "../../hooks/domain/ticket-reward-work-order/types";
import { useTicketRewardWorkOrder } from "../../hooks/domain/ticket-reward-work-order/use-ticket-reward-work-order";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import { API_URL } from "../../services/instance";
import { useDepartment } from "../../hooks/domain/department/useDepartment";
import CmInput from "../../components/ui/cm-input/cm-input";
import { Platform } from "react-native";

const CreateTicketRewardWordOrderScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketRewardOrderScreen> }) => {
    const action = route.params.action;
    const customerCreateSchema = z.object({
        ticketRewardedWorkOrderId: z.string(),//MA BANG KE
        ticketRewardedWorkOrderDate: z.string().min(1, t("lottery.required"),),//NGAY BANG KE
        ticketRewardedOrderDeliveryId: z.string(),
        zoneName: z.string().min(1, t("lottery.required"),),//NGAY BANG KE
        startDate: z.string(),
        dueDate: z.string(),
        deliveryByUserFullName: z.string(),
        totalTicketRewardedOrder: z.string(),
        totalReceived: z.string(),
    });
    // let [createReq, setCreateReq] = useState<TicketRewardedWorkOrderCreateReq>({
    //     ticketRewardedWorkOrderId: '',
    //     ticketRewardedWorkOrderDate: new Date().toISOString(),
    //     statusId: 'PAYMENT_ORDER_STATUS_NEW',
    //     startDate: '',
    //     dueDate: '',
    //     deliveryById: '',
    //     totalTicketRewardedOrder: 0,
    //     totalReceived: 0,
    //     isUsed: true,
    //     //   details: [],
    //     description: null,
    //     requestId: null,
    //     details: null
    //     // members: [],
    //     // ticketRewardedOrderDeliveryId: '',
    // });
    let [createReq, setCreateReq] = useState<TicketRewardedWorkOrderDetailRes>({
        deliveryById: null,
        dueDate: null,
        members: [],
        ticketRewardedWorkOrderDate: null,
        ticketRewardedWorkOrderId: null,
        details: [],
        statusId: null,
        ticketRewardedOrderDeliveryId: null,
        zoneId: null
    });


    const [isLoading, setIsLoading] = useState(false);
    const [ticketRewardedOrderDeliveryId, setTicketRewardedOrderDeliveryId] = useState<string>('');
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);
    const { useGetAllTicketRewardOrderDeliveryQuery, useTicketRewardOrderDeliveryByIdQuery } = useTicketRewardOrderDeliveryAgency();
    const { data, isLoading: isTicketRewardOrderDeliveriesLoading, isError: isTicketRewardOrderDeliveriesError, isSuccess: isTicketRewardOrderDeliveriesSuccess } = useGetAllTicketRewardOrderDeliveryQuery({ status: 'TICKET_REWARDED_ORDER_DELIVERY_STATUS_DONE', isTicketRewardedWorkOrder: true });
    const [ticketRewardOrderDeliveries, setTicketRewardOrderDeliveries] = useState<TicketRewardedOrderDeliveryRes[]>();
    const { data: ticketRewardOrderDeliveryByIdRes, isSuccess: isTicketRewardOrderDeliverySuccess } = useTicketRewardOrderDeliveryByIdQuery(ticketRewardedOrderDeliveryId);
    const { useGetAllUserQuery } = useUser();
    const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: userError, refetch: getAllUser } = useGetAllUserQuery();
    const { useTicketRewardWordOrderByIdQuery, useUpdateTicketRewardWorkOrderMutation, useCreateTicketRewardWorkOrderMutation } = useTicketRewardWorkOrder();
    const { data: res, isSuccess: isDetailSuccess } =
        action === Actions.Edit ? useTicketRewardWordOrderByIdQuery(route.params?.id!) : { data: null, };
    const [filteredUsers, setFilteredUsers] = useState(users);
    const { useGetUserOfDepartmentQuery } = useDepartment();
    const { data: departmentUsers, isSuccess: isUserDepartmentSuccess, isLoading: isUserDepartmentLoading, } = useGetUserOfDepartmentQuery("06");
    const [values, setValues] = useState<string[]>([])
    const { control, handleSubmit, setValue, formState: { errors }, reset } = useForm<LoginSchemaType>({
        resolver: zodResolver(customerCreateSchema),
        defaultValues: {
            ticketRewardedWorkOrderDate: new Date().toISOString(),
        },
    });
    const { mutateAsync: create } = useCreateTicketRewardWorkOrderMutation();
    const { mutateAsync: update } = useUpdateTicketRewardWorkOrderMutation();

    const [isCalendarVisible, setCalendarVisible] = useState(false);
    const [isCalendarStartDateVisible, setCalendarStartDateVisible] = useState(false);
    const [isCalendarDueDateVisible, setCalendarDueDateVisible] = useState(false);
    type LoginSchemaType = z.infer<typeof customerCreateSchema>;
    const onSubmit = async () => {
        if (!createReq.ticketRewardedWorkOrderDate || !createReq.ticketRewardedOrderDeliveryId || !createReq.startDate || !createReq.dueDate || !createReq.deliveryById || !createReq.members) {
            alert(t('lottery.pleaseEnterFullRequired'));
            return;
        }
        setIsLoading(true);
        if (action == Actions.New) {
            try {
                const payload = {
                    ...createReq
                } as unknown as TicketRewardedWorkOrderCreateReq

                await create(payload);
                setIsLoading(false);
                setIsDialogOpen(true);
            } catch (error) {
                if (error == "message.paymentOrderIdExisted") {
                    console.log(error);
                    setIsDialogOpenError(true);

                }
                setIsLoading(false);
            }
        }
        if (action == Actions.Edit && createReq.ticketRewardedWorkOrderId != null) {
            try {
                const payload = {
                    ...createReq
                } as unknown as TicketRewardedWorkOrderUpdateReq
                await update({ id: createReq.ticketRewardedWorkOrderId, req: payload });
                setIsLoading(false);
                setIsDialogOpen(true);
            } catch (error) {
                console.error('Error updating order:', error);
                setIsLoading(false);
            }
        }

    };
    const [showActionSheet, setShowActionSheet] = useState(false)
    const [showActionSheetExpense, setShowActionSheetExpense] = useState(false)

    const handleClose = () => {
        setShowActionSheet(false);
        setShowActionSheetExpense(false);
        setIsDialogOpenError(false);
        setIsDialogOpen(false);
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
        if (data && isTicketRewardOrderDeliveriesSuccess) {

            const tickets = data.filter(t => isNullOrWhiteSpace(t.ticketRewardedWorkOrderId!));
            setTicketRewardOrderDeliveries(tickets);

        }
    }, [isTicketRewardOrderDeliveriesSuccess])
    useEffect(() => {
        if (users && isSuccessUser) {
            setFilteredUsers(users)
        }
    }, [isSuccessUser])
    useEffect(() => {
        if (res && isDetailSuccess && action === Actions.Edit) {
            reset({
                ticketRewardedWorkOrderId: res.ticketRewardedWorkOrderId || '',
                ticketRewardedWorkOrderDate: res?.ticketRewardedWorkOrderDate || new Date().toISOString(),
                ticketRewardedOrderDeliveryId: res.ticketRewardedOrderDeliveryId || '',
                zoneName: res.zoneName || '',
                startDate: res.startDate || '',
                dueDate: res?.dueDate || new Date().toISOString(),
                deliveryByUserFullName: res.deliveryByUserFullName || '',
                totalTicketRewardedOrder: new Intl.NumberFormat('de-DE').format(res.totalTicketRewardedOrder ?? 0),
                totalReceived: new Intl.NumberFormat('de-DE').format(res.totalReceived ?? 0),
            });

            // setTicketRewardedOrderDeliveryId(res.ticketRewardedOrderDeliveryId ?? '');
            let ids = res.members.map((e) => e.receivedById);
            setValues([...ids]);

            // Cập nhật state bằng prevState để đảm bảo bất đồng bộ
            setCreateReq((prevState) => ({
                ...prevState,
                ticketRewardedWorkOrderId: res.ticketRewardedWorkOrderId,
                ticketRewardedWorkOrderDate: res.ticketRewardedWorkOrderDate,
                statusId: res.statusId,
                startDate: res.startDate ?? '',
                dueDate: res.dueDate,
                deliveryById: res.deliveryById,
                totalTicketRewardedOrder: res.totalTicketRewardedOrder,
                totalReceived: res.totalReceived,
                description: res.description,
                isUsed: res.isUsed,
                requestId: res.requestId,
                members: res.members ?? [],
                ticketRewardedOrderDeliveryId: res.ticketRewardedOrderDeliveryId ?? '',
                details: res.details,
            }));
        }
    }, [isDetailSuccess]);
    useEffect(() => {
        if (ticketRewardOrderDeliveryByIdRes && isTicketRewardOrderDeliverySuccess) {
            let totalReceived = ticketRewardOrderDeliveryByIdRes.details.reduce((prev, curr) => prev + curr.totalTicketQuantity, 0);
            setValue('totalTicketRewardedOrder', new Intl.NumberFormat('de-DE').format(ticketRewardOrderDeliveryByIdRes.totalTicketRewardedOrder ?? 0));
            setValue('totalReceived', new Intl.NumberFormat('de-DE').format(totalReceived));
            createReq.zoneId = ticketRewardOrderDeliveryByIdRes.zoneId;
            createReq.zoneName = ticketRewardOrderDeliveryByIdRes.zoneName;
            createReq.totalTicketRewardedOrder = ticketRewardOrderDeliveryByIdRes.totalTicketRewardedOrder;
            if (ticketRewardOrderDeliveryByIdRes.details.length) {
                createReq.totalReceived = totalReceived;
                createReq.details = ticketRewardOrderDeliveryByIdRes.details.map((detail) => ({
                    ticketRewardedWorkOrderDetailId: null,
                    dueDate: createReq.dueDate, // replace "value" with the actual due date
                    totalTicketCountingSmallPrizeScreen: 0,
                    totalTicketCountingBigPrizeScreen: 0,
                    spareTicketCount: 0,
                    missingTicketCount: 0,
                    ticketRewardedOrderId: detail.ticketRewardedOrderId,
                    agencyName: detail.agencyName,
                    totalCheckedTicketCount: 0,
                    totalTicketQuantity: detail.totalTicketQuantity,
                    remark: null
                }))
            }
        }
    }, [isTicketRewardOrderDeliverySuccess]);
    const handleSaveCheckBox = () => {
        let members = users
            ?.filter((e) => values.includes(e.id))
            .map((user) => ({
                ticketRewardedWorkOrderMemberId: '',
                ticketRewardedWorkOrderId: createReq.ticketRewardedWorkOrderId ?? '',
                receivedById: user.id,
                receivedByUserFullName: user.fullName ?? '',
                receivedByUserImageUrl: user.imageUrl ?? '',
            }));
        setCreateReq((prev) => ({
            ...prev,
            members: members ?? [],
        }));

        setShowActionSheet(false);
    };
    const showCalendar = () => {
        setCalendarVisible(true);
    };

    const onChooseTicketRewardDelivery = () => {
        if (!ticketRewardOrderDeliveries || !createReq.ticketRewardedOrderDeliveryId) return;
        const selectedAgency = ticketRewardOrderDeliveries!.find(ticket => ticket.ticketRewardedOrderDeliveryId === createReq.ticketRewardedOrderDeliveryId);
        if (selectedAgency) {
            setValue('zoneName', selectedAgency.zoneName ?? '');
            setTicketRewardedOrderDeliveryId(selectedAgency.ticketRewardedOrderDeliveryId);
        }
    }
    const calculateTotals = () => {
        return createReq.details.reduce(
            (totals, item) => {
                totals.totalQuantity += item.totalTicketQuantity || 0;
                return totals;
            },
            {
                totalQuantity: 0,
            }
        );
    };
    const handleSearch = (text: string) => {
        if (!users) return;
        const filtered = users!.filter((user) =>
            user?.fullName?.toLowerCase().includes(text.toLowerCase()) ||
            user?.email?.toLowerCase().includes(text.toLowerCase())
        );

        setFilteredUsers(filtered);
    };
    const [tabIndex, setTabIndex] = useState(0);

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1">
                <Box>
                    <MobileHeader title={t('lottery.ticketRewardedWorkOrder')} />
                </Box>
                <CustomSegmentedControl
                    values={[t('lottery.detail'), t('lottery.handoverInformation*')]}
                    selectedIndex={tabIndex}
                    onChange={
                        setTabIndex}
                />

                {tabIndex == 0 && (
                    <VStack className="h-full w-full bg-background-0">
                        {isTicketRewardOrderDeliveriesLoading || isUserLoading || isUserDepartmentLoading ? <ActivityIndicator className="items-center" size="small" /> : (isTicketRewardOrderDeliveriesError || userError) ? <Heading>Vui lòng kiểm tra kết nối</Heading> : (
                            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
                                style={{ flex: 1 }}>
                                <ScrollView showsVerticalScrollIndicator={false}
                                    contentContainerStyle={{
                                        paddingBottom: 160,
                                        flexGrow: 1,
                                    }}>
                                    <VStack className="gap-4 p-4 w-full">
                                        <CmFormInput
                                            className="w-full"
                                            name="ticketRewardedWorkOrderId"
                                            control={control}
                                            placeholder="lottery.autoGenerateCode"
                                            label="lottery.voteNumber"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading || action == Actions.Edit}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                createReq.ticketRewardedWorkOrderId = value
                                            }}
                                        />
                                        <Pressable onPress={showCalendar}>
                                            <CmFormInput
                                                className="w-full"
                                                name="ticketRewardedWorkOrderDate"
                                                control={control}
                                                label="lottery.dateFounded"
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
                                            name="ticketRewardedOrderDeliveryId"
                                            control={control}
                                            label="lottery.ticketRewardedOrderDelivery"
                                            type="select"
                                            isReadOnly={isLoading}
                                            isRequired={true}
                                            onInputChange={function (value: string): void {
                                                createReq.ticketRewardedOrderDeliveryId = value;
                                                onChooseTicketRewardDelivery();

                                            }}
                                            validationSchema={customerCreateSchema}
                                            options={ticketRewardOrderDeliveries?.map((e) => ({
                                                label: `[${e.zoneName}] ${e.ticketRewardedOrderDeliveryId}`,
                                                value: e.ticketRewardedOrderDeliveryId ?? "",
                                            }))}
                                            errors={errors}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="zoneName"
                                            control={control}
                                            label="lottery.region"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={true}
                                            isRequired={true}
                                            validationSchema={customerCreateSchema}
                                        />
                                        <Pressable onPress={() => setCalendarStartDateVisible(true)}>
                                            <CmFormInput
                                                className="w-full"
                                                name="startDate"
                                                control={control}
                                                label="lottery.startDate"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                isReadOnly={true}
                                                validationSchema={customerCreateSchema}
                                                isRequired={true}
                                                handleInPutPress={() => setCalendarStartDateVisible(true)}
                                                type="datepicker" />
                                        </Pressable>
                                        <Pressable onPress={() => setCalendarDueDateVisible(true)}>
                                            <CmFormInput
                                                className="w-full"
                                                name="dueDate"
                                                control={control}
                                                label="lottery.dueDate"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                isReadOnly={true}
                                                validationSchema={customerCreateSchema}
                                                isRequired={true}
                                                handleInPutPress={() => setCalendarDueDateVisible(true)}
                                                type="datepicker" />
                                        </Pressable>
                                        <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="deliveryByUserFullName"
                                            control={control}
                                            label={t("lottery.shipper")}
                                            type="select"
                                            isReadOnly={isLoading}
                                            isRequired={true}
                                            onInputChange={function (value: string): void {
                                                createReq.deliveryById = value;

                                            }}
                                            validationSchema={customerCreateSchema}
                                            options={users?.map((e) => ({
                                                label: e.fullName ?? "",
                                                value: e.id ?? "",
                                            }))}
                                            errors={errors}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="totalTicketRewardedOrder"
                                            control={control}
                                            label="lottery.numberOfStatements"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={true}
                                            validationSchema={customerCreateSchema}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="totalReceived"
                                            control={control}
                                            label="lottery.amountReceived"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={true}
                                            validationSchema={customerCreateSchema}
                                        />
                                        <Text className="text-lg text-black font-medium">
                                            {t('lottery.description')}
                                        </Text>
                                        <Textarea size="lg" isReadOnly={isLoading}>
                                            <TextareaInput className='text-black text-xl' defaultValue={createReq.description ?? ''}
                                                onChangeText={(value) => {
                                                    createReq.description = value;

                                                }}
                                            />
                                        </Textarea>
                                        {/* <VStack className="gap-2">
                                        <HStack className=" flex justify-between">
                                            <HStack>
                                                <Text
                                                    className="text-lg text-black font-medium max-w-screen-50 "
                                                >
                                                    {t('lottery.receiveBy')}
                                                </Text>
                                                <Text
                                                    className="text-lg text-red-600 font-medium max-w-screen-50 "
                                                >
                                                    *
                                                </Text>
                                            </HStack>
                                            <Pressable onPress={() => setShowActionSheet(true)}>
                                                <HStack className="border border-slate-200 justify-between items-center rounded-md p-2 bg-slate-200">
                                                    <Icon as={Plus} className=" flex justify-between items-center" />
                                                </HStack>
                                            </Pressable>
                                        </HStack>
                                        <View className="flex flex-wrap gap-2">
                                            {Array.isArray(createReq.members) && createReq.members.length > 0 ? (
                                                createReq.members.map((member, index) => (
                                                    <View
                                                        key={index}
                                                        className="flex-row bg-slate-100 rounded-md items-center p-4"
                                                    >
                                                        <Avatar className="bg-slate-400 mr-2" size="sm" >
                                                            <AvatarFallbackText >{member.receivedByUserFullName}</AvatarFallbackText>
                                                            <AvatarImage
                                                                source={{
                                                                    uri: (API_URL ?? '') + member.receivedByUserImageUrl
                                                                }}
                                                            />
                                                        </Avatar>
                                                        <Text className="text-slate-700 font-medium flex-1">
                                                            {member.receivedByUserFullName}
                                                        </Text>
                                                        <Pressable onPress={() => {
                                                            let removeValues = values.filter((e) => e != member.receivedById)
                                                            setValues([...removeValues]
                                                            );
                                                            let members = createReq.members.filter((e) => e.receivedById != member.receivedById)
                                                            setCreateReq((prev) => ({
                                                                ...prev,
                                                                members: members ?? [],
                                                            }));
                                                        }}>
                                                            <Icon as={TrashIcon} className="text-red-500 flex justify-between items-center" />
                                                        </Pressable>
                                                    </View>
                                                ))
                                            ) : (
                                                null
                                            )}
                                        </View>


                                    </VStack>*/}
                                    </VStack>

                                </ScrollView>
                            </KeyboardAvoidingView>
                        )}

                    </VStack>

                )}

                {tabIndex == 1 && (
                    isTicketRewardOrderDeliveriesLoading || isUserDepartmentLoading ? <ActivityIndicator className="items-center" size="small" /> :
                        <VStack className="flex-1 gap-2">
                            <ScrollView >
                                <VStack className="border border-border-300 rounded-lg p-4 m-3 gap-7" space="sm">
                                    <HStack className="flex justify-between items-center">
                                        <Text
                                            className="text-typography-900 font-bold flex-shrink"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.handoverInformation*')}
                                        </Text>
                                    </HStack>
                                    <Divider />
                                    {createReq.details &&
                                        createReq.details.map((e, index) => {
                                            console.log('e', e);

                                            return (
                                                <VStack key={index} className="gap-2">
                                                    <HStack className="justify-between ">
                                                        <VStack className="gap-2">
                                                            <Text className="text-md font-medium text-typography-900">
                                                                {e.ticketRewardedOrderId}
                                                            </Text>
                                                            <Text className="text-md">
                                                                {e.agencyName}
                                                            </Text>
                                                        </VStack>
                                                        <VStack className="gap-2 items-end">
                                                            <Text className="text-md font-medium text-typography-900">
                                                                {t('lottery.amountReceived')}
                                                            </Text>
                                                            <Text className="text-md">
                                                                {new Intl.NumberFormat('de-DE').format(e.totalTicketQuantity)}
                                                            </Text>
                                                        </VStack>
                                                    </HStack>
                                                    <CmInput
                                                        className="w-full ios:pb-20 android:pb-10"
                                                        label={t("lottery.shipper")}
                                                        type="select"
                                                        isReadOnly={isLoading}
                                                        isRequired={true}
                                                        onInputChange={(value: string) => {
                                                            setCreateReq((prev) => {
                                                                const newDetails = [...prev.details];
                                                                newDetails[index] = { ...newDetails[index], performerId: value };
                                                                return { ...prev, details: newDetails };
                                                            });
                                                        }}
                                                        defaultValue={e.performerId}
                                                        options={departmentUsers?.map((user) => ({
                                                            label: user.fullName ?? "",
                                                            value: user.id ?? "",
                                                        }))}
                                                    />
                                                </VStack>
                                            );
                                        })
                                    }

                                </VStack>
                            </ScrollView>
                            <HStack className="text-lg px-4 py-4 justify-between bg-white border-t border-border-300 fixed bottom-0 left-0 right-0">
                                <Text className="text-slate-800 font-semibold">
                                    {t('lottery.total')}
                                </Text>
                                <Text className="text-slate-800 text-base font-semibold">
                                    {new Intl.NumberFormat('de-DE').format(calculateTotals().totalQuantity)}
                                </Text>
                            </HStack>
                        </VStack>

                )}

            </VStack >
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
                <ActionsheetContent className="w-full ios:pb-20 android:pb-10" style={{ maxHeight: '90%', minHeight: '90%', borderRadius: 12 }}>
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
                                <Text className="text-slate-900 bold" size="xl">{t('lottery.incomeExpenditure')}

                                </Text>
                            </HStack>

                        </HStack>
                    </Box>
                    <HStack space="md" className="items-center w-full py-4">
                        <Input size="md" className="text-center  border-border-100 flex-1">
                            <InputField
                                placeholder={t("lottery.searchByNameEmployeeEmail")}
                                // defaultValue={searchText}
                                onChangeText={(e) => handleSearch(e)}
                            />
                        </Input>
                    </HStack>
                    <ScrollView className="w-full" scrollEnabled={true}>
                        {isUserLoading ? (
                            <ActivityIndicator className="items-center" size="small" />
                        ) : (
                            <VStack>
                                {filteredUsers?.map((e, index) => (
                                    <VStack className="gap-2 w-full" key={e.id || index}>
                                        <Pressable onPress={() => {
                                            if (!values.includes(e.id)) {
                                                setValues([...values, e.id]);
                                            } else {
                                                setValues((prev) =>
                                                    prev.filter((item) => item !== e.id)
                                                );
                                            }
                                        }}>
                                            <HStack>
                                                <HStack className="gap-2">
                                                    <Checkbox
                                                        size="md"
                                                        isInvalid={false}
                                                        isChecked={values.includes(e.id)}
                                                        isDisabled={false}
                                                        value={'aa'}
                                                        onChange={(value) => {
                                                            if (!values.includes(e.id)) {
                                                                setValues([...values, e.id]);
                                                            } else {
                                                                setValues((prev) =>
                                                                    prev.filter((item) => item !== e.id)
                                                                );
                                                            }
                                                        }}
                                                    >
                                                        <CheckboxIndicator>
                                                            <CheckboxIcon as={CheckIcon} />
                                                        </CheckboxIndicator>
                                                    </Checkbox>
                                                </HStack>
                                                <VStack className="rounded-lg px-4 py-4">
                                                    <Text numberOfLines={1}>{e.fullName}</Text>
                                                    <Text>{e.email}</Text>
                                                </VStack>
                                            </HStack>
                                        </Pressable>

                                    </VStack>
                                ))}
                            </VStack>
                        )}
                    </ScrollView>
                    <Button
                        className="w-full mx-3 mt-4 bg-primary"
                        size="md"
                        variant="solid"
                        onPress={handleSaveCheckBox}
                    >
                        <ButtonText>{t('lottery.done2')}({values.length})</ButtonText>
                    </Button>
                </ActionsheetContent>
            </Actionsheet>
            <Actionsheet isOpen={showActionSheetExpense} onClose={handleClose}>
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


                    <Button
                        className="w-full mx-3 mt-4 bg-primary"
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
                setValue('ticketRewardedWorkOrderDate', date)
                createReq.ticketRewardedWorkOrderDate = date;
                setCalendarVisible(false)
            }} />
            <CalendarPicker visible={isCalendarStartDateVisible} onClose={function (): void {
                setCalendarStartDateVisible(false)
            }} onDateSelect={function (date: string): void {
                setValue('startDate', date)
                createReq.startDate = date;
                setCalendarStartDateVisible(false)
            }} />
            <CalendarPicker visible={isCalendarDueDateVisible} onClose={function (): void {
                setCalendarVisible(false)
            }} onDateSelect={function (date: string): void {
                setValue('dueDate', date)
                createReq.dueDate = date;
                setCalendarDueDateVisible(false)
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
        </View >
    );
};
export { CreateTicketRewardWordOrderScreen };

