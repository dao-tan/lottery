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
import { ActivityIndicator, Keyboard, RefreshControl, TextInput } from "react-native";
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
import { AgencyTicketReturnOrderCreateReq, AgencyTicketReturnOrderUpdateReq, convertResToUpdateReq } from "../../hooks/domain/ticket-return-order-agency/types";
import { useTicketReturnOrderAgency } from "../../hooks/domain/ticket-return-order-agency/use-ticket-return-order-agency";
import { useTicketPeriod } from "../../hooks/domain/ticket-period/use-ticket-period";
import Refresh from "../../components/ui/error/error";
import { CompanyTicketReturnOrderCreateReq, CompanyTicketReturnOrderUpdateReq } from "../../hooks/domain/ticket-return-order-company/types";
import { useTicketReturnOrderCompany } from "../../hooks/domain/ticket-return-order-company/use-ticket-return-order-company";

const CreateTicketReturnOrderCompanyScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketReturnOrderAgencyScreen> }) => {
    const action = route.params.action;
    const customerCreateSchema = z.object({
        ticketReturnOrderId: z.string(),//MA BANG KE
        ticketReturnOrderDate: z.string().min(1, t("lottery.required"),),
        ticketPeriod: z.string().min(1, t("lottery.required"),),
        rewardDate: z.string(),
        faceValue: z.string(),
        quantity: z.string().min(1, t("lottery.required"),),
        intoMoney: z.string(),
        payer: z.string().min(1, t("lottery.required")),
        customer: z.string().min(1, t("lottery.required")),
        receive: z.string()
    });
    const { useGetAllUserQuery } = useUser();
    const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: userError, refetch: getAllUser } = useGetAllUserQuery();
    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);
    const { useGetCurrentUserAgencyQuery } = useAgency();
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isLoading: isTicketPeriodLoading, isError: isTicketPeriodError, isSuccess: getTicket, refetch } = userGetAllTicketPeriod();
    const [ticketReturnOrderCreateReq, setTicketRewardedOrderReq] = React.useState<CompanyTicketReturnOrderCreateReq>({
        ticketReturnOrderId: null,
        ticketReturnOrderDate: '',
        ticketPeriodId: '',
        quantity: 0,
        totalAmount: 0,
        businessAgencyId: '',
        businessAgencyMemberId: '',
        receivedById: null,
        description: null,
        isUsed: true,
        statusId: 'TICKET_RETURN_ORDERS_STATUS_NEW'
    });
    let [ticketReturnOrderUpdateReq, setTicketReturnOrderUpdateReq] = React.useState<CompanyTicketReturnOrderUpdateReq>({
        ticketReturnOrderId: '',
        ticketReturnOrderDate: '',
        ticketPeriodId: '',
        quantity: 0,
        totalAmount: 0,
        businessAgencyId: '',
        businessAgencyMemberId: '',
        receivedById: null,
        description: null,
        isUsed: true,
        statusId: 'TICKET_RETURN_ORDERS_STATUS_NEW'
    });
    const [receivedDepartmentName, setReceivedDepartmentName] = useState('');
    const { control, handleSubmit, setValue, formState: { errors }, reset } = useForm<LoginSchemaType>({
        resolver: zodResolver(customerCreateSchema),
        defaultValues: {
            ticketReturnOrderDate: new Date().toISOString(),
        },
    });
    type LoginSchemaType = z.infer<typeof customerCreateSchema>;
    const { useGetAllAgencyQuery } = useAgency();
    const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading, isError: isAgencyError, refetch: getAllAgency } = useGetAllAgencyQuery({ isUsed: true });
    const { useTickerReturnOrderCompanyUpdateMutation, useTickerReturnOrderCompanyCreateMutation, useTicketReturnOrderCompanyByIdQuery } = useTicketReturnOrderCompany();
    const { data: res, isSuccess: isDetailSuccess } =
        action === Actions.Edit ? useTicketReturnOrderCompanyByIdQuery(route.params?.id!) : { data: null, };
    const { mutateAsync: updateTicketReturnOrderAsync, isSuccess: isUpdateSuccess, } = useTickerReturnOrderCompanyUpdateMutation();
    const { mutateAsync: createTicketReturnOrderAsync } = useTickerReturnOrderCompanyCreateMutation();
    const [faceValue, setFaceValue] = useState<number>(0);
    const [memberAgency, setMemberAgency] = useState<AgencyMemberRes[]>([]);

    const onSubmit = async () => {
        if (!ticketReturnOrderCreateReq.businessAgencyMemberId || !ticketReturnOrderCreateReq.businessAgencyId || !ticketReturnOrderCreateReq.ticketPeriodId || !ticketReturnOrderCreateReq.ticketReturnOrderDate || !ticketReturnOrderCreateReq.quantity) { alert(t('lottery.pleaseEnterFullRequired')); return; }
        if (action == Actions.New) {
            setIsLoading(true);
            try {
                await createTicketReturnOrderAsync({ body: ticketReturnOrderCreateReq })
                setIsLoading(false);
                setIsDialogOpen(true);
                reset();
            } catch (error) {
                //if (error == "error.ticketReturnOrderIdExist") {
                setIsDialogOpenError(true);
                console.log(error);
                // }
                setIsLoading(false);
            }
        }
        if (action == Actions.Edit) {
            setIsLoading(true);
            ticketReturnOrderUpdateReq = ticketReturnOrderCreateReq as CompanyTicketReturnOrderUpdateReq;
            console.log(ticketReturnOrderUpdateReq);
            if (!ticketReturnOrderUpdateReq.ticketReturnOrderId) { alert(t('Mã không tồn tại')); return; }
            try {
                //   console.log('update', update);
                await updateTicketReturnOrderAsync({ id: ticketReturnOrderUpdateReq.ticketReturnOrderId!, body: ticketReturnOrderUpdateReq })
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
    const onChooseAgency = () => {
        if (!agencies || !ticketReturnOrderCreateReq.businessAgencyId) return;
        const selectedAgency = agencies!.find(agency => agency.businessAgencyId === ticketReturnOrderCreateReq.businessAgencyId);
        if (selectedAgency) {
            setMemberAgency([...selectedAgency.members]);
        }
    }
    useEffect(() => {
        if (isDetailSuccess && res && action == Actions.Edit && !isUpdateSuccess) {
            reset({
                ticketReturnOrderId: res.ticketReturnOrderId || '',
                ticketReturnOrderDate: res?.ticketReturnOrderDate || '',
                ticketPeriod: res.ticketPeriod.ticketPeriodId,
                faceValue: res.ticketPeriod.ticketTypePricePrice.toString() || '',
                rewardDate: res?.ticketPeriod.rewardDate ? new Date(res?.ticketPeriod.rewardDate).toLocaleDateString() : '',
                quantity: res.quantity.toString() || '',
                intoMoney: res.totalAmount.toString() ?? '',
                payer: res.agencyMemberName,
                customer: res.agencyName,
                receive: res.receivedByName ?? '',
            });
            setFaceValue(res.quantity);
            ticketReturnOrderCreateReq.ticketReturnOrderId = res.ticketReturnOrderId;
            ticketReturnOrderCreateReq.ticketReturnOrderDate = res.ticketReturnOrderDate;
            ticketReturnOrderCreateReq.ticketPeriodId = res.ticketPeriodId;
            ticketReturnOrderCreateReq.quantity = res.quantity;
            ticketReturnOrderCreateReq.totalAmount = res.totalAmount;
            ticketReturnOrderCreateReq.businessAgencyMemberId = res.businessAgencyMemberId;
            ticketReturnOrderCreateReq.description = res.description;
            ticketReturnOrderCreateReq.isUsed = res.isUsed;
            ticketReturnOrderCreateReq.statusId = res.statusId;
            ticketReturnOrderCreateReq.businessAgencyId = res.businessAgencyId;
            ticketReturnOrderCreateReq.receivedById = res.receivedById;
            if (res.businessAgencyMemberId) {
                onChooseAgency();
            }
            if (isSuccessUser && action == Actions.Edit) {
                initializeReceivedDepartment()
            };
        }
    }, [isDetailSuccess]);
    useEffect(() => {
        if (action == Actions.Edit) {
            initializeReceivedDepartment()
        };
    }, [isSuccessUser, isDetailSuccess]);

    const [isCalendarVisible, setCalendarVisible] = useState(false);

    const showCalendar = () => {
        setCalendarVisible(true);
    };
    const handleRewardDate = (ticketPeriodId: string) => {
        if (!ticketPeriods) return;
        const res = ticketPeriods.find((d) => d.ticketPeriodId === ticketPeriodId);
        const newFaceValue = res?.ticketTypePricePrice ?? 0;
        setValue(
            'rewardDate',
            res?.rewardDate ? new Date(res.rewardDate).toLocaleDateString() : ''
        );
        setValue('faceValue', new Intl.NumberFormat('de-DE').format(newFaceValue));
        setFaceValue(newFaceValue); // Cập nhật faceValue
    };

    const handleIntoMoney = (quantity: number) => {
        var intoMoney = quantity * faceValue;
        setValue('intoMoney', new Intl.NumberFormat('de-DE').format(intoMoney ?? 0));
        ticketReturnOrderCreateReq.totalAmount = intoMoney;
    };
    const onRefresh = () => {
        refetch();
        getAllUser();
        getAllAgency();
    }
    const initializeReceivedDepartment = () => {
        if (!users) return;
        if (ticketReturnOrderCreateReq.receivedById) {
            const user = users!.find((u) => u.id === ticketReturnOrderCreateReq.receivedById);
            setReceivedDepartmentName(user?.departmentName ?? '')
        }
    }
    return (
        <View className="h-full w-full bg-background-0">
            <Box className="md:hidden">
                <MobileHeader title={t('lottery.ticketReturnOrder')} />
            </Box>
            <VStack className="bg-background-0 flex-1">
                {isUserLoading || isAgencyLoading || isTicketPeriodLoading ? <ActivityIndicator className="items-center" size="small" /> : (isTicketPeriodError || userError || isAgencyError) ? <Refresh onPress={refetch} /> : (

                    // {isUserCurrentAgencyLoading || isTicketPeriodLoading ? <ActivityIndicator className="items-center" size="small" /> : (isTicketPeriodError || isUserCurrentAgencyError) ? <Refresh onPress={onRefresh} /> : (
                    <ScrollView showsVerticalScrollIndicator={false}
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                        }
                        contentContainerStyle={{
                            paddingBottom: 160,
                            flexGrow: 1,
                        }}>
                        <VStack className="gap-3 p-4 w-full">
                            <CmFormInput
                                className="w-full"
                                name="ticketReturnOrderId"
                                control={control}
                                placeholder="lottery.autoGenerateCode"
                                label="lottery.ticketRewardOrderCode"
                                handleKeyPress={handleKeyPress}
                                errors={errors}
                                isReadOnly={isLoading || action == Actions.Edit}
                                validationSchema={customerCreateSchema}
                                onInputChange={function (value: string): void {
                                    ticketReturnOrderCreateReq.ticketReturnOrderId = value.trim();
                                }}
                            />
                            <CmFormInput
                                className="w-full"
                                name="ticketReturnOrderDate"
                                control={control}
                                label="lottery.ticketRewardOrderDate"
                                handleKeyPress={handleKeyPress}
                                errors={errors}
                                isReadOnly={isLoading}
                                validationSchema={customerCreateSchema}
                                isRequired={true}
                                handleInPutPress={() => showCalendar()}
                                type="datepicker" />
                            <HStack className="gap-5">
                                <CmFormInput
                                    isReadOnly={isLoading}
                                    className="flex-1 ios:pb-20 android:pb-10"
                                    name="ticketPeriod"
                                    control={control}
                                    placeholder={t('lottery.ticketPeriod')}
                                    label="lottery.ticketPeriod"
                                    type="select"
                                    isRequired={true}
                                    onInputChange={function (value: string): void {
                                        ticketReturnOrderCreateReq.ticketPeriodId = value;
                                        handleRewardDate(value);
                                    }}
                                    validationSchema={customerCreateSchema}
                                    options={ticketPeriods?.map((e) => ({
                                        label: e.ticketPeriodId ?? '',
                                        value: e.ticketPeriodId ?? "",
                                    }))}
                                    errors={errors}
                                />
                                <CmFormInput
                                    className="flex-1"
                                    name="rewardDate"
                                    control={control}
                                    placeholder="lottery.rewardDate"
                                    label="lottery.rewardDate"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isReadOnly={true}
                                    validationSchema={customerCreateSchema}
                                    onInputChange={function (value: string): void {
                                        ticketReturnOrderCreateReq.ticketPeriodId = value
                                    }}
                                />
                            </HStack>
                            <HStack className="gap-5">
                                <CmFormInput
                                    className="flex-1"
                                    name="faceValue"
                                    control={control}
                                    placeholder="lottery.faceValue"
                                    label="lottery.faceValue"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isReadOnly={true}
                                    validationSchema={customerCreateSchema}
                                    onInputChange={function (value: string): void {
                                        ticketReturnOrderCreateReq.ticketPeriodId = value
                                    }}
                                />
                                <CmFormInput
                                    className="flex-1"
                                    name="quantity"
                                    control={control}
                                    placeholder="lottery.qtyByAgency"
                                    label="lottery.qtyByAgency"
                                    handleKeyPress={handleKeyPress}
                                    keyboardType="numeric"
                                    errors={errors}
                                    isRequired={true}
                                    isReadOnly={isLoading || !faceValue}
                                    validationSchema={customerCreateSchema}
                                    maxLength={8}
                                    onInputChange={function (value: string): void {
                                        const quantity = parseInt(value.trim(), 10);
                                        if (!value || !quantity) {

                                            handleIntoMoney(0);
                                            ticketReturnOrderCreateReq.quantity = 0;
                                            return;
                                        }
                                        if (!isNaN(quantity)) {
                                            ticketReturnOrderCreateReq.quantity = quantity;
                                            handleIntoMoney(quantity);
                                        }
                                    }}
                                />
                            </HStack>
                            <CmFormInput
                                className="flex-1"
                                name="intoMoney"
                                control={control}
                                placeholder="lottery.intoMoney"
                                label="lottery.intoMoney"
                                handleKeyPress={handleKeyPress}
                                errors={errors}
                                isReadOnly={true}
                                validationSchema={customerCreateSchema}

                            />
                            {/* <CmFormInput
                                isReadOnly={isLoading}
                                className="w-full ios:pb-20 android:pb-10"
                                name="payer"
                                control={control}
                                placeholder={t('lottery.payer')}
                                label="lottery.payer"
                                type="select"
                                isRequired={true}
                                onInputChange={function (value: string): void {
                                    ticketReturnOrderCreateReq.businessAgencyMemberId = value;
                                }}
                                validationSchema={customerCreateSchema}
                                options={users?.map((e) => ({
                                    label: e.fullName ?? '',
                                    value: e.id ?? "",
                                }))}
                                errors={errors}
                            /> */}
                            <HStack className="gap-5">
                                <CmFormInput
                                    className="flex-1"
                                    name="customer"
                                    control={control}
                                    placeholder={t('lottery.customer')}
                                    label={t("lottery.customer")}
                                    type="select"
                                    isReadOnly={isLoading}
                                    isRequired={true}
                                    onInputChange={(value: string) => {
                                        ticketReturnOrderCreateReq.businessAgencyId = value;
                                        onChooseAgency();
                                    }}
                                    validationSchema={customerCreateSchema}
                                    options={agencies?.map((e) => ({
                                        label: e.name ?? "",
                                        value: e.businessAgencyId ?? "",
                                    }))}
                                    errors={errors}
                                />
                                <CmFormInput
                                    className="flex-1"
                                    name="payer"
                                    control={control}
                                    placeholder={t('lottery.shipper')}
                                    label={t("lottery.payer")}
                                    type="select"
                                    isReadOnly={isLoading}
                                    isRequired={true}
                                    onInputChange={(value: string) => {
                                        ticketReturnOrderCreateReq.businessAgencyMemberId = value;
                                    }}
                                    validationSchema={customerCreateSchema}
                                    options={memberAgency?.map((e) => ({
                                        label: e.fullName ?? "",
                                        value: e.businessAgencyMemberId ?? "",
                                    }))}
                                    errors={errors}
                                />
                            </HStack>
                            <HStack className="gap-5">
                                <CmFormInput
                                    className="flex-1"
                                    name="receive"
                                    control={control}
                                    isReadOnly={isLoading}
                                    placeholder={t('lottery.receiveBy')}
                                    label="lottery.receiveBy"
                                    type="select"
                                    onInputChange={function (value: string): void {
                                        ticketReturnOrderCreateReq.receivedById = value;
                                        initializeReceivedDepartment()
                                    }}
                                    validationSchema={customerCreateSchema}
                                    options={users?.map((e) => ({
                                        label: e.fullName ?? "",
                                        value: e.id ?? "",
                                    }))}
                                    errors={errors}
                                />
                                <FormControl className="flex-1" isReadOnly={isLoading} >
                                    <FormControlLabel>
                                        <FormControlLabelText>{t('lottery.receivedByUnit')}</FormControlLabelText>
                                    </FormControlLabel>
                                    <Input variant="outline" size="md" isReadOnly={true} >
                                        <InputField
                                            placeholder={t('lottery.receivedByUnit')} value={receivedDepartmentName}
                                        />
                                    </Input>
                                </FormControl>
                            </HStack>
                            <Text className="font-medium text-black">
                                {t('lottery.note')}
                            </Text>
                            <Textarea size="sm" isReadOnly={isLoading}>
                                <TextareaInput defaultValue={ticketReturnOrderCreateReq.description ?? ''}
                                    onChangeText={(value) => {
                                        ticketReturnOrderCreateReq.description = value.trim();
                                    }}
                                />
                            </Textarea>
                        </VStack>

                    </ScrollView>

                )}


            </VStack>
            {
                !isUserLoading || !isTicketPeriodLoading ? <Button
                    className="mx-3 bg-blue-600"
                    size="md"
                    variant="solid"
                    onPress={onSubmit}
                    disabled={isLoading}
                >
                    {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                </Button> : null
            }

            <CalendarPicker visible={isCalendarVisible} onClose={function (): void {
                setCalendarVisible(false)
            }} onDateSelect={function (date: string): void {
                setValue('ticketReturnOrderDate', date)
                ticketReturnOrderCreateReq.ticketReturnOrderDate = date;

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
export { CreateTicketReturnOrderCompanyScreen };
