import {
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    Box,
    Button,
    ButtonText,
    Checkbox,
    CheckboxIcon,
    CheckboxIndicator,
    CheckboxLabel,
    CheckIcon,
    ChevronLeftIcon,
    Divider,
    FormControl,
    FormControlLabel,
    FormControlLabelText,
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
    Toast,
    ToastTitle,
    TrashIcon,
    useToast,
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
import CalendarPicker from "../../components/system/calendar/calendar";
import CurrencyInput from "../../components/system/curency-input/curency-input";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import Refresh from "../../components/ui/error/error";
import { useUser } from "../../hooks";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import { useTicketPrintingPlan } from "@/src/hooks/domain/ticket-printing-plan/useTicketPrintingPlan";
import { useCommonCode } from "@/src/hooks/domain/common-code/use-common-code";
import { useTicketPrintingStockIn } from "@/src/hooks/domain/ticket-printing-stock-in/use-ticket-printing-stock-in";
import { TicketPrintingStockInReq, TicketPrintingStockInRes } from "@/src/hooks/domain/ticket-printing-stock-in/types";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { cloneDeep } from "lodash";
import { Platform } from "react-native";

const CreateTicketPrintingStockInScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketPrintingStockInScreen> }) => {
    const action = route.params.action;
    const customerCreateSchema = z.object({
        ticketPrintingStockInId: z.string(),//Số Phiếu
        ticketPrintingStockInDate: z.string().min(1, t("lottery.required"),),//Ngày nhập kho
        stockZoneId: z.string().min(1, t("lottery.required")),//Kho
        stockZoneName: z.string().min(1, t("lottery.required")),//Tên kho
        statusId: z.string().min(1, t("lottery.required"),),//Trạng thái
        statusName: z.string(),//Tên trạng thái
        statusColor: z.string(),//Màu trạng thái
        ticketPrintingPlanId: z.string().min(1, t("lottery.required"),),//Kế hoạch in vé
        vendorName: z.string(),//Nhà cung cấp
        deliveryByName: z.string().min(1, t("lottery.required"),),//Người giao
        stockOutId: z.string(),//Số phiếu xuất kho
        remark: z.string(),//Ghi chú
        ticketPeriodId: z.string(),//Kỳ vé
        rewardDate: z.string(),//Ngày mở thưởng
        ticketTypeName: z.string(),//Loại vé
        ticketTypePriceName: z.string(),//Tên mệnh giá vé
        printingQuantity: z.string(),//SL theo chứng từ
        stockInQuantity: z.string(),//SL theo thực nhận
        ticketPrintingPlanDetailId: z.string(),////Kế hoạch in vé chi tiet
        price: z.string(),//Đơn giá
        totalAmount: z.string(),//Thành tiền
        qrDeliveryByName: z.string().min(1, t("lottery.required"),),//Người gửi
        qrDeliveryByPhone: z.string().min(1, t("lottery.required"),),//Số điện thoại
        qrDeliveryByEmail: z.string().min(1, t("lottery.required"),),//Địa chỉ email
        qrReceivedByName: z.string().min(1, t("lottery.required"),),//Người nhận
        qrReceivedByPhone: z.string().min(1, t("lottery.required"),),//Số điện thoại
        qrReceivedByEmail: z.string().min(1, t("lottery.required"),),//Địa chỉ email
        requestId: z.string().nullable(),//Yêu cầu
        isUsed: z.boolean(),//Trạng thái sử dụng
    });
    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const isNullOrWhiteSpace = (str: string | undefined | null) => {
        return !str || /^\s*$/.test(str);
    }

    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriodRes, error: ticketPeriodByIdIsError, isLoading: ticketPeriodIsLoading, isSuccess: ticketPeriodSuccess, refetch: getTicketPeriod } = userGetAllTicketPeriod({ ticketPeriodStatusId: "TICKET_PERIOD_STATUS_CONFIRMED", hasPrintingStockIn: false });

    const { useGetAllTicketPrintingPlanQuery } = useTicketPrintingPlan();
    const { data: ticketPrintingPlanRes, error: ticketPrintingPlanIsError, isLoading: ticketPrintingPlanIsLoading, refetch } = useGetAllTicketPrintingPlanQuery({ statusId: "TICKET_PRINTING_PLAN_STATUS_DONE" });

    const { useCommonCodeById } = useCommonCode(); // use common code
    const { data: zones, refetch: getZone } = useCommonCodeById('STOCK_ZONE');

    const [ticketPeriods, setTicketPeriods] = React.useState<string[]>([])
    const { useTicketPrintingStockInUpdateMutation, useTicketPrintingStockInCreateMutation, useGetAllTicketPrintingStockInQuery, useTicketPrintingStockInByIdQuery } = useTicketPrintingStockIn();
    const { mutateAsync: updateTicketPrintingStockInAsync, isSuccess: isUpdateSuccess, } = useTicketPrintingStockInUpdateMutation();
    const { mutateAsync: createTicketPrintingStockInAsync, isSuccess: isCreateSuccess, isError: isCreateError, error: createError } = useTicketPrintingStockInCreateMutation();
    const { data: res, isSuccess: isDetailSuccess, refetch: getById } = action === Actions.Edit ? useTicketPrintingStockInByIdQuery(route.params?.id!) : { data: null, };

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);

    const [ticketPrintingStockInRes, setTicketPrintingStockInRes] = React.useState<TicketPrintingStockInRes>({
        ticketPrintingStockInId: null,
        ticketPrintingStockInDate: null,
        stockZoneId: null,
        stockZoneName: null,
        statusId: "TICKET_PRINTING_STOCKIN_STATUS_NEW",
        statusName: null,
        ticketPrintingPlanId: null,
        ticketPrintingPlanDetailId: null,
        deliveryByName: null,
        stockOutId: null,
        printingQuantity: null,
        stockInQuantity: null,
        price: null,
        totalAmount: null,
        qrDeliveryByEmail: null,
        qrDeliveryByPhone: null,
        qrDeliveryByName: null,
        qrReceivedByName: null,
        qrReceivedByPhone: null,
        qrReceivedByEmail: null,
        remark: null,
        isUsed: true,
        requestId: null,
        vendorCode: null,
        vendorName: null,
        createdUserName: null,
        createDate: null,
    });
    const [faceValue, setFaceValue] = useState<number>(0);
    const [showActionSheet, setShowActionSheet] = React.useState(false)
    const handleActionSheet = async () => {
        try {
            setShowActionSheet(true);
        } catch (error) {
            console.error("Error in handleActionSheet:", error);
        }
    };
    const handleClose = () => {
        setShowActionSheet(false);
        setIsDialogOpenError(false);
    }
    const [isCalendarVisible, setCalendarVisible] = useState(false);
    const showCalendar = () => {
        setCalendarVisible(true);
    };
    const [tabIndex, setTabIndex] = React.useState(0);
    const [refreshing, setRefreshing] = React.useState(false);
    const { control, handleSubmit, getValues, setValue, formState: { errors }, reset } = useForm<LoginSchemaType>({
        resolver: zodResolver(customerCreateSchema),
        defaultValues: {
            ticketPrintingStockInDate: new Date().toISOString(),
        },
    });
    type LoginSchemaType = z.infer<typeof customerCreateSchema>;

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
        if (isDetailSuccess && res && action == Actions.Edit) {
            reset({
                ticketPrintingStockInId: res.ticketPrintingStockInId,
                ticketPrintingStockInDate: res.ticketPrintingStockInDate,
                stockZoneId: res.stockZoneId,
                stockZoneName: res.stockZoneName,
                statusId: res.statusId,
                statusName: res.statusName,
                statusColor: null,
                ticketPrintingPlanId: res.ticketPrintingPlanId,
                vendorName: res.vendorName,
                deliveryByName: res.deliveryByName,
                stockOutId: res.stockOutId,
                remark: res.remark,
                ticketPeriodId: res.ticketPeriodId,
                rewardDate: res.rewardDate ? new Date(res?.rewardDate).toLocaleDateString('vi-VN') : '',
                ticketTypeName: res.ticketTypeName,
                ticketTypePriceName: res.ticketTypePriceName,
                printingQuantity: res.printingQuantity.toString(),
                stockInQuantity: res.stockInQuantity.toString(),
                ticketPrintingPlanDetailId: res.ticketPrintingPlanDetailId.toString(),
                price: res.price.toString(),
                totalAmount: res.totalAmount.toString(),
                qrDeliveryByName: res.qrDeliveryByName,
                qrDeliveryByPhone: res.qrDeliveryByPhone,
                qrDeliveryByEmail: res.qrDeliveryByEmail,
                qrReceivedByName: res.qrReceivedByName,
                qrReceivedByPhone: res.qrReceivedByPhone,
                qrReceivedByEmail: res.qrReceivedByEmail,
                requestId: res.requestId,
                isUsed: res.isUsed
            });
            ticketPrintingStockInRes.ticketPrintingStockInId = res.ticketPrintingStockInId
            ticketPrintingStockInRes.ticketPrintingStockInDate = res.ticketPrintingStockInDate
            ticketPrintingStockInRes.stockZoneId = res.stockZoneId
            ticketPrintingStockInRes.stockZoneName = res.stockZoneName
            ticketPrintingStockInRes.statusId = res.statusId
            ticketPrintingStockInRes.statusName = res.statusName
            ticketPrintingStockInRes.ticketPrintingPlanId = res.ticketPrintingPlanId
            ticketPrintingStockInRes.vendorName = res.vendorName
            ticketPrintingStockInRes.deliveryByName = res.deliveryByName
            ticketPrintingStockInRes.stockOutId = res.stockOutId
            ticketPrintingStockInRes.remark = res.remark
            ticketPrintingStockInRes.ticketPeriodId = res.ticketPeriodId
            ticketPrintingStockInRes.rewardDate = res.rewardDate
            ticketPrintingStockInRes.ticketTypeName = res.ticketTypeName;
            ticketPrintingStockInRes.ticketTypePriceName = res.ticketTypePriceName;
            ticketPrintingStockInRes.printingQuantity = res.printingQuantity;
            ticketPrintingStockInRes.stockInQuantity = res.stockInQuantity;
            ticketPrintingStockInRes.ticketPrintingPlanDetailId = res.ticketPrintingPlanDetailId;
            ticketPrintingStockInRes.price = res.price;
            ticketPrintingStockInRes.totalAmount = res.totalAmount;
            ticketPrintingStockInRes.qrDeliveryByName = res.qrDeliveryByName;
            ticketPrintingStockInRes.qrDeliveryByPhone = res.qrDeliveryByPhone;
            ticketPrintingStockInRes.qrDeliveryByEmail = res.qrDeliveryByEmail;
            ticketPrintingStockInRes.qrReceivedByName = res.qrReceivedByName;
            ticketPrintingStockInRes.qrReceivedByPhone = res.qrReceivedByPhone;
            ticketPrintingStockInRes.qrReceivedByEmail = res.qrReceivedByEmail;
            ticketPrintingStockInRes.requestId = res.requestId;
            ticketPrintingStockInRes.isUsed = res.isUsed;
        }

    }, [isDetailSuccess]);

    const HandleVendorName = (ticketPrintingPlanId: string) => {
        if (!ticketPrintingPlanRes) return;
        const vendor = ticketPrintingPlanRes.find((d) => d.ticketPrintingPlanId === ticketPrintingPlanId);
        const vendorName = vendor?.businessVendorName ?? 0;
        setValue('vendorName', vendorName.toString());
    }

    const handleRewardDate = (ticketPeriodId: string) => {
        if (!ticketPeriodRes) return;
        const res = ticketPeriodRes.find((d) => d.ticketPeriodId === ticketPeriodId);
        const newFaceValue = res?.ticketTypePricePrice ?? 0;
        const newTicketType = res?.ticketTypeName ?? 0;
        setValue(
            'rewardDate',
            res?.rewardDate ? new Date(res.rewardDate).toLocaleDateString('vi-VN') : ''
        );
        setValue('ticketTypeName', newTicketType.toString());
        setValue('ticketTypePriceName', new Intl.NumberFormat('de-DE').format(newFaceValue));
        setFaceValue(newFaceValue); // Cập nhật faceValue
        const matchingDetail = ticketPrintingPlanRes.find(e => e.ticketPrintingPlanId === ticketPrintingStockInRes.ticketPrintingPlanId).details
            .find(detail => detail.ticketPeriodId === ticketPeriodId);
        if (matchingDetail) {
            const newPrintingQuantity = matchingDetail.ticketQuantity;
            const newTicketPrintingPlanDetailId = matchingDetail.ticketPrintingPlanDetailId;
            ticketPrintingStockInRes.printingQuantity = newPrintingQuantity;
            ticketPrintingStockInRes.ticketPrintingPlanDetailId = newTicketPrintingPlanDetailId;
            setValue('printingQuantity', new Intl.NumberFormat('de-DE').format(newPrintingQuantity));
        } else {
            ticketPrintingStockInRes.printingQuantity = null;
            setValue('printingQuantity', null);
        }
    };

    const handleTotalAmount = () => {
        const totalAmount = (ticketPrintingStockInRes.stockInQuantity || 0) * (ticketPrintingStockInRes.price || 0);
        ticketPrintingStockInRes.totalAmount = totalAmount;
        setValue('totalAmount', new Intl.NumberFormat('de-DE').format(totalAmount));
    }

    const onSubmit = async () => {
        if (!ticketPrintingStockInRes.ticketPrintingStockInDate
            || !ticketPrintingStockInRes.ticketPrintingPlanId
            || !ticketPrintingStockInRes.ticketPrintingPlanDetailId
            || !ticketPrintingStockInRes.stockZoneId
            || !ticketPrintingStockInRes.deliveryByName
            || !ticketPrintingStockInRes.qrDeliveryByName
            || !ticketPrintingStockInRes.qrDeliveryByPhone
            || !ticketPrintingStockInRes.qrDeliveryByEmail
            || !ticketPrintingStockInRes.qrReceivedByName
            || !ticketPrintingStockInRes.qrReceivedByPhone
            || !ticketPrintingStockInRes.qrReceivedByEmail
        ) {
            alert(t('lottery.pleaseEnterFullRequired'));
            return;
        }
        setIsLoading(true);
        if (action == Actions.New) {
            const ticketPrintingStockInCreateReq: TicketPrintingStockInReq = cloneDeep(ticketPrintingStockInRes);
            try {
                await createTicketPrintingStockInAsync({ body: ticketPrintingStockInCreateReq })
                setIsDialogOpen(true);
                setIsLoading(false);
            } catch (error) {
                console.log(error);
                if (error == "message.ticketTransferStorageOrderIdAlreadyInSystem") {
                    setIsDialogOpenError(true);
                }
                setIsLoading(false);
            }
        }

        if (action == Actions.Edit && ticketPrintingStockInRes.ticketPrintingStockInId != null) {
            const ticketPrintingStockInUpdateReq: TicketPrintingStockInReq = cloneDeep(ticketPrintingStockInRes);
            try {
                await updateTicketPrintingStockInAsync({ id: ticketPrintingStockInRes.ticketPrintingStockInId!, body: ticketPrintingStockInUpdateReq })
                setIsDialogOpen(true);
                setIsLoading(false);

            } catch (error) {
                console.error('Error updating order:', error.response.data);
                setIsLoading(false);
            }
        }
    };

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
                <Box>
                    <MobileHeader title={t('lottery.addTicketPrintingStockIn')} />
                </Box>
                <CustomSegmentedControl
                    values={[t('lottery.detail'), t('lottery.stockIn'), t('lottery.importData')]}
                    selectedIndex={tabIndex}
                    onChange={
                        setTabIndex}
                />
                {tabIndex == 0 && (
                    <VStack className="h-full w-full bg-background-0">
                        {ticketPeriodIsLoading ? <ActivityIndicator className="items-center" size="small" /> : (ticketPeriodByIdIsError) ? <Refresh onPress={onRefresh} /> : (
                            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
                                style={{ flex: 1 }}>
                                <ScrollView showsVerticalScrollIndicator={false}
                                    contentContainerStyle={{
                                        paddingBottom: 160,
                                        flexGrow: 1,
                                    }}>
                                    <VStack className="gap-4 p-4 w-full">
                                        <CmFormInput
                                            isRequired={true}
                                            className="w-full"
                                            name="ticketPrintingStockInId"
                                            control={control}
                                            placeholder="lottery.autoGenerateCode"
                                            label="lottery.applicationNumber"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading || action == Actions.Edit}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockInRes.ticketPrintingStockInId = value;
                                            }}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="ticketPrintingStockInDate"
                                            control={control}
                                            label="lottery.warehouseEntryDate"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={true}
                                            validationSchema={customerCreateSchema}
                                            isRequired={true}
                                            handleInPutPress={() => showCalendar()}
                                            type="datepicker" />
                                        <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="stockZoneId"
                                            control={control}
                                            label={t("lottery.warehouse")}
                                            type="select"
                                            isRequired={true}
                                            isReadOnly={isLoading}
                                            onInputChange={(value: string) => {
                                                ticketPrintingStockInRes.stockZoneId = value;
                                            }}
                                            validationSchema={customerCreateSchema}
                                            options={zones?.map((e) => ({
                                                label: e.name ?? '',
                                                value: e.id ?? "",
                                            }))}
                                            errors={errors}
                                        />
                                        <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="ticketPrintingPlanId"
                                            control={control}
                                            label={t("lottery.printingPlan")}
                                            type="select"
                                            isRequired={true}
                                            isReadOnly={isLoading}
                                            onInputChange={(value: string) => {
                                                ticketPrintingStockInRes.ticketPrintingPlanId = value;
                                                HandleVendorName(value);
                                                setTicketPeriods(ticketPrintingPlanRes.find(e => e.ticketPrintingPlanId === ticketPrintingStockInRes.ticketPrintingPlanId).details.map(e => e.ticketPeriodId));
                                            }}
                                            validationSchema={customerCreateSchema}
                                            options={ticketPrintingPlanRes?.map((e) => ({
                                                label: e.ticketPrintingPlanId ?? '',
                                                value: e.ticketPrintingPlanId ?? "",
                                            }))}
                                            errors={errors}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="vendorName"
                                            control={control}

                                            label="lottery.vendor"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={true}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockInRes.vendorName = value
                                            }}
                                        />
                                        <CmFormInput
                                            isRequired={true}
                                            className="w-full"
                                            name="deliveryByName"
                                            control={control}
                                            label="lottery.deliver"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockInRes.deliveryByName = value;
                                            }}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="stockOutId"
                                            control={control}
                                            label="lottery.deliverySlipNumber"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockInRes.stockOutId = value;
                                            }}
                                        />
                                        <Text className="text-lg text-black font-medium">
                                            {t('lottery.note')}
                                        </Text>
                                        <Textarea size="lg" isReadOnly={isLoading}>
                                            <TextareaInput className='text-black text-xl' defaultValue={ticketPrintingStockInRes.remark ?? ''}
                                                onChangeText={(value) => {
                                                    ticketPrintingStockInRes.remark = value;
                                                }}
                                            />
                                        </Textarea>
                                    </VStack>
                                </ScrollView>
                            </KeyboardAvoidingView>
                        )}
                    </VStack>
                )}
                {tabIndex == 1 && (
                    <VStack className="h-full w-full bg-background-0">
                        {ticketPeriodIsLoading ? <ActivityIndicator className="items-center" size="small" /> : (ticketPeriodByIdIsError) ? <Refresh onPress={onRefresh} /> : (
                            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
                                style={{ flex: 1 }}>
                                <ScrollView showsVerticalScrollIndicator={false}
                                    contentContainerStyle={{
                                        paddingBottom: 160,
                                        flexGrow: 1,
                                    }}>
                                    <VStack className="gap-4 p-4 w-full">
                                        <CmFormInput
                                            className="flex-1"
                                            name="ticketPeriodId"
                                            control={control}
                                            label={t("lottery.ticketPeriod")}
                                            type="select"
                                            isReadOnly={isLoading}
                                            onInputChange={(value: string) => {
                                                ticketPrintingStockInRes.ticketPeriodId = value;
                                                handleRewardDate(value);
                                            }}
                                            validationSchema={customerCreateSchema}
                                            options={ticketPeriods?.map((e) => ({
                                                label: e ?? '',
                                                value: e ?? "",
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
                                                ticketPrintingStockInRes.rewardDate = value
                                            }}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="ticketTypeName"
                                            control={control}
                                            label="lottery.ticketType"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={true}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockInRes.ticketTypeName = value
                                            }}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="ticketTypePriceName"
                                            control={control}
                                            label="com.parValue"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={true}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockInRes.ticketTypePriceName = value
                                            }}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="printingQuantity"
                                            control={control}
                                            label="lottery.quantityAccordingToDocuments"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={true}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockInRes.printingQuantity = parseInt(value)
                                            }}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="stockInQuantity"
                                            control={control}
                                            label="lottery.uantityAccordingToActualReceipt"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            keyboardType="numeric"
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockInRes.stockInQuantity = parseInt(value)
                                                handleTotalAmount();
                                            }}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="price"
                                            control={control}
                                            label="lottery.unitPrice*"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            keyboardType="numeric"
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockInRes.price = parseInt(value)
                                                handleTotalAmount();
                                            }}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="totalAmount"
                                            control={control}
                                            label="lottery.intoMoney"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={true}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockInRes.totalAmount = parseInt(value)
                                            }}
                                        />
                                    </VStack>
                                </ScrollView>
                            </KeyboardAvoidingView>
                        )}
                    </VStack>
                )}
                {tabIndex == 2 && (
                    <VStack className="h-full w-full bg-background-0">
                        {ticketPeriodIsLoading ? <ActivityIndicator className="items-center" size="small" /> : (ticketPeriodByIdIsError) ? <Refresh onPress={onRefresh} /> : (
                            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
                                style={{ flex: 1 }}>
                                <ScrollView showsVerticalScrollIndicator={false}
                                    contentContainerStyle={{
                                        paddingBottom: 160,
                                        flexGrow: 1,
                                    }}>
                                    <VStack className="gap-4 p-4 w-full">
                                        <CmFormInput
                                            className="flex-1"
                                            name="qrDeliveryByName"
                                            control={control}
                                            isRequired={true}
                                            label="lottery.sender"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockInRes.qrDeliveryByName = value
                                            }}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="qrDeliveryByPhone"
                                            control={control}
                                            label="lottery.phoneNumber"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isRequired={true}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockInRes.qrDeliveryByPhone = value
                                            }}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="qrDeliveryByEmail"
                                            control={control}
                                            label="lottery.emailAddress"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isRequired={true}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockInRes.qrDeliveryByEmail = value
                                            }}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="qrReceivedByName"
                                            control={control}
                                            label="lottery.receiveBy"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isRequired={true}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockInRes.qrReceivedByName = value
                                            }}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="qrReceivedByPhone"
                                            control={control}
                                            label="lottery.phoneNumber"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isRequired={true}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockInRes.qrReceivedByPhone = value
                                            }}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="qrReceivedByEmail"
                                            control={control}
                                            label="lottery.emailAddress"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isRequired={true}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockInRes.qrReceivedByEmail = value
                                            }}
                                        />
                                    </VStack>
                                </ScrollView>
                            </KeyboardAvoidingView>
                        )}
                    </VStack>
                )}
            </VStack>
            <Footer className="pt-2 bg-white border-t border-border-300">
                <Button
                    className="m-3 bg-primary"
                    size="md"
                    variant="solid"
                    onPress={onSubmit}
                    disabled={isLoading}
                >
                    {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                </Button>
            </Footer>
            <CalendarPicker visible={isCalendarVisible} onClose={function (): void {
                setCalendarVisible(false)
            }} onDateSelect={function (date: string): void {
                setValue('ticketPrintingStockInDate', date)
                ticketPrintingStockInRes.ticketPrintingStockInDate = date;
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
export default CreateTicketPrintingStockInScreen;