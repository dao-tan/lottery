import React, { Fragment, useEffect, useState } from 'react';
import { RouteProp, useNavigation } from "@react-navigation/native";
import { Actions, RootStackParamList } from "@/src/navigation/types";
import { Paths } from "@/src/navigation/paths";
import { z } from "zod";
import { t } from "i18next";
import { useUser } from "@/src/hooks";
import { StackNavigationProp } from "@react-navigation/stack";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import {
    Box,
    Button,
    ButtonText, Divider,
    HStack, Icon,
    Pressable,
    ScrollView,
    Text,
    View,
    VStack
} from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { ActivityIndicator, Keyboard, RefreshControl } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmFormInput from "@/src/components/ui/cm-input/cm-form-input";
import CustomAlertDialog from "@/src/components/ui/custom_dialog/custom_dialog";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCommonCode } from "@/src/hooks/domain/common-code/use-common-code";
import { useTicketType } from "@/src/hooks/domain/ticket-type/use-ticket-type";
import moment from "moment";
import CalendarPicker from "@/src/components/system/calendar/calendar";
import { CirclePlus } from "lucide-react-native";
import { useTicketReturnCounting2stOrder } from '../../hooks/domain/ticket-return-counting-2st-order/useTicketReturnCounting2stOrder';
import { useTicketReturnCounting1StOrder } from '../../hooks/domain/ticket-return-counting-1st-order/useTicketReturnCounting1stOrder';
import { useDepartment } from '../../hooks/domain/department/useDepartment';
import { TicketReturnCounting2stOrderMemberReq, TicketReturnCounting2stOrderReq } from '../../hooks/domain/ticket-return-counting-2st-order/types';
import DepartmentUser from '../../components/system/department-user/department-user';
import { UserRes } from '../../hooks/domain/user/types';

const CreateTicketReturnCounting2StOrder = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketReturnCounting2stOrderScreen> }) => {

    // @ ------------------ Props ------------------ @ //
    const action = route.params.action;

    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [showActionSheet, setShowActionSheet] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState<boolean>(false);
    const [isCalendarVisible, setCalendarVisible] = useState(false);

    const [members, setMembers] = useState<TicketReturnCounting2stOrderMemberReq[]>([]);

    // @ ------------------ States ------------------ @ //


    // @ ------------------ Variables (No need to use state) ------------------ @ //
    // @ ------------------ Variables (No need to use state) ------------------ @ //


    // @ ------------------ Schemas ------------------ @ //
    const schema = z.object({
        ticketReturnCounting2stOrderId: z.string().trim().optional(),
        ticketReturnCounting2stOrderDate: z.string(), // ISO 8601,
        ticketReturnCounting1stOrderId: z.string(),
        statusId: z.string(),
        statusName: z.string(),
        deliveryById: z.string().optional(),
        ticketTypePriceId: z.string().optional(),
        ticketTypePrice: z.string().optional(),
        ticketTypeName: z.string().optional(),
        ticketPeriod: z.string().optional(),
        rewardDate: z.string().optional(),
        deliveryByJob: z.string().optional(),
        deliveryByJobTitle: z.string().optional(),
        zone: z.string().optional(),
        receivedByDepartmentId: z.string().optional(),
        receivedByDepartmentName: z.string().optional(),
        remark: z.string().optional(),
        isUsed: z.boolean().optional(),
        requestId: z.string().optional(),
    });

    type SchemaType = z.infer<typeof schema>;
    // @ ------------------ Schemas ------------------ @ //



    // @ ------------------ Hooks ------------------ @ //
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>(); // use navigation

    const { control, handleSubmit, setValue, formState: { errors, isValid }, reset, getValues, getFieldState, register } = useForm<SchemaType>({
        resolver: zodResolver(schema),
        defaultValues: {
            statusId: 'TICKET_RETURN_COUNTING_2ST_STATUS_NEW',
            isUsed: true,
            ticketReturnCounting2stOrderDate: new Date().toISOString(),
        },
    }); // use form

    // @ ------------------ Hooks ------------------ @ //


    // @ ------------------ Queries & Mutations ------------------ @ //

    const { useGetAllUserQuery } = useUser(); // use users
    const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: userError, refetch: getAllUser } = useGetAllUserQuery(); // use query to retrieve users
    const { useCreateTicketReturnCounting2StOrderMutation,
        useUpdateTicketReturnCounting2StOrderMutation, useGetByIdQuery } = useTicketReturnCounting2stOrder();
    const {
        mutateAsync: createTicketReturn2StOrderAsync
    } = useCreateTicketReturnCounting2StOrderMutation();
    const {
        mutateAsync: updateTicketReturn2StOrderAsync
    } = useUpdateTicketReturnCounting2StOrderMutation();
    const { useGetAllTicketReturnCounting1StOrderQuery } = useTicketReturnCounting1StOrder();
    const { data: ticketReturnCounting1StOrders, error, isLoading: isTicketReturnCounting1stOrderLoading, isError: isTicketReturnCounting1stOrderError } = useGetAllTicketReturnCounting1StOrderQuery({ statusId: 'TICKET_RETURN_COUNTING_1ST_STATUS_DONE', hasTicketReturnCounting2ndOrderDetail: false });
    const { useGetDepartmentQuery } = useDepartment();
    const { data: departments, isLoading: isDepartmentLoading, isError: isDepartmentError } = useGetDepartmentQuery();
    const { data: res,
        isSuccess: isDetailSuccess,
        isError,
        refetch } =
        action === Actions.Edit ? useGetByIdQuery(route.params?.id!) : { data: null, };

    // @ ------------------ Queries & Mutations ------------------ @ //


    // @ ------------------ Functions & Callback functions ------------------ @ //
    const onRefresh = () => {
        getAllUser();
    }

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

    const showCalendar = () => {
        setCalendarVisible(true);
    };


    const onSubmit = async () => {
        const payload = { ...getValues() } as TicketReturnCounting2stOrderReq;
        payload.members = [...members]
        console.log(payload);
        if (!payload.members || payload.members.length == 0 || !payload.ticketReturnCounting2stOrderDate || !payload.ticketReturnCounting1stOrderId || !payload.deliveryById || !payload.receivedByDepartmentId) { alert(t('lottery.pleaseEnterFullRequired')); return; }
        if (action == Actions.New) {
            setIsLoading(true);
            try {
                await createTicketReturn2StOrderAsync({ body: payload })
                setIsLoading(false);
                setIsDialogOpen(true);
                reset();
            } catch (error) {
                if (error == "error.ticketReturnOrderIdExist") {
                    setIsDialogOpenError(true);
                    console.log(error);
                }
                setIsLoading(false);
            }
        }
        if (action == Actions.Edit) {
            setIsLoading(true);
            if (!payload.ticketReturnCounting2stOrderId) { alert(t('Mã không tồn tại')); return; }
            try {
                await updateTicketReturn2StOrderAsync({ id: payload.ticketReturnCounting2stOrderId!, body: payload as TicketReturnCounting2stOrderReq })
                setIsLoading(false);
                setIsDialogOpen(true);
                //refetch();
            } catch (error) {
                console.error('Error updating order:', error);
                setIsLoading(false);

            }
        }

    };

    const handleTicketCounting1stOrder = (id: string) => {
        if (!ticketReturnCounting1StOrders) return;
        const res = ticketReturnCounting1StOrders.find((d) => d.ticketReturnCounting1stOrderId === id);
        setValue(
            'rewardDate',
            res?.ticketPeriod.rewardDate ? new Date(res?.ticketPeriod.rewardDate).toLocaleDateString('vi-VN') : ''
        );
        setValue('ticketTypePrice', res?.ticketPeriod.ticketTypePriceName);
        setValue('ticketTypeName', res?.ticketPeriod.ticketTypeName);
        setValue('ticketPeriod', res?.ticketPeriod.ticketPeriodId);
        setValue('zone', res?.zoneName);
    }
    const handleChooseDelivery = (id: string) => {
        if (!users) return;
        const res = users.find((d) => d.id === id);
        console.log(res);

        setValue('deliveryByJob', res?.departmentName ?? '');
        setValue('deliveryByJobTitle', res?.jobTitleName ?? '');
        setValue('deliveryById', res.id)
    }
    useEffect(() => {
        if (isDetailSuccess && res && action == Actions.Edit) {
            reset({
                ticketReturnCounting2stOrderId: res.ticketReturnCounting2stOrderId,
                ticketReturnCounting2stOrderDate: res?.ticketReturnCounting2stOrderDate,
                ticketReturnCounting1stOrderId: res?.ticketReturnCounting1stOrderId,
                statusId: res?.statusId,
                zone: res?.zone,
                deliveryById: res?.deliveryById,
                ticketTypePriceId: null,
                ticketTypePrice: res?.ticketTypePrice,
                ticketTypeName: res?.ticketTypeName,
                ticketPeriod: res.ticketPeriod,
                rewardDate: res?.rewardDate ? new Date(res?.rewardDate).toLocaleDateString('vi-VN') : '',
                isUsed: res?.isUsed || true,
                requestId: res?.requestId,
                deliveryByJob: res?.deliveryByJob,
                deliveryByJobTitle: res.deliveryByJobTitle,
                receivedByDepartmentId: res?.receivedByDepartmentId,
                receivedByDepartmentName: res?.receivedByDepartmentName,
                remark: res?.remark,
            });
            setMembers(res.members);
        }
    }, [isDetailSuccess]);
    return (
        <>
            <View className="h-full w-full bg-background-0">
                <MobileHeader title={t('lottery.ticketReturnCounting2stOrder')} />
                <VStack className="flex-1">
                    {isUserLoading || isTicketReturnCounting1stOrderLoading || isDepartmentLoading ? <ActivityIndicator className="items-center" size="small" /> : (isTicketReturnCounting1stOrderError || userError || isDepartmentError) ? <Refresh onPress={onRefresh} /> : (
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
                                    name="ticketReturnCounting2stOrderId"
                                    control={control}
                                    placeholder="lottery.autoGenerateCode"
                                    label="lottery.recordCode"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isRequired={true}
                                    isReadOnly={isLoading || action == Actions.Edit}
                                    validationSchema={schema}
                                    onInputChange={function (value: string): void {
                                        // ticketReturnOrderCreateReq.ticketReturnOrderId = value.trim();
                                    }}
                                />
                                <Pressable onPress={showCalendar}>
                                    <CmFormInput
                                        className="w-full"
                                        name="ticketReturnCounting2stOrderDate"
                                        control={control}
                                        label="lottery.recordDate"
                                        handleKeyPress={handleKeyPress}
                                        errors={errors}
                                        isReadOnly={true}
                                        validationSchema={schema}
                                        isRequired={true}
                                        handleInPutPress={() => { }}
                                        type="datepicker" />
                                </Pressable>
                                <CmFormInput
                                    className="w-full"
                                    name="ticketReturnCounting1stOrderId"
                                    control={control}
                                    label="placeholder.ticketReturnCounting1stOrder"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    validationSchema={schema}
                                    isRequired={true}
                                    onInputChange={function (value: string): void {
                                        handleTicketCounting1stOrder(value)
                                    }}
                                    options={ticketReturnCounting1StOrders?.map((e) => ({
                                        label: `[${e.zoneName}] ${e.ticketReturnCounting1stOrderId}`,
                                        value: e.ticketReturnCounting1stOrderId ?? "",
                                    }))}
                                    type="select"
                                />
                                <CmFormInput
                                    className="flex-1"
                                    name="ticketTypeName"
                                    control={control}
                                    label="lottery.ticketType"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isReadOnly={true}
                                    validationSchema={schema}
                                    onInputChange={function (value: string): void {
                                    }}
                                />
                                <CmFormInput
                                    className="flex-1"
                                    name="ticketTypePrice"
                                    control={control}

                                    label="com.parValue"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isReadOnly={true}
                                    validationSchema={schema}
                                    onInputChange={function (value: string): void {
                                    }}
                                />
                                <CmFormInput
                                    className="flex-1"
                                    name="rewardDate"
                                    control={control}
                                    label="lottery.rewardDate"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isReadOnly={true}
                                    validationSchema={schema}
                                    onInputChange={function (value: string): void {
                                    }}
                                />

                                <CmFormInput
                                    className="flex-1"
                                    name="ticketPeriod"
                                    control={control}
                                    label="lottery.ticketPeriod"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isReadOnly={true}
                                    validationSchema={schema}
                                    onInputChange={function (value: string): void {
                                    }}
                                />

                                <CmFormInput
                                    className="flex-1"
                                    name="zone"
                                    control={control}
                                    label="lottery.region"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isReadOnly={true}
                                    validationSchema={schema}
                                    onInputChange={function (value: string): void {
                                    }}
                                />
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="deliveryById"
                                    control={control}
                                    isReadOnly={isLoading}
                                    label="lottery.shipper"
                                    type="select"
                                    isRequired={true}
                                    onInputChange={function (value: string): void {
                                        handleChooseDelivery(value)
                                    }}
                                    validationSchema={schema}
                                    options={users?.map((e) => ({
                                        label: e.fullName ?? "",
                                        value: e.id ?? "",
                                    }))}
                                    errors={errors}
                                />
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="deliveryByJobTitle"
                                    control={control}
                                    isReadOnly={true}
                                    label="lottery.position"
                                    validationSchema={schema}
                                    errors={errors}
                                />
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="receivedByDepartmentId"
                                    control={control}
                                    isReadOnly={isLoading}
                                    label="lottery.unitReceiveBy"
                                    type="select"
                                    isRequired={true}
                                    onInputChange={function (value: string): void {
                                    }}
                                    validationSchema={schema}
                                    options={departments?.map((e) => ({
                                        label: e.departmentName ?? "",
                                        value: e.departmentId ?? "",
                                    }))}
                                    errors={errors}
                                />
                                <CmFormInput
                                    className="flex-1"
                                    name="remark"
                                    control={control}
                                    isReadOnly={isLoading}
                                    label="lottery.note"
                                    type="textarea"
                                    onInputChange={function (value: string): void {
                                    }}
                                    validationSchema={schema}
                                    options={users?.map((e) => ({
                                        label: e.fullName ?? "",
                                        value: e.id ?? "",
                                    }))}
                                    errors={errors}
                                />
                                <DepartmentUser isRequired={true} onSelectChange={function (data: UserRes[]): void {
                                    console.log('data', data);
                                    if (!data) {
                                        return;
                                    }
                                    setMembers(data.map(m => ({
                                        ticketReturnCounting2stOrderMemberId: null,
                                        ticketReturnCounting2stOrderId: null,
                                        receivedById: m.id,
                                        receiveByAvatar: m.imageUrl,
                                        receivedByName: m.fullName
                                    })));
                                }} defaultValues={members.map((e) => ({
                                    id: e.receivedById,
                                    fullName: e.receivedByName,
                                    imageUrl: e.receiveByAvatar
                                })) as UserRes[]} />
                            </VStack>
                        </ScrollView>

                    )}

                    {
                        !isUserLoading || !isTicketReturnCounting1stOrderLoading || !isDepartmentLoading ? <Button
                            className="m-3 "
                            size="md"
                            variant="solid"
                            onPress={onSubmit}
                            disabled={isLoading}
                        >
                            {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                        </Button> : null
                    }
                </VStack>


                <CalendarPicker visible={isCalendarVisible} onClose={function (): void {
                    setCalendarVisible(false)
                }} onDateSelect={function (date: string): void {
                    setValue('ticketReturnCounting2stOrderDate', date)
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
        </>
    );
};

export default CreateTicketReturnCounting2StOrder;