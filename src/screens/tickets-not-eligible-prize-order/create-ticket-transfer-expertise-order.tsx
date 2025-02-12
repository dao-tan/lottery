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
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicatorWrapper,
    ActionsheetDragIndicator,
    Toast,
    ToastTitle,
    useToast,
    Icon,
    Checkbox,
    CheckboxIndicator,
    CheckboxIcon,
    CheckboxLabel,
} from "../../components/ui";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import React from "react";
import { ActivityIndicator, Keyboard } from "react-native";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";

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
import moment from 'moment'
import { useTicketType } from "@/src/hooks/domain/ticket-type/use-ticket-type";
import { useUser } from "@/src/hooks";
import Refresh from '../../components/ui/error/error';
import { TicketRewardedWorkOrderDetailTicketRes } from '../../hooks/domain/ticket-transfer-expertise-order/type';
import { cloneDeep, set } from "lodash";
import { RefreshControl } from "react-native-gesture-handler";
import { Footer } from "@expo/html-elements";
import SegmentedControl from "@react-native-segmented-control/segmented-control";
import { usePaymentProposalTicketUnusual } from "../../hooks/domain/payment-proposal-ticket-unusual/usePaymentProposalTicketUnusual";
import { TicketsNotEligiblePrizeOrderCreateReq, TicketsNotEligiblePrizeOrderDetailRes, TicketsNotEligiblePrizeOrderRes, TicketsNotEligiblePrizeOrderUpdateReq } from "@/src/hooks/domain/tickets-not-eligible-prize-order/type";
import { useTicketNotEligiblePrizeOrder } from "@/src/hooks/domain/tickets-not-eligible-prize-order/useTicketNotEligiblePrizeOrder";
import { CheckIcon, ChevronLeftIcon, TrashIcon } from "lucide-react-native";
import { TicketRewardedOrderDetailReq } from "@/src/hooks/domain/ticket-reward-order/types";
import { usePrizeStructure } from "@/src/hooks/domain/prize-structure/use-prize-structure";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomerSegmentedControl";
interface TableChildrendData {
    prizeStructureDetailId: string | null;
    prizePrice: number;
    quantity: number | null;
}

const TicketsNotEligiblePrizeOrderCreateScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketRewardOrderScreen> }) => {
    const action = route.params.action;
    const ticketTransferExpertiseCreateSchema = z.object({
        ticketsNotEligiblePrizeOrderId: z.string(),//MA BANG KE
        ticketsNotEligiblePrizeOrderDate: z.string().min(1, t("lottery.required"),),//NGAY BANG KE
        ticketTypeName: z.string(),
        ticketTypePriceName: z.string(),
        payPrizeDate: z.string().min(1, t("lottery.required"),),
        businessAgencyName: z.string(),
        businessAgencyMemberName: z.string(),
        deliveryByName: z.string(),
        description: z.string(),
    });
    const [createReq, setCreateReq] = useState<TicketsNotEligiblePrizeOrderRes>({
        ticketsNotEligiblePrizeOrderId: null,
        ticketsNotEligiblePrizeOrderDate: "",
        statusId: "TICKETS_NOT_ELIGIBLE_PRIZE_ORDER_STATUS_NEW",
        ticketTypeId: "ITEM_TYPE_VTT",
        ticketTypePriceId: "",
        payPrizeDate: "",
        businessAgencyId: "",
        businessAgencyMemberId: null,
        deliveryById: null,
        description: null,
        isUsed: true,
        businessAgencyMemberName: null,
        businessAgencyName: null,
        deliveryByName: null,
        statusName: "",
        ticketTypeName: "",
        ticketTypePricePrice: 0,
        ticketTypePriceName: "",
        ticketsNotEligiblePrizeOrderDetails: []
    });

    const [isLoadingTicketCompare, setIsLoadingTicketCompare] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);
    const [error, setError] = useState<{
        message: string;
        title: string;
    }>(null);
    const { useTicketTypeByIdQuery } = useTicketType();
    const { data: ticketTypes } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');
    const { useGetAllPaymentProposalTicketUnusualQuery } = usePaymentProposalTicketUnusual();
    const { useGetAllUserQuery } = useUser();
    const { data: users } = useGetAllUserQuery({ activeFlag: 'Y' });

    const { useCreateTicketsNotEligiblePrizeOrderMutation,
        useTicketsNotEligiblePrizeOrderUpdateMutation,  useTicketsNotEligiblePrizeOrderByIdQuery } = useTicketNotEligiblePrizeOrder();
    const [tabIndex, setTabIndex] = React.useState(0);
    const { data: paymentProposalTicketUnusual, isSuccess: isPaymentProposalTicketUnusualSuccess, isLoading: isPaymentProposalTicketUnusualLoading, refetch: getAllPaymentProposalTicketUnusual } = useGetAllPaymentProposalTicketUnusualQuery({ isUsed: true });


  
    const toast = useToast();

    const getComparedTicketData = async () => {


    }
    const [refreshing, setRefreshing] = React.useState(false);
    const [groupedData, setGroupedData] = useState<{ ticketPeriodId: string, rewardDate: string, details: TableChildrendData[] }[]>([]);

    const { mutateAsync: create } = useCreateTicketsNotEligiblePrizeOrderMutation();
    const { mutateAsync: update } = useTicketsNotEligiblePrizeOrderUpdateMutation();
    const { data: res, isSuccess: isDetailSuccess, refetch: getById } =
        action === Actions.Edit ? useTicketsNotEligiblePrizeOrderByIdQuery(route.params.id!) : { data: null, };

    const { useCommonCodeById } = useCommonCode();
    const { useGetAllAgencyQuery } = useAgency();
    const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading, isError: isAgencyError } = useGetAllAgencyQuery({ isUsed: true });
    const [totalChildQuantity, setTotalChildQuantity] = useState<number>(0);
    const [totalChildValue, setTotalChildValue] = useState<number>(0);
    const [childrendDatas, setChildrendData] = useState<TableChildrendData[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const { getByTicketTypePriceIdQuery } = usePrizeStructure();
    const [values, setValues] = React.useState<string[]>([])
    const [ticketTypePriceId, setTicketTypePrizeId] = useState<string>('');

    const [totalDetailQuantity, settotalDetailQuantity] = useState<number>(0);
    const [totalDetailValue, settotalDetailValue] = useState<number>(0);
    const [showActionSheet, setShowActionSheet] = React.useState(false)
    const [showSelected, setShowSelected] = useState(false);
    const [selectedRewards, setSelectedRewards] = useState<TicketRewardedOrderDetailReq[]>([]);
    const { data: prizeStructureByIdRes, error: prizeStructureByIdIsError, isLoading: prizeStructureIsLoading, isSuccess: typePrizeSuccess, refetch: getPrizeStructure } = getByTicketTypePriceIdQuery(ticketTypePriceId);
    
    const prizeStructureDetails = showSelected
    ? prizeStructureByIdRes?.prizeStructureDetails.filter((e) =>
        values.includes(e.prizeStructureDetailId)
    )
    : prizeStructureByIdRes?.prizeStructureDetails;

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
    const sumColumn = (columnName: keyof TicketsNotEligiblePrizeOrderDetailRes) =>
    {
        if (!createReq.ticketsNotEligiblePrizeOrderDetails.length)
        {
            return 0;
        }

        return createReq.ticketsNotEligiblePrizeOrderDetails.reduce((previousValue, currentValue) => {
            if (Number.isNaN(currentValue[columnName]))
            {
                return previousValue;
            }

            return previousValue + (currentValue[columnName] as number);
        }, 0)
    }
    const handleSaveCheckBox = () => {
        const selectedItems = prizeStructureByIdRes?.prizeStructureDetails.filter((item) =>
            values.includes(item.prizeStructureDetailId)
        );
        selectedItems.forEach(item => {
            const newDetail :TicketsNotEligiblePrizeOrderDetailRes = {
                ticketsNotEligiblePrizeOrderDetailId: null,
                ticketsNotEligiblePrizeOrderId: null,
                prizeStructureDetailId: item.prizeStructureDetailId,
                prizeStructureDetail: item,
                ticketQuantity: null,
                totalAmount: null,
                content: null,
                ticketsNotEligiblePrizeOrder: null,
            }
            createReq.ticketsNotEligiblePrizeOrderDetails = [...createReq.ticketsNotEligiblePrizeOrderDetails,newDetail]
        })


        
        // const newSelectedRewards: TicketRewardedOrderDetailReq[] = selectedItems!.map((item) => {
        //     const existingReward = selectedRewards.find(
        //         (reward) => reward.prizeStructureDetailId === item.prizeStructureDetailId
        //     );
        //     return {
        //         prizeStructureDetailId: item.prizeStructureDetailId,
        //         ticketQuantity: existingReward ? existingReward.ticketQuantity : 0,
        //         prizePrice: item.prizePrice ?? 0,
        //         prizeName: item.prizeName,
        //     };
        // });
        // setSelectedRewards(newSelectedRewards);
        setShowActionSheet(false);
        setValues([]);
    };


    const { control, handleSubmit, getValues, setValue, formState: { errors }, reset } = useForm<ticketTransferExpertiseSchemaType>({
        resolver: zodResolver(ticketTransferExpertiseCreateSchema),
        defaultValues: {
           ticketTypeName: 'Vé số truyền thống',
        },
    });
    const isNullOrWhiteSpace = (str: string | null) => {
        return !str || /^\s*$/.test(str);
    }
    const filterQuantity = (prizeStructureDetailId: string) => {
        return selectedRewards.find(d => d.prizeStructureDetailId === prizeStructureDetailId)?.ticketQuantity;

    }
    type ticketTransferExpertiseSchemaType = z.infer<typeof ticketTransferExpertiseCreateSchema>;
    const [memberAgency, setMemberAgency] = useState<AgencyMemberRes[]>([]);
    const onSubmit = async () => {
        if(isNullOrWhiteSpace(createReq.ticketsNotEligiblePrizeOrderDate)
            || isNullOrWhiteSpace(createReq.ticketTypeId)
            || isNullOrWhiteSpace(createReq.ticketTypePriceId)
            || isNullOrWhiteSpace(createReq.payPrizeDate)
            || isNullOrWhiteSpace(createReq.businessAgencyId))
        {
            alert(t('lottery.pleaseEnterFullRequired'));
            return; 
        }
        // check trường content của detail not null
        const isInvalid = createReq.ticketsNotEligiblePrizeOrderDetails.some(e => isNullOrWhiteSpace(e.content))
        if(isInvalid){
            alert(t('lottery.pleaseEnterFullRequired'));
            return;
        }
        if (action == Actions.New) {
            try {
                const ticketTransferExpertiseOrderCreateReq: TicketsNotEligiblePrizeOrderCreateReq = createReq;
                setIsLoading(true);
                await create(ticketTransferExpertiseOrderCreateReq);
                setIsLoading(false);
                setIsDialogOpen(true);
            } catch (error) {
                if (error) {
                    setError({ title: 'lottery.error', message: error });
                    setIsDialogOpenError(true);
                    setIsLoading(false);
                }
                setIsLoading(false);
            }
        } else if (action == Actions.Edit) {
            try {
                const ticketTransferExpertiseOrderCreateReq: TicketsNotEligiblePrizeOrderUpdateReq = createReq;
                setIsLoading(true);
                await update({ id: ticketTransferExpertiseOrderCreateReq.ticketsNotEligiblePrizeOrderId!, req: ticketTransferExpertiseOrderCreateReq });
                setIsLoading(false);
                setIsDialogOpen(true);
            } catch (error) {
                if (error) {
                    setError({ title: 'lottery.error', message: error });
                    setIsDialogOpenError(true);
                    setIsLoading(false);
                }
                setIsLoading(false);
            }
        }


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
    const calculateChild = (data: TableChildrendData[]) => {
        const totalQuantity = data.reduce((acc, item) => {
            return acc + (item.quantity ?? 0);
        }, 0);
        const totalValue = data.reduce((acc, item) => {
            return acc + (item.prizePrice * (item.quantity ?? 0));
        }, 0);
        setTotalChildQuantity(totalQuantity);
        setTotalChildValue(totalValue);
    }
    const onPressDetail = (childDatas: TableChildrendData[]) => {
        calculateChild(childDatas);
        setChildrendData(childDatas)
        setModalVisible(true);
    }

    useEffect(() => {
        if (isDetailSuccess && res && action == Actions.Edit) {
            reset({
                businessAgencyMemberName: res.businessAgencyMemberName,
                businessAgencyName: res.businessAgencyName,
                deliveryByName: res.deliveryByName,
                description: res.description,
                payPrizeDate: res.payPrizeDate,
                // ticketTypeName: res.ticketTypeName,
                ticketTypePriceName: res.ticketTypePriceName,
                ticketsNotEligiblePrizeOrderId: res.ticketsNotEligiblePrizeOrderId,
                ticketsNotEligiblePrizeOrderDate: res.ticketsNotEligiblePrizeOrderDate,
            });
            createReq.businessAgencyId = res.businessAgencyId;
            createReq.businessAgencyMemberId = res.businessAgencyMemberId;
            createReq.deliveryById = res.deliveryById;
            createReq.ticketsNotEligiblePrizeOrderDetails = res.ticketsNotEligiblePrizeOrderDetails;
            createReq.ticketTypePriceId = res.ticketTypePriceId;
            // createReq.ticketTypeName = res.ticketTypeName;
            createReq.ticketTypePricePrice = res.ticketTypePricePrice;
            createReq.ticketTypePriceName = res.ticketTypePriceName;
            createReq.payPrizeDate = res.payPrizeDate;
            createReq.ticketsNotEligiblePrizeOrderId = res.ticketsNotEligiblePrizeOrderId;
            createReq.ticketsNotEligiblePrizeOrderDate = res.ticketsNotEligiblePrizeOrderDate;
            createReq.statusId = res.statusId;
            createReq.statusName = res.statusName;
            createReq.isUsed = res.isUsed;
            createReq.businessAgencyMemberName = res.businessAgencyMemberName;
            createReq.businessAgencyName = res.businessAgencyName;
            createReq.deliveryByName = res.deliveryByName;
            createReq.description = res.description;
        }
    }, [isDetailSuccess, res]);

    const [isRewardOrderDateCalendar, setRewardOrderDateCalendar] = useState(false);
    const [isPayPrizeDateCalendar, setPayPrizeDateCalendar] = useState(false);
    const [isCalendarStartDateVisible, setCalendarStartDateVisible] = useState(false);
    const [isCalendarEndDateVisible, setCalendarEndDateVisible] = useState(false);

    const showRewardOrderDateCalendar = () => {
        setRewardOrderDateCalendar(true);
    };
    const showPayPrizeDateCalendar = () => {
        setPayPrizeDateCalendar(true);
    };
    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            if (getById) {
                await getById();
            }
        }, 2000);
    }, []);
    const onChooseAgency = () => {
        if (!agencies || !createReq.businessAgencyId) return;
        const selectedAgency = agencies!.find(agency => agency.businessAgencyId === createReq.businessAgencyId);
        if (selectedAgency) {

            setMemberAgency([...selectedAgency.members]);
        }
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
            <VStack className="flex-1">

                <Box>
                    <MobileHeader title={t('lottery.ticketsNotEligiblePrizeOrder')} />
                </Box>
                <CustomSegmentedControl
                    values={[t('lottery.general'), t('lottery.unusualTicketDetail')]}
                    selectedIndex={tabIndex}
                    onChange={setTabIndex}
                />
                {tabIndex == 0 && (
                    <View className="h-full w-full bg-background-0">
                        <VStack className="flex-1">
                            <VStack className="h-full w-full bg-background-0">
                                {isLoading || isPaymentProposalTicketUnusualLoading ? <ActivityIndicator className="items-center" size="small" /> : (isAgencyError) ? <Heading>Vui lòng kiểm tra kết nối</Heading> : (
                                    <ScrollView showsVerticalScrollIndicator={false}
                                        contentContainerStyle={{
                                            paddingBottom: 160,
                                            flexGrow: 1,
                                        }}>
                                        <VStack className="gap-4 p-4 w-full">
                                            <CmFormInput
                                                className="w-full"
                                                name="ticketsNotEligiblePrizeOrderId"
                                                control={control}
                                                placeholder="lottery.autoGenerateCode"
                                                label="lottery.rewardedOrderId"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                isReadOnly={isLoading || action == Actions.Edit}
                                                validationSchema={ticketTransferExpertiseCreateSchema}
                                                onInputChange={function (value: string): void {
                                                    createReq.ticketsNotEligiblePrizeOrderId = value
                                                }}
                                            />
                                            <Pressable onPress={showRewardOrderDateCalendar}>
                                                <CmFormInput
                                                    className="w-full"
                                                    name="ticketsNotEligiblePrizeOrderDate"
                                                    control={control}
                                                    label="lottery.rewardOrderDate"
                                                    handleKeyPress={handleKeyPress}
                                                    errors={errors}
                                                    isReadOnly={true}
                                                    validationSchema={ticketTransferExpertiseCreateSchema}
                                                    isRequired={true}
                                                    handleInPutPress={() => showRewardOrderDateCalendar()}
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
                                                isReadOnly={Actions.Edit == action}
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                validationSchema={ticketTransferExpertiseCreateSchema}
                                                type="select"
                                                isRequired={true}
                                                options={ticketTypes?.map((e) => ({
                                                    label: e.name ?? '',
                                                    value: e.ticketTypePriceId ?? "",
                                                }))}
                                                onInputChange={function (value: string): void {
                                                    createReq.ticketTypePriceId = value;
                                                }}
                                            />
                                            <Pressable onPress={showPayPrizeDateCalendar}>
                                                <CmFormInput
                                                    className="w-full"
                                                    name="payPrizeDate"
                                                    control={control}
                                                    label="lottery.payPrizeDate"
                                                    handleKeyPress={handleKeyPress}
                                                    errors={errors}
                                                    isReadOnly={true}
                                                    validationSchema={ticketTransferExpertiseCreateSchema}
                                                    isRequired={true}
                                                    handleInPutPress={() => showPayPrizeDateCalendar()}
                                                    type="datepicker" />
                                            </Pressable>

                                            <CmFormInput
                                                className="w-full"
                                                name="businessAgencyName"
                                                control={control}
                                                label="lottery.customer"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                validationSchema={ticketTransferExpertiseCreateSchema}
                                                type="select"
                                                isRequired={true}
                                                options={agencies?.map((e) => ({
                                                    label: e.name ?? '',
                                                    value: e.businessAgencyId ?? "",
                                                }))}
                                                onInputChange={function (value: string): void {
                                                    createReq.businessAgencyId = value;
                                                    onChooseAgency();
                                                }}
                                            />
                                            <CmFormInput
                                                className="w-full"
                                                name="businessAgencyMemberName"
                                                control={control}
                                                label="lottery.receiveBy"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                validationSchema={ticketTransferExpertiseCreateSchema}
                                                type="select"
                                                options={memberAgency?.map((e) => ({
                                                    label: e.fullName ?? '',
                                                    value: e.businessAgencyMemberId ?? "",
                                                }))}
                                                onInputChange={function (value: string): void {
                                                    createReq.businessAgencyMemberId = value;
                                                }}
                                            />
                                            <CmFormInput
                                                className="w-full"
                                                name="deliveryByName"
                                                control={control}
                                                label="lottery.deliver"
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
                                                }}
                                            />
                                            <Text className="text-lg text-black font-medium">
                                                {t('lottery.description')}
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
                        </VStack>

                    </View>
                )}
                {tabIndex == 1 && (
                    (isLoading || isPaymentProposalTicketUnusualLoading) ? <ActivityIndicator className="items-center" size="small" /> :
                        <View className="flex-1 w-full bg-background-0">
                            <VStack className="flex-1 border border-border-300 rounded-lg p-4  gap-5 m-3" space="sm">
                                <HStack className="flex justify-between items-center">
                                    <Text
                                        className="text-typography-900 font-bold flex-shrink"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('lottery.unusualTicketDetail')}
                                    </Text>
                                    <HStack className="gap-2">
                                        <Button
                                            onPress={handleActionSheet}
                                            size="md"
                                            variant="solid"
                                        >
                                            {!isLoadingTicketCompare ? <ButtonText>{t('lottery.choosePrize')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                                        </Button>
                                    </HStack>
                                </HStack>
                                <Divider />
                                <ScrollView>
                                <View className="w-full flex flex-1">
                                {
                                    createReq?.ticketsNotEligiblePrizeOrderDetails.map((e, index) => (
                                        <VStack key={index} className=" gap-5 w-full">
                                            <VStack className="flex flex-1 justify-between gap-4 w-full">
                                                <HStack className=" flex-1 w-full items-center gap-3">
                                                    <Pressable onPress={() => {
                                                        const updatedDetails = createReq.ticketsNotEligiblePrizeOrderDetails.filter((item, idx) => idx !== index);
                                                        setCreateReq({
                                                            ...createReq,
                                                            ticketsNotEligiblePrizeOrderDetails: updatedDetails
                                                        });
                                                    }}>
                                                        <Icon as={TrashIcon} className="m-2 w-6 h-6 text-red-500" />

                                                    </Pressable>
                                                    <HStack>
                                                        <VStack className="gap-2 w-full flex-1">
                                                            <Text className="text-md font-medium text-typography-900">
                                                                {t("lottery.prize(d)")}
                                                            </Text>
                                                            <Text className="text-sm">
                                                                {new Intl.NumberFormat('de-DE').format(e?.prizeStructureDetail?.prizePrice ?? 0)}
                                                            </Text>
                                                        </VStack>
                                                        <VStack className="flex flex-1">
                                                            <Text className="text-md font-medium text-typography-900">{t('com.total(VND)')} </Text>
                                                            <Text className="flex-1 text-md font-medium text-typography-900 break-words">
                                                                {new Intl.NumberFormat('de-DE').format((e.ticketQuantity ?? 0) * e?.prizeStructureDetail?.prizePrice)}
                                                            </Text>
                                                        </VStack>
                                                    </HStack>
                                                    
                                                </HStack>
                                                <HStack className="flex-1 items-center gap-3">
                                                    <VStack className="gap-2 flex-1">
                                                        <Text className="text-md font-medium text-typography-900">
                                                            {t("lottery.qtyByAgency")}
                                                        </Text>
                                                        <CmInput className="w-full flex-1" defaultValue={e.ticketQuantity?.toString()} onInputChange={(value) => {
                                                            const updatedDetails = createReq.ticketsNotEligiblePrizeOrderDetails.map((item, idx) => {
                                                                if (idx === index) {
                                                                    return {
                                                                        ...item,
                                                                        ticketQuantity: Number(value),
                                                                        totalAmount: Number(value) * (item.prizeStructureDetail?.prizePrice ?? 0),
                                                                    };
                                                                }
                                                                return item;
                                                            });
                                                            setCreateReq({
                                                                ...createReq,
                                                                ticketsNotEligiblePrizeOrderDetails: updatedDetails,
                                                            });
                                                        }} />
                                                    </VStack>
                                                </HStack>
                                                <HStack className="flex-1 items-center gap-3">
                                                    <VStack className="gap-2 flex-1">
                                                        <Text className="text-md font-medium text-typography-900">
                                                            {t("lottery.ticketContent")}
                                                        </Text>
                                                        <Textarea size="lg" isReadOnly={isLoading}>
                                                            <TextareaInput className='text-black text-xl' defaultValue={e.content ?? ''}
                                                                onChangeText={(value) => {
                                                                    e.content = value;
                                                                }}
                                                            />
                                                        </Textarea>
                                                    </VStack>
                                                </HStack>
                                            </VStack>
                                            <Divider className="my-2" />
                                        </VStack>
                                    ))
                                }
                                </View>
                                </ScrollView>
                            </VStack>
                            <Footer>
                                <HStack className="text-lg p-4 justify-between bg-white border-t border-border-300  ">
                                    <HStack className="gap-2">
                                        <Text className="text-slate-800 font-semibold">
                                            {t('lottery.quantity(ticket)')}:
                                        </Text>
                                        <Text className="text-slate-800 text-base font-semibold">
                                            {new Intl.NumberFormat('de-DE').format(sumColumn('ticketQuantity') ?? 0)}
                                        </Text>
                                    </HStack>
                                    <HStack className="gap-2">
                                        <Text className="text-slate-800 font-semibold">
                                            {t('lottery.intoMoney')}:
                                        </Text>
                                        <Text className="text-slate-800 text-base font-semibold">
                                            {new Intl.NumberFormat('de-DE').format(sumColumn('totalAmount') ?? 0)}
                                        </Text>
                                    </HStack>
                                </HStack>
                            </Footer>
                        </View>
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
            <CalendarPicker visible={isRewardOrderDateCalendar} onClose={function (): void {
                setRewardOrderDateCalendar(false)
            }} onDateSelect={function (date: string): void {
                setValue('ticketsNotEligiblePrizeOrderDate', date)
                createReq.ticketsNotEligiblePrizeOrderDate = date;
                setRewardOrderDateCalendar(false)
            }} />
            <CalendarPicker visible={isPayPrizeDateCalendar} onClose={function (): void {
                setPayPrizeDateCalendar(false)
            }} onDateSelect={function (date: string): void {
                setValue('payPrizeDate', date)
                createReq.payPrizeDate = date;
                setPayPrizeDateCalendar(false)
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
            <Actionsheet isOpen={showActionSheet} onClose={handleClose}>
                <ActionsheetBackdrop />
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
                                                <HStack className="w-screen-80 flex justify-between">
                                                    <Text className="text-base">{e.prizeName || ''}</Text>
                                                    <Text className="text-end text-base text-typography-900">
                                                        {new Intl.NumberFormat('de-DE').format(e.prizePrice ?? 0)}
                                                    </Text>
                                                </HStack>
                                            </HStack>
                                        </Pressable>
                                    </HStack> 
                                    {/* <HStack className="flex-1 gap-2 items-center">
                                    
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
                                    </HStack> */}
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

        </View>
    );
};
export { TicketsNotEligiblePrizeOrderCreateScreen };
