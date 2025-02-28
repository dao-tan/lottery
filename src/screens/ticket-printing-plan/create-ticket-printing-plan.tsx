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
    CheckIcon,
    ChevronLeftIcon,
    Divider,
    Heading,
    HStack,
    Icon,
    Image,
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
    VStack,
} from "../../components/ui";

import { zodResolver } from "@hookform/resolvers/zod";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ActivityIndicator, Keyboard, KeyboardAvoidingView } from "react-native";
import { z } from "zod";
import MobileHeader from "../../components/ui/header/header";

import CalendarPicker from "@/src/components/system/calendar/calendar";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import CustomAlertDialog from "@/src/components/ui/custom_dialog/custom_dialog";
import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomSegmentedControl";
import { useSetOfPrintedNumber } from "@/src/hooks/domain/set-of-printed-number/use-set-of-printed-number";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { TicketPrintingPlanCreateReq, TicketPrintingPlanDetailRes, TicketPrintingPlanRes, TicketPrintingPlanUpdateReq } from "@/src/hooks/domain/ticket-printing-plan/types";
import { useTicketPrintingPlan } from "@/src/hooks/domain/ticket-printing-plan/useTicketPrintingPlan";
import { useTicketType } from "@/src/hooks/domain/ticket-type/use-ticket-type";
import { useUploadFile } from "@/src/hooks/domain/upload/use-upload";
import { useVendor } from "@/src/hooks/domain/vendor/useVendor";
import { API_URL } from "@/src/services/instance";
import { Footer } from "@expo/html-elements";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { cloneDeep } from "lodash";
import { CameraIcon, ImageIcon, PlusIcon } from "lucide-react-native";
import moment from "moment";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import { Platform } from "react-native";
const CreateTicketPrintingPlanScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketPrintingPlanScreen> }) => {
    const action = route.params.action;
    const customerCreateSchema = z.object({
        ticketPrintingPlanId: z.string(),//Mã kế hoạch
        ticketPrintingPlanDate: z.string().min(1, t("lottery.required"),),//Ngày kế hoạch
        month: z.string().min(1, t("lottery.required"),),//Tháng in
        statusId: z.string().min(1, t("lottery.required"),),//Trạng thái
        statusName: z.string(),//Tên trạng thái
        statusColor: z.string(),//Màu trạng thái
        contractAppendixNumber: z.string(),//Số phụ lục hợp đồng
        contractNumber: z.string().min(1, t("lottery.required"),),//Số hợp đồng
        businessVendorId: z.string().min(1, t("lottery.required"),),//Mã nhà cung cấp
        businessVendorName: z.string(),//Tên nhà cung cấp
        ticketPeriodQuantity: z.number(),//Số kỳ vé
        ticketTypeId: z.string(),//Loại vé
        ticketTypeName: z.string(),//Tên loại vé
        ticketTypePriceId: z.string().min(1, t("lottery.required"),),//Mệnh giá vé
        ticketTypePriceName: z.string(),//Tên mệnh giá vé
        totalTicketQuantity: z.number(),//Tổng số vé in
        remark: z.string(),//Ghi chú
        requestId: z.string().nullable(),//Yêu cầu
        isUsed: z.boolean(),//Trạng thái sử dụng
        deliveryDate: z.string(),//Ngày giao vé
        setOfPrintedNumberId: z.string(),//Bộ số in
    });

    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const isNullOrWhiteSpace = (str: string | undefined | null) => {
        return !str || /^\s*$/.test(str);
    }
    const { useGetAllVendor } = useVendor();
    const { data: vendors, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: isUserError } = useGetAllVendor({ isUsed: true });

    const { userGetAllTicketPeriod } = useTicketPeriod();
    const [ticketTypePriceId, setTicketTypePrizeId] = useState<string>('');
    const { data: ticketPeriodRes, error: ticketPeriodByIdIsError, isLoading: ticketPeriodIsLoading, isSuccess: ticketPeriodSuccess, refetch: getTicketPeriod } = userGetAllTicketPeriod({ ticketPeriodStatusId: "TICKET_PERIOD_STATUS_CONFIRMED", ticketTypePriceId: ticketTypePriceId, hasPrintingStockIn: false });

    const { userGetAllSetOfPrintedNumber } = useSetOfPrintedNumber();
    const { data: setOfPrintedNumbers } = userGetAllSetOfPrintedNumber();

    const { useTicketTypeByIdQuery } = useTicketType();
    const { data: ticketTypes } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');
    const [modalVisible, setModalVisible] = useState(false);

    const { useUploadFileCreateMutation } = useUploadFile();
    const [totalDetailQuantity, settotalDetailQuantity] = useState<number>(0);
    const [image, setImage] = useState<string[]>([]);
    const [fileList, setFileList] = useState<Array<{ uid: string, url: string, name: string, size: number, status: string }>>([]);
    const [showUploadImage, setShowUploadImage] = useState(false)
    const [showUploadFile, setShowUploadFile] = useState(false)
    const { useTicketPrintingPlanUpdateMutation, useTicketPrintingPlanCreateMutation, useGetAllTicketPrintingPlanQuery, useTicketPrintingPlanByIdQuery } = useTicketPrintingPlan();
    const { mutateAsync: updateTicketPrintingPlanAsync, isSuccess: isUpdateSuccess, } = useTicketPrintingPlanUpdateMutation();
    const { mutateAsync: createTicketPrintingPlanAsync, isSuccess: isCreateSuccess, isError: isCreateError, error: createError } = useTicketPrintingPlanCreateMutation();
    const { mutateAsync: uploadDocument, isSuccess: isUploadSuccess, } = useUploadFileCreateMutation();
    const { data: res, isSuccess: isDetailSuccess, refetch: getById } = action === Actions.Edit ? useTicketPrintingPlanByIdQuery(route.params?.id!) : { data: null, };

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);

    const [ticketPrintingPlanRes, setTicketPrintingPlanRes] = React.useState<TicketPrintingPlanRes>({
        ticketPrintingPlanId: null,
        ticketPrintingPlanDate: null,
        month: null,
        statusId: "TICKET_PRINTING_PLAN_STATUS_NEW",
        statusName: "new",
        statusColor: "#475569",
        contractAppendixNumber: null,
        contractNumber: null,
        businessVendorId: null,
        businessVendorName: null,
        ticketPeriodQuantity: null,
        ticketTypeId: "ITEM_TYPE_VTT",
        ticketTypeName: null,
        ticketTypePriceId: null,
        ticketTypePricePrice: 0,
        ticketTypePriceName: null,
        totalTicketQuantity: null,
        remark: null,
        createdUserId: null,
        createdUserName: null,
        createDate: null,
        requestId: null,
        isUsed: true,
        details: []
    });

    const toast = useToast();
    const [values, setValues] = React.useState<string[]>([])
    const [showSelected, setShowSelected] = useState(false);
    const [showActionSheetQuantity, setShowActionSheetQuantity] = React.useState(false);
    const [selectedTicketPeriods, setSelectedTicketPeriods] = useState<TicketPrintingPlanDetailRes[]>([]);
    const [selectedTicketPeriodEdit, setSelectedTicketPeriodEdit] = useState<TicketPrintingPlanDetailRes>();
    const ticketPeriods = showSelected
        ? ticketPeriodRes?.filter((e) =>
            values.includes(e.ticketPeriodId)
        )
        : ticketPeriodRes;

    const handleActionSheet = async () => {
        try {
            const ticketTypePriceId = ticketPrintingPlanRes.ticketTypePriceId;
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
                });
                return;
            }

            setTicketTypePrizeId(ticketTypePriceId);
            setShowActionSheet(true);
            await getTicketPeriod();

        } catch (error) {
            console.error("Error in handleActionSheet:", error);
        }
    };
    const handleSaveCheckBox = () => {
        const selectedItems = ticketPeriodRes?.filter((item) =>
            values.includes(item.ticketPeriodId)
        );
        const newSelectedTicketPeriods: TicketPrintingPlanDetailRes[] = selectedItems!.map((item) => {
            const existingReward = selectedTicketPeriods.find(
                (reward) => reward.ticketPeriodId === item.ticketPeriodId
            );
            return {
                ticketPrintingPlanDetailId: null,
                ticketPrintingPlanId: null,
                ticketPeriodId: item.ticketPeriodId,
                rewardDate: item.rewardDate,
                deliveryDate: null,
                sampleTicketImage: null,
                setOfPrintedNumberId: null,
                ticketQuantity: item.serialNumber.length * 1000000,
                statusId: "TICKET_PRINTING_PLAN_DETAIL_STOCK_IN_STATUS_NEW",
                setOfPrintedNumberName: null,
                statusName: null,
                statusColor: null,
            };
        });
        ticketPrintingPlanRes.details = selectedTicketPeriods;
        setSelectedTicketPeriods(newSelectedTicketPeriods);
        setShowActionSheet(false);
        calculateTicketPeriodQuantity();
        calculateTotalTicketQuantity();
    };
    const [showActionSheet, setShowActionSheet] = React.useState(false)
    const handleClose = () => {
        setShowUploadImage(false);
        setShowActionSheet(false);
        setIsDialogOpenError(false);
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
    const [tabIndex, setTabIndex] = React.useState(0);
    const [refreshing, setRefreshing] = React.useState(false);
    const { control, handleSubmit, getValues, setValue, formState: { errors }, reset } = useForm<LoginSchemaType>({
        resolver: zodResolver(customerCreateSchema),
        defaultValues: {
            // ticketPrintingPlanDate: new Date().toISOString(),
            ticketTypeName: 'Vé số truyền thống'
        },
    });
    type LoginSchemaType = z.infer<typeof customerCreateSchema>;

    const requestCameraPermissions = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            alert('Camera permissions are required to use this feature.');
            return false;
        }
        return true;
    };
    const pickImage = async () => {
        const hasPermission = await requestCameraPermissions();
        if (!hasPermission) return;
        let result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images', 'videos'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
            base64: false,

        });
        if (!result.canceled) {
            const originalUri = result.assets[0];
            // const compressedUri = await compressImage(originalUri.uri, { maxWidth: 800, quality: 0.7 });
            const file = {
                uri: originalUri.uri, // URI từ file nén
                name: originalUri.fileName || '', // Tên file
                type: 'image/jpeg', // MIME type
            };
            var res = await uploadDocument({ body: file });
            const index = ticketPrintingPlanRes.details?.findIndex(u => u.ticketPeriodId === selectedTicketPeriodEdit.ticketPeriodId);
            ticketPrintingPlanRes.details[index].sampleTicketImage = res;
            setImage([res]);
        }
    };
    const ImageLibrary = async () => {
        const hasPermission = await requestCameraPermissions();
        if (!hasPermission) return;
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images', 'videos'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.1,
            base64: false,
        });
        if (!result.canceled && result.assets.length > 0) {
            const originalUri = result.assets[0];
            // const compressedUri = await compressImage(originalUri.uri, { maxWidth: 800, quality: 0.7 });
            const file = {
                uri: originalUri, // URI từ file nén
                name: originalUri.fileName || '', // Tên file
                type: 'image/jpeg', // MIME type
            };
            var res = await uploadDocument({ body: file });
            const index = ticketPrintingPlanRes.details?.findIndex(u => u.ticketPeriodId === selectedTicketPeriodEdit.ticketPeriodId);
            ticketPrintingPlanRes.details[index].sampleTicketImage = res;
            setImage([res]);
        }
    };
    const pickFile = () => {
        DocumentPicker.getDocumentAsync({ type: '*/*' }).then(async (res) => {
            if (res.assets) {
                let filePicked = res.assets[0]
                if (filePicked.size && filePicked.size <= 20 * 1024 * 1024) { // Check if file size is less than or equal to 20MB
                    const file = {
                        uri: filePicked.uri, // URI từ file nén
                        name: filePicked.name || '', // Tên file
                        type: filePicked.mimeType || 'application/octet-stream', // MIME type
                    };
                    var data = await uploadDocument({ body: file })
                    setFileList([...fileList, { uid: data, url: data, name: filePicked.name, size: filePicked.size ?? 0, status: 'done' }]);
                    setShowUploadFile(false);
                } else {
                    alert(t('lottery.fileSizeIsTooLarge'));
                }
            }
        });
    }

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
                ticketPrintingPlanId: res.ticketPrintingPlanId,
                ticketPrintingPlanDate: res.ticketPrintingPlanDate,
                month: res.month,
                statusId: res.statusId,
                statusName: res.statusName,
                statusColor: res.statusColor,
                contractAppendixNumber: res.contractAppendixNumber,
                contractNumber: res.contractNumber,
                businessVendorId: res.businessVendorId,
                businessVendorName: res.businessVendorName,
                ticketPeriodQuantity: res.ticketPeriodQuantity,
                ticketTypeId: res.ticketTypeId,
                ticketTypeName: res.ticketTypeName,
                ticketTypePriceId: res.ticketTypePriceId,
                ticketTypePriceName: res.ticketTypePriceName,
                totalTicketQuantity: res.totalTicketQuantity,
                remark: res.remark,
                requestId: res.requestId,
                isUsed: res.isUsed,
            });
            ticketPrintingPlanRes.ticketPrintingPlanId = res.ticketPrintingPlanId
            ticketPrintingPlanRes.ticketPrintingPlanDate = res.ticketPrintingPlanDate
            ticketPrintingPlanRes.month = res.month
            ticketPrintingPlanRes.statusId = res.statusId
            ticketPrintingPlanRes.contractAppendixNumber = res.contractAppendixNumber
            ticketPrintingPlanRes.contractNumber = res.contractNumber
            ticketPrintingPlanRes.businessVendorId = res.businessVendorId
            ticketPrintingPlanRes.ticketPeriodQuantity = res.ticketPeriodQuantity
            ticketPrintingPlanRes.ticketTypeId = res.ticketTypeId
            ticketPrintingPlanRes.ticketTypePriceId = res.ticketTypePriceId
            ticketPrintingPlanRes.totalTicketQuantity = res.totalTicketQuantity
            ticketPrintingPlanRes.remark = res.remark
            ticketPrintingPlanRes.requestId = res.requestId
            ticketPrintingPlanRes.isUsed = res.isUsed
            ticketPrintingPlanRes.details = res.details ?? [];
            ticketPrintingPlanRes.details.forEach((e) => {
                if (e.sampleTicketImage !== null) {
                    setImage([e.sampleTicketImage]);
                }
            })
            const newSelectedTicketPeriods = ticketPrintingPlanRes.details;
            setSelectedTicketPeriods(newSelectedTicketPeriods)
            setValues([...newSelectedTicketPeriods.map(e => e.ticketPeriodId)]);
        }

    }, [isDetailSuccess]);

    const onSubmit = async () => {
        if (!ticketPrintingPlanRes.ticketPrintingPlanDate || !ticketPrintingPlanRes.month
            || !ticketPrintingPlanRes.contractNumber || !ticketPrintingPlanRes.ticketTypePriceId
            || !ticketPrintingPlanRes.businessVendorId) {
            alert(t('lottery.pleaseEnterFullRequired'));
            return;
        }
        for (const detail of ticketPrintingPlanRes.details) {
            if (!detail.setOfPrintedNumberId) {
                alert(t('lottery.pleaseEnterFullRequired'));
                return;
            }
        }
        setIsLoading(true);
        if (action == Actions.New) {
            const ticketPrintingPlanCreateReq: TicketPrintingPlanCreateReq = cloneDeep(ticketPrintingPlanRes);
            try {
                await createTicketPrintingPlanAsync({ body: ticketPrintingPlanCreateReq })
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

        if (action == Actions.Edit && ticketPrintingPlanRes.ticketPrintingPlanId != null) {
            const ticketPrintingPlanCreateReq: TicketPrintingPlanUpdateReq = cloneDeep(ticketPrintingPlanRes);
            console.log(ticketPrintingPlanCreateReq);
            try {
                await updateTicketPrintingPlanAsync({ id: ticketPrintingPlanRes.ticketPrintingPlanId!, body: ticketPrintingPlanCreateReq })
                setIsDialogOpen(true);
                setIsLoading(false);

            } catch (error) {
                console.error('Error updating order:', error.response.data);
                setIsLoading(false);
            }
        }
    };

    const joinToString = (data: string[]) => {
        if (!data) {
            return "_";
        }
        return data.join(", ");
    }

    const calculateTicketPeriodQuantity = () => {
        ticketPrintingPlanRes.ticketPeriodQuantity = ticketPrintingPlanRes.details.length;
    }
    const calculateTotalTicketQuantity = () => {
        ticketPrintingPlanRes.totalTicketQuantity = ticketPrintingPlanRes.details.reduce((a, b) => a + b.ticketQuantity, 0);
    }

    const removeCurrentImage = () => {
        setImage([]);
    }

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
                    <MobileHeader title={t('lottery.addTicketPrintingPlan')} />
                </Box>
                <CustomSegmentedControl
                    values={[t('lottery.detail'), t('lottery.rewardDate')]}
                    selectedIndex={tabIndex}
                    onChange={
                        setTabIndex}
                />
                {tabIndex == 0 && (
                    <VStack className="h-full w-full bg-background-0">
                        {isUserLoading ? <ActivityIndicator className="items-center" size="small" /> : (isUserError) ? <Heading>Vui lòng kiểm tra kết nối</Heading> : (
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
                                            name="ticketPrintingPlanId"
                                            control={control}
                                            placeholder="lottery.autoGenerateCode"
                                            label="lottery.planCode"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading || action == Actions.Edit}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingPlanRes.ticketPrintingPlanId = value;
                                            }}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="ticketPrintingPlanDate"
                                            control={control}
                                            label="lottery.planDate"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={true}
                                            validationSchema={customerCreateSchema}
                                            isRequired={true}
                                            handleInPutPress={() => showCalendar()}
                                            type="datepicker" />
                                        <CmFormInput
                                            className="w-full"
                                            name="month"
                                            control={control}
                                            label="lottery.monthPrinting"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading || action == Actions.Edit}
                                            validationSchema={customerCreateSchema}
                                            isRequired={true}
                                            handleInPutPress={() => showCalendar2()}
                                            type="datepicker" />
                                        <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="contractNumber"
                                            control={control}
                                            label={t("lottery.contractNumber")}
                                            isRequired={true}
                                            isReadOnly={isLoading}
                                            onInputChange={(value: string) => {
                                                ticketPrintingPlanRes.contractNumber = value;
                                            }}
                                            validationSchema={customerCreateSchema}
                                            errors={errors}
                                        />
                                        <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="contractAppendixNumber"
                                            control={control}
                                            label={t("lottery.contractAddendumNumber")}
                                            isReadOnly={isLoading}
                                            onInputChange={(value: string) => {
                                                ticketPrintingPlanRes.contractAppendixNumber = value;
                                            }}
                                            validationSchema={customerCreateSchema}
                                            errors={errors}
                                        />
                                        <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="businessVendorId"
                                            control={control}
                                            label="lottery.vendor"
                                            type="select"
                                            isRequired={true}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingPlanRes.businessVendorId = value;
                                            }}
                                            validationSchema={customerCreateSchema}
                                            options={vendors?.map((e) => ({
                                                label: e.name.toString(),
                                                value: e.businessVendorId ?? "",
                                            }))}
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                        />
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
                                            name="ticketTypePriceId"
                                            control={control}
                                            label="com.parValue"
                                            type="select"
                                            isRequired={true}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingPlanRes.ticketTypePriceId = value;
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
                                            isReadOnly={true}
                                            className="flex-1"
                                            name="ticketPeriodQuantity"
                                            control={control}
                                            label="lottery.ticketPeriodNumber"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            validationSchema={customerCreateSchema}
                                            defaultValue={ticketPrintingPlanRes.ticketPeriodQuantity?.toString()}
                                        />
                                        <CmFormInput
                                            isReadOnly={true}
                                            className="flex-1"
                                            name="totalTicketQuantity"
                                            control={control}
                                            label="lottery.totalNumberOfPrintedTicket"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            validationSchema={customerCreateSchema}
                                            defaultValue={ticketPrintingPlanRes.totalTicketQuantity?.toString()}
                                        />
                                        <Text className="text-lg text-black font-medium">
                                            {t('lottery.note')}
                                        </Text>
                                        <Textarea size="lg" isReadOnly={isLoading}>
                                            <TextareaInput className='text-black text-xl' defaultValue={ticketPrintingPlanRes.remark ?? ''}
                                                onChangeText={(value) => {
                                                    ticketPrintingPlanRes.remark = value;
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
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> :
                        <View className="h-[71vh] w-full bg-background-0">
                            <VStack className="border border-border-300 rounded-lg p-4  gap-5 m-3" space="sm">
                                <HStack className="flex justify-between items-center">
                                    <Text
                                        className="text-typography-900 font-bold flex-shrink"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('lottery.prizeOpeningDateAsPlanned')}
                                    </Text>
                                    <HStack className="gap-2">
                                        <Button
                                            onPress={handleActionSheet}
                                            size="md"
                                            variant="solid"
                                        >
                                            <ButtonText>{t('lottery.addTicketPeriod')}</ButtonText>
                                        </Button>
                                    </HStack>
                                </HStack>
                                <Divider />
                            </VStack>
                            <ScrollView>
                                {
                                    selectedTicketPeriods.map((e, index) => (
                                        <VStack key={index} className="gap-5">
                                            <HStack className="gap-3  p-3 justify-between">
                                                <HStack className="flex-1 items-center">
                                                    <Pressable
                                                        onPress={() => {
                                                            setSelectedTicketPeriods((prevState) =>
                                                                prevState.filter(
                                                                    (item) => item.ticketPeriodId !== e.ticketPeriodId
                                                                )
                                                            );
                                                            setValues((prev) =>
                                                                prev.filter((item) => item !== e.ticketPeriodId)
                                                            );
                                                            ticketPrintingPlanRes.details = ticketPrintingPlanRes.details.filter((item) => item.ticketPeriodId !== e.ticketPeriodId);
                                                            calculateTicketPeriodQuantity();
                                                            calculateTotalTicketQuantity();
                                                        }}
                                                    >
                                                        <Icon as={TrashIcon} className="m-2 w-6 h-6 text-red-500" />
                                                    </Pressable>
                                                    {/* <Pressable onPress={() => {
                                                        setShowActionSheet(false);
                                                        setSelectedTicketPeriodEdit(e);
                                                        setShowActionSheetQuantity(true);
                                                    }}> */}
                                                    <VStack className="gap-2">
                                                        <HStack space="sm" reversed={false} >
                                                            <Text>{t('lottery.rewardDate')}: </Text>
                                                            <Text>{e.rewardDate ? moment(e.rewardDate).format('DD/MM/YYYY') : 'Invalid Date'}</Text>
                                                        </HStack>
                                                        <Text
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {t('lottery.ticketPeriod')}:  {e.ticketPeriodId}
                                                        </Text>
                                                        <Text
                                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                                        >
                                                            {t('lottery.numberOfPrintingOrders')}: {new Intl.NumberFormat('de-DE').format(e.ticketQuantity ?? 0)}
                                                        </Text>
                                                        <HStack className="justify-between items-center">
                                                            <HStack className="flex-1 items-center gap-3">
                                                                <Text>{t('lottery.ticketDeliveryDate')}:</Text>
                                                            </HStack>
                                                            <HStack className="flex-1 items-center gap-3">
                                                                <Pressable onPress={showCalendar3}>
                                                                    <CmInput
                                                                        className="w-48"
                                                                        defaultValue={e.deliveryDate}
                                                                        label=""
                                                                        handleKeyPress={handleKeyPress}
                                                                        errors={errors}
                                                                        validationSchema={customerCreateSchema}
                                                                        handleInPutPress={() => showCalendar3()}
                                                                        type="datepicker" />
                                                                </Pressable>
                                                                {
                                                                    isCalendarVisible3 && (
                                                                        <CalendarPicker visible={isCalendarVisible3} onClose={function (): void {
                                                                            setCalendarVisible3(false)
                                                                        }} onDateSelect={function (date: string): void {
                                                                            // const index = ticketPrintingPlanRes.details?.findIndex(u => u.ticketPeriodId === e.ticketPeriodId);
                                                                            setValue('deliveryDate', date)
                                                                            ticketPrintingPlanRes.details[index].deliveryDate = date;
                                                                            selectedTicketPeriods[index].deliveryDate = date;
                                                                            setCalendarVisible3(false)
                                                                        }} />
                                                                    )
                                                                }
                                                            </HStack>
                                                        </HStack>
                                                        <HStack className="justify-between items-center">
                                                            <HStack className="flex-1 items-center gap-3">
                                                                <Text>{t('lottery.setOfPrintedNumber')}:</Text>
                                                            </HStack>
                                                            <HStack className="flex-1 items-center gap-3">
                                                                <CmInput
                                                                    className="w-48"
                                                                    defaultValue={e.setOfPrintedNumberName}
                                                                    label=""
                                                                    type="select"
                                                                    onInputChange={function (value: string): void {
                                                                        // const index = ticketPrintingPlanRes.details?.findIndex(u => u.ticketPeriodId === selectedTicketPeriodEdit.ticketPeriodId);
                                                                        ticketPrintingPlanRes.details[index].setOfPrintedNumberId = value;
                                                                        selectedTicketPeriods[index].setOfPrintedNumberId = value;
                                                                    }}
                                                                    validationSchema={customerCreateSchema}
                                                                    options={setOfPrintedNumbers?.map((e) => ({
                                                                        label: e.name,
                                                                        value: e.setOfPrintedNumberId ?? "",
                                                                    }))}
                                                                    handleKeyPress={handleKeyPress}
                                                                    errors={errors}
                                                                />
                                                            </HStack>
                                                        </HStack>
                                                    </VStack>
                                                    {/* </Pressable> */}
                                                </HStack>
                                                {/* <Pressable onPress={() => {
                                                    setShowActionSheet(false);
                                                    setSelectedTicketPeriodEdit(e);
                                                    setShowActionSheetQuantity(true);
                                                    console.log(selectedTicketPeriodEdit);
                                                }}>
                                                    <HStack className="flex-1">
                                                        <Icon as={ArrowRightIcon} className="m-2 w-6 h-6" />
                                                    </HStack>
                                                </Pressable> */}
                                            </HStack>
                                            <Divider />
                                        </VStack>
                                    ))
                                }
                            </ScrollView>

                            <Footer>
                                <HStack className="text-lg p-4 justify-between bg-white border-t border-b border-border-300 fixed bottom-0 left-0 right-0">
                                    <HStack className="gap-2">
                                    </HStack>
                                    <HStack className="gap-2">
                                        <Text className="text-slate-800 font-semibold">
                                            {t('lottery.total')}:
                                        </Text>
                                        <Text className="text-slate-800 text-base font-semibold">
                                            {new Intl.NumberFormat('de-DE').format(ticketPrintingPlanRes.totalTicketQuantity ?? 0)}
                                        </Text>
                                    </HStack>
                                </HStack>
                            </Footer>
                        </View>
                )}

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
                                    <Text className="text-slate-900 bold" size="xl">{t('lottery.ticketPeriod')}</Text>
                                </HStack>
                            </HStack>
                        </Box>
                        <ScrollView className="w-full" scrollEnabled={true}>
                            {ticketPeriods?.map((e, index) => (
                                <VStack key={index} className="p-2 gap-5">
                                    <HStack className="justify-between items-center">

                                        <HStack className="flex-1">
                                            <Pressable onPress={() => {
                                                if (!values.includes(e.ticketPeriodId)) {
                                                    setValues([...values, e.ticketPeriodId]);
                                                    setSelectedTicketPeriods((prevState) => [
                                                        ...prevState,
                                                        {
                                                            ticketPrintingPlanDetailId: null,
                                                            ticketPrintingPlanId: null,
                                                            ticketPeriodId: e.ticketPeriodId,
                                                            rewardDate: e.rewardDate,
                                                            deliveryDate: null,
                                                            sampleTicketImage: null,
                                                            setOfPrintedNumberId: null,
                                                            ticketQuantity: e.serialNumber.length * 1000000,
                                                            statusId: "TICKET_PRINTING_PLAN_DETAIL_STOCK_IN_STATUS_NEW",
                                                            setOfPrintedNumberName: null,
                                                            statusName: null,
                                                            statusColor: null,
                                                        },
                                                    ]);
                                                } else {
                                                    setValues((prev) =>
                                                        prev.filter((item) => item === e.ticketPeriodId)
                                                    );
                                                    setSelectedTicketPeriods((prevState) =>
                                                        prevState.filter(
                                                            (item) => item.ticketPeriodId !== e.ticketPeriodId
                                                        )
                                                    );
                                                }
                                            }}>
                                                <HStack className="gap-3">
                                                    <Checkbox
                                                        size="md"
                                                        isInvalid={false}
                                                        isChecked={values.includes(e.ticketPeriodId)}
                                                        isDisabled={false}
                                                        value={''}
                                                        onChange={(value) => {
                                                            if (!values.includes(e.ticketPeriodId)) {
                                                                setValues([...values, e.ticketPeriodId]);
                                                                setSelectedTicketPeriods((prevState) => [
                                                                    ...prevState,
                                                                    {
                                                                        ticketPrintingPlanDetailId: null,
                                                                        ticketPrintingPlanId: null,
                                                                        ticketPeriodId: e.ticketPeriodId,
                                                                        rewardDate: e.rewardDate,
                                                                        deliveryDate: null,
                                                                        sampleTicketImage: null,
                                                                        setOfPrintedNumberId: null,
                                                                        ticketQuantity: e.serialNumber.length * 1000000,
                                                                        statusId: "TICKET_PRINTING_PLAN_DETAIL_STOCK_IN_STATUS_NEW",
                                                                        setOfPrintedNumberName: null,
                                                                        statusName: null,
                                                                        statusColor: null,
                                                                    },
                                                                ]);
                                                            } else {
                                                                setValues((prev) =>
                                                                    prev.filter((item) => item !== e.ticketPeriodId)
                                                                );
                                                                setSelectedTicketPeriods((prevState) =>
                                                                    prevState.filter(
                                                                        (item) => item.ticketPeriodId !== e.ticketPeriodId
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
                                                        <Text size="sm">{t('lottery.ticketPeriodId')}:  {e.ticketPeriodId}</Text>
                                                        <HStack space="sm" reversed={false} >
                                                            <Text>{t('lottery.rewardDate')}: </Text>
                                                            <Text>{e.rewardDate ? moment(e.rewardDate).format('DD/MM/YYYY') : 'Invalid Date'}</Text>
                                                        </HStack>
                                                        <Text size="sm">{t('lottery.serialRelease')}:  {joinToString(e.serialNumber)}</Text>
                                                    </VStack>
                                                </HStack>
                                            </Pressable>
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
                            disabled={values ? false : true}
                            onPress={values ? handleSaveCheckBox : null}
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
                        <Box className=" w-full">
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
                                    <Text className="text-slate-900 bold" size="xl">{t('lottery.prizeOpeningDateAsPlannedDetail')}</Text>
                                </HStack>

                            </HStack>
                        </Box>
                        <ScrollView className="w-full max-h-[90%] min-h-[90%]" scrollEnabled={true}>
                            <VStack className="gap-5 py-2">
                                <HStack className="justify-between items-center">
                                    <HStack className="flex-1 items-center gap-3">
                                        <Text>{t('lottery.ticketDeliveryDate')}:</Text>
                                    </HStack>
                                    <HStack className="flex-1 items-center gap-3">
                                        <Pressable onPress={showCalendar3}>
                                            <CmInput
                                                className="w-40"
                                                defaultValue={selectedTicketPeriodEdit?.deliveryDate}
                                                label=""
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                validationSchema={customerCreateSchema}
                                                handleInPutPress={() => showCalendar3()}
                                                type="datepicker" />
                                            {/* <CmFormInput
                                                className="w-full"
                                                defaultValue={selectedTicketPeriodEdit?.deliveryDate}
                                                name="deliveryDate"
                                                control={control}
                                                label=""
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                validationSchema={customerCreateSchema}
                                                handleInPutPress={() => showCalendar3()}
                                                type="datepicker" /> */}
                                        </Pressable>
                                    </HStack>

                                </HStack>

                                <VStack className="gap-3 w-full">
                                    <VStack >
                                        <Text>{t('lottery.image')}:</Text>
                                        <HStack>
                                            {
                                                (image.length != 0 && image[0] != '') && (
                                                    <>
                                                        <Image
                                                            className="w-40 h-40 object-contain"
                                                            size="xl"
                                                            source={{
                                                                uri: API_URL! + image[0],
                                                            }}
                                                            alt="image"
                                                        />
                                                        <Pressable onPress={() => removeCurrentImage()}>
                                                            <Box className="w-40 h-40 bg-slate-100 items-center top-0 left-0 justify-center">
                                                                <Icon as={TrashIcon} className="text-slate-500" />
                                                            </Box>
                                                        </Pressable>
                                                    </>
                                                )
                                            }
                                            {
                                                (image.length == 0 || image[0] == '') && < Pressable onPress={() => setShowUploadImage(true)}>
                                                    <Box className="w-40 h-40 bg-slate-100 items-center top-0 left-0 justify-center">
                                                        <Icon as={PlusIcon} className="text-slate-500" />
                                                    </Box>
                                                </Pressable>
                                            }
                                        </HStack>
                                        <AddImage
                                            showUploadImage={showUploadImage}
                                            setShowActionSheet={setShowUploadImage}
                                            pickImage={pickImage}
                                            ImageLibrary={ImageLibrary}
                                        />
                                    </VStack>
                                </VStack>

                                <HStack className="justify-between items-center">
                                    <HStack className="flex-1 items-center gap-3">
                                        <Text>{t('lottery.setOfPrintedNumber')}:</Text>
                                    </HStack>
                                    <HStack className="flex-1 items-center gap-3">
                                        {/* <CmInput
                                            className="w-full"
                                            defaultValue={setOfPrintedNumbers ? setOfPrintedNumbers.find(e => e.setOfPrintedNumberId === selectedTicketPeriodEdit?.setOfPrintedNumberId)?.name : ''}
                                            label=""
                                            type="select"
                                            onInputChange={function (value: string): void {
                                                const index = ticketPrintingPlanRes.details?.findIndex(u => u.ticketPeriodId === selectedTicketPeriodEdit.ticketPeriodId);
                                                ticketPrintingPlanRes.details[index].setOfPrintedNumberId = value;
                                            }}
                                            validationSchema={customerCreateSchema}
                                            options={setOfPrintedNumbers?.map((e) => ({
                                                label: e.name,
                                                value: e.setOfPrintedNumberId ?? "",
                                            }))}
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                        /> */}
                                        <CmFormInput
                                            className="w-full"
                                            name="setOfPrintedNumberId"
                                            control={control}
                                            label=""
                                            type="select"
                                            defaultValue={setOfPrintedNumbers ? setOfPrintedNumbers.find(e => e.setOfPrintedNumberId === selectedTicketPeriodEdit?.setOfPrintedNumberId)?.name : ''}
                                            onInputChange={function (value: string): void {
                                                const index = ticketPrintingPlanRes.details?.findIndex(u => u.ticketPeriodId === selectedTicketPeriodEdit.ticketPeriodId);
                                                ticketPrintingPlanRes.details[index].setOfPrintedNumberId = value;
                                                selectedTicketPeriods[index].setOfPrintedNumberId = value;
                                            }}
                                            validationSchema={customerCreateSchema}
                                            options={setOfPrintedNumbers?.map((e) => ({
                                                label: e.name,
                                                value: e.setOfPrintedNumberId ?? "",
                                            }))}
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                        />
                                    </HStack>
                                </HStack>
                            </VStack>
                            <Button
                                className="w-full mx-3 mt-4 "
                                size="md"
                                variant="solid"
                                onPress={() => setShowActionSheetQuantity(false)}
                            >
                                <ButtonText>{t('lottery.close')}</ButtonText>
                            </Button>
                        </ScrollView>


                    </ActionsheetContent>
                </Actionsheet>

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
                setValue('ticketPrintingPlanDate', date)
                ticketPrintingPlanRes.ticketPrintingPlanDate = date;
                setCalendarVisible(false)
            }} />

            <CalendarPicker viewMode={"month"} visible={isCalendarVisible2} onClose={function (): void {
                setCalendarVisible2(false)
            }} onDateSelect={function (date: string): void {
                setValue('month', date)
                ticketPrintingPlanRes.month = date;
                setCalendarVisible2(false)
            }} />
            {/* {
                isCalendarVisible3 && (
                    <CalendarPicker visible={isCalendarVisible3} onClose={function (): void {
                        setCalendarVisible3(false)
                    }} onDateSelect={function (date: string): void {
                        const index = ticketPrintingPlanRes.details?.findIndex(u => u.ticketPeriodId === e.ticketPeriodId);
                        setValue('deliveryDate', date)
                        ticketPrintingPlanRes.details[index].deliveryDate = date;
                        selectedTicketPeriods[index].deliveryDate = date;
                        setCalendarVisible3(false)
                    }} />
                )
            } */}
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

const AddImage = ({ showUploadImage,
    setShowActionSheet,
    pickImage,
    ImageLibrary
}: {
    showUploadImage: boolean,
    setShowActionSheet: (boolean: boolean) => void
    pickImage: () => void,
    ImageLibrary: () => void
}) => {
    return (
        <Actionsheet isOpen={showUploadImage} onClose={() => setShowActionSheet(false)}>
            <ActionsheetBackdrop />
            <ActionsheetContent className="min-h-[50%] max-h-[50%] ios:pb-20 android:pb-10" style={{ maxHeight: '90%', borderRadius: 12 }}>
                <ActionsheetDragIndicatorWrapper>
                    <ActionsheetDragIndicator />
                </ActionsheetDragIndicatorWrapper>
                <Box className="w-full">
                    <HStack
                        className="py-2 px-4 border-b border-border-100 bg-background-0 items-center justify-between"
                        space="md"
                    >
                        <Pressable
                            onPress={() => setShowActionSheet(false)}
                            className="p-2"
                        >
                            <Icon as={ChevronLeftIcon} className="text-slate-900" />
                        </Pressable>
                        <Text className="text-slate-900 font-bold text-lg">
                            {t('lottery.document')}
                        </Text>
                        <Box className="p-2" />
                    </HStack>
                </Box>
                <HStack
                    className="justify-end gap-5 pt-5"
                >

                    <Pressable onPress={pickImage}>
                        <Box className="bg-slate-100 p-3">
                            <Icon as={CameraIcon} className="text-slate-500" />
                        </Box>
                    </Pressable>

                    <Pressable onPress={ImageLibrary}>
                        <Box
                            className="bg-slate-100 p-3"
                        >
                            <Icon as={ImageIcon} className="text-slate-500" />

                        </Box>
                    </Pressable>
                </HStack>
            </ActionsheetContent>
        </Actionsheet>
    )
}
const UploadFile = (
    {
        showUploadFile,
        setShowActionSheet,
        pickFile,
    }: {
        showUploadFile: boolean,
        setShowActionSheet: (boolean: boolean) => void,
        pickFile: () => void,
    }
) => {
    return (
        <Actionsheet isOpen={showUploadFile} onClose={() => setShowActionSheet(false)}>
            <ActionsheetBackdrop />
            <ActionsheetContent className="min-h-[50%] max-h-[50%] ios:pb-20 android:pb-10" style={{ maxHeight: '90%', borderRadius: 12 }}>
                <ActionsheetDragIndicatorWrapper>
                    <ActionsheetDragIndicator />
                </ActionsheetDragIndicatorWrapper>
                <Box className="w-full">
                    <HStack
                        className="py-2 px-4 border-b border-border-100 bg-background-0 items-center justify-between"
                        space="md"
                    >
                        <Pressable
                            onPress={() => setShowActionSheet(false)}
                            className="p-2"
                        >
                            <Icon as={ChevronLeftIcon} className="text-slate-900" />
                        </Pressable>
                        <Text className="text-slate-900 font-bold text-lg">
                            {t('lottery.document')}
                        </Text>
                        <Box className="p-2" />
                    </HStack>
                </Box>
                <HStack
                    className="justify-end gap-5 pt-5"
                >

                    <Pressable onPress={pickFile}>
                        <Box className="bg-slate-100 p-3">
                            <Icon as={PlusIcon} className="text-slate-500" />
                        </Box>
                    </Pressable>

                </HStack>
            </ActionsheetContent>
        </Actionsheet>
    )
}

export default CreateTicketPrintingPlanScreen;