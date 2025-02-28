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
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import { useTicketDistributionPlan } from "@/src/hooks/domain/ticket-distribution-plan/use-ticket-distribution-plan";
import { TicketDistributionPlanCreateReq, TicketDistributionPlanDetailRes, TicketDistributionPlanRes, TicketDistributionPlanUpdateReq } from "@/src/hooks/domain/ticket-distribution-plan/types";
import { cloneDeep } from "lodash";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { Platform } from "react-native";

const CreateTicketDistributionPlanScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketDistributionPlanScreen> }) => {
    const action = route.params.action;
    const customerCreateSchema = z.object({
        ticketDistributionPlanId: z.string(),//MA KE HOACH
        ticketPrintingPlanDate: z.string().min(1, t("lottery.required"),),//NGAY KE HOACH
        statusId: z.string().min(1, t("lottery.required"),),//Trạng thái
        statusName: z.string(),//Tên trạng thái
        statusColor: z.string(),//Màu trạng thái
        ticketPeriodId: z.string().min(1, t("lottery.required")),//Kỳ vé
        ticketPeriodIdPrevious: z.string(),//Kỳ vé trước
        rewardDate: z.string(),//Ngày mở thưởng
        ticketTypeId: z.string(),//Loại vé
        ticketTypeName: z.string(),//Tên loại vé
        ticketTypePriceId: z.string(),//Mệnh giá vé
        ticketTypePriceName: z.string(),//Tên mệnh giá vé
        remark: z.string(),//Ghi chú,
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

    const { useGetAllAgencyQuery } = useAgency();
    const { data: businessAgencies, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: isUserError } = useGetAllAgencyQuery({ isUsed: true });

    const { useTicketDistributionPlanUpdateMutation, useTicketDistributionPlanCreateMutation, useGetAllTicketDistributionPlanQuery, useTicketDistributionPlanByIdQuery } = useTicketDistributionPlan();
    const { mutateAsync: updateTicketDistributionPlanAsync, isSuccess: isUpdateSuccess, } = useTicketDistributionPlanUpdateMutation();
    const { mutateAsync: createTicketDistributionPlanAsync, isSuccess: isCreateSuccess, isError: isCreateError, error: createError } = useTicketDistributionPlanCreateMutation();
    const { data: res, isSuccess: isDetailSuccess, refetch: getById } = action === Actions.Edit ? useTicketDistributionPlanByIdQuery(route.params?.id!) : { data: null, };

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);

    const [ticketDistributionPlanRes, setTicketDistributionPlanRes] = React.useState<TicketDistributionPlanRes>({
        ticketDistributionPlanId: null,
        ticketPrintingPlanDate: null,
        statusId: "TICKET_DISTRIBUTION_PLAN_STATUS_NEW",
        statusName: "new",
        statusColor: "#475569",
        ticketPeriodId: null,
        ticketPeriodIdPrevious: null,
        rewardDate: null,
        ticketTypeId: null,
        ticketTypeName: null,
        ticketTypePriceId: null,
        ticketTypePriceName: null,
        remark: null,
        requestId: null,
        isUsed: true,
        createdUserName: null,
        createdDate: null,
        totalTicketTree: null,
        totalTicket: null,
        ticketDistributionPlanDetails: []
    });
    const [faceValue, setFaceValue] = useState<number>(0);
    const toast = useToast();
    const [values, setValues] = React.useState<string[]>([])
    const [showSelected, setShowSelected] = useState(false);
    const [showActionSheetQuantity, setShowActionSheetQuantity] = React.useState(false);
    const [selectedBusinessAgencies, setSelectedBusinessAgencies] = useState<TicketDistributionPlanDetailRes[]>([]);
    // const [selectedTicketPeriodEdit, setSelectedTicketPeriodEdit] = useState<TicketPrintingPlanDetailRes>();
    const businessAgencyIds = showSelected
        ? businessAgencies?.filter((e) =>
            values.includes(e.businessAgencyId)
        )
        : businessAgencies;

    const handleActionSheet = async () => {
        try {
            setShowActionSheet(true);
        } catch (error) {
            console.error("Error in handleActionSheet:", error);
        }
    };
    const handleSaveCheckBox = () => {
        const selectedItems = businessAgencyIds?.filter((item) =>
            values.includes(item.businessAgencyId)
        );
        const newSelectedBusinessAgencies: TicketDistributionPlanDetailRes[] = selectedItems!.map((item) => {
            const existingBusinessAgencies = selectedBusinessAgencies.find(
                (e) => e.businessAgencyId === item.businessAgencyId
            );
            return {
                ticketDistributionPlanDetailId: null,
                ticketDistributionPlanId: ticketDistributionPlanRes.ticketDistributionPlanId,
                statusId: "TICKET_DISTRIBUTION_PLAN_DETAIL_STATUS_NEW",
                statusName: null,
                statusColor: null,
                businessAgencyId: item.businessAgencyId,
                businessAgencyName: item.name,
                businessAgencyProvince: item.provinceCityName,
                ticketTreeQuantity: null,
                ticketQuantity: null,
                differenceQuantity: null,
                remark: null
            };
        });
        ticketDistributionPlanRes.ticketDistributionPlanDetails = newSelectedBusinessAgencies;
        setSelectedBusinessAgencies(newSelectedBusinessAgencies);
        setShowActionSheet(false);
    };
    const [showActionSheet, setShowActionSheet] = React.useState(false)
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
                ticketDistributionPlanId: res.ticketDistributionPlanId,
                ticketPrintingPlanDate: res.ticketPrintingPlanDate,
                statusId: res.statusId,
                statusName: res.statusName,
                statusColor: res.statusColor,
                ticketPeriodId: res.ticketPeriodId,
                ticketPeriodIdPrevious: res.ticketPeriodIdPrevious,
                rewardDate: res.rewardDate ? new Date(res?.rewardDate).toLocaleDateString('vi-VN') : '',
                ticketTypeId: res.ticketTypeId,
                ticketTypeName: res.ticketTypeName,
                ticketTypePriceId: res.ticketTypePriceId,
                ticketTypePriceName: res.ticketTypePriceName,
                remark: res.remark,
                requestId: res.requestId,
                isUsed: res.isUsed,
            });
            ticketDistributionPlanRes.ticketDistributionPlanId = res.ticketDistributionPlanId
            ticketDistributionPlanRes.ticketPrintingPlanDate = res.ticketPrintingPlanDate
            ticketDistributionPlanRes.statusId = res.statusId
            ticketDistributionPlanRes.ticketTypeId = res.ticketTypeId
            ticketDistributionPlanRes.ticketPeriodId = res.ticketPeriodId
            ticketDistributionPlanRes.ticketPeriodIdPrevious = res.ticketPeriodIdPrevious
            ticketDistributionPlanRes.ticketTypePriceId = res.ticketTypePriceId
            ticketDistributionPlanRes.ticketTypeName = res.ticketTypeName
            ticketDistributionPlanRes.ticketTypePriceName = res.ticketTypePriceName
            ticketDistributionPlanRes.rewardDate = res.rewardDate
            ticketDistributionPlanRes.remark = res.remark
            ticketDistributionPlanRes.requestId = res.requestId
            ticketDistributionPlanRes.isUsed = res.isUsed
            ticketDistributionPlanRes.ticketDistributionPlanDetails = res.ticketDistributionPlanDetails ?? [];
            const newSelectedBusinessAgencies = ticketDistributionPlanRes.ticketDistributionPlanDetails;
            setSelectedBusinessAgencies(newSelectedBusinessAgencies)
            setValues([...newSelectedBusinessAgencies.map(e => e.businessAgencyId)]);
        }

    }, [isDetailSuccess]);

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
    };

    const onSubmit = async () => {
        if (!ticketDistributionPlanRes.ticketPrintingPlanDate || !ticketDistributionPlanRes.ticketPeriodId) {
            alert(t('lottery.pleaseEnterFullRequired'));
            return;
        }
        setIsLoading(true);
        if (action == Actions.New) {
            const ticketDistributionPlanCreateReq: TicketDistributionPlanCreateReq = cloneDeep(ticketDistributionPlanRes);
            try {
                await createTicketDistributionPlanAsync({ body: ticketDistributionPlanCreateReq })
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

        if (action == Actions.Edit && ticketDistributionPlanRes.ticketDistributionPlanId != null) {
            const ticketDistributionPlanCreateReq: TicketDistributionPlanUpdateReq = cloneDeep(ticketDistributionPlanRes);
            try {
                await updateTicketDistributionPlanAsync({ id: ticketDistributionPlanRes.ticketDistributionPlanId!, body: ticketDistributionPlanCreateReq })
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
                    <MobileHeader title={t('lottery.addDistributionPlan')} />
                </Box>
                <CustomSegmentedControl
                    values={[t('lottery.detail'), t('lottery.ticketDistributionInformation')]}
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
                                            name="ticketDistributionPlanId"
                                            control={control}
                                            placeholder="lottery.autoGenerateCode"
                                            label="lottery.planCode"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading || action == Actions.Edit}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketDistributionPlanRes.ticketDistributionPlanId = value;
                                            }}
                                        />
                                        <Pressable onPress={showCalendar}>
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
                                        </Pressable>
                                        <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="ticketPeriodId"
                                            control={control}
                                            label={t("lottery.ticketPeriod")}
                                            type="select"
                                            isRequired={true}
                                            isReadOnly={isLoading}
                                            onInputChange={(value: string) => {
                                                ticketDistributionPlanRes.ticketPeriodId = value;
                                                handleRewardDate(value);
                                            }}
                                            validationSchema={customerCreateSchema}
                                            options={ticketPeriodRes?.map((e) => ({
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
                                                ticketDistributionPlanRes.rewardDate = value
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
                                                ticketDistributionPlanRes.ticketTypeName = value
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
                                                ticketDistributionPlanRes.ticketTypePriceName = value
                                            }}
                                        />
                                        <Text className="text-lg text-black font-medium">
                                            {t('lottery.note')}
                                        </Text>
                                        <Textarea size="lg" isReadOnly={isLoading}>
                                            <TextareaInput className='text-black text-xl' defaultValue={ticketDistributionPlanRes.remark ?? ''}
                                                onChangeText={(value) => {
                                                    ticketDistributionPlanRes.remark = value;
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
                    isUserLoading ? <ActivityIndicator className="items-center" size="small" /> :
                        <View className="h-[71vh] w-full bg-background-0 flex-1">
                            <VStack className="border border-border-300 rounded-lg p-4  gap-5 m-3" space="sm">
                                <HStack className="flex justify-between items-center">
                                    <Text
                                        className="text-typography-900 font-bold flex-shrink"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('lottery.agency')}
                                    </Text>
                                    <HStack className="gap-2">
                                        <Button
                                            onPress={handleActionSheet}
                                            size="md"
                                            variant="solid"
                                        >
                                            <ButtonText>{t('lottery.add')}</ButtonText>
                                        </Button>
                                    </HStack>
                                </HStack>
                                <Divider />
                            </VStack>
                            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
                                style={{ flex: 1 }}>
                                <ScrollView>
                                    {
                                        selectedBusinessAgencies.map((e, index) => (
                                            <VStack key={index} className="gap-5">
                                                <HStack className="gap-3  p-3 justify-between">
                                                    <HStack className="flex-1 items-center">
                                                        <Pressable
                                                            onPress={() => {
                                                                setSelectedBusinessAgencies((prevState) =>
                                                                    prevState.filter(
                                                                        (item) => item.businessAgencyId !== e.businessAgencyId
                                                                    )
                                                                );
                                                                setValues((prev) =>
                                                                    prev.filter((item) => item !== e.businessAgencyId)
                                                                );
                                                                ticketDistributionPlanRes.ticketDistributionPlanDetails = ticketDistributionPlanRes.ticketDistributionPlanDetails.filter((item) => item.businessAgencyId !== e.businessAgencyId);
                                                            }}
                                                        >
                                                            <Icon as={TrashIcon} className="m-2 w-6 h-6 text-red-500" />
                                                        </Pressable>
                                                        <VStack className="gap-2">
                                                            <Text
                                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                            >
                                                                {t('lottery.agencyCode')}:  {e.businessAgencyId}
                                                            </Text>
                                                            <Text
                                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                            >
                                                                {t('lottery.agencyName')}:  {e.businessAgencyName}
                                                            </Text>
                                                            <Text
                                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                            >
                                                                {t('lottery.province')}:  {e.businessAgencyProvince}
                                                            </Text>
                                                            <HStack className="justify-between items-center">
                                                                <HStack className="flex-1 items-center gap-3">
                                                                    <Text>{t('lottery.batchAmount')}:</Text>
                                                                </HStack>
                                                                <HStack className="flex-1 items-center gap-3">
                                                                    <CmInput
                                                                        className="w-full"
                                                                        label=""
                                                                        keyboardType="numeric"
                                                                        onInputChange={function (value: string): void {
                                                                            selectedBusinessAgencies[index].ticketTreeQuantity = parseInt(value);
                                                                        }}
                                                                        validationSchema={customerCreateSchema}
                                                                        handleKeyPress={handleKeyPress}
                                                                        errors={errors}
                                                                    />
                                                                </HStack>
                                                            </HStack>
                                                            <HStack className="justify-between items-center">
                                                                <HStack className="flex-1 items-center gap-3">
                                                                    <Text>{t('lottery.ticketAmount')}:</Text>
                                                                </HStack>
                                                                <HStack className="flex-1 items-center gap-3">
                                                                    <CmInput
                                                                        className="w-full"
                                                                        label=""
                                                                        onInputChange={function (value: string): void {
                                                                            selectedBusinessAgencies[index].ticketQuantity = parseInt(value);
                                                                        }}
                                                                        validationSchema={customerCreateSchema}
                                                                        handleKeyPress={handleKeyPress}
                                                                        errors={errors}
                                                                    />
                                                                </HStack>
                                                            </HStack>
                                                            <HStack className="justify-between items-center">
                                                                <HStack className="flex-1 items-center gap-3">
                                                                    <Text>{t('lottery.note')}:</Text>
                                                                </HStack>
                                                                <HStack className="flex-1 items-center gap-3">
                                                                    <CmInput
                                                                        className="w-full"
                                                                        label=""
                                                                        onInputChange={function (value: string): void {
                                                                            selectedBusinessAgencies[index].remark = value;
                                                                        }}
                                                                        validationSchema={customerCreateSchema}
                                                                        handleKeyPress={handleKeyPress}
                                                                        errors={errors}
                                                                    />
                                                                </HStack>
                                                            </HStack>
                                                        </VStack>
                                                    </HStack>
                                                </HStack>
                                                <Divider />
                                            </VStack>
                                        ))
                                    }
                                </ScrollView>
                            </KeyboardAvoidingView>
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
                            {businessAgencies?.map((e, index) => (
                                <VStack key={index} className="p-2 gap-5">
                                    <HStack className="justify-between items-center">

                                        <HStack className="flex-1">
                                            <Pressable onPress={() => {
                                                if (!values.includes(e.businessAgencyId)) {
                                                    setValues([...values, e.businessAgencyId]);
                                                    setSelectedBusinessAgencies((prevState) => [
                                                        ...prevState,
                                                        {
                                                            ticketDistributionPlanDetailId: null,
                                                            ticketDistributionPlanId: null,
                                                            statusId: "TICKET_DISTRIBUTION_PLAN_DETAIL_STATUS_NEW",
                                                            statusName: null,
                                                            statusColor: null,
                                                            businessAgencyId: e.businessAgencyId,
                                                            businessAgencyName: e.name,
                                                            businessAgencyProvince: e.provinceCityName,
                                                            ticketTreeQuantity: null,
                                                            ticketQuantity: null,
                                                            differenceQuantity: null,
                                                            remark: null
                                                        },
                                                    ]);
                                                } else {
                                                    setValues((prev) =>
                                                        prev.filter((item) => item === e.businessAgencyId)
                                                    );
                                                    setSelectedBusinessAgencies((prevState) =>
                                                        prevState.filter(
                                                            (item) => item.businessAgencyId !== e.businessAgencyId
                                                        )
                                                    );
                                                }
                                            }}>
                                                <HStack className="gap-3">
                                                    <Checkbox
                                                        size="md"
                                                        isInvalid={false}
                                                        isChecked={values.includes(e.businessAgencyId)}
                                                        isDisabled={false}
                                                        value={''}
                                                        onChange={(value) => {
                                                            if (!values.includes(e.businessAgencyId)) {
                                                                setValues([...values, e.businessAgencyId]);
                                                                setSelectedBusinessAgencies((prevState) => [
                                                                    ...prevState,
                                                                    {
                                                                        ticketDistributionPlanDetailId: null,
                                                                        ticketDistributionPlanId: null,
                                                                        statusId: "TICKET_DISTRIBUTION_PLAN_DETAIL_STATUS_NEW",
                                                                        statusName: null,
                                                                        statusColor: null,
                                                                        businessAgencyId: e.businessAgencyId,
                                                                        businessAgencyName: e.name,
                                                                        businessAgencyProvince: e.provinceCityName,
                                                                        ticketTreeQuantity: null,
                                                                        ticketQuantity: null,
                                                                        differenceQuantity: null,
                                                                        remark: null
                                                                    },
                                                                ]);
                                                            } else {
                                                                setValues((prev) =>
                                                                    prev.filter((item) => item !== e.businessAgencyId)
                                                                );
                                                                setSelectedBusinessAgencies((prevState) =>
                                                                    prevState.filter(
                                                                        (item) => item.businessAgencyId !== e.businessAgencyId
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
                                                        <Text size="sm">{t('lottery.agencyCode')}:  {e.businessAgencyId}</Text>
                                                        <Text size="sm">{t('lottery.agencyName')}:  {e.name}</Text>
                                                        <Text size="sm">{t('lottery.province')}:  {e.provinceCityName}</Text>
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
                ticketDistributionPlanRes.ticketPrintingPlanDate = date;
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

export default CreateTicketDistributionPlanScreen;