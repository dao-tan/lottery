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
import { ActivityIndicator, Keyboard } from "react-native";
import { z } from "zod";
import MobileHeader from "../../components/ui/header/header";

import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomerSegmentedControl";
import { Footer } from "@expo/html-elements";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { QrCodeIcon } from "lucide-react-native";
import CalendarPicker from "../../components/system/calendar/calendar";
import CurrencyInput from "../../components/system/curency-input/curency-input";
import CmScannerQrCode from "../../components/system/scanner/scaner";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import Refresh from "../../components/ui/error/error";
import { useUser } from "../../hooks";
import { AgencyMemberRes } from "../../hooks/domain/agency/types";
import { useAgency } from "../../hooks/domain/agency/use-agency";
import { usePrizeStructure } from "../../hooks/domain/prize-structure/use-prize-structure";
import { TicketRewardedOrderDetailReq, TicketRewardedOrderReq } from "../../hooks/domain/ticket-reward-order/types";
import { useTicketRewardOrder } from "../../hooks/domain/ticket-reward-order/use-ticket-reward-order";
import { useTicketReward } from "../../hooks/domain/ticket-reward/use-ticket-reward";
import { useTicketType } from "../../hooks/domain/ticket-type/use-ticket-type";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import { PaymentProposalTicketUnusualCreateReq, PaymentProposalTicketUnusualDetailRes, PaymentProposalTicketUnusualRes, PaymentProposalTicketUnusualUpdateReq } from "@/src/hooks/domain/payment-proposal-ticket-unusual/types";
import moment from "moment";
import { usePaymentProposalTicketUnusual } from "@/src/hooks/domain/payment-proposal-ticket-unusual/usePaymentProposalTicketUnusual";
import { toDotNumberUnit } from "@/src/common/util/util";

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
    const [requestByName, setRequestByName] = useState<string>('');
    const [requestByDepartmentName, setRequestByDepartmentName] = useState<string>('');

    useEffect(() => {
        console.log(currentUser);

        createReq.requestById = currentUser.id
        createReq.requestByName = currentUser?.fullName
        createReq.requestByDepartmentName = currentUser?.department?.departmentName;
        setValue('requestByName', createReq.requestByName)
        setValue('requestByDepartmentName', createReq.requestByDepartmentName)
    }, [currentUser])

    const [isScannerOpen, setScannerOpen] = useState(false); // State to toggle camera
    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [customer, setCustomer] = useState('');
    const [customerType, setCustomerType] = useState('AGENCY');
    const [receivedDepartmentName, setReceivedDepartmentName] = useState('');
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);
    const { useGetAllAgencyQuery } = useAgency();
    const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading, refetch: getAllAgency } = useGetAllAgencyQuery({ isUsed: true });
    const { useTicketTypeByIdQuery } = useTicketType();
    const { useGetAllUserQuery } = useUser();
    const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, refetch: getAllUser } = useGetAllUserQuery();
    const { data: ticketTypes, refetch: getTicketType } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');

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
    const [ticketId, setTicketId] = useState<string | null>(null);
    const [url, setUrl] = useState<string | null>(null);
    type LoginSchemaType = z.infer<typeof paymentProposalTicketUnusualCreateSchema>;
    const [selectedRewards, setSelectedRewards] = useState<TicketRewardedOrderDetailReq[]>([]);

    const { useGetAllPaymentProposalTicketUnusualQuery, usePaymentProposalTicketUnusualUpdateMutation, usePaymentProposalTicketUnusualCreateMutation, usePaymentProposalTicketUnusualByIdQuery, useGetDetails } = usePaymentProposalTicketUnusual();
    const { data: details, isSuccess: isGetDetailSuccess, isLoading: isGetDetailLoading, refetch: getDetail } = useGetDetails(createReq.startDate, createReq.endDate);

    // const { data: customerTypes, isLoading: isCustomerTypeLoading, isError: isCustomerTypeError, isSuccess: isCustomerTypeSuccess, refetch: getAllCustomerType } = useGetAllCustomerTypeQuery();
    const { data: res, isSuccess: isDetailSuccess, refetch: getTicketRewardOrderById } =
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


    const { mutateAsync: update, isSuccess: isUpdateSuccess, } = usePaymentProposalTicketUnusualUpdateMutation();
    const { mutateAsync: create, isSuccess: isCreateSuccess, isError: isCreateError, error: createError } = usePaymentProposalTicketUnusualCreateMutation();
    const { getByTicketTypePriceIdQuery } = usePrizeStructure();
    const [ticketTypePriceId, setTicketTypePrizeId] = useState<string>('');
    const { data: prizeStructureByIdRes, error: prizeStructureByIdIsError, isLoading: prizeStructureIsLoading, isSuccess: typePrizeSuccess, refetch: getPrizeStructure } = getByTicketTypePriceIdQuery(ticketTypePriceId);
    const [values, setValues] = React.useState<string[]>([])
    const [listOfScannedTickets, setListOfScannedTickets] = React.useState<string[]>([])
    const toast = useToast();
    const [showSelected, setShowSelected] = useState(false);
    const prizeStructureDetails = showSelected
        ? prizeStructureByIdRes?.prizeStructureDetails.filter((e) =>
            values.includes(e.prizeStructureDetailId)
        )
        : prizeStructureByIdRes?.prizeStructureDetails;
    const [error, setError] = useState<{
        message: string;
        title: string;
    }>(null);
    const onSubmit = async (data: LoginSchemaType) => {
        // if (createReq.customerTypeId === "AGENCY") {
        //     if (!createReq.businessAgencyId || !createReq.businessAgencyMemberName) {
        //         alert(t('lottery.pleaseEnterFullRequired'));
        //         return;
        //     }
        // }

        // if (createReq.customerTypeId === "CUSTOMER") {
        //     if (!createReq.customerName || !createReq.citizenIdNumber || !createReq.customerAddress || !createReq.customerAddress) {
        //         alert(t('lottery.pleaseEnterFullRequired'));
        //         return;
        //     }
        // }
        // setIsLoading(true);
        // calculateTotal();
        // createReq.ticketRewardedOrderDetails = [...selectedRewards]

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
            console.log(createReq);
            const paymentProposalTicketUnusualUpdateReq: PaymentProposalTicketUnusualUpdateReq = createReq
            try {
                setIsLoading(true);
                await update({ id: createReq.paymentProposalTicketUnusualId!, body: paymentProposalTicketUnusualUpdateReq })
                setIsLoading(false);

            } catch (error) {
                console.error('Error updating order:', error);
                setIsLoading(false);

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

    const handleActionSheet = async () => {
        try {
            const ticketTypePriceId = createReq.ticketTypePriceId;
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
            await getPrizeStructure();

        } catch (error) {
            console.error("Error in handleActionSheet:", error);
        }
    };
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

    const filterQuantity = (prizeStructureDetailId: string) => {
        return selectedRewards.find(d => d.prizeStructureDetailId === prizeStructureDetailId)?.ticketQuantity;

    }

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
        getAllAgency();
        // getAllCustomerType();
        getAllUser();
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
                        {isUserLoading || isAgencyLoading ? <ActivityIndicator className="items-center" size="small" /> :
                            (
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
                                        <Pressable onPress={showRecommendedDateCalendar}>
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
                                        </Pressable>
                                        <Pressable onPress={showCountingStartDateCalendar}>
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
                                        </Pressable>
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
                            )}

                    </VStack>
                )}

                {tabIndex == 1 && (
                    prizeStructureIsLoading ? <ActivityIndicator className="items-center" size="small" /> :
                        <ScrollView >
                            <VStack className="border border-border-300 rounded-lg p-4  gap-5 m-3" space="sm">
                                <HStack className="flex justify-between items-center">
                                    <HStack className="gap-2">
                                        <Button
                                            size="md"
                                            variant="solid"
                                            onPress={handleActionSheet}
                                        >
                                            <ButtonText>{t('lottery.addTicket')}</ButtonText>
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
                                        <VStack key={index} className="flex-1 gap-3">
                                            <ScrollView className="flex-1">
                                                <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between m-3" space="sm">
                                                    <Divider />
                                                    <VStack className="gap-7 py-4">
                                                        <HStack className="justify-between ">
                                                            <Pressable onPress={() => {
                                                                setCreateReq((prev) => ({
                                                                    ...prev,
                                                                    paymentProposalTicketUnusualDetails: createReq.paymentProposalTicketUnusualDetails.filter(item => (item.ticketNumber + item.ticketCharacters) !== (e.ticketNumber + e.ticketCharacters))
                                                                }))
                                                            }}>
                                                                <Icon as={TrashIcon} className="m-2 w-6 h-6 text-red-500" />

                                                            </Pressable>
                                                            <Text className="text-md font-medium text-typography-900">
                                                                {t('lottery.prize(d)')}
                                                            </Text>
                                                            <Text className="text-md text-typography-900">
                                                                {toDotNumberUnit(e.prizePrice)}
                                                            </Text>
                                                        </HStack>
                                                        <HStack className="justify-between ">
                                                            <Text className="text-md font-medium text-typography-900">
                                                                {t('lottery.symbol')}
                                                            </Text>
                                                            <Text className="text-md  text-typography-900">
                                                                {e.ticketPeriodId}
                                                            </Text>
                                                        </HStack>
                                                        <HStack className="justify-between ">
                                                            <Text className="text-md font-medium text-typography-900">
                                                                {t('lottery.rewardDate')}
                                                            </Text>
                                                            <Text className="text-md  text-typography-900">
                                                                {e.rewardDate ? moment(e.rewardDate).format('DD/MM/yyyy') : '_'}
                                                            </Text>
                                                        </HStack>
                                                        <HStack className="justify-between ">
                                                            <Text className="text-md font-medium text-typography-900">
                                                                {t('lottery.ticketNumber')}
                                                            </Text>
                                                            <Text className="text-md text-typography-900">
                                                                {e.ticketNumber}
                                                            </Text>
                                                        </HStack>
                                                        <HStack className="justify-between ">
                                                            <Text className="text-md font-medium text-typography-900">
                                                                {t('lottery.serial')}
                                                            </Text>
                                                            <Text className="text-md text-typography-900">
                                                                {e.ticketCharacters}
                                                            </Text>
                                                        </HStack>
                                                        <Text className="text-md font-medium text-typography-900">
                                                            {t('lottery.ticketCurrentStatus')}
                                                        </Text>
                                                        <Text className="text-md  text-typography-900">
                                                            {e.content}
                                                        </Text>
                                                    </VStack>
                                                    <Divider />
                                                </VStack>
                                            </ScrollView>

                                        </VStack>
                                    ))
                                }
                            </VStack>
                        </ScrollView>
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
                                <Text className="text-slate-900 bold" size="xl">{t('lottery.winningPrize')}</Text>
                            </HStack>
                            <HStack className="items-center">
                                <Checkbox
                                    size="md"
                                    isInvalid={false}
                                    isDisabled={false}
                                    isChecked={showSelected}
                                    onChange={(value) => setShowSelected(value)}
                                    value=""
                                >
                                    <CheckboxIndicator>
                                        <CheckboxIcon as={CheckIcon} />
                                    </CheckboxIndicator>
                                    <CheckboxLabel>{t('lottery.showSelected')}</CheckboxLabel>
                                </Checkbox>
                            </HStack>
                        </HStack>
                    </Box>
                    {/* <ScrollView className="w-full" scrollEnabled={true}>
                        {
                            prizeStructureDetails?.map((e, index) => (
                                <VStack>
                                    <Text>{e.prizeName}</Text>
                                    <Checkbox
                                        size="md"
                                        isInvalid={false}
                                        isChecked={values.includes(e.prizeStructureDetailId)}
                                        isDisabled={false}
                                        value={''}
                                        onChange={(value) => {
                                            if (!values.includes(e.prizeStructureDetailId)) {
                                                setValues([...values, e.prizeStructureDetailId]);
                                                setSelectedRewards((prevState) => [
                                                    ...prevState,
                                                    {
                                                        prizeStructureDetailId: e.prizeStructureDetailId,
                                                        ticketQuantity: 0,
                                                        prizePrice: e.prizePrice ?? 0,
                                                        prizeName: e.prizeName ?? '',
                                                    },
                                                ]);
                                            } else {
                                                setValues((prev) =>
                                                    prev.filter((item) => item !== e.prizeStructureDetailId)
                                                );
                                                setSelectedRewards((prevState) =>
                                                    prevState.filter(
                                                        (item) => item.prizeStructureDetailId !== e.prizeStructureDetailId
                                                    )
                                                );
                                            }
                                        }}
                                    >
                                        <CheckboxIndicator>
                                            <CheckboxIcon as={CheckIcon} />
                                        </CheckboxIndicator>
                                    </Checkbox>
                                </VStack>


                            ))
                        }
                    </ScrollView> */}
                    <ScrollView className="w-full" scrollEnabled={true}>
                        {prizeStructureDetails?.map((e, index) => (
                            <VStack key={index} className="p-2 gap-5">
                                <HStack className="justify-between items-center">

                                    <HStack className="flex-1">
                                        <Pressable onPress={() => {
                                            if (!values.includes(e.prizeStructureDetailId)) {
                                                setValues([...values, e.prizeStructureDetailId]);
                                                setSelectedRewards((prevState) => [
                                                    ...prevState,
                                                    {
                                                        prizeStructureDetailId: e.prizeStructureDetailId,
                                                        ticketQuantity: null,
                                                        prizePrice: e.prizePrice ?? 0,
                                                        prizeName: e.prizeName ?? '',
                                                    },
                                                ]);
                                            } else {
                                                setValues((prev) =>
                                                    prev.filter((item) => item !== e.prizeStructureDetailId)
                                                );
                                                setSelectedRewards((prevState) =>
                                                    prevState.filter(
                                                        (item) => item.prizeStructureDetailId !== e.prizeStructureDetailId
                                                    )
                                                );
                                            }
                                        }}>
                                            <HStack className="gap-3">
                                                <Checkbox
                                                    size="md"
                                                    isInvalid={false}
                                                    isChecked={values.includes(e.prizeStructureDetailId)}
                                                    isDisabled={false}
                                                    value={''}
                                                    onChange={(value) => {
                                                        if (!values.includes(e.prizeStructureDetailId)) {
                                                            setValues([...values, e.prizeStructureDetailId]);
                                                            setSelectedRewards((prevState) => [
                                                                ...prevState,
                                                                {
                                                                    prizeStructureDetailId: e.prizeStructureDetailId,
                                                                    ticketQuantity: null,
                                                                    prizePrice: e.prizePrice ?? 0,
                                                                    prizeName: e.prizeName ?? '',
                                                                },
                                                            ]);
                                                        } else {
                                                            setValues((prev) =>
                                                                prev.filter((item) => item !== e.prizeStructureDetailId)
                                                            );
                                                            setSelectedRewards((prevState) =>
                                                                prevState.filter(
                                                                    (item) => item.prizeStructureDetailId !== e.prizeStructureDetailId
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
                                                    <Text className="text-base text-typography-900">
                                                        {new Intl.NumberFormat('de-DE').format(e.prizePrice ?? 0)}
                                                    </Text>
                                                    <Text size="sm">{e.prizeName || ''}</Text>
                                                </VStack>
                                            </HStack>
                                        </Pressable>
                                    </HStack>
                                    <HStack className="flex-1 gap-2 items-center">
                                        {/* <Pressable
                                            onPress={() => {
                                                setSelectedRewards((prevState) =>
                                                    prevState.map((item) =>
                                                        item.prizeStructureDetailId === e.prizeStructureDetailId
                                                            ? {
                                                                ...item,
                                                                ticketQuantity: Math.max((item.ticketQuantity ?? 0) - 1, 0), // Không cho giảm dưới 0
                                                            }
                                                            : item
                                                    )
                                                );
                                            }}
                                        >
                                            <Icon as={CircleMinus} className="text-typography-500 w-7 h-7" />
                                        </Pressable>

                                        <TextInput
                                            style={{
                                                width: 100,
                                                height: 35,
                                                borderWidth: 1,
                                                borderColor: values.includes(e.prizeStructureDetailId)
                                                    ? 'gray'
                                                    : 'lightgray',
                                                borderRadius: 4,
                                                paddingLeft: 10,
                                                paddingRight: 10,
                                                backgroundColor: values.includes(e.prizeStructureDetailId)
                                                    ? 'white'
                                                    : '#f0f0f0',
                                            }}
                                            value={
                                                filterQuantity(e.prizeStructureDetailId)
                                            }
                                            editable={values.includes(e.prizeStructureDetailId)}
                                            onChangeText={(text) => {
                                                const value = parseInt(text, 10);
                                                if (!text) {
                                                    setSelectedRewards((prevState) =>
                                                        prevState.map((item) =>
                                                            item.prizeStructureDetailId === e.prizeStructureDetailId
                                                                ? { ...item, ticketQuantity: 0 }
                                                                : item
                                                        )
                                                    );
                                                    return;
                                                }
                                                if (!isNaN(value)) {
                                                    setSelectedRewards((prevState) =>
                                                        prevState.map((item) =>
                                                            item.prizeStructureDetailId === e.prizeStructureDetailId
                                                                ? { ...item, ticketQuantity: value }
                                                                : item
                                                        )
                                                    );
                                                }
                                            }}
                                            keyboardType="numeric"

                                        />
                                        <Pressable
                                            onPress={() => {
                                                setSelectedRewards((prevState) =>
                                                    prevState.map((item) =>
                                                        item.prizeStructureDetailId === e.prizeStructureDetailId
                                                            ? { ...item, ticketQuantity: (item.ticketQuantity ?? 0) + 1 }
                                                            : item
                                                    )
                                                );
                                            }}
                                        >
                                            <Icon as={CirclePlus} className="text-typography-500 w-7 h-7" />
                                        </Pressable> */}
                                        <CurrencyInput isDisabled={values.includes(e.prizeStructureDetailId)} className="w-full" value={
                                            filterQuantity(e.prizeStructureDetailId) ?? 0
                                        } onChange={(value) => {
                                            setSelectedRewards((prevState) =>
                                                prevState.map((item) =>
                                                    item.prizeStructureDetailId === e.prizeStructureDetailId
                                                        ? { ...item, ticketQuantity: value }
                                                        : item
                                                )
                                            );
                                        }} />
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
                        onPress={handleSaveCheckBox}
                    >
                        <ButtonText>{t('lottery.choose')}({values.length})</ButtonText>
                    </Button>
                </ActionsheetContent>
            </Actionsheet>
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
        </View>
    );
};
export { CreatePaymentProposalTicketUnusualScreen };

