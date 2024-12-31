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
import { TicketTransferStorageOrderDetailReq, TicketTransferStorageOrderDetailRes, TicketTransferStorageOrderReq } from "@/src/hooks/domain/ticket-transfer-storage-order/types";
import { RefreshControl } from "react-native-gesture-handler";
import { Footer } from "@expo/html-elements";
import { useTicketTransferExpertise } from "@/src/hooks/domain/ticket-transfer-expertise-order/use-ticket-transfer-expertise-order";
import { Ticket } from "lucide-react-native";
import moment from "moment";
interface TableChildrendData {
    prizeStructureDetailId: string | null;
    prizePrice: number;
    quantity: number| null;
}

const CreateTicketTransferStorageOrderScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketTransferStorageOrderScreen> }) => {
    const action = route.params.action;
    const customerCreateSchema = z.object({
        ticketTransferStorageOrderId: z.string(),//MA phiếu BGVT NKLT
        ticketTransferStorageOrderDate: z.string().min(1, t("lottery.required"),),//Ngày bàn giao 
        stubsExpertiseStartDate: z.string().min(1, t("lottery.required"),),//Ngày bắt đầu thẩm định
        stubsExpertiseEndDate: z.string().min(1, t("lottery.required"),),//Ngày kết thúc thẩm định
        statusId: z.string().min(1, t("lottery.required"),),//Trạng thái
        ticketTypeId: z.string(),//Loại vé
        ticketTypeName: z.string(),//Tên loại vé
        ticketTypePriceId: z.string().min(1, t("lottery.required"),),//Mệnh giá vé
        ticketTypePriceName: z.string(),//Tên mệnh giá vé
        deliveryById: z.string().min(1, t("lottery.required"),),//Người giao
        deliveryByName: z.string(),//Tên người giao
        deliveryByDepartmentName: z.string(),//Đơn vị giao
        receivedById: z.string().min(1, t("lottery.required"),),//Người nhận
        receivedByName: z.string(),//Tên người nhận
        receivedByDepartmentName: z.string(),//Đơn vị nhận
        remark: z.string(),//Ghi chú
        requestId: z.string(),//Yêu cầu
        isUsed: z.boolean(),//Trạng thái sử dụng
    });

    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const isNullOrWhiteSpace = (str: string| undefined| null) => {
        return !str || /^\s*$/.test(str);
    }
    const { useGetAllUserQuery } = useUser();
    const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: isUserError } = useGetAllUserQuery();

    const { useTicketTypeByIdQuery } = useTicketType();
    const { data: ticketTypes } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');
    const [totalChildQuantity, setTotalChildQuantity] = useState<number>(0);
    const [totalChildValue, setTotalChildValue] = useState<number>(0);
    const [childrendDatas, setChildrendData] = useState<TableChildrendData[]>([]);
    const [modalVisible, setModalVisible] = useState(false);

    const [totalDetailQuantity, settotalDetailQuantity] = useState<number>(0);
    const [totalDetailValue, settotalDetailValue] = useState<number>(0);
    
    const tickets =  [
        {
            label: 'vé số truyền thống',
            value: 'ITEM_TYPE_VTT',
        },
    ];
     const { useGetAllTicketTransferExpertiseQuery, useGetDetailsFromTicketRewardedWorkOrderDetailTickets } = useTicketTransferExpertise();
    const { useUpdateTicketTransferStorageOrderMutation, useCreateTicketTransferStorageOrderMutation, useGetAllTicketTransferStorageOrderQuery, useTicketTransferStorageOrderByIdQuery } = useTicketTransferStorageOrder();
    const { mutateAsync: updateTicketTransferStorageOrderAsync, isSuccess: isUpdateSuccess, } = useUpdateTicketTransferStorageOrderMutation();
    const { mutateAsync: createTicketTransferStorageOrderAsync, isSuccess: isCreateSuccess, isError: isCreateError, error: createError } = useCreateTicketTransferStorageOrderMutation();
    const { data: res,  isSuccess: isDetailSuccess, refetch: getById } = action === Actions.Edit ? useTicketTransferStorageOrderByIdQuery(route.params?.id!) : { data: null, };
    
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

    // const { data: details , isSuccess:isGetDetailSucess, isLoading:isGetDetailLoading, refetch: getDetail} = useGetAllTicketTransferExpertiseQuery({startDate: ticketTransferStorageOrderReq.stubsExpertiseStartDate, endDate: ticketTransferStorageOrderReq.stubsExpertiseEndDate, statusId: "TICKET_TRANSFER_EXPERTISE_ORDER_STATUS_DONE"});
    const { data: details , isSuccess:isGetDetailSucess, isLoading:isGetDetailLoading, refetch: getDetail} = useGetDetailsFromTicketRewardedWorkOrderDetailTickets({ticketTypePriceId: ticketTransferStorageOrderReq.ticketTypePriceId, startDate: ticketTransferStorageOrderReq.stubsExpertiseStartDate, endDate: ticketTransferStorageOrderReq.stubsExpertiseEndDate});
    const mapDataToTable = (data: TicketTransferStorageOrderDetailRes[]) => {
        const groupedDataMap = data.reduce((acc, item) => {
            if (!acc[item.ticketPeriodId]) {
                acc[item.ticketPeriodId] = {
                    ticketPeriodId: item.ticketPeriodId,
                    rewardDate: item.rewardDate,
                    details: []
                };
            }
            acc[item.ticketPeriodId].details.push({
                prizeStructureDetailId: item.prizeStructureDetailId,
                prizePrice: item.prizePrice,
                quantity: item.quantity
            });
            return acc;
        }, {} as { [key: string]: { ticketPeriodId: string, rewardDate: string, details: TableChildrendData[] } });
        setGroupedData(Object.values(groupedDataMap));
    };
    const calculateDetail = (data: TicketTransferStorageOrderDetailRes[]) => {
        const totalQuantity = data.reduce((acc, item) => {
            return acc + (item.quantity ?? 0);
        }, 0);
        const totalValue = data.reduce((acc, item) => {
            return acc + (item.prizePrice * (item.quantity ?? 0));
        }, 0);
        settotalDetailQuantity(totalQuantity);
        settotalDetailValue(totalValue);
    }
    const toast = useToast();

    const getComparedTicketData =  async ()=>{
        try {
            if (isNullOrWhiteSpace(ticketTransferStorageOrderReq.stubsExpertiseEndDate) 
                || isNullOrWhiteSpace(ticketTransferStorageOrderReq.stubsExpertiseStartDate)
                || isNullOrWhiteSpace(ticketTransferStorageOrderReq.ticketTypePriceId)) {
                toast.show({
                    placement: "top right",
                    render: ({ id }) => {
                        return (
                            <Toast nativeID={id} action="success">
                                <ToastTitle>{t('lottery.pleaseSelectTicketTypePriceAndstubsComparedDate')}</ToastTitle>
                            </Toast>
                        );
                    },
                }); return;
            }
            await getDetail();
            if(details){
                // let ticketTransferStorageOrderDetail = details.flatMap((item) => item.ticketTransferExpertiseOrderDetails || []);
                // let dataToMap = ticketTransferStorageOrderDetail.map((item) => {
                //     return {
                //         ticketTransferStorageOrderDetailId: '',
                //         ticketTransferStorageOrderId: '',
                //         ticketPeriodId: item.ticketPeriodId,
                //         rewardDate: item.rewardDate,
                //         prizeStructureDetailId: item.prizeStructureDetailId,
                //         prizePrice: item.prizePrice,
                //         quantity: item.quantity,
                //         remark: '',
                //         totalPrice: item.prizePrice * (item.quantity ?? 0),
                //         totalTicket: item.quantity ?? 0
                //     }
                // });
                let dataToMap = details as TicketTransferStorageOrderDetailRes[]; 
                mapDataToTable(dataToMap);
                calculateDetail(dataToMap);
            }
        }catch (error) {
            console.error("Error in handleActionSheet:", error);
        }
    }
    const [refreshing, setRefreshing] = React.useState(false);
    const [groupedData, setGroupedData] = useState<{ ticketPeriodId: string, rewardDate: string, details: TableChildrendData[] }[]>([]); 
    const calculateChild = (data: TableChildrendData[]) => {
        const totalQuantity = data.reduce((acc, item) => {
            return acc + (item.quantity ?? 0);
        }, 0);
        const totalValue = data.reduce((acc, item) => {
            return acc + (item.prizePrice * (item.quantity ?? 0));
        }, 0);
        setTotalChildQuantity(totalQuantity);
        setTotalChildValue(totalValue);
    }
    const onPressDetail = (childDatas: TableChildrendData[]) => {
        calculateChild(childDatas);
        setChildrendData(childDatas)
        setModalVisible(true);
    }
    const { control, handleSubmit, getValues, setValue, formState: { errors }, reset } = useForm<LoginSchemaType>({
        resolver: zodResolver(customerCreateSchema),
        defaultValues: {
            ticketTransferStorageOrderDate: new Date().toISOString(),
            stubsExpertiseStartDate: moment().weekday(1).startOf('day').toISOString(),
            stubsExpertiseEndDate: moment().weekday(7).endOf('day').toISOString(),
            ticketTypeName: 'Vé số truyền thống'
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

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            if (getById) {
                await getById();
            }
        }, 2000);
    }, []);

    useEffect(() => {
        if (isDetailSuccess && res && action == Actions.Edit) 
        {
            reset({
                ticketTransferStorageOrderId: res.ticketTransferStorageOrderId,
                ticketTransferStorageOrderDate: res.ticketTransferStorageOrderDate,
                stubsExpertiseStartDate: res.stubsExpertiseStartDate,
                stubsExpertiseEndDate: res.stubsExpertiseEndDate,
                ticketTypeId: res.ticketTypeId ?? null,
                ticketTypeName: res.ticketTypeName ?? '',
                ticketTypePriceId: res.ticketTypePriceId,
                ticketTypePriceName: res.ticketTypePriceName ?? '',
                deliveryById: res.deliveryById,
                deliveryByName: res.deliveryByName,
                receivedById: res.receivedById,
                receivedByName: res.receivedByName,
                deliveryByDepartmentName: res.deliveryByDepartmentName ?? '',
                receivedByDepartmentName: res.receivedByDepartmentName ?? '',
                remark: res.remark ?? '',
                requestId: res.requestId,
                isUsed: res.isUsed,
            });
            ticketTransferStorageOrderReq.ticketTransferStorageOrderId = res.ticketTransferStorageOrderId
            ticketTransferStorageOrderReq.ticketTransferStorageOrderDate = res.ticketTransferStorageOrderDate
            ticketTransferStorageOrderReq.stubsExpertiseStartDate = res.stubsExpertiseStartDate
            ticketTransferStorageOrderReq.stubsExpertiseEndDate = res.stubsExpertiseEndDate
            ticketTransferStorageOrderReq.ticketTypeId = res.ticketTypeId
            ticketTransferStorageOrderReq.ticketTypePriceId = res.ticketTypePriceId
            ticketTransferStorageOrderReq.deliveryById = res.deliveryById
            ticketTransferStorageOrderReq.receivedById = res.receivedById
            ticketTransferStorageOrderReq.remark = res.remark
            ticketTransferStorageOrderReq.requestId = res.requestId
            ticketTransferStorageOrderReq.isUsed = res.isUsed
            // ticketTransferStorageOrderReq.details = res.details?.map(detail => ({
            //     ...detail,
            //     quantity: detail.quantity ?? undefined,
            // }))
            ticketTransferStorageOrderReq.details = res.details ?? [];
            
            setTicketTransferStorageOrderReq(ticketTransferStorageOrderReq);
            if (res.details) {
                mapDataToTable(res.details);
                calculateDetail(res.details);
            }
        }

    }, [ isDetailSuccess ]);

    const onSubmit = async () => {
        setIsLoading(true);
        if (!ticketTransferStorageOrderReq.ticketTransferStorageOrderDate || !ticketTransferStorageOrderReq.stubsExpertiseStartDate 
            || !ticketTransferStorageOrderReq.stubsExpertiseEndDate || !ticketTransferStorageOrderReq.ticketTypePriceId
            || !ticketTransferStorageOrderReq.deliveryById || !ticketTransferStorageOrderReq.receivedById) {
            alert(t('lottery.pleaseEnterFullRequired'));
            return;
        }

        // if (details){
        //     console.log("Long");
        //     const ticketTransferStorageOrderDetails: TicketTransferStorageOrderDetailReq[] = details.flatMap((item) => item.ticketTransferExpertiseOrderDetails || []).map((item) => ({
        //         ticketTransferStorageOrderDetailId: '',
        //         ticketTransferStorageOrderId: '',
        //         ticketPeriodId: item.ticketPeriodId,
        //         rewardDate: item.rewardDate,
        //         prizeStructureDetailId: item.prizeStructureDetailId,
        //         prizePrice: item.prizePrice,
        //         quantity: item.quantity ?? undefined,
        //         remark: '',
        //         totalPrice: item.prizePrice * (item.quantity ?? 0),
        //         totalTicket: item.quantity ?? 0,
        //     }));
        //     console.log(ticketTransferStorageOrderDetails);
        //     ticketTransferStorageOrderReq.details = ticketTransferStorageOrderDetails;
        // }

        if(details)
        {
            const ticketTransferStorageOrderDetails :TicketTransferStorageOrderDetailReq[]  = details.map(e => ({
                ticketPeriodId: e.ticketPeriodId!,
                rewardDate: e.rewardDate,
                prizeStructureDetailId : e.prizeStructureDetailId!,
                quantity : e.quantity,
                prizePrice : e.prizePrice,
                remark : undefined,
                ticketTransferStorageOrderId : undefined,
                ticketTransferStorageOrderDetailId : undefined,
            }));
            ticketTransferStorageOrderReq.details = ticketTransferStorageOrderDetails;
        }
        
        if (action == Actions.New) {
            console.log(ticketTransferStorageOrderReq);
            console.log("Tao moi");
            try {
                await createTicketTransferStorageOrderAsync(ticketTransferStorageOrderReq)
                setIsDialogOpen(true);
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
            console.log("Sua");
            try {
                await updateTicketTransferStorageOrderAsync({ id: ticketTransferStorageOrderReq.ticketTransferStorageOrderId!, req: ticketTransferStorageOrderReq })
                setIsDialogOpen(true);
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
                                                name="ticketTransferStorageOrderId"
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
                                                    isReadOnly={isLoading || action == Actions.Edit}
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
                                                    isReadOnly={isLoading || action == Actions.Edit}
                                                    validationSchema={customerCreateSchema}
                                                    isRequired={true}
                                                    handleInPutPress={() => showCalendar3()}
                                                    type="datepicker" />
                                            </Pressable>
                                            <CmFormInput
                                                isReadOnly={true}
                                                className="w-full ios:pb-20 android:pb-10"
                                                name="ticketTypeName"
                                                control={control}
                                                label="com.itemType"
                                                type="text"
                                                validationSchema={customerCreateSchema}
                                                errors={errors}
                                            />
                                            <CmFormInput
                                                className="w-full ios:pb-20 android:pb-10"
                                                name="ticketTypePriceName"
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
                                                isReadOnly={Actions.Edit == action}
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                            />
                                            <CmFormInput
                                                className="w-full ios:pb-20 android:pb-10"
                                                name="deliveryByName"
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
                                                handleKeyPress={handleKeyPress}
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
                                                name="receivedByName"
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
                                                <TextareaInput className='text-black text-xl' defaultValue={ticketTransferStorageOrderReq.remark ?? ''}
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
                        name={t('lottery.handoverInformation')}
                        children={() => (
                            isLoading ? <ActivityIndicator className="items-center" size="small" /> :
                            <View className="h-[71vh] w-full bg-background-0">
                                <VStack className="border border-border-300 rounded-lg p-4  gap-5 m-3" space="sm">
                                    <HStack className="flex justify-between items-center">
                                        <Text
                                            className="text-typography-900 font-bold flex-shrink"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.handoverInformation')}
                                        </Text>
                                        <HStack className="gap-2">
                                            <Button
                                                onPress={getComparedTicketData}
                                                size="md"
                                                variant="solid"
                                            >
                                                <ButtonText>{t('lottery.getAppraisedTicketData')}</ButtonText>
                                            </Button>
                                            {/* <Icon as={QrCodeIcon} className="text-typography-500 w-10 h-10" /> */}
                                        </HStack>
                                    </HStack>
                                    <Divider />
                                    {
                                        <View className="h-full pt-3">
                                            <ScrollView className="h-full" 
                                            refreshControl={
                                                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                            }>
                                                <VStack className="my-4 gap-5 px-4">    
                                                    {Array.isArray(groupedData) && groupedData.length > 0 ? (
                                                        groupedData.map((item, index) => {
                                                            return (
                                                                <Pressable key={index} onPress={() => onPressDetail(item.details)}>
                                                                    <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                                                        <Text
                                                                            className="text-typography-900 text-base font-medium"
                                                                            numberOfLines={2} // Limit to 2 lines
                                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                                        >
                                                                            {t('lottery.ticketPeriod')}:  #{item.ticketPeriodId}
                                                                        </Text>
                                                                        <HStack space="sm" reversed={false} >
                                                                            <Text
                                                                                className="text-typography-900 text-base font-medium"
                                                                            >{t('lottery.rewardDate')}: </Text>
                                                                            <Text>{item.rewardDate ? moment(item.rewardDate).format('DD/MM/YYYY') : 'Invalid Date'}</Text>
                                                                        </HStack>
                                                                    </VStack>
                                                                </Pressable>
                                                            );
                                                        })
                                                    ) : null}
                                                </VStack>
                                                
                                                <Actionsheet
                                                    isOpen={modalVisible}
                                                    onClose={() => setModalVisible(false)}
                                                    className="flex justify-end"
                                                >
                                                    <ActionsheetBackdrop></ActionsheetBackdrop>
                                                    <ActionsheetContent >
                                                    <ActionsheetDragIndicatorWrapper>
                                                        <ActionsheetDragIndicator />
                                                    </ActionsheetDragIndicatorWrapper>
                                                        <View className="bg-white  p-5 rounded-lg w-full h-[80vh]">
                                                        <ScrollView>
                                                        <VStack className="my-4 gap-5 px-4">    
                                                            {Array.isArray(childrendDatas) && childrendDatas.length > 0 ? (
                                                                childrendDatas.map((item, index) => {
                                                                    return (
                                                                        <Pressable key={index}>
                                                                            <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                                                                <Text
                                                                                    className="text-typography-900 text-base font-medium"
                                                                                    numberOfLines={2} // Limit to 2 lines
                                                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                                                >
                                                                                    {t('lottery.winningPrize')}:  {new Intl.NumberFormat('de-DE').format(item.prizePrice)}
                                                                                </Text>
                                                                                <HStack space="sm" reversed={false} >
                                                                                    <Text
                                                                                        className="text-typography-900 text-base font-medium"
                                                                                    >{t('lottery.qtyByAgency')}: </Text>
                                                                                    <Text>{item.quantity}</Text>
                                                                                </HStack>
                                                                            </VStack>
                                                                        </Pressable>
                                                                    );
                                                                })
                                                            ) : null}
                                                        </VStack>
                                                        </ScrollView>
                                                            <HStack className="text-lg my-2 p-4 justify-between bg-white border-t border-b border-border-300 fixed bottom-0 left-0 right-0">
                                                                <HStack className="gap-2">
                                                                    <Text className="text-slate-800 font-semibold">
                                                                        {t('lottery.quantity(ticket)')}:
                                                                    </Text>
                                                                    <Text className="text-slate-800 text-base font-semibold">
                                                                        {new Intl.NumberFormat('de-DE').format( totalChildQuantity ?? 0)}
                                                                    </Text>
                                                                </HStack>
                                                                <HStack className="gap-2">
                                                                    <Text className="text-slate-800 font-semibold">
                                                                        {t('lottery.intoMoney')}:
                                                                    </Text>
                                                                    <Text className="text-slate-800 text-base font-semibold">
                                                                        {new Intl.NumberFormat('de-DE').format( totalChildValue ?? 0)}
                                                                    </Text>
                                                                </HStack>
                                                            </HStack>
                                                            <Button onPress={() => setModalVisible(false)}>
                                                                <Text className="text-white">Close</Text>
                                                            </Button>
                                                        </View>
                                
                                                    </ActionsheetContent>
                                                </Actionsheet>
                                            </ScrollView>
                                            </View>
                                    }
                                </VStack>
                                <Footer>
                                    <HStack className="text-lg p-4 justify-between bg-white border-t border-b border-border-300 fixed bottom-0 left-0 right-0">
                                        <HStack className="gap-2">
                                            <Text className="text-slate-800 font-semibold">
                                                {t('lottery.quantity(ticket)')}:
                                            </Text>
                                            <Text className="text-slate-800 text-base font-semibold">
                                                {new Intl.NumberFormat('de-DE').format( totalDetailQuantity ?? 0)}
                                            </Text>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <Text className="text-slate-800 font-semibold">
                                                {t('lottery.intoMoney')}:
                                            </Text>
                                            <Text className="text-slate-800 text-base font-semibold">
                                                {new Intl.NumberFormat('de-DE').format( totalDetailValue ?? 0)}
                                            </Text>
                                        </HStack>
                                    </HStack>
                                </Footer>
                            </View>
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
