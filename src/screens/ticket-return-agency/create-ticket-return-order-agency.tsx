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

const CreateTicketReturnOrderAgencyScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketReturnOrderAgencyScreen> }) => {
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
    });
    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);
    const [isDialogOpenUserNotExistAgency, setIsDialogOpenUserNotExistAgency] = useState(false);
    const { useGetCurrentUserAgencyQuery } = useAgency();
    const { data: userCurrentAgency, isLoading: isUserCurrentAgencyLoading, isError: isUserCurrentAgencyError, refetch: getUserAgencyCurrent, isSuccess: isGetUserAgencySuccess, error: userAgencyError } = useGetCurrentUserAgencyQuery();
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isLoading: isTicketPeriodLoading, isError: isTicketPeriodError, refetch } = userGetAllTicketPeriod();
    const [ticketReturnOrderCreateReq, setTicketRewardedOrderReq] = React.useState<AgencyTicketReturnOrderCreateReq>({
        ticketReturnOrderId: "",
        ticketReturnOrderDate: new Date().toISOString(),
        ticketPeriodId: "",
        quantity: 0,
        totalAmount: null,
        businessAgencyId: "",
        businessAgencyMemberId: "",
        description: null,
        isUsed: true,
        statusId: 'TICKET_RETURN_ORDERS_STATUS_NEW'
    });
    let [ticketReturnOrderUpdateReq, setTicketReturnOrderUpdateReq] = React.useState<AgencyTicketReturnOrderUpdateReq>({
        ticketReturnOrderId: "",
        ticketReturnOrderDate: new Date().toISOString(),
        ticketPeriodId: "",
        quantity: 0,
        totalAmount: null,
        businessAgencyId: "",
        businessAgencyMemberId: "",
        description: null,
        isUsed: true,
        statusId: 'TICKET_RETURN_ORDERS_STATUS_NEW'
    });


    const { control, handleSubmit, setValue, formState: { errors }, reset } = useForm<LoginSchemaType>({
        resolver: zodResolver(customerCreateSchema),
        defaultValues: {
            ticketReturnOrderDate: new Date().toISOString(),
        },
    });
    type LoginSchemaType = z.infer<typeof customerCreateSchema>;

    const { useTickerReturnOrderAgencyUpdateMutation, useTickerReturnOrderAgencyCreateMutation, useTicketReturnOrderAgencyByIdQuery } = useTicketReturnOrderAgency();
    const { data: res, isSuccess: isDetailSuccess } =
        action === Actions.Edit ? useTicketReturnOrderAgencyByIdQuery(route.params?.id!) : { data: null, };
    const { mutateAsync: updateTicketReturnOrderAsync, isSuccess: isUpdateSuccess, } = useTickerReturnOrderAgencyUpdateMutation();
    const { mutateAsync: createTicketReturnOrderAsync } = useTickerReturnOrderAgencyCreateMutation();
    const [faceValue, setFaceValue] = useState<number>(0);
    const [memberAgency, setMemberAgency] = useState<AgencyMemberRes[]>([]);

    useEffect(() => {
        if (isUserCurrentAgencyError && userAgencyError.message.includes('Người dùng không có trong đại lí')) {
            setIsDialogOpenUserNotExistAgency(true);
        }
    }, [isUserCurrentAgencyError]);

    const onSubmit = async () => {
        if (action == Actions.New) {
            if (!ticketReturnOrderCreateReq.businessAgencyMemberId || !ticketReturnOrderCreateReq.ticketPeriodId || !ticketReturnOrderCreateReq.ticketReturnOrderDate || !ticketReturnOrderCreateReq.quantity) { alert(t('lottery.pleaseEnterFullRequired')); return; }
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
            ticketReturnOrderUpdateReq = ticketReturnOrderCreateReq as AgencyTicketReturnOrderUpdateReq;
            console.log(ticketReturnOrderUpdateReq);
            if (!ticketReturnOrderUpdateReq.businessAgencyMemberId || !ticketReturnOrderUpdateReq.ticketPeriodId || !ticketReturnOrderUpdateReq.ticketReturnOrderDate || !ticketReturnOrderUpdateReq.quantity) { alert(t('lottery.pleaseEnterFullRequired')); return; }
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
        setIsDialogOpenUserNotExistAgency(false);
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
                ticketReturnOrderId: res.ticketReturnOrderId || '',
                ticketReturnOrderDate: res?.ticketReturnOrderDate || '',
                ticketPeriod: res.ticketPeriod.ticketPeriodId,
                faceValue: res.ticketPeriod.ticketTypePricePrice.toString() || '',
                rewardDate: res?.ticketPeriod.rewardDate ? new Date(res?.ticketPeriod.rewardDate).toLocaleDateString('vi-VN') : '',
                quantity: res.quantity.toString() || '',
                intoMoney: res.totalAmount.toString() ?? '',
                payer: res.agencyMemberName
            });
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
            setFaceValue(res.quantity);
        }
    }, [isDetailSuccess]);
    useEffect(() => {
        if (isGetUserAgencySuccess) {
            if (!userCurrentAgency || !userCurrentAgency.members) return;
            ticketReturnOrderCreateReq.businessAgencyId = userCurrentAgency.businessAgencyId;

        }
    }, [isGetUserAgencySuccess]);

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
            res?.rewardDate ? new Date(res.rewardDate).toLocaleDateString('vi-VN') : ''
        );
        setValue('faceValue', new Intl.NumberFormat('de-DE').format(newFaceValue));
        setFaceValue(newFaceValue); // Cập nhật faceValue
        console.log('Immediate faceValue:', newFaceValue);
    };

    const handleIntoMoney = (quantity: number) => {
        console.log(quantity, faceValue);

        var intoMoney = quantity * faceValue;
        setValue('intoMoney', new Intl.NumberFormat('de-DE').format(intoMoney ?? 0));
        ticketReturnOrderCreateReq.totalAmount = intoMoney;

    };
    const onRefresh = () => {
        refetch();
        getUserAgencyCurrent();
    }
    return (
        <View className="h-full w-full bg-background-0">
            <Box className="md:hidden">
                <MobileHeader title={t('lottery.ticketReturnOrder')} />
            </Box>
            <VStack className="bg-background-0 flex-1">
                {isUserCurrentAgencyLoading || isTicketPeriodLoading ? <ActivityIndicator className="items-center" size="small" /> : (isTicketPeriodError) ? <Refresh onPress={refetch} /> : (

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
                                    ticketReturnOrderCreateReq.ticketReturnOrderId = value.trim()
                                }}
                            />
                            <Pressable onPress={showCalendar}>
                                <CmFormInput
                                    className="w-full"
                                    name="ticketReturnOrderDate"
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
                                    name="ticketPeriod"
                                    control={control}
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
                                            console.log('kkkk');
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
                                label="lottery.intoMoney"
                                handleKeyPress={handleKeyPress}
                                errors={errors}
                                isReadOnly={true}
                                validationSchema={customerCreateSchema}

                            />
                            <CmFormInput
                                isReadOnly={isLoading}
                                className="w-full ios:pb-20 android:pb-10"
                                name="payer"
                                control={control}
                                label="lottery.payer"
                                type="select"
                                isRequired={true}
                                onInputChange={function (value: string): void {
                                    ticketReturnOrderCreateReq.businessAgencyMemberId = value;
                                }}
                                validationSchema={customerCreateSchema}
                                options={userCurrentAgency?.members?.map((e) => ({
                                    label: e.fullName ?? '',
                                    value: e.businessAgencyMemberId ?? "",
                                }))}
                                errors={errors}
                            />
                            <Text className="text-lg text-black font-medium">
                                {t('lottery.note')}
                            </Text>
                            <Textarea size="lg" isReadOnly={isLoading}>
                                <TextareaInput defaultValue={ticketReturnOrderCreateReq.description ?? ''}
                                    onChangeText={(value) => {
                                        ticketReturnOrderCreateReq.description = value;
                                    }}
                                />
                            </Textarea>
                        </VStack>

                    </ScrollView>

                )}


            </VStack>
            {
                !isUserCurrentAgencyLoading || !isTicketPeriodLoading ? <Button
                    className="m-3 bg-blue-600"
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
                console.log(ticketReturnOrderCreateReq.ticketReturnOrderDate);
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
            <CustomAlertDialog
                isOpen={isDialogOpenUserNotExistAgency}
                onClose={handleClose}
                title={t('lottery.userIsNotInTheAgent')}
                description={t('lottery.uerCurrentlyLoggedInIsNotInTheAgent')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
        </View>
    );
};
export { CreateTicketReturnOrderAgencyScreen };
