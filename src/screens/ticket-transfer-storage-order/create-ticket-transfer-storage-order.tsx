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
import { useTicketTransferStorageOrder } from "@/src/hooks/domain/ticket-transfer-storage-order/use-ticket-transfer-storage-order";
import { useUser } from "../../hooks";
import { useTicketType } from "../../hooks/domain/ticket-type/use-ticket-type";
import CalendarPicker from "../../components/system/calendar/calendar";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import { Actions, RootStackParamList } from "../../navigation/types";
import { Paths } from "../../navigation/paths";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";
import { TicketTransferStorageOrderDetailReq, TicketTransferStorageOrderReq } from "@/src/hooks/domain/ticket-transfer-storage-order/types";

const CreateTicketTransferStorageOrderScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketTransferStorageOrderScreen> }) => {
    const action = route.params.action;
    const customerCreateSchema = z.object({
        ticketTransferStorageOrderId: z.string(),//MA phiếu BGVT NKLT
        ticketTransferStorageOrderDate: z.string().min(1, t("lottery.required"),),//Ngày bàn giao 
        stubsExpertiseStartDate: z.string().min(1, t("lottery.required"),),//Ngày bắt đầu thẩm định
        stubsExpertiseEndDate: z.string().min(1, t("lottery.required"),),//Ngày kết thúc thẩm định
        statusId: z.string().min(1, t("lottery.required"),),//Trạng thái
        ticketTypeId: z.string(),//Loại vé
        ticketTypePriceId: z.string().min(1, t("lottery.required"),),//Mệnh giá vé
        deliveryById: z.string().min(1, t("lottery.required"),),//Người giao
        deliveryByDepartmentName: z.string(),//Đơn vị giao
        receivedById: z.string().min(1, t("lottery.required"),),//Người nhận
        receivedByDepartmentName: z.string(),//Đơn vị nhận
        remark: z.string(),//Ghi chú
        requestId: z.string(),//Yêu cầu
        isUsed: z.boolean(),//Trạng thái sử dụng
    });

    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    
    const { useGetAllUserQuery } = useUser();
    const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: isUserError } = useGetAllUserQuery();

    const { useTicketTypeByIdQuery } = useTicketType();
    const { data: ticketTypes } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');
    
    const tickets =  [
        {
            label: 'vé số truyền thống',
            value: 'ITEM_TYPE_VTT',
        },
    ];

    const { useUpdateTicketTransferStorageOrderMutation, useCreateTicketTransferStorageOrderMutation, useGetAllTicketTransferStorageOrderQuery, useTicketTransferStorageOrderByIdQuery } = useTicketTransferStorageOrder();
    const { mutateAsync: updateTicketTransferStorageOrderAsync, isSuccess: isUpdateSuccess, } = useUpdateTicketTransferStorageOrderMutation();
    const { mutateAsync: createTicketTransferStorageOrderAsync, isSuccess: isCreateSuccess, isError: isCreateError, error: createError } = useCreateTicketTransferStorageOrderMutation();
    const { data: res,  isSuccess: isDetailSuccess, refetch: getTicketTransferStorageOrderById } = action === Actions.Edit ? useTicketTransferStorageOrderByIdQuery(route.params?.id!) : { data: null, };
    
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);

    const [ticketTransferStorageOrderReq, setTicketTransferStorageOrderReq] = React.useState<TicketTransferStorageOrderReq>({
        ticketTransferStorageOrderId: '',
        ticketTransferStorageOrderDate: new Date().toISOString(),
        statusId: 'TICKET_TRANSFER_STORAGE_ORDER_NEW',
        ticketTypeId: 'ITEM_TYPE_VTT',
        ticketTypePriceId: '',
        deliveryById: '',
        deliveryByDepartmentName: '',
        receivedById: '',
        receivedByDepartmentName: '',
        stubsExpertiseStartDate: new Date().toISOString(),
        stubsExpertiseEndDate: new Date().toISOString(),
        remark: '',
        requestId: '',
        isUsed: true,
        details: [],
    });

    const { control, handleSubmit, getValues, setValue, formState: { errors }, reset } = useForm<LoginSchemaType>({
        resolver: zodResolver(customerCreateSchema),
        defaultValues: {
            ticketTransferStorageOrderDate: new Date().toISOString(),
            stubsExpertiseStartDate: new Date().toISOString(),
            stubsExpertiseEndDate: new Date().toISOString(),
            ticketTypeId: 'ITEM_TYPE_VTT',
        },
    });
    type LoginSchemaType = z.infer<typeof customerCreateSchema>;

    const [selectedTransferStorageOrders, setSelectedTransferStorageOrders] = useState<TicketTransferStorageOrderDetailReq[]>([]);

    const handleDepartmentUserDelivery = (id: string) => {
        if (!users) return;
        var res = users!.find(d => d.id === id)?.departmentName?.toString();
        setValue('deliveryByDepartmentName', res ?? '')
    }
    
    const handleDepartmentUserReceive = (id: string) => {
        if (!users) return;
        var res = users!.find(d => d.id === id)?.departmentName?.toString();
        setValue('receivedByDepartmentName', res ?? '')
    }

    const [isCalendarVisible, setCalendarVisible] = useState(false);
    const showCalendar = () => {
        setCalendarVisible(true);
    };

    const [isCalendarVisible2, setCalendarVisible2] = useState(false);
    const showCalendar2 = () => {
        setCalendarVisible2(true);
    };

    const [isCalendarVisible3, setCalendarVisible3] = useState(false);
    const showCalendar3 = () => {
        setCalendarVisible3(true);
    };

    useEffect(() => {
        if (isDetailSuccess && res && action == Actions.Edit) 
        {
            // reset({
            //     ticketRewardedOrderId: res.ticketRewardedOrderId || '',
            //     ticketRewardedOrderDate: res.ticketRewardedOrderDate || new Date().toISOString(),
            //     businessAgencyMemberId: res.businessAgencyMemberName || '',
            //     businessAgencyId: res.businessAgencyName || '',
            //     ticketTypePriceId: res.ticketTypePriceName || '',
            //     customerTypeId: res.customerTypeName ?? '',
            //     receivedById: res.receivedUserName || '',
            // });
            // ticketRewardedOrderReq.ticketRewardedOrderDate = res.ticketRewardedOrderDate;
            // ticketRewardedOrderReq.isUsed = true;
            // ticketRewardedOrderReq.businessAgencyMemberId = res.businessAgencyMemberId;
            // ticketRewardedOrderReq.businessAgencyId = res?.businessAgencyId!;
            // ticketRewardedOrderReq.ticketTypePriceId = res.ticketTypePriceId;
            // ticketRewardedOrderReq.ticketRewardedOrderId = res.ticketRewardedOrderId;
            // ticketRewardedOrderReq.customerTypeId = res.customerTypeId;
            // ticketRewardedOrderReq.receivedById = res.receivedById;
            // ticketRewardedOrderReq.customerName = res.customerName;
            // ticketRewardedOrderReq.citizenIdNumber = res.citizenIdNumber;
            // ticketRewardedOrderReq.customerAddress = res.customerAddress;
            // ticketRewardedOrderReq.requestId = res.requestId;
            // if (res.businessAgencyMemberId) {
            //     setCustomer(res.businessAgencyMemberId!);
            //     onChooseAgency();
            // }
            // setCustomerType(res.customerTypeId);
            // if (Array.isArray(res.ticketRewardedOrderDetails)) {
            //     const ids = res.ticketRewardedOrderDetails.map(t => t.prizeStructureDetailId ?? '');
            //     setValues(ids);
            //     setSelectedTransferStorageOrders(res.ticketRewardedOrderDetails);
            // }
        }

    }, [ isDetailSuccess ]);

    const onSubmit = async () => {
        // console.log(ticketRewardedOrderReq);

        // calculateTotal();
        // ticketRewardedOrderReq.ticketRewardedOrderDetails = [...selectedTransferStorageOrders]

        setIsLoading(true);
        console.log('Long');
        if (!ticketTransferStorageOrderReq.ticketTransferStorageOrderDate || !ticketTransferStorageOrderReq.stubsExpertiseStartDate 
            || !ticketTransferStorageOrderReq.stubsExpertiseEndDate || !ticketTransferStorageOrderReq.ticketTypePriceId
            || !ticketTransferStorageOrderReq.deliveryById || !ticketTransferStorageOrderReq.receivedById) {
            alert(t('lottery.pleaseEnterFullRequired'));
            return;
        }
        
        if (action == Actions.New) {
            console.log(ticketTransferStorageOrderReq);
            console.log('Long1');
            try {
                await createTicketTransferStorageOrderAsync(ticketTransferStorageOrderReq)
                setIsLoading(false);
            } catch (error) {
                if (error == "message.ticketTransferStorageOrderIdAlreadyInSystem") {
                    console.log(error);
                    setIsDialogOpenError(true);
                    setIsLoading(false);
                }
            }
        }

        if (action == Actions.Edit && ticketTransferStorageOrderReq.ticketTransferStorageOrderId != null) {
            console.log(ticketTransferStorageOrderReq);
            console.log('Long2');
            try {
                await updateTicketTransferStorageOrderAsync({ id: ticketTransferStorageOrderReq.ticketTransferStorageOrderId!, req: ticketTransferStorageOrderReq })
                setIsLoading(false);

            } catch (error) {
                console.error('Error updating order:', error);
                setIsLoading(false);
            }
        }
    };

    const handleClose = () => {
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

    

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1">
                <Box className="md:hidden">
                    <MobileHeader title={t('lottery.ticketTransferStorageOrderCreate')} />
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
                                { isUserLoading ? <ActivityIndicator className="items-center" size="small" /> : (isUserError) ? <Heading>Error fetching todos</Heading> : (
                                    <ScrollView showsVerticalScrollIndicator={false}
                                        contentContainerStyle={{
                                            paddingBottom: 160,
                                            flexGrow: 1,
                                        }}>
                                        <VStack className="gap-4 p-4 w-full">
                                            <CmFormInput
                                                isRequired={true}
                                                className="w-full"
                                                name="ticketRewardedOrderId"
                                                control={control}
                                                placeholder="lottery.autoGenerateCode"
                                                label="lottery.votes"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                isReadOnly={isLoading || action == Actions.Edit}
                                                validationSchema={customerCreateSchema}
                                                onInputChange={function (value: string): void {
                                                    ticketTransferStorageOrderReq.ticketTransferStorageOrderId = value;
                                                }}
                                            />
                                            <Pressable onPress={showCalendar}>
                                                <CmFormInput
                                                    className="w-full"
                                                    name="ticketTransferStorageOrderDate"
                                                    control={control}
                                                    label="lottery.handoverDate"
                                                    handleKeyPress={handleKeyPress}
                                                    errors={errors}
                                                    isReadOnly={true}
                                                    validationSchema={customerCreateSchema}
                                                    isRequired={true}
                                                    handleInPutPress={() => showCalendar()}
                                                    type="datepicker" />
                                            </Pressable>
                                            <Pressable onPress={showCalendar2}>
                                                <CmFormInput
                                                    className="w-full"
                                                    name="stubsExpertiseStartDate"
                                                    control={control}
                                                    label="lottery.appraisalStartDate"
                                                    handleKeyPress={handleKeyPress}
                                                    errors={errors}
                                                    isReadOnly={true}
                                                    validationSchema={customerCreateSchema}
                                                    isRequired={true}
                                                    handleInPutPress={() => showCalendar2()}
                                                    type="datepicker" />
                                            </Pressable>
                                            <Pressable onPress={showCalendar}>
                                                <CmFormInput
                                                    className="w-full"
                                                    name="stubsExpertiseEndDate"
                                                    control={control}
                                                    label="lottery.appraisalEndDate"
                                                    handleKeyPress={handleKeyPress}
                                                    errors={errors}
                                                    isReadOnly={true}
                                                    validationSchema={customerCreateSchema}
                                                    isRequired={true}
                                                    handleInPutPress={() => showCalendar3()}
                                                    type="datepicker" />
                                            </Pressable>
                                            <CmFormInput
                                                isReadOnly={true}
                                                className="w-full ios:pb-20 android:pb-10"
                                                name="ticketTypeId"
                                                control={control}
                                                label="com.itemType"
                                                type="select"
                                                options={tickets?.map((e) => ({
                                                    label: e.label.toString(),
                                                    value: e.value ?? "",
                                                }))}
                                                validationSchema={customerCreateSchema}
                                                errors={errors}
                                            />
                                            <CmFormInput
                                                isReadOnly={isLoading}
                                                className="w-full ios:pb-20 android:pb-10"
                                                name="ticketTypePriceId"
                                                control={control}
                                                label="lottery.faceValue"
                                                type="select"
                                                isRequired={true}
                                                onInputChange={function (value: string): void {
                                                    ticketTransferStorageOrderReq.ticketTypePriceId = value;
                                                }}
                                                validationSchema={customerCreateSchema}
                                                options={ticketTypes?.map((e) => ({
                                                    label: e.name.toString(),
                                                    value: e.ticketTypePriceId ?? "",
                                                }))}
                                                errors={errors}
                                            />
                                            <CmFormInput
                                                className="w-full ios:pb-20 android:pb-10"
                                                name="deliveryById"
                                                control={control}
                                                isReadOnly={isLoading}
                                                label="lottery.deliver"
                                                type="select"
                                                isRequired={true}
                                                onInputChange={function (value: string): void {
                                                    ticketTransferStorageOrderReq.deliveryById = value;
                                                    handleDepartmentUserDelivery(value);
                                                }}
                                                validationSchema={customerCreateSchema}
                                                options={users?.map((e) => ({
                                                    label: e.fullName ?? "",
                                                    value: e.id ?? "",
                                                }))}
                                                errors={errors}
                                            />

                                            <CmFormInput
                                                isReadOnly={true}
                                                className="flex-1"
                                                name="deliveryByDepartmentName"
                                                control={control}
                                                label="lottery.deliveryUnit"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                validationSchema={customerCreateSchema}
                                                onInputChange={function (value: string): void {
                                                }}
                                            />
                                            <CmFormInput
                                                className="w-full ios:pb-20 android:pb-10"
                                                name="receivedById"
                                                control={control}
                                                isReadOnly={isLoading}
                                                label="lottery.receiveBy"
                                                type="select"
                                                isRequired={true}
                                                onInputChange={function (value: string): void {
                                                    ticketTransferStorageOrderReq.receivedById = value;
                                                    handleDepartmentUserReceive(value);
                                                }}
                                                validationSchema={customerCreateSchema}
                                                options={users?.map((e) => ({
                                                    label: e.fullName ?? "",
                                                    value: e.id ?? "",
                                                }))}
                                                errors={errors}
                                            />
                                            <CmFormInput
                                                isReadOnly={true}
                                                className="flex-1"
                                                name="receivedByDepartmentName"
                                                control={control}
                                                label="lottery.unitReceiveBy"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                validationSchema={customerCreateSchema}
                                                onInputChange={function (value: string): void {
                                                }}
                                            />
                                            <Text className="text-lg text-black font-medium">
                                                {t('lottery.note')}
                                            </Text>
                                            <Textarea size="lg" isReadOnly={isLoading}>
                                                <TextareaInput className='text-black text-xl' defaultValue={''}
                                                    onChangeText={(value) => {
                                                        ticketTransferStorageOrderReq.remark = value;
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
                             <ActivityIndicator className="items-center" size="small" /> 
                                // <ScrollView >
                                //     <VStack className="border border-border-300 rounded-lg p-4  gap-5 m-3" space="sm">
                                //         <HStack className="flex justify-between items-center">
                                //             <Text
                                //                 className="text-typography-900 font-bold flex-shrink"
                                //                 numberOfLines={2}
                                //                 ellipsizeMode="tail"
                                //             >
                                //                 {t('lottery.winningPrize')}
                                //             </Text>
                                //             <HStack className="gap-2">
                                //                 <Button
                                //                     size="md"
                                //                     variant="solid"
                                //                 >
                                //                     <ButtonText>{t('lottery.choosePrize')}</ButtonText>
                                //                 </Button>
                                //             </HStack>


                                //         </HStack>
                                //         <Divider />
                                //         {
                                //             selectedTransferStorageOrders.map((e, index) => (
                                //                 <VStack key={index} className="gap-5">
                                //                     <HStack className="justify-between gap-4">
                                //                         <HStack className="items-center gap-3">
                                //                             <Pressable onPress={() => {
                                //                                 setValues((prev) =>
                                //                                     prev.filter((item) => item !== e.prizeStructureDetailId)
                                //                                 );
                                //                                 setSelectedTransferStorageOrders((prevState) =>
                                //                                     prevState.filter(
                                //                                         (item) => item.prizeStructureDetailId !== e.prizeStructureDetailId
                                //                                     )
                                //                                 );

                                //                             }}>
                                //                                 <Icon as={TrashIcon} className="m-2 w-6 h-6 text-red-500" />

                                //                             </Pressable>
                                //                             <VStack className="gap-2">
                                //                                 <Text className="text-md font-medium text-typography-900">
                                //                                     {new Intl.NumberFormat('de-DE').format(e.prizePrice ?? 0)}
                                //                                 </Text>
                                //                                 <Text className="text-sm">
                                //                                   {t("lottery.ticket")} X {new Intl.NumberFormat('de-DE').format(e.prizePrice ?? 0)}
                                //                                 </Text>
                                //                             </VStack>
                                //                         </HStack>

                                //                         <Text className="text-md font-medium text-typography-900">

                                //                         </Text>
                                //                     </HStack>
                                //                     {index !== selectedTransferStorageOrders.length - 1 && <Divider />}
                                //                 </VStack>
                                //             ))
                                //         }
                                //     </VStack>
                                // </ScrollView>
                        )}
                    />
                </Tab.Navigator>
                <Button
                    className="m-3 bg-blue-600"
                    size="md"
                    variant="solid"
                    onPress={onSubmit}
                    disabled={isLoading}
                >
                    {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                </Button>

            </VStack>
           
            <CalendarPicker visible={isCalendarVisible} onClose={function (): void {
                setCalendarVisible(false)
            }} onDateSelect={function (date: string): void {
                setValue('ticketTransferStorageOrderDate', date)
                ticketTransferStorageOrderReq.ticketTransferStorageOrderDate = date;
                setCalendarVisible(false)
            }} />

            <CalendarPicker visible={isCalendarVisible2} onClose={function (): void {
                setCalendarVisible2(false)
            }} onDateSelect={function (date: string): void {
                setValue('stubsExpertiseStartDate', date)
                ticketTransferStorageOrderReq.stubsExpertiseStartDate = date;
                setCalendarVisible2(false)
            }} />

            <CalendarPicker visible={isCalendarVisible3} onClose={function (): void {
                setCalendarVisible3(false)
            }} onDateSelect={function (date: string): void {
                setValue('stubsExpertiseEndDate', date)
                ticketTransferStorageOrderReq.stubsExpertiseEndDate = date;
                setCalendarVisible3(false)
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
export { CreateTicketTransferStorageOrderScreen, };
