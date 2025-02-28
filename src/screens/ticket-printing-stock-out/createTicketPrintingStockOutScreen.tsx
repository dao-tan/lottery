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
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform } from "react-native";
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
import { useCommonCode } from "@/src/hooks/domain/common-code/use-common-code";
import { useTicketDistributionPlan } from "@/src/hooks/domain/ticket-distribution-plan/use-ticket-distribution-plan";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import { useTicketPrintingStockOut } from "@/src/hooks/domain/ticket-printing-stock-out/useTicketPrintingStockOut";
import { TicketPrintingStockOutCreateReq, TicketPrintingStockOutRes, TicketPrintingStockOutUpdateReq } from "@/src/hooks/domain/ticket-printing-stock-out/types";
import { AgencyMemberRes } from "@/src/hooks/domain/agency/types";
import { cloneDeep } from "lodash";
import { TicketDistributionPlanDetailRes } from "@/src/hooks/domain/ticket-distribution-plan/types";

const CreateTicketPrintingStockOut = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketPrintingStockOut> }) => {
    const action = route.params.action;
    const customerCreateSchema = z.object({
        ticketPrintingStockOutId: z.string(),//Số Phiếu
        ticketDistributionPlanId: z.string().min(1, t("lottery.required"),),//Kế hoạch phân phối
        ticketPeriodId: z.string(),//Kỳ vé
        rewardDate: z.string(),//Ngày mở thưởng
        statusId: z.string().min(1, t("lottery.required"),),//Trạng thái
        statusName: z.string(),//Tên trạng thái
        statusColor: z.string(),//Màu trạng thái
        ticketPrintingStockOutDate: z.string().min(1, t("lottery.required"),),//Ngày giao nhận
        deliveryById: z.string().min(1, t("lottery.required"),),//Người giao
        deliveryByDepartmentName: z.string(),//Phòng ban
        stockZoneId: z.string().min(1, t("lottery.required"),),//Kho
        businessAgencyId: z.string().min(1, t("lottery.required"),),//Đại lý
        receiveById: z.string(),//Người nhận
        receiveByPhoneNumber: z.string(),//Số điện thoại
        receiveByAddress: z.string(),//Địa chỉ
        description: z.string(),//Diễn giải
        remark: z.string(),//Ghi chú
        ticketTypeName: z.string(),//Loại vé
        ticketTypePriceName: z.string(),//Mệnh giá
        totalTicketTree: z.string(),//Số cây vé nhận
        totalTicketAndTree: z.string(),//Số lượng vé / cây
        totalTicket: z.string(),//Số lượng vé nhận
        requestId: z.string().nullable(),//Yêu cầu
        isUsed: z.boolean(),//Trạng thái sử dụng
    });
    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const isNullOrWhiteSpace = (str: string | undefined | null) => {
        return !str || /^\s*$/.test(str);
    }

    const { useGetAllUserQuery } = useUser()
    const { data: users } = useGetAllUserQuery({ activeFlag: 'Y' })

    const { useCommonCodeById } = useCommonCode(); // use common code
    const { data: zones, refetch: getZone } = useCommonCodeById('STOCK_ZONE');

    const { useGetAllTicketDistributionPlanQuery } = useTicketDistributionPlan();
    const { data: ticketDistributionPlans, error, isLoading: isPlanLoading, isError: isPlanError, refetch } = useGetAllTicketDistributionPlanQuery({ statusId: 'TICKET_DISTRIBUTION_PLAN_STATUS_DONE' });

    const { useGetAllAgencyQuery } = useAgency();
    const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading, isError: isAgencyError } = useGetAllAgencyQuery({ isUsed: true });

    const { useGetByIdTicketPrintingStockOutQuery, useTicketPrintingStockOutCreateMutation, useTicketPrintingStockOutUpdateMutation } = useTicketPrintingStockOut();
    const { mutateAsync: updateTicketPrintingStockOutAsync, isSuccess: isUpdateSuccess, } = useTicketPrintingStockOutUpdateMutation();
    const { mutateAsync: createTicketPrintingStockOutAsync, isSuccess: isCreateSuccess, isError: isCreateError, error: createError } = useTicketPrintingStockOutCreateMutation();
    const { data: res, isSuccess: isDetailSuccess, refetch: getById } = action === Actions.Edit ? useGetByIdTicketPrintingStockOutQuery(route.params?.id!) : { data: null, };

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);

    const [ticketPrintingStockOutRes, setTicketPrintingStockOutRes] = React.useState<TicketPrintingStockOutRes>({
        ticketPrintingStockOutId: null,
        ticketPrintingStockOutDate: null,
        ticketDistributionPlanId: null,
        ticketPeriodId: null,
        rewardDate: null,
        ticketTypePriceId: null,
        ticketTypePriceName: null,
        ticketTypeId: null,
        ticketTypeName: null,
        totalTicketTree: null,
        totalTicket: null,
        deliveryById: null,
        deliveryByName: null,
        deliveryByDepartmentName: null,
        stockZoneId: null,
        stockZoneName: null,
        businessAgencyId: null,
        businessAgencyName: null,
        receiveById: null,
        receiveByName: null,
        receiveByPhoneNumber: null,
        receiveByAddress: null,
        description: null,
        remark: null,
        statusId: "TICKET_PRINTING_STOCKIN_STATUS_NEW",
        statusName: null,
        isUsed: true,
        requestId: null,
        createdUserId: null,
        createdUserName: null,
        createDate: null,
        details: []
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
    const [agencyMembers, setAgencyMembers] = React.useState<AgencyMemberRes[]>([]);
    const [agencyDetails, setAgencyDetails] = React.useState<TicketDistributionPlanDetailRes[]>([]);
    const [tabIndex, setTabIndex] = React.useState(0);
    const [refreshing, setRefreshing] = React.useState(false);
    const { control, handleSubmit, getValues, setValue, formState: { errors }, reset } = useForm<LoginSchemaType>({
        resolver: zodResolver(customerCreateSchema),
        defaultValues: {
            ticketPrintingStockOutDate: new Date().toISOString(),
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
                ticketPrintingStockOutId: res.ticketPrintingStockOutId,
                ticketPrintingStockOutDate: res.ticketPrintingStockOutDate,
                ticketDistributionPlanId: res.ticketDistributionPlanId,
                ticketPeriodId: res.ticketPeriodId,
                rewardDate: res.rewardDate ? new Date(res?.rewardDate).toLocaleDateString('vi-VN') : '',
                ticketTypePriceName: res.ticketTypePriceName,
                ticketTypeName: res.ticketTypeName,
                totalTicketTree: res.totalTicketTree.toString(),
                totalTicketAndTree: (res.totalTicket / res.totalTicketTree).toString(),
                totalTicket: res.totalTicket.toString(),
                deliveryById: res.deliveryById,
                deliveryByDepartmentName: res.deliveryByDepartmentName,
                stockZoneId: res.stockZoneId,
                businessAgencyId: res.businessAgencyId,
                receiveById: res.receiveById,
                receiveByPhoneNumber: res.receiveByPhoneNumber,
                receiveByAddress: res.receiveByAddress,
                description: res.description,
                remark: res.remark,
                statusId: res.statusId,
                statusName: res.statusName,
                statusColor: res.statusColor,
                isUsed: res.isUsed,
                requestId: res.requestId
            });
            ticketPrintingStockOutRes.ticketPrintingStockOutId = res.ticketPrintingStockOutId
            ticketPrintingStockOutRes.ticketPrintingStockOutDate = res.ticketPrintingStockOutDate
            ticketPrintingStockOutRes.ticketDistributionPlanId = res.ticketDistributionPlanId
            ticketPrintingStockOutRes.ticketPeriodId = res.ticketPeriodId
            ticketPrintingStockOutRes.rewardDate = res.rewardDate
            ticketPrintingStockOutRes.ticketTypePriceId = res.ticketTypePriceId
            ticketPrintingStockOutRes.ticketTypePriceName = res.ticketTypePriceName
            ticketPrintingStockOutRes.ticketTypeId = res.ticketTypeId
            ticketPrintingStockOutRes.ticketTypeName = res.ticketTypeName
            ticketPrintingStockOutRes.totalTicketTree = res.totalTicketTree
            ticketPrintingStockOutRes.totalTicket = res.totalTicket
            ticketPrintingStockOutRes.deliveryById = res.deliveryById
            ticketPrintingStockOutRes.deliveryByName = res.deliveryByName
            ticketPrintingStockOutRes.deliveryByDepartmentName = res.deliveryByDepartmentName
            ticketPrintingStockOutRes.stockZoneId = res.stockZoneId
            ticketPrintingStockOutRes.stockZoneName = res.statusName
            ticketPrintingStockOutRes.businessAgencyId = res.businessAgencyId
            ticketPrintingStockOutRes.businessAgencyName = res.businessAgencyName
            ticketPrintingStockOutRes.receiveById = res.receiveById
            ticketPrintingStockOutRes.receiveByName = res.receiveByName
            ticketPrintingStockOutRes.receiveByPhoneNumber = res.receiveByPhoneNumber
            ticketPrintingStockOutRes.receiveByAddress = res.receiveByAddress
            ticketPrintingStockOutRes.description = res.description
            ticketPrintingStockOutRes.remark = res.remark
            ticketPrintingStockOutRes.statusId = res.statusId
            ticketPrintingStockOutRes.statusName = res.statusName
            ticketPrintingStockOutRes.statusColor = res.statusColor
            ticketPrintingStockOutRes.isUsed = res.isUsed
            ticketPrintingStockOutRes.requestId = res.requestId
            ticketPrintingStockOutRes.createdUserId = res.createdUserId
            ticketPrintingStockOutRes.createdUserName = res.createdUserName
            ticketPrintingStockOutRes.createDate = res.createDate
            ticketPrintingStockOutRes.details = res.details ?? []
            HandleBusinessAgency(ticketPrintingStockOutRes.businessAgencyId);
            handleRewardDate(ticketPrintingStockOutRes.ticketDistributionPlanId);
            handleDeliveryBy(ticketPrintingStockOutRes.deliveryById);
            handleReceiver(ticketPrintingStockOutRes.receiveById);
        }
    }, [isDetailSuccess]);

    const HandleBusinessAgency = (businessAgencyId: string) => {
        const agency = agencies.find((a) => a.businessAgencyId === businessAgencyId);
        if (!agency) return;
        const agencyMembers = agency.members || [];
        setAgencyMembers(agencyMembers);
        const ticketDistributionPlan = ticketDistributionPlans.find((d) => d.ticketDistributionPlanId === ticketPrintingStockOutRes.ticketDistributionPlanId);
        const agencySelected = ticketDistributionPlan.ticketDistributionPlanDetails.find((d) => d.businessAgencyId === businessAgencyId)
        ticketPrintingStockOutRes.totalTicket = agencySelected.ticketQuantity ?? null;
        ticketPrintingStockOutRes.totalTicketTree = agencySelected.ticketTreeQuantity ?? null;
        setValue('totalTicketTree', agencySelected.ticketTreeQuantity.toString());
        setValue('totalTicket', agencySelected.ticketQuantity.toString());
        if (ticketPrintingStockOutRes.totalTicket && ticketPrintingStockOutRes.totalTicketTree) {
            const totalTicketAndTree = ticketPrintingStockOutRes.totalTicket / ticketPrintingStockOutRes.totalTicketTree
            setValue('totalTicketAndTree', totalTicketAndTree.toString());
        }
    };

    const handleRewardDate = (ticketDistributionPlanId: string) => {
        if (!ticketDistributionPlans) return;
        const ticketDistributionPlan = ticketDistributionPlans.find((d) => d.ticketDistributionPlanId === ticketDistributionPlanId);
        setAgencyDetails(ticketDistributionPlan.ticketDistributionPlanDetails);
        const newFaceValue = ticketDistributionPlan?.ticketTypePriceName;
        const newTicketType = ticketDistributionPlan?.ticketTypeName;
        setValue('ticketPeriodId', ticketDistributionPlan?.ticketPeriodId)
        setValue(
            'rewardDate',
            ticketDistributionPlan?.rewardDate ? new Date(ticketDistributionPlan.rewardDate).toLocaleDateString('vi-VN') : ''
        );
        setValue('ticketTypeName', newTicketType);
        setValue('ticketTypePriceName', newFaceValue);
    };

    const handleDeliveryBy = (deliveryById: string) => {
        const deliveryBy = users.find(item => item.id === deliveryById);
        if (!deliveryBy) return;
        ticketPrintingStockOutRes.deliveryByDepartmentName = deliveryBy.departmentName;
        setValue('deliveryByDepartmentName', deliveryBy.departmentName);
    };

    const handleReceiver = (receiveById: string) => {
        const receiveBy = users.find(item => item.id === receiveById);
        if (!receiveBy) return;
        ticketPrintingStockOutRes.receiveByPhoneNumber = receiveBy.phoneNumber;
        ticketPrintingStockOutRes.receiveByAddress = receiveBy.address;
        setValue('receiveByPhoneNumber', receiveBy.phoneNumber);
        setValue('receiveByAddress', receiveBy.address);
    }

    const onSubmit = async () => {
        if (!ticketPrintingStockOutRes.deliveryById
            || !ticketPrintingStockOutRes.stockZoneId
            || !ticketPrintingStockOutRes.businessAgencyId
            || !ticketPrintingStockOutRes.ticketDistributionPlanId
            || !ticketPrintingStockOutRes.ticketPrintingStockOutDate
        ) {
            alert(t('lottery.pleaseEnterFullRequired'));
            return;
        }
        setIsLoading(true);
        if (action == Actions.New) {
            const ticketPrintingStockOutCreateReq: TicketPrintingStockOutCreateReq = cloneDeep(ticketPrintingStockOutRes);
            try {
                await createTicketPrintingStockOutAsync({ body: ticketPrintingStockOutCreateReq })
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

        if (action == Actions.Edit && ticketPrintingStockOutRes.ticketPrintingStockOutId != null) {
            const ticketPrintingStockOutUpdateReq: TicketPrintingStockOutUpdateReq = cloneDeep(ticketPrintingStockOutRes);
            try {
                await updateTicketPrintingStockOutAsync({ id: ticketPrintingStockOutRes.ticketPrintingStockOutId!, body: ticketPrintingStockOutUpdateReq })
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
                    values={[t('lottery.detail'), t('lottery.summary')]}
                    selectedIndex={tabIndex}
                    onChange={
                        setTabIndex}
                />
                {tabIndex == 0 && (
                    <VStack className="h-full w-full bg-background-0">
                        {isPlanLoading ? <ActivityIndicator className="items-center" size="small" /> : (isPlanError) ? <Refresh onPress={onRefresh} /> : (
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
                                            name="ticketPrintingStockOutId"
                                            control={control}
                                            placeholder="lottery.autoGenerateCode"
                                            label="lottery.applicationNumber"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading || action == Actions.Edit}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockOutRes.ticketPrintingStockOutId = value;
                                            }}
                                        />
                                        <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="ticketDistributionPlanId"
                                            control={control}
                                            label={t("lottery.distributionPlan")}
                                            type="select"
                                            isRequired={true}
                                            isReadOnly={isLoading}
                                            onInputChange={(value: string) => {
                                                ticketPrintingStockOutRes.ticketDistributionPlanId = value;
                                                handleRewardDate(value);
                                            }}
                                            validationSchema={customerCreateSchema}
                                            options={ticketDistributionPlans?.map((e) => ({
                                                label: e.ticketDistributionPlanId ?? '',
                                                value: e.ticketDistributionPlanId ?? "",
                                            }))}
                                            errors={errors}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="ticketPeriodId"
                                            control={control}

                                            label="lottery.ticketPeriod"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={true}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockOutRes.ticketPeriodId = value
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
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockOutRes.rewardDate = value
                                            }}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="ticketPrintingStockOutDate"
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
                                            name="deliveryById"
                                            control={control}
                                            label={t("lottery.deliver")}
                                            type="select"
                                            isRequired={true}
                                            isReadOnly={isLoading}
                                            onInputChange={(value: string) => {
                                                ticketPrintingStockOutRes.deliveryById = value;
                                                handleDeliveryBy(value);
                                            }}
                                            validationSchema={customerCreateSchema}
                                            options={users?.map((e) => ({
                                                label: e.fullName ?? '',
                                                value: e.id ?? "",
                                            }))}
                                            errors={errors}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="deliveryByDepartmentName"
                                            control={control}

                                            label="com.department"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={true}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockOutRes.deliveryByDepartmentName = value
                                            }}
                                        />
                                        <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="stockZoneId"
                                            control={control}
                                            label={t("lottery.warehouse")}
                                            type="select"
                                            isRequired={true}
                                            isReadOnly={isLoading}
                                            onInputChange={(value: string) => {
                                                ticketPrintingStockOutRes.stockZoneId = value;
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
                                            name="businessAgencyId"
                                            control={control}
                                            label={t("lottery.agency")}
                                            type="select"
                                            isRequired={true}
                                            isReadOnly={isLoading}
                                            onInputChange={(value: string) => {
                                                ticketPrintingStockOutRes.businessAgencyId = value;
                                                HandleBusinessAgency(value)
                                            }}
                                            validationSchema={customerCreateSchema}
                                            options={agencyDetails?.map((e) => ({
                                                label: e.businessAgencyName ?? '',
                                                value: e.businessAgencyId ?? "",
                                            }))}
                                            errors={errors}
                                        />
                                        <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="receiveById"
                                            control={control}
                                            label={t("lottery.receiveBy")}
                                            type="select"
                                            isRequired={true}
                                            isReadOnly={isLoading}
                                            onInputChange={(value: string) => {
                                                ticketPrintingStockOutRes.receiveById = value;
                                                handleReceiver(value);
                                            }}
                                            validationSchema={customerCreateSchema}
                                            options={agencyMembers?.map((e) => ({
                                                label: e.fullName ?? '',
                                                value: e.userId ?? "",
                                            }))}
                                            errors={errors}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="receiveByPhoneNumber"
                                            control={control}

                                            label="lottery.phoneNumber"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={true}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockOutRes.receiveByPhoneNumber = value
                                            }}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="receiveByAddress"
                                            control={control}

                                            label="lottery.address"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={true}
                                            validationSchema={customerCreateSchema}
                                            onInputChange={function (value: string): void {
                                                ticketPrintingStockOutRes.receiveByAddress = value
                                            }}
                                        />
                                        <Text className="text-lg text-black font-medium">
                                            {t('lottery.remark')}
                                        </Text>
                                        <Textarea size="lg" isReadOnly={isLoading}>
                                            <TextareaInput className='text-black text-xl' defaultValue={ticketPrintingStockOutRes.description ?? ''}
                                                onChangeText={(value) => {
                                                    ticketPrintingStockOutRes.description = value;
                                                }}
                                            />
                                        </Textarea>
                                        <Text className="text-lg text-black font-medium">
                                            {t('lottery.note')}
                                        </Text>
                                        <Textarea size="lg" isReadOnly={isLoading}>
                                            <TextareaInput className='text-black text-xl' defaultValue={ticketPrintingStockOutRes.remark ?? ''}
                                                onChangeText={(value) => {
                                                    ticketPrintingStockOutRes.remark = value;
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
                        {isPlanLoading ? <ActivityIndicator className="items-center" size="small" /> : (isPlanError) ? <Refresh onPress={onRefresh} /> : (
                            <ScrollView showsVerticalScrollIndicator={false}
                                contentContainerStyle={{
                                    paddingBottom: 160,
                                    flexGrow: 1,
                                }}>
                                <VStack className="gap-4 p-4 w-full">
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
                                            ticketPrintingStockOutRes.ticketTypeName = value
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
                                            ticketPrintingStockOutRes.ticketTypePriceName = value
                                        }}
                                    />
                                    <CmFormInput
                                        className="flex-1"
                                        name="totalTicketTree"
                                        control={control}
                                        label="lottery.ticketBranch"
                                        handleKeyPress={handleKeyPress}
                                        errors={errors}
                                        isReadOnly={true}
                                        validationSchema={customerCreateSchema}
                                        onInputChange={function (value: string): void {
                                            ticketPrintingStockOutRes.totalTicketTree = parseInt(value)
                                        }}
                                    />
                                    <CmFormInput
                                        className="flex-1"
                                        name="totalTicketAndTree"
                                        control={control}
                                        label="lottery.qtyTicketEachBranch"
                                        handleKeyPress={handleKeyPress}
                                        errors={errors}
                                        isReadOnly={true}
                                        validationSchema={customerCreateSchema}
                                        onInputChange={function (value: string): void {
                                            // ticketPrintingStockOutRes.totalTicketAndTree = parseInt(value)
                                        }}
                                    />
                                    <CmFormInput
                                        className="flex-1"
                                        name="totalTicket"
                                        control={control}
                                        label="lottery.qtyTicketReceive"
                                        handleKeyPress={handleKeyPress}
                                        errors={errors}
                                        isReadOnly={true}
                                        validationSchema={customerCreateSchema}
                                        onInputChange={function (value: string): void {
                                            ticketPrintingStockOutRes.totalTicket = parseInt(value)
                                        }}
                                    />
                                </VStack>
                            </ScrollView>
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
                setValue('ticketPrintingStockOutDate', date)
                ticketPrintingStockOutRes.ticketPrintingStockOutDate = date;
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
    )
};
export default CreateTicketPrintingStockOut;