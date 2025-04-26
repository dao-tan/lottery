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
    HStack,
    Icon,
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
import CmScannerQrCode from "../../components/system/scanner/scaner";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import { useUser } from "../../hooks";
import { useAgency } from "../../hooks/domain/agency/use-agency";
import { usePrizeStructure } from "../../hooks/domain/prize-structure/use-prize-structure";
import { TicketRewardedOrderDetailReq } from "../../hooks/domain/ticket-reward-order/types";
import { useTicketType } from "../../hooks/domain/ticket-type/use-ticket-type";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import { PaymentProposalTicketUnusualCreateReq, PaymentProposalTicketUnusualDetailRes, PaymentProposalTicketUnusualRes, PaymentProposalTicketUnusualUpdateReq } from "@/src/hooks/domain/payment-proposal-ticket-unusual/types";
import moment from "moment";
import { usePaymentProposalTicketUnusual } from "@/src/hooks/domain/payment-proposal-ticket-unusual/usePaymentProposalTicketUnusual";
import { isNullOrWhiteSpace, toDotNumberUnit } from "@/src/common/util/util";
import TicketReturnOrderPopup from "@/src/components/ticket/ticket-check-popup/ticketCheckPopup";
import { TicketRes } from "@/src/hooks/domain/lottery-tickets/types";
import { set } from "lodash";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { AxiosError } from "axios";
import { useTicketReward } from "../../hooks/domain/ticket-reward/use-ticket-reward";
import { Platform } from "react-native";

const CreatePaymentProposalTicketUnusualScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreatePaymentProposalTicketUnusualScreen> }) => {
    const [tabIndex, setTabIndex] = React.useState(0);
    const action = route.params.action;
    const detailData: Set<PaymentProposalTicketUnusualDetailRes> = new Set();
    const paymentProposalTicketUnusualCreateSchema = z.object({
        paymentProposalTicketUnusualId: z.string(),
        paymentProposalTicketUnusualDate: z.string().min(1, t("lottery.required"),),
        startDate: z.string().min(1, t("lottery.required"),),
        endDate: z.string().min(1, t("lottery.required"),),
        description: z.string(),
        ticketTypeName: z.string(),
        requestByName: z.string(),
        requestByDepartmentName: z.string(),
        ticketTypePriceName: z.string(),
    });
    const [createReq, setCreateReq] = React.useState<PaymentProposalTicketUnusualRes>({
        paymentProposalTicketUnusualId: null,
        paymentProposalTicketUnusualDate: moment().toISOString(),
        statusId: 'PAYMENT_PROPOSAL_TICKET_UNUSUAL_STATUS_NEW',
        startDate: moment().startOf('isoWeek').toISOString(),
        endDate: moment().endOf('isoWeek').toISOString(),
        ticketTypeId: 'ITEM_TYPE_VTT',
        ticketTypePriceId: null,
        description: null,
        isUsed: true,
        requestById: null,
        requestByDepartmentName: null,
        requestId: null,
        paymentProposalTicketUnusualDetails: [],
        statusColor: '#475569',
        statusName: 'new',
        ticketTypeName: null,
        ticketTypePriceName: null,
        requestByName: null,
    });
    const { useGetCurrentUserQuery } = useUser();
    const { data: currentUser, } = useGetCurrentUserQuery();
    useEffect(() => {
        createReq.requestById = currentUser.user.id
        createReq.requestByName = currentUser?.user.fullName
        createReq.requestByDepartmentName = currentUser?.user.department?.departmentName;
        setValue('requestByName', createReq.requestByName)
        setValue('requestByDepartmentName', createReq.requestByDepartmentName)
    }, [currentUser])
    //TicketRes
    const [ticketForAdd, setTicketForAdd] = useState<TicketRes>(null);

    const [isConfirmDelete, setIsConfirmDelete] = useState(false);
    const [isScannerOpen, setScannerOpen] = useState(false); // State to toggle camera
    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);
    const { useTicketTypeByIdQuery } = useTicketType();
    const { data: ticketTypes, isLoading: isLoadingTicketType, refetch: getTicketType } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');
    const [detailToDelete, setDetailToDelete] = useState<PaymentProposalTicketUnusualDetailRes | null>(null);

    useEffect(() => {
        if (action === Actions.New && ticketTypes && ticketTypes.length > 0) {
            createReq.ticketTypePriceId = ticketTypes[0]?.ticketTypePriceId;
            setValue('ticketTypePriceName', ticketTypes[0]?.name)
        }
    }, [ticketTypes])

    const { control, handleSubmit, getValues, setValue, formState: { errors }, reset } = useForm<LoginSchemaType>({
        resolver: zodResolver(paymentProposalTicketUnusualCreateSchema),
        defaultValues: {
            paymentProposalTicketUnusualDate: moment().toISOString(),
            startDate: moment().startOf('isoWeek').toISOString(),
            endDate: moment().endOf('isoWeek').toISOString(),
            ticketTypeName: 'Vé số truyền thống',
        },
    });
    const [url, setUrl] = useState<string | null>(null);
    type LoginSchemaType = z.infer<typeof paymentProposalTicketUnusualCreateSchema>;
    const [selectedRewards, setSelectedRewards] = useState<TicketRewardedOrderDetailReq[]>([]);

    const { useGetAllPaymentProposalTicketUnusualQuery, useIsTicketInAnotherDetail, usePaymentProposalTicketUnusualUpdateMutation, usePaymentProposalTicketUnusualCreateMutation, usePaymentProposalTicketUnusualByIdQuery, useGetDetails } = usePaymentProposalTicketUnusual();
    const { data: details, isSuccess: isGetDetailSuccess, isLoading: isGetDetailLoading, refetch: getDetail } = useGetDetails(createReq.startDate, createReq.endDate);


    const [ticketIdForAdd, setTicketIdForAdd] = useState<string | null>(null);
    const [ticketIdAdvanceReward, setTicketIdAdvanceReward] = useState<string | null>(null);


    const { data: isTicketInAnotherDetail, refetch: checkIsTicketInAnotherDetail, isSuccess: isDetailTicketSuccess, error: errorTicketInAnotherDetail, isError: isDetailTicketError } = useIsTicketInAnotherDetail(createReq.paymentProposalTicketUnusualId, ticketIdForAdd);
    const { useCheckAdvancedRewardByTicketIdQuery } = useTicketReward();
    const { data: ticketRewardRes, isLoading: isLoadingCheckAdvanced, isSuccess: isCheckTicketRewardSuccess, refetch: checkAdvancedRewardByTicketIdQuery } = useCheckAdvancedRewardByTicketIdQuery({ id: ticketIdAdvanceReward });

    // const { data: customerTypes, isLoading: isCustomerTypeLoading, isError: isCustomerTypeError, isSuccess: isCustomerTypeSuccess, refetch: getAllCustomerType } = useGetAllCustomerTypeQuery();
    const { data: res, isSuccess: isDetailSuccess, refetch: getPaymentProposalTicketUnusualByIdQuery } =
        action === Actions.Edit ? usePaymentProposalTicketUnusualByIdQuery(route.params?.id!) : { data: null, };
    useEffect(() => {
        if (isDetailSuccess && res && action == Actions.Edit) {
            reset({
                paymentProposalTicketUnusualId: res.paymentProposalTicketUnusualId ?? '',
                startDate: res.startDate ?? '',
                endDate: res.endDate ?? '',
                paymentProposalTicketUnusualDate: res.paymentProposalTicketUnusualDate ?? '',
                description: res.description ?? '',
                requestByDepartmentName: res.requestByDepartmentName ?? '',
                requestByName: res.requestByName ?? '',
                ticketTypeName: res.ticketTypeName ?? '',
                ticketTypePriceName: res.ticketTypePriceName ?? '',
            });
            setCreateReq(res);
        }
    }, [res, isDetailSuccess])

    const [isTicketCheckPopupOpen, setTicketCheckPopupOpen] = useState(false);

    const { mutateAsync: update, isSuccess: isUpdateSuccess, } = usePaymentProposalTicketUnusualUpdateMutation();
    const { mutateAsync: create, isSuccess: isCreateSuccess, isError: isCreateError, error: createError } = usePaymentProposalTicketUnusualCreateMutation();
    const { getByTicketTypePriceIdQuery } = usePrizeStructure();
    const [ticketTypePriceId, setTicketTypePrizeId] = useState<string>('');
    const { data: prizeStructureByIdRes, error: prizeStructureByIdIsError, isLoading: prizeStructureIsLoading, isSuccess: typePrizeSuccess, refetch: getPrizeStructure } = getByTicketTypePriceIdQuery(ticketTypePriceId);
    const [values, setValues] = React.useState<string[]>([])
    const toast = useToast();
    const [showSelected, setShowSelected] = useState(false);

    const [error, setError] = useState<{
        message: string;
        title: string;
    }>(null);
    const onAddTicket = () => {
        return setTicketCheckPopupOpen(true);
    }
    const closeTicketCheckPopup = () => {
        setTicketCheckPopupOpen(false);
    };
    const onSubmit = async (data: LoginSchemaType) => {
        if (
            isNullOrWhiteSpace(createReq.paymentProposalTicketUnusualDate) ||
            isNullOrWhiteSpace(createReq.startDate) || isNullOrWhiteSpace(createReq.endDate) ||
            isNullOrWhiteSpace(createReq.ticketTypePriceId)) {
            setError({ title: 'lottery.error', message: 'lottery.pleaseEnterFullRequired' });
            setIsDialogOpenError(true);
            return;
        }

        if (action == Actions.New) {
            console.log(createReq);
            const paymentProposalTicketUnusualCreateReq: PaymentProposalTicketUnusualCreateReq = createReq
            try {
                setIsLoading(true)
                await create(paymentProposalTicketUnusualCreateReq)
                setIsLoading(false);
            } catch (error) {
                if (error) {
                    setError({ title: 'lottery.error', message: error });
                    setIsDialogOpenError(true);
                    setIsLoading(false);
                }
            }
        }
        if (action == Actions.Edit && createReq.paymentProposalTicketUnusualId != null) {
            const paymentProposalTicketUnusualUpdateReq: PaymentProposalTicketUnusualUpdateReq = createReq
            try {
                setIsLoading(true);
                await update({ id: createReq.paymentProposalTicketUnusualId!, body: paymentProposalTicketUnusualUpdateReq })
                setIsLoading(false);

            } catch (error) {
                if (error) {
                    setError({ title: 'lottery.error', message: error });
                    setIsDialogOpenError(true);
                    setIsLoading(false);
                }
            }
        }

    };
    const onGetDetail = async () => {
        createReq.paymentProposalTicketUnusualDetails.forEach((item) => {
            if (!Array.from(detailData).some(detail => detail.prizePrice === item.prizePrice && detail.ticketNumber === item.ticketNumber && detail.ticketCharacters === item.ticketCharacters && detail.ticketPeriodId === item.ticketPeriodId)) {
                detailData.add({
                    prizePrice: item.prizePrice,
                    ticketNumber: item.ticketNumber,
                    ticketCharacters: item.ticketCharacters,
                    ticketPeriodId: item.ticketPeriodId,
                    rewardDate: item.rewardDate,
                    prizeStructureDetailId: item.prizeStructureDetailId,
                    prizeName: item.prizeName,
                    content: item.content,
                    paymentProposalTicketUnusualDetailId: item.paymentProposalTicketUnusualDetailId,
                    paymentProposalTicketUnusualId: item.paymentProposalTicketUnusualId,
                    ticketId: item.ticketId
                });
            }
        });
        await getDetail();
        if (details && details.length != 0) {
            details.forEach((item) => {
                if (!Array.from(detailData).some(detail => detail.prizePrice === item.prizePrice && detail.ticketNumber === item.ticketNumber && detail.ticketCharacters === item.ticketCharacters && detail.ticketPeriodId === item.ticketPeriodId)) {
                    detailData.add({
                        prizePrice: item.prizePrice,
                        ticketNumber: item.ticketNumber,
                        ticketCharacters: item.ticketCharacters,
                        ticketPeriodId: item.ticketPeriodId,
                        rewardDate: item.rewardDate,
                        prizeStructureDetailId: item.prizeStructureDetailId,
                        prizeName: item.prizeName,
                        content: item.content,
                        paymentProposalTicketUnusualDetailId: null,
                        paymentProposalTicketUnusualId: createReq.paymentProposalTicketUnusualId,
                        ticketId: item.ticketId
                    });
                }
            });
            setCreateReq((prev) => ({
                ...prev,
                paymentProposalTicketUnusualDetails: Array.from(detailData)
            }));
        }
        console.log(createReq);
    }

    const [showActionSheet, setShowActionSheet] = React.useState(false)
    const handleClose = () => {
        setIsConfirmDelete(false);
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

    useEffect(() => {
        if (isCreateSuccess) {
            setIsDialogOpen(true);
            reset();
        }
    }, [isCreateSuccess]);
    useEffect(() => {
        if (action == Actions.Edit && isUpdateSuccess) {
            setIsDialogOpen(true);
        }
    }, [isUpdateSuccess]);
    const _handleCheckTicketReward$ = async (ticket: TicketRes, rewardDate: string, isManual: boolean = false) => {
        try {
            const response = await checkAdvancedRewardByTicketIdQuery();
            const { data } = response;
            if (!data.rewardDetails.length) {
                console.log("ve da duoc them");
                return;
            }
            if (data.rewardDetails.length) {
                const newTicket = {
                    prizePrice: data.rewardDetails[0].prizePrice,
                    ticketPeriodId: data.ticketDecode.ticketPeriodId,
                    rewardDate: data.ticketDecode.rewardDate,
                    prizeStructureDetailId: data.rewardDetails[0].prizeStructureDetailId,
                    ticketNumber: data.ticketDecode.ticketNumber,
                    ticketCharacters: data.ticketDecode.ticketCharacters,
                    content: '',
                    paymentProposalTicketUnusualDetailId: null,
                    paymentProposalTicketUnusualId: createReq.paymentProposalTicketUnusualId,
                    prizeName: data.rewardDetails[0].prizeName,
                    ticketId: data.ticketDecode.ticketId,
                };
                if (!createReq.paymentProposalTicketUnusualDetails.find((item) => item.ticketNumber === newTicket.ticketNumber)) {
                    setCreateReq((prev) => ({
                        ...prev,
                        paymentProposalTicketUnusualDetails: [newTicket, ...prev.paymentProposalTicketUnusualDetails],
                    }));
                } else {
                    toast.show({
                        placement: "top right",
                        render: ({ id }) => (
                            <Toast nativeID={id}>
                                <ToastTitle>{t("message.ticketWasAdded")}</ToastTitle>
                            </Toast>
                        ),
                    });
                }
            }
        } catch (error) {
            console.error('Error checking ticket reward:', error);
        }
    };
    useEffect(() => {
        if (ticketIdForAdd) {
            if (errorTicketInAnotherDetail) {
                const axiosErr = errorTicketInAnotherDetail as AxiosError;
                if (axiosErr.response) {
                    const data = axiosErr.response.data as Record<any, any>;
                    const errors = data['errors'] as { key: string, description?: string }[];
                    console.log(errors);
                    setError({ title: errors[0].key, message: errors[0].description });
                    setIsDialogOpenError(true);
                    setTicketForAdd(null);
                    return;
                }
            } else {
                if (isTicketInAnotherDetail == false) {
                    setTicketIdAdvanceReward(ticketIdForAdd);
                }
            }
        }




    }, [ticketIdForAdd, errorTicketInAnotherDetail, isDetailTicketSuccess]);

    useEffect(() => {
        console.log(1);
        if (ticketIdAdvanceReward) {
            if (ticketRewardRes != null) {
                const data = ticketRewardRes;
                console.log(data);
                if (!data.rewardDetails.length) {
                    toast.show({
                        placement: "top right",
                        render: ({ id }) => (
                            <Toast nativeID={id}>
                                <ToastTitle>{t("lottery.ticketNotRewarded")}</ToastTitle>
                            </Toast>
                        ),
                    });
                    return;
                }
                if (data.rewardDetails.length) {
                    const newTicket = {
                        prizePrice: data.rewardDetails[0].prizePrice,
                        ticketPeriodId: data.ticketDecode.ticketPeriodId,
                        rewardDate: data.ticketDecode.rewardDate,
                        prizeStructureDetailId: data.rewardDetails[0].prizeStructureDetailId,
                        ticketNumber: data.ticketDecode.ticketNumber,
                        ticketCharacters: data.ticketDecode.ticketCharacters,
                        content: '',
                        paymentProposalTicketUnusualDetailId: null,
                        paymentProposalTicketUnusualId: createReq.paymentProposalTicketUnusualId,
                        prizeName: data.rewardDetails[0].prizeName,
                        ticketId: data.ticketDecode.ticketId,
                    };
                    console.log(createReq.paymentProposalTicketUnusualDetails);
                    if (!createReq.paymentProposalTicketUnusualDetails.find((item) => item.ticketNumber === newTicket.ticketNumber)) {
                        setCreateReq((prev) => ({
                            ...prev,
                            paymentProposalTicketUnusualDetails: [newTicket, ...prev.paymentProposalTicketUnusualDetails],
                        }));
                    } else {
                        toast.show({
                            placement: "top right",
                            render: ({ id }) => (
                                <Toast nativeID={id}>
                                    <ToastTitle>{t("lottery.ticketWasAdded")}</ToastTitle>
                                </Toast>
                            ),
                        });
                    }
                }
            }
        }
    }, [ticketIdAdvanceReward])


    useEffect(() => {
        if (isDetailTicketSuccess && isTicketInAnotherDetail) {
            setIsDialogOpen(true);
        }
    }, [isDetailTicketSuccess, isTicketInAnotherDetail]);

    const handleSaveCheckBox = () => {
        const selectedItems = prizeStructureByIdRes?.prizeStructureDetails.filter((item) =>
            values.includes(item.prizeStructureDetailId)
        );
        const newSelectedRewards: TicketRewardedOrderDetailReq[] = selectedItems!.map((item) => {
            const existingReward = selectedRewards.find(
                (reward) => reward.prizeStructureDetailId === item.prizeStructureDetailId
            );
            return {
                prizeStructureDetailId: item.prizeStructureDetailId,
                ticketQuantity: existingReward ? existingReward.ticketQuantity : 0,
                prizePrice: item.prizePrice ?? 0,
                prizeName: item.prizeName,
            };
        });
        setSelectedRewards(newSelectedRewards);
        setShowActionSheet(false);
    };

    const [isRecommendedDateCalendarVisible, setRecommendedDateCalendarVisible] = useState(false);
    const [isCountingStartDateCalendarVisible, setCountingStartDateCalendarVisible] = useState(false);
    const [isCountingEndDateCalendarVisible, setCountingEndDateCalendarVisible] = useState(false);

    const showRecommendedDateCalendar = () => {
        setRecommendedDateCalendarVisible(true);
    };
    const showCountingStartDateCalendar = () => {
        setCountingStartDateCalendarVisible(true);
    };
    const showCountingEndDateCalendar = () => {
        setCountingEndDateCalendarVisible(true);
    };

    const onScanTicket = (urlScan: string) => {
        // let result = '';
        // const url = urlScan;
        // const pathSegments = new URL(url!).pathname.split('/');
        // if (pathSegments.length > 1) {
        //     result = pathSegments[pathSegments.length - 1];
        // } else {
        //     result = pathSegments[0];
        // }
        // if (urlScan) {
        //     if (result) {
        //         if (listOfScannedTickets.includes(urlScan)) {
        //             setTicketId(null);
        //             toast.show({
        //                 placement: "top right",
        //                 render: ({ id }) => {
        //                     return (
        //                         <Toast nativeID={id}>
        //                             <ToastTitle>{`Vé đã quét`}</ToastTitle>
        //                         </Toast>
        //                     );
        //                 },
        //             });
        //             // message.create('error', this._translocoService.translate('Vé đã quét')
        //             // );
        //         } else {
        //             console.log('result', result);

        //             setTicketId(result)

        //         }
        //     }
        // } else {
        //     toast.show({
        //         placement: "top right",
        //         render: ({ id }) => {
        //             return (
        //                 <Toast nativeID={id}>
        //                     <ToastTitle>{`Chuỗi nhập không hợp lệ`}</ToastTitle>
        //                 </Toast>
        //             );
        //         },
        //     });
        //     // this.message.create('warning', 'Chuỗi nhập không hợp lệ');
        // }
    };
    if (isScannerOpen) {
        return (<CmScannerQrCode isOpen={isScannerOpen} onInputChange={(e) => {
            console.log(e);
            setUrl(e);
            onScanTicket(e);
        }} onClose={() => setScannerOpen(false)} />)
    }
    const onRefresh = React.useCallback(() => {
        getPaymentProposalTicketUnusualByIdQuery();
        getTicketType();
    }, []);

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1">
                <Box>
                    <MobileHeader title={t('lottery.addPaymentProposalTicketUnusual')} />
                </Box>
                <CustomSegmentedControl
                    values={[t('lottery.general'), t('lottery.unusualTicketDetail')]}
                    selectedIndex={tabIndex}
                    onChange={setTabIndex}
                />
                {tabIndex == 0 && (
                    <VStack className="h-full w-full bg-background-0">
                        {isLoadingTicketType ? <ActivityIndicator className="items-center" size="small" /> :
                            (
                                <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
                                    style={{ flex: 1 }}>
                                    <ScrollView showsVerticalScrollIndicator={false}
                                        contentContainerStyle={{
                                            paddingBottom: 160,
                                            flexGrow: 1,
                                        }}>
                                        <VStack className="gap-4 p-4 w-full">
                                            <CmFormInput
                                                className="w-full"
                                                name="paymentProposalTicketUnusualId"
                                                control={control}
                                                placeholder="lottery.autoGenerateCode"
                                                label="lottery.voteNumber"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                isReadOnly={isLoading || action == Actions.Edit}
                                                validationSchema={paymentProposalTicketUnusualCreateSchema}
                                                onInputChange={function (value: string): void {
                                                    createReq.paymentProposalTicketUnusualId = value
                                                }}
                                            />
                                            <CmFormInput
                                                className="w-full"
                                                name="paymentProposalTicketUnusualDate"
                                                control={control}
                                                label="lottery.recommendedDate"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                isReadOnly={true}
                                                validationSchema={paymentProposalTicketUnusualCreateSchema}
                                                isRequired={true}
                                                handleInPutPress={() => showRecommendedDateCalendar()}
                                                type="datepicker" />
                                            <CmFormInput
                                                className="w-full"
                                                name="startDate"
                                                control={control}
                                                label="lottery.countingDate"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                isReadOnly={true}
                                                validationSchema={paymentProposalTicketUnusualCreateSchema}
                                                isRequired={true}
                                                handleInPutPress={() => showCountingStartDateCalendar()}
                                                type="datepicker" />
                                            <Pressable onPress={showCountingEndDateCalendar}>
                                                <CmFormInput
                                                    className="w-full"
                                                    name="endDate"
                                                    control={control}
                                                    label="lottery.countingDate"
                                                    handleKeyPress={handleKeyPress}
                                                    errors={errors}
                                                    isReadOnly={true}
                                                    validationSchema={paymentProposalTicketUnusualCreateSchema}
                                                    isRequired={true}
                                                    handleInPutPress={() => showCountingEndDateCalendar()}
                                                    type="datepicker" />
                                            </Pressable>

                                            <CmFormInput
                                                className="w-full ios:pb-20 android:pb-10"
                                                name="ticketTypeName"
                                                control={control}
                                                label="lottery.ticketType"
                                                type="text"
                                                isReadOnly={true}
                                                validationSchema={paymentProposalTicketUnusualCreateSchema}
                                                errors={errors}
                                            />
                                            <CmFormInput
                                                className="w-full"
                                                name="ticketTypePriceName"
                                                control={control}
                                                label="lottery.faceValue"
                                                isReadOnly={Actions.Edit == action}
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                validationSchema={paymentProposalTicketUnusualCreateSchema}
                                                type="select"
                                                isRequired={true}
                                                options={ticketTypes?.map((e) => ({
                                                    label: e.name ?? '',
                                                    value: e.ticketTypePriceId ?? "",
                                                }))}
                                            />

                                            <CmFormInput
                                                isReadOnly={true}
                                                className="w-full ios:pb-20 android:pb-10"
                                                name="requestByName"
                                                control={control}
                                                label="lottery.proponent"
                                                type="text"
                                                validationSchema={paymentProposalTicketUnusualCreateSchema}
                                                defaultValue={createReq.requestByName}
                                            />
                                            <CmFormInput
                                                isReadOnly={true}
                                                className="w-full ios:pb-20 android:pb-10"
                                                name="requestByDepartmentName"
                                                control={control}
                                                label="lottery.unit"
                                                type="text"
                                                validationSchema={paymentProposalTicketUnusualCreateSchema}
                                                defaultValue={createReq.requestByDepartmentName}

                                            />
                                            <Text className="text-lg text-black font-medium">
                                                {t('lottery.note')}
                                            </Text>
                                            <Textarea size="lg" isReadOnly={isLoading}>
                                                <TextareaInput className='text-black text-xl' defaultValue={createReq.description ?? ''}
                                                    onChangeText={(value) => {
                                                        createReq.description = value;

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
                    prizeStructureIsLoading ? <ActivityIndicator className="items-center" size="small" /> :
                        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
                            style={{ flex: 1 }}>
                            <ScrollView >
                                <VStack className=" rounded-lg p-3  gap-2 " space="sm">
                                    <HStack className="flex justify-end items-center">
                                        <HStack className="gap-2">
                                            <Button
                                                size="md"
                                                variant="solid"
                                                onPress={onAddTicket}
                                            >
                                                <ButtonText >{t('lottery.addTicket')}</ButtonText>
                                            </Button>
                                            <Button
                                                size="md"
                                                variant="solid"
                                                onPress={onGetDetail}
                                            >
                                                <ButtonText>{t('lottery.getReturnTicketCountingResultDetail')}</ButtonText>
                                            </Button>
                                        </HStack>


                                    </HStack>
                                    <Divider />
                                    {
                                        createReq?.paymentProposalTicketUnusualDetails?.map((e, index) => (
                                            <VStack key={index} className="flex-1 gap-2">

                                                <ScrollView className="flex-1">
                                                    <VStack className="border border-border-300 rounded-lg px-4  justify-between " space="sm">
                                                        <VStack className="gap-2 py-3">
                                                            <HStack className="justify-between ">
                                                                <Pressable onPress={() => {
                                                                    setIsConfirmDelete(true);
                                                                    setDetailToDelete(e);

                                                                }}>
                                                                    <Icon as={TrashIcon} className="m-2 w-6 h-6 text-red-500" />

                                                                </Pressable>
                                                            </HStack>
                                                            <HStack className="gap-2">
                                                                <VStack className="flex-1 gap-2">
                                                                    <Text
                                                                        className="font-medium text-slate-500"
                                                                    >
                                                                        {t('lottery.prize(d)')}
                                                                    </Text>
                                                                    <Text
                                                                        numberOfLines={1} // Limit to 2 lines
                                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                                    >
                                                                        {toDotNumberUnit(e.prizePrice)}
                                                                    </Text>
                                                                </VStack>

                                                                <VStack className="flex-1 gap-2">
                                                                    <Text
                                                                        className="font-medium text-slate-500"
                                                                    >
                                                                        {t('lottery.symbol')}
                                                                    </Text>
                                                                    <Text
                                                                        numberOfLines={1} // Limit to 2 lines
                                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                                    >
                                                                        {e.ticketPeriodId ?? '_'}
                                                                    </Text>
                                                                </VStack>
                                                            </HStack>
                                                            <HStack className="gap-2">
                                                                <VStack className="flex-1 gap-2">
                                                                    <Text
                                                                        className="font-medium text-slate-500"
                                                                    >
                                                                        {t('lottery.rewardDate')}
                                                                    </Text>
                                                                    <Text
                                                                        numberOfLines={1} // Limit to 2 lines
                                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                                    >
                                                                        {e.rewardDate ? moment(e.rewardDate).format('DD/MM/yyyy') : '_'}
                                                                    </Text>
                                                                </VStack>

                                                                <VStack className="flex-1 gap-2">
                                                                    <Text
                                                                        className="font-medium text-slate-500"
                                                                    >
                                                                        {t('lottery.ticketNumber')}
                                                                    </Text>
                                                                    <Text
                                                                        numberOfLines={1} // Limit to 2 lines
                                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                                    >
                                                                        {e.ticketNumber}
                                                                    </Text>
                                                                </VStack>
                                                            </HStack>
                                                            <HStack className="gap-2">
                                                                <VStack className="flex-1 gap-2">
                                                                    <Text
                                                                        className="font-medium text-slate-500"
                                                                    >
                                                                        {t('lottery.serial')}
                                                                    </Text>
                                                                    <Text
                                                                        numberOfLines={1} // Limit to 2 lines
                                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                                    >
                                                                        {e.ticketCharacters}
                                                                    </Text>
                                                                </VStack>
                                                            </HStack>
                                                            <Text className="font-medium text-slate-500">
                                                                {t('lottery.ticketCurrentStatus')}
                                                            </Text>
                                                            <CmInput className='text-black text-xl' defaultValue={e.content ?? ''}
                                                                onInputChange={(value) => {
                                                                    e.content = value;
                                                                }}
                                                            />
                                                        </VStack>
                                                    </VStack>
                                                </ScrollView>
                                            </VStack>
                                        ))
                                    }
                                </VStack>
                            </ScrollView>
                        </KeyboardAvoidingView>

                )}

            </VStack>
            <Footer className="pt-2 bg-white border-t border-border-300">
                <Button
                    className="m-3  bg-primary"
                    size="md"
                    variant="solid"
                    onPress={onSubmit}
                    disabled={isLoading}
                >
                    {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                </Button>
            </Footer>
            <CalendarPicker visible={isRecommendedDateCalendarVisible} onClose={function (): void {
                setRecommendedDateCalendarVisible(false)
            }} onDateSelect={function (date: string): void {
                setValue('paymentProposalTicketUnusualDate', date)
                createReq.paymentProposalTicketUnusualDate = date;
                setRecommendedDateCalendarVisible(false)
            }} />
            <CalendarPicker visible={isCountingStartDateCalendarVisible} onClose={function (): void {
                setCountingStartDateCalendarVisible(false)
            }} onDateSelect={function (date: string): void {
                setValue('startDate', date)
                createReq.startDate = date;
                setCountingStartDateCalendarVisible(false)
            }} />
            <CalendarPicker visible={isCountingEndDateCalendarVisible} onClose={function (): void {
                setCountingEndDateCalendarVisible(false)
            }} onDateSelect={function (date: string): void {
                setValue('endDate', date)
                createReq.endDate = date;
                setCountingEndDateCalendarVisible(false)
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
                title={t(error?.title)}
                description={t(error?.message)}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />

            {isTicketCheckPopupOpen && (
                <TicketReturnOrderPopup
                    isOpen={isTicketCheckPopupOpen}
                    onClosed={closeTicketCheckPopup}
                    onChecked={(ticket) => {
                        closeTicketCheckPopup();
                        const data: TicketRes = { ...ticket.ticketDecode, hashTicketId: null }
                        setTicketIdForAdd(data.ticketId);
                        setTicketForAdd(data);
                    }}
                />
            )}
            <CustomAlertDialog
                isOpen={isConfirmDelete}
                onClose={handleClose}
                title={t('lottery.deleteTicketNumberFromPaymentProposalTicketUnusual')}
                description={t('lottery.sureToDelete')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
                onConfirm={() => setCreateReq((prev) => ({
                    ...prev,
                    paymentProposalTicketUnusualDetails: createReq.paymentProposalTicketUnusualDetails.filter(item => (item.ticketNumber + item.ticketCharacters) !== (detailToDelete.ticketNumber + detailToDelete.ticketCharacters))
                }))}
            />
        </View>
    );
};
export { CreatePaymentProposalTicketUnusualScreen };

