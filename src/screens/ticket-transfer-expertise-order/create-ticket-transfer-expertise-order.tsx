import {
    Text,
    VStack,
    ScrollView,
    Box,
    Button,
    ButtonText,
    Textarea,
    TextareaInput,
    Pressable,
    View,
    Heading,
    HStack,
    Divider,
} from "../../components/ui";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import React from "react";
import { ActivityIndicator, Keyboard } from "react-native";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { useTicketRewardOrder } from "../../hooks/domain/ticket-reward-order/use-ticket-reward-order";
import CalendarPicker from "../../components/system/calendar/calendar";
import { useAgency } from "../../hooks/domain/agency/use-agency";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import { Actions, RootStackParamList } from "../../navigation/types";
import { Paths } from "../../navigation/paths";
import { AgencyMemberRes } from "../../hooks/domain/agency/types";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";
import { CmSelectType } from "../../hooks/domain/common-code/types";
import CurrencyInput from "../../components/system/curency-input/curency-input";
import { usePaymentOrder } from "../../hooks/domain/paymen-order/use-payment-order";
import { useCommonCode } from "../../hooks/domain/common-code/use-common-code";
import { TicketTransferExpertiseOrderCreateReq, TicketTransferExpertiseOrderDetailCreateReq } from "@/src/hooks/domain/ticket-transfer-expertise-order/type";
import { useTicketTransferExpertise } from "@/src/hooks/domain/ticket-transfer-expertise-order/use-ticket-transfer-expertise-order";
import  moment from 'moment'
import { useTicketType } from "@/src/hooks/domain/ticket-type/use-ticket-type";
import { useUser } from "@/src/hooks";
import Refresh from '../../components/ui/error/error';
import { TicketRewardedWorkOrderDetailTicketRes } from '../../hooks/domain/ticket-transfer-expertise-order/type';
import { cloneDeep } from "lodash";
const TicketTransferExpertiseOrderCreateScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketRewardOrderScreen> }) => {
    const action = route.params.action;
    const ticketTransferExpertiseCreateSchema = z.object({
        ticketTransferExpertiseOrderId: z.string(),//MA BANG KE
        ticketTransferExpertiseOrderDate: z.string().min(1, t("lottery.required"),),//NGAY BANG KE
        stubsComparedDateStartDate: z.string(),
        stubsComparedDateEndDate: z.string(),
        ticketTypeName: z.string(),
        ticketTypePriceName: z.string(),
        paymentProposalTicketUnusualId: z.string(),
        deliveryByName: z.string(),
        deliveryUnit: z.string(),
        receivedByName: z.string(),
        receivedUnit: z.string(),
        remark: z.string(),
    });
    const [createReq, setCreateReq] = useState<TicketTransferExpertiseOrderCreateReq>({
        ticketTransferExpertiseOrderId: null,
        ticketTransferExpertiseOrderDate: new Date().toISOString(),
        paymentProposalTicketUnusualId: null,
        statusId: 'TICKET_TRANSFER_EXPERTISE_ORDER_STATUS_NEW',
        ticketTypeId: "ITEM_TYPE_VTT",
        ticketTypePriceId: null,
        deliveryById: null,
        receivedById: null,
        stubsComparedDateStartDate: moment().weekday(1).startOf('day').toISOString(),
        stubsComparedDateEndDate: moment().weekday(7).endOf('day').toISOString(),
        remark: null,
        requestId: null,
        isUsed: true,
        ticketTransferExpertiseOrderDetails: []
    });
    const Tab = createMaterialTopTabNavigator();
    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);

    const { useTicketTypeByIdQuery } = useTicketType(); 
    const { data: ticketTypes } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');

    const { useGetAllUserQuery } = useUser();
    const { data: users } = useGetAllUserQuery({activeFlag: 'Y'});
    const { useCreateTicketTransferExpertiseMutation, 
        useGetDetailsFromTicketRewardedWorkOrderDetailTickets,useUpdateTicketTransferExpertiseMutation, useTicketTransferExpertiseByIdQuery } = useTicketTransferExpertise();
        // const [params, setParams] = useState<{ticketTypePriceId?: string| null, startDate?: string| null, endDate?:string| null}>({
        //     ticketTypePriceId: null,
        //         startDate: moment().weekday(1).startOf('day').toISOString(),
        //         endDate: moment().weekday(7).endOf('day').toISOString(),
        //     });
    const { data: details , isSuccess:isGetDetailSucess, isLoading:isGetDetailLoading, refetch: getDetail} = useGetDetailsFromTicketRewardedWorkOrderDetailTickets({ticketTypePriceId: createReq.ticketTypePriceId, startDate: createReq.stubsComparedDateStartDate, endDate: createReq.stubsComparedDateEndDate});
    
    const getComparedTicketData =  async ()=>{
        await getDetail();
    }
        
    const { mutateAsync: create } = useCreateTicketTransferExpertiseMutation();
    const { mutateAsync: update } = useUpdateTicketTransferExpertiseMutation();
    const { data: res, isSuccess: isDetailSuccess, refetch } =
        action === Actions.Edit ? useTicketTransferExpertiseByIdQuery(route.params.id!) : { data: null, };

    const { useCommonCodeById } = useCommonCode();
    const { useGetAllAgencyQuery } = useAgency();
    const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading, isError: isAgencyError } = useGetAllAgencyQuery({ isUsed: true });

    const { control, handleSubmit, getValues, setValue, formState: { errors }, reset } = useForm<ticketTransferExpertiseSchemaType>({
        resolver: zodResolver(ticketTransferExpertiseCreateSchema),
        defaultValues: {
            ticketTransferExpertiseOrderDate: new Date().toISOString(),
            stubsComparedDateStartDate: moment().weekday(1).startOf('day').toISOString(),
            stubsComparedDateEndDate: moment().weekday(7).endOf('day').toISOString(),
            ticketTypeName: 'Vé số truyền thống'
        },
    });
    const isNullOrWhiteSpace = (str: string| null) => {
        return !str || /^\s*$/.test(str);
    }

    type ticketTransferExpertiseSchemaType = z.infer<typeof ticketTransferExpertiseCreateSchema>;
    const [memberAgency, setMemberAgency] = useState<AgencyMemberRes[]>([]);
    const onSubmit = async () => {
        const ticketTransferExpertiseOrderCreateReq: TicketTransferExpertiseOrderCreateReq = cloneDeep(createReq) as TicketTransferExpertiseOrderCreateReq;
        if(details)
        {
            const ticketTransferExpertiseOrderDetails :TicketTransferExpertiseOrderDetailCreateReq[]  = details.map(e => ({
                ticketPeriodId: e.ticketPeriodId!,
                rewardDate: e.rewardDate,
                prizeStructureDetailId : e.prizeStructureDetailId!,
                quantity : e.quantity,
                prizePrice : e.prizePrice,
                remark : null,
                ticketTransferExpertiseOrderId : null
            }));
            ticketTransferExpertiseOrderCreateReq.ticketTransferExpertiseOrderDetails = ticketTransferExpertiseOrderDetails;
        }
        //

        if(isNullOrWhiteSpace(createReq.stubsComparedDateEndDate) 
            || isNullOrWhiteSpace(createReq.stubsComparedDateStartDate)
            || isNullOrWhiteSpace(createReq.ticketTransferExpertiseOrderDate)
            || isNullOrWhiteSpace(createReq.ticketTypePriceId)
            || isNullOrWhiteSpace(createReq.deliveryById) )
        {
            alert(t('lottery.pleaseEnterFullRequired'));
            return;
        }
        setIsLoading(true);
        if (action == Actions.New) {
            try {
                const ticketTransferExpertiseOrderCreateReq: TicketTransferExpertiseOrderCreateReq = cloneDeep(createReq) as TicketTransferExpertiseOrderCreateReq;
                if(details)
                {
                    const ticketTransferExpertiseOrderDetails :TicketTransferExpertiseOrderDetailCreateReq[]  = details.map(e => ({
                        ticketPeriodId: e.ticketPeriodId!,
                        rewardDate: e.rewardDate,
                        prizeStructureDetailId : e.prizeStructureDetailId!,
                        quantity : e.quantity,
                        prizePrice : e.prizePrice,
                        remark : null,
                        ticketTransferExpertiseOrderId : null
                    }));
                    ticketTransferExpertiseOrderCreateReq.ticketTransferExpertiseOrderDetails = ticketTransferExpertiseOrderDetails;
                }
                console.log(ticketTransferExpertiseOrderCreateReq);
                await create(ticketTransferExpertiseOrderCreateReq);
                setIsLoading(false);
                setIsDialogOpen(true);
            } catch (error) {
                if (error == "message.paymentProposalTicketUnusualExisted") {
                    console.log(error);
                    setIsDialogOpenError(true);

                }
                setIsLoading(false);
            }
        }
        // if (action == Actions.Edit && createReq.paymentOrderId != null) {
        //     try {
        //         console.log(createReq);

        //         var reqUpdate = createReq as TicketTransferExpertiseOrderUpdateReq;
        //         reqUpdate.businessAgencyMemberId = createReq.businessAgencyMemberId;
        //         console.log(reqUpdate);

        //         await update({ id: createReq.ticketTransferExpertiseOrderId!, req: reqUpdate });
        //         setIsLoading(false);
        //         setIsDialogOpen(true);
        //     } catch (error) {
        //         console.error('Error updating order:', error);
        //         setIsLoading(false);
        //     }
        // }

    };
    const handleClose = () => {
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
    //     if(isGetDetailSucess){
    //         setIsGetDetail(false);
    //     }   
    // })
    useEffect(() => {
        // if (isDetailSuccess && res && action == Actions.Edit) {
        //     reset({
        //         ticketTransferExpertiseOrderId: res.ticketTransferExpertiseOrderId || '',
        //         ticketTransferExpertiseOrderDate: res?.ticketTransferExpertiseOrderDate || '',
        //         paymentOrder: res.paymentOrderId,
        //         paymentOrderDate: res?.paymentOrderDate ? new Date(res!.paymentOrderDate).toLocaleDateString('vi-VN') : '',
        //         zone: res?.zoneName,
        //         requestByType: res.requestByTypeName,
        //         businessAgency: res?.businessAgencyName,
        //         businessAgencyMember: res?.businessAgencyMemberName ?? '',
        //         bankAccountName: res?.bankAccountName,
        //         bankAccountNumber: res?.bankAccountNumber,
        //         bankName: res?.bankName,
        //     });

        //     createReq.ticketTransferExpertiseOrderId = res.ticketTransferExpertiseOrderId;
        //     createReq.ticketTransferExpertiseOrderDate = res.ticketTransferExpertiseOrderDate;
        //     createReq.paymentOrderId = res.paymentOrderId ?? '';
        //     createReq.totalAmount = res.totalAmount;
        //     createReq.requestByTypeId = res.requestByTypeId;
        //     createReq.businessAgencyId = res.businessAgencyId;
        //     createReq.businessAgencyMemberId = res.businessAgencyMemberId;
        //     createReq.bankAccountName = res.bankAccountName;
        //     createReq.bankAccountNumber = res.bankAccountNumber;
        //     createReq.bankName = res.bankName;
        //     createReq.description = res.description;
        //     createReq.zoneId = res.zoneId;
        //     createReq.statusId = res.statusId;
        //     createReq.isUsed = res.isUsed;
        //     createReq.requestId = res.requestId;
        //     setCreateReq(createReq);
        //     onChooseAgency();
        //     setRequestByType(res.requestByTypeId ?? 'AGENCY');
        //     setValue('businessAgencyMember', res?.businessAgencyMemberName ?? '');
        // }
    }, [isDetailSuccess, res]);

    const [isCalendarVisible, setCalendarVisible] = useState(false);
    const [isCalendarStartDateVisible, setCalendarStartDateVisible] = useState(false);
    const [isCalendarEndDateVisible, setCalendarEndDateVisible] = useState(false);

    const showCalendar = () => {
        setCalendarVisible(true);
    };
    const showCalendarStartDate = () => {
        setCalendarStartDateVisible(true);
    };
    const showCalendarEndDate = () => {
        setCalendarEndDateVisible(true);
    };
    const onChooseAgency = () => {
        // if (!agencies || !createReq.businessAgencyId) return;
        // const selectedAgency = agencies!.find(agency => agency.businessAgencyId === createReq.businessAgencyId);
        // if (selectedAgency) {

        //     setMemberAgency([...selectedAgency.members]);
        // }
    }

    const handleChoosePaymentOrder = (id: string) => {
        // if (!paymentOder) return;
        // var selectedOrder = paymentOder!.find(agency => agency.paymentOrderId === id);
        // if (selectedOrder) {
        //     // createReq.paymentOrderDate = selectedOrder.paymentOrderDate;
        //     const createReqAmount = selectedOrder.paymentOrderDetails?.find((e) => e.totalIncomeExpenditureId == 'BANK_TRANSFER_REQUEST_ODER')?.amount;
        //     createReq.totalAmount = createReqAmount ?? null;
        //     createReq.businessAgencyId = selectedOrder.businessAgencyId ?? '';
        //     onChooseAgency();
        //     createReq.businessAgencyMemberId = selectedOrder.businessAgencyMemberId;
        //     setValue('paymentOrderDate', selectedOrder?.paymentOrderDate ? new Date(selectedOrder!.paymentOrderDate).toLocaleDateString('vi-VN') : '');
        //     setValue('requestByType', selectedOrder.customerTypeName ?? '');
        //     setValue('businessAgency', selectedOrder.businessAgencyName ?? '');
        //     setValue('businessAgencyMember', selectedOrder.businessAgencyMemberName ?? '');

        // } else {
        //     createReq.totalAmount = null;
        //     createReq.businessAgencyId = '';
        //     createReq.businessAgencyMemberId = null;
        // }

    }


    return (
        <View className="h-full w-full bg-background-0">
            <Box className="md:hidden">
                <MobileHeader title={t('lottery.ticketTransferExpertiseOrder')} />
            </Box>
        <Tab.Navigator
            screenOptions={{
                tabBarActiveTintColor: '#2563eb',
                tabBarInactiveTintColor: 'gray',
                tabBarIndicatorStyle: { backgroundColor: '#2563eb' },
                tabBarLabelStyle: { fontSize: 14 },
                tabBarStyle: { backgroundColor: '#f8f8f8' },
            }}
        >
            <Tab.Screen
                name={t('lottery.general')}
                children={() => (
                    <View className="h-full w-full bg-background-0">
                    <VStack className="flex-1">
                        <VStack className="h-full w-full bg-background-0">
                            {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isAgencyError) ? <Heading>Error fetching todos</Heading> : (
                                <ScrollView showsVerticalScrollIndicator={false}
                                    contentContainerStyle={{
                                        paddingBottom: 160,
                                        flexGrow: 1,
                                    }}>
                                    <VStack className="gap-4 p-4 w-full">
                                        <CmFormInput
                                            className="w-full"
                                            name="ticketTransferExpertiseOrderId"
                                            control={control}
                                            placeholder="lottery.autoGenerateCode"
                                            label="lottery.votes"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading || action == Actions.Edit}
                                            validationSchema={ticketTransferExpertiseCreateSchema}
                                            onInputChange={function (value: string): void {
                                                createReq.ticketTransferExpertiseOrderId = value
                                            }}
                                        />
                                        <Pressable onPress={showCalendar}>
                                            <CmFormInput
                                                className="w-full"
                                                name="ticketTransferExpertiseOrderDate"
                                                control={control}
                                                label="lottery.handoverDate"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                isReadOnly={true}
                                                validationSchema={ticketTransferExpertiseCreateSchema}
                                                isRequired={true}
                                                handleInPutPress={() => showCalendar()}
                                                type="datepicker" />
                                        </Pressable>
                                        <Pressable onPress={showCalendar}>
                                            <CmFormInput
                                                className="w-full"
                                                name="stubsComparedDateStartDate"
                                                control={control}
                                                label="lottery.comparisonDate"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                isReadOnly={true}
                                                validationSchema={ticketTransferExpertiseCreateSchema}
                                                isRequired={true}
                                                handleInPutPress={() => showCalendarStartDate()}
                                                type="datepicker" />
                                        </Pressable>
                                        <Pressable onPress={showCalendar}>
                                            <CmFormInput
                                                className="w-full"
                                                name="stubsComparedDateEndDate"
                                                control={control}
                                                label="lottery.comparisonDate"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                isReadOnly={true}
                                                validationSchema={ticketTransferExpertiseCreateSchema}
                                                isRequired={true}
                                                handleInPutPress={() => showCalendarEndDate()}
                                                type="datepicker" />
                                        </Pressable>
                                        
                                        <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="ticketTypeName"
                                            control={control}
                                            label="lottery.ticketType"
                                            type="text"
                                            isReadOnly={true}
                                            validationSchema={ticketTransferExpertiseCreateSchema}
                                            errors={errors}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="ticketTypePriceName"
                                            control={control}
                                            label="lottery.faceValue"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            validationSchema={ticketTransferExpertiseCreateSchema}
                                            type="select"
                                            isRequired= {true}
                                            options={ticketTypes?.map((e) => ({
                                                label: e.name ?? '',
                                                value: e.ticketTypePriceId ?? "",
                                            }))}
                                            onInputChange={function (value: string): void {
                                                createReq.ticketTypePriceId = value;
                                                // setParams((prev) => ({ ...prev, ticketTypePriceId: value }));    

                                            }}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="paymentProposalTicketUnusualId"
                                            control={control}
                                            label="lottery.winningTicketHasUnusualElement"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={true}
                                            validationSchema={ticketTransferExpertiseCreateSchema}
                                            type="select"
                                            // onInputChange={function (value: string): void {
                                            //     createReq.zoneId = value;
                                            // }}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="deliveryByName"
                                            control={control}
                                            label="lottery.deliver"
                                            isRequired={true}
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            validationSchema={ticketTransferExpertiseCreateSchema}
                                            type="select"
                                            options={users?.map((e) => ({
                                                label: e.fullName ?? '',
                                                value: e.id ?? "",
                                            }))}
                                            onInputChange={function (value: string): void {
                                                createReq.deliveryById = value;
                                                setValue('deliveryUnit', users?.find((e) => e.id == value)?.departmentName ?? '');
                                            }}
                                        />
                                        <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="deliveryUnit"
                                            control={control}
                                            label="lottery.deliveryUnit"
                                            type="text"
                                            isReadOnly={true}
                                            validationSchema={ticketTransferExpertiseCreateSchema}
                                            errors={errors}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="receivedByName"
                                            control={control}
                                            label="lottery.receiveBy"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            validationSchema={ticketTransferExpertiseCreateSchema}
                                            type="select"
                                            options={users?.map((e) => ({
                                                label: e.fullName ?? '',
                                                value: e.id ?? "",
                                            }))}
                                            onInputChange={function (value: string): void {
                                                createReq.receivedById = value;
                                                setValue('receivedUnit', users?.find((e) => e.id == value)?.departmentName ?? '');
                                            }}
                                        />
                                        <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="receivedUnit"
                                            control={control}
                                            label="lottery.receivedByUnit"
                                            type="text"
                                            isReadOnly={true}
                                            validationSchema={ticketTransferExpertiseCreateSchema}
                                            errors={errors}
                                        />
                                        <Text className="text-lg text-black font-medium">
                                            {t('lottery.note')}
                                        </Text>
                                        <Textarea size="lg" isReadOnly={isLoading}>
                                            <TextareaInput className='text-black text-xl' defaultValue={createReq.remark ?? ''}
                                                onChangeText={(value) => {
                                                    createReq.remark = value;
                                                }}
                                            />
                                        </Textarea>
                                    </VStack>
                                </ScrollView>
                            )}
                        </VStack>
                    </VStack>
                    <Button
                        className="m-3  bg-blue-600"
                        size="md"
                        variant="solid"
                        onPress={onSubmit}
                        disabled={isLoading}
                    >
                        {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                    </Button>
                    <CalendarPicker visible={isCalendarVisible} onClose={function (): void {
                        setCalendarVisible(false)
                    }} onDateSelect={function (date: string): void {
                        setValue('ticketTransferExpertiseOrderDate', date)
                        createReq.ticketTransferExpertiseOrderDate = date;
                        setCalendarVisible(false)
                        // setParams((prev) => ({ ...prev, startDate: date }));    
                    }} />
                    <CalendarPicker visible={isCalendarStartDateVisible} onClose={function (): void {
                        setCalendarStartDateVisible(false)
                    }} onDateSelect={function (date: string): void {
                        setValue('stubsComparedDateStartDate', date)
                        createReq.stubsComparedDateStartDate = date;
                        setCalendarStartDateVisible(false)
                        // setParams((prev) => ({ ...prev, startDate: date }));    
                    }} />
                    <CalendarPicker visible={isCalendarEndDateVisible} onClose={function (): void {
                        setCalendarEndDateVisible(false)
                    }} onDateSelect={function (date: string): void {
                        setValue('stubsComparedDateEndDate', date)
                        createReq.stubsComparedDateEndDate = date;
                        setCalendarEndDateVisible(false)
                        // setParams((prev) => ({ ...prev, startDate: date }));    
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
                )}
            />
            <Tab.Screen
                name={t('lottery.genezxczxczral')}
                children={() => (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> :
                    <ScrollView >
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
                                        <ButtonText>{t('lottery.getComparedTicketData')}</ButtonText>
                                    </Button>
                                    {/* <Icon as={QrCodeIcon} className="text-typography-500 w-10 h-10" /> */}
                                </HStack>
                            </HStack>
                            <Divider />
                            {
                                <Text>1123123</Text>
                                // selectedRewards.map((e, index) => (
                                //     <VStack key={index} className="gap-5">
                                //         <HStack className="justify-between gap-4">
                                //             <HStack className="items-center gap-3">
                                //                 <Pressable onPress={() => {
                                //                     setValues((prev) =>
                                //                         prev.filter((item) => item !== e.prizeStructureDetailId)
                                //                     );
                                //                     setSelectedRewards((prevState) =>
                                //                         prevState.filter(
                                //                             (item) => item.prizeStructureDetailId !== e.prizeStructureDetailId
                                //                         )
                                //                     );

                                //                 }}>
                                //                     <Icon as={TrashIcon} className="m-2 w-6 h-6 text-red-500" />

                                //                 </Pressable>
                                //                 <VStack className="gap-2">
                                //                     <Text className="text-md font-medium text-typography-900">
                                //                         {new Intl.NumberFormat('de-DE').format(e.prizePrice ?? 0)}
                                //                     </Text>
                                //                     <Text className="text-sm">
                                //                         {e.ticketQuantity} {t("lottery.ticket")} X {new Intl.NumberFormat('de-DE').format(e.prizePrice ?? 0)}
                                //                     </Text>
                                //                 </VStack>
                                //             </HStack>

                                //             <Text className="text-md font-medium text-typography-900">
                                //                 {new Intl.NumberFormat('de-DE').format((e.ticketQuantity ?? 0) * e.prizePrice)}

                                //             </Text>
                                //         </HStack>
                                //         {index !== selectedRewards.length - 1 && <Divider />}
                                //     </VStack>
                                // ))
                            }
                        </VStack>
                    </ScrollView>
                )}
            />

        </Tab.Navigator>
        </View>
    );
};
export { TicketTransferExpertiseOrderCreateScreen };
