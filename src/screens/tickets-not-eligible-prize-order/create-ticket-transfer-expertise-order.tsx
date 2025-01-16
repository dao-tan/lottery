// import {
//     Text,
//     VStack,
//     ScrollView,
//     Box,
//     Button,
//     ButtonText,
//     Textarea,
//     TextareaInput,
//     Pressable,
//     View,
//     Heading,
//     HStack,
//     Divider,
//     Actionsheet,
//     ActionsheetBackdrop,
//     ActionsheetContent,
//     ActionsheetDragIndicatorWrapper,
//     ActionsheetDragIndicator,
//     Toast,
//     ToastTitle,
//     useToast,
// } from "../../components/ui";

// import { useForm } from "react-hook-form";
// import { z } from "zod";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { useEffect, useState } from "react";
// import React from "react";
// import { ActivityIndicator, Keyboard } from "react-native";
// import { t } from "i18next";
// import MobileHeader from "../../components/ui/header/header";

// import { RouteProp, useNavigation } from "@react-navigation/native";
// import { StackNavigationProp } from "@react-navigation/stack";
// import { useTicketRewardOrder } from "../../hooks/domain/ticket-reward-order/use-ticket-reward-order";
// import CalendarPicker from "../../components/system/calendar/calendar";
// import { useAgency } from "../../hooks/domain/agency/use-agency";
// import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
// import { Actions, RootStackParamList } from "../../navigation/types";
// import { Paths } from "../../navigation/paths";
// import { AgencyMemberRes } from "../../hooks/domain/agency/types";
// import CmFormInput from "../../components/ui/cm-input/cm-form-input";
// import { CmSelectType } from "../../hooks/domain/common-code/types";
// import CurrencyInput from "../../components/system/curency-input/curency-input";
// import { usePaymentOrder } from "../../hooks/domain/paymen-order/use-payment-order";
// import { useCommonCode } from "../../hooks/domain/common-code/use-common-code";
// import { TicketTransferExpertiseOrderCreateReq, TicketTransferExpertiseOrderDetailCreateReq, TicketTransferExpertiseOrderDetailRes, TicketTransferExpertiseOrderDetailUpdateReq, TicketTransferExpertiseOrderUpdateReq } from "@/src/hooks/domain/ticket-transfer-expertise-order/type";
// import { useTicketTransferExpertise } from "@/src/hooks/domain/ticket-transfer-expertise-order/use-ticket-transfer-expertise-order";
// import moment from 'moment'
// import { useTicketType } from "@/src/hooks/domain/ticket-type/use-ticket-type";
// import { useUser } from "@/src/hooks";
// import Refresh from '../../components/ui/error/error';
// import { TicketRewardedWorkOrderDetailTicketRes } from '../../hooks/domain/ticket-transfer-expertise-order/type';
// import { cloneDeep } from "lodash";
// import { RefreshControl } from "react-native-gesture-handler";
// import { Footer } from "@expo/html-elements";
// import SegmentedControl from "@react-native-segmented-control/segmented-control";
// import { usePaymentProposalTicketUnusual } from "../../hooks/domain/payment-proposal-ticket-unusual/usePaymentProposalTicketUnusual";
// interface TableChildrendData {
//     prizeStructureDetailId: string | null;
//     prizePrice: number;
//     quantity: number | null;
// }

// const TicketTransferExpertiseOrderCreateScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketRewardOrderScreen> }) => {
//     const action = route.params.action;
//     const ticketTransferExpertiseCreateSchema = z.object({
//         ticketTransferExpertiseOrderId: z.string(),//MA BANG KE
//         ticketTransferExpertiseOrderDate: z.string().min(1, t("lottery.required"),),//NGAY BANG KE
//         stubsComparedDateStartDate: z.string(),
//         stubsComparedDateEndDate: z.string(),
//         ticketTypeName: z.string(),
//         ticketTypePriceName: z.string(),
//         paymentProposalTicketUnusualId: z.string(),
//         deliveryByName: z.string(),
//         deliveryUnit: z.string(),
//         receivedByName: z.string(),
//         receivedUnit: z.string(),
//         remark: z.string(),
//     });
//     const [createReq, setCreateReq] = useState<TicketTransferExpertiseOrderCreateReq>({
//         ticketTransferExpertiseOrderId: null,
//         ticketTransferExpertiseOrderDate: new Date().toISOString(),
//         paymentProposalTicketUnusualId: null,
//         statusId: 'TICKET_TRANSFER_EXPERTISE_ORDER_STATUS_NEW',
//         ticketTypeId: "ITEM_TYPE_VTT",
//         ticketTypePriceId: null,
//         deliveryById: null,
//         receivedById: null,
//         stubsComparedDateStartDate: moment().weekday(1).startOf('day').toISOString(),
//         stubsComparedDateEndDate: moment().weekday(7).endOf('day').toISOString(),
//         remark: null,
//         requestId: null,
//         isUsed: true,
//         ticketTransferExpertiseOrderDetails: []
//     });

//     const [isLoadingTicketCompare, setIsLoadingTicketCompare] = useState(false);
//     const [isLoading, setIsLoading] = useState(false);
//     const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

//     const [isDialogOpen, setIsDialogOpen] = useState(false);
//     const [isDialogOpenError, setIsDialogOpenError] = useState(false);

//     const { useTicketTypeByIdQuery } = useTicketType();
//     const { data: ticketTypes } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');
//     const { useGetAllPaymentProposalTicketUnusualQuery } = usePaymentProposalTicketUnusual();
//     const { useGetAllUserQuery } = useUser();
//     const { data: users } = useGetAllUserQuery({ activeFlag: 'Y' });
//     const { useCreateTicketTransferExpertiseMutation,
//         useGetDetailsFromTicketRewardedWorkOrderDetailTickets, useUpdateTicketTransferExpertiseMutation, useTicketTransferExpertiseByIdQuery } = useTicketTransferExpertise();
//     const [tabIndex, setTabIndex] = React.useState(0);
//     const { data: paymentProposalTicketUnusual, isSuccess: isPaymentProposalTicketUnusualSuccess, isLoading: isPaymentProposalTicketUnusualLoading, refetch: getAllPaymentProposalTicketUnusual } = useGetAllPaymentProposalTicketUnusualQuery({ isUsed: true });

//     const { data: details, isSuccess: isGetDetailSucess, isLoading: isGetDetailLoading, refetch: getDetail } = useGetDetailsFromTicketRewardedWorkOrderDetailTickets({ ticketTypePriceId: createReq.ticketTypePriceId, startDate: createReq.stubsComparedDateStartDate, endDate: createReq.stubsComparedDateEndDate });
//     const mapDataToTable = (data: TicketTransferExpertiseOrderDetailRes[]) => {
//         const groupedDataMap = data.reduce((acc, item) => {
//             if (!acc[item.ticketPeriodId]) {
//                 acc[item.ticketPeriodId] = {
//                     ticketPeriodId: item.ticketPeriodId,
//                     rewardDate: item.rewardDate,
//                     details: []
//                 };
//             }
//             acc[item.ticketPeriodId].details.push({
//                 prizeStructureDetailId: item.prizeStructureDetailId,
//                 prizePrice: item.prizePrice,
//                 quantity: item.quantity
//             });
//             return acc;
//         }, {} as { [key: string]: { ticketPeriodId: string, rewardDate: string, details: TableChildrendData[] } });
//         setGroupedData(Object.values(groupedDataMap));
//     };
//     const calculateDetail = (data: TicketTransferExpertiseOrderDetailRes[]) => {
//         const totalQuantity = data.reduce((acc, item) => {
//             return acc + (item.quantity ?? 0);
//         }, 0);
//         const totalValue = data.reduce((acc, item) => {
//             return acc + (item.prizePrice * (item.quantity ?? 0));
//         }, 0);
//         settotalDetailQuantity(totalQuantity);
//         settotalDetailValue(totalValue);
//     }
//     const toast = useToast();

//     const getComparedTicketData = async () => {
//         try {
//             if (isNullOrWhiteSpace(createReq.stubsComparedDateEndDate)
//                 || isNullOrWhiteSpace(createReq.stubsComparedDateStartDate)
//                 || isNullOrWhiteSpace(createReq.ticketTypePriceId)) {
//                 toast.show({
//                     placement: "top right",
//                     render: ({ id }) => {
//                         return (
//                             <Toast nativeID={id} action="success">
//                                 <ToastTitle>{t('lottery.pleaseSelectTicketTypePriceAndstubsComparedDate')}</ToastTitle>
//                             </Toast>
//                         );
//                     },
//                 }); return;
//             }
//             setIsLoadingTicketCompare(true);
//             await getDetail();
//             setIsLoadingTicketCompare(false);
//             if (details) {
//                 let dataToMap = details as TicketTransferExpertiseOrderDetailRes[];
//                 mapDataToTable(dataToMap);
//                 calculateDetail(dataToMap);
//             }
//         } catch (error) {
//             setIsLoadingTicketCompare(false);
//             console.error("Error in handleActionSheet:", error);
//         }

//     }
//     const [refreshing, setRefreshing] = React.useState(false);
//     const [groupedData, setGroupedData] = useState<{ ticketPeriodId: string, rewardDate: string, details: TableChildrendData[] }[]>([]);

//     const { mutateAsync: create } = useCreateTicketTransferExpertiseMutation();
//     const { mutateAsync: update } = useUpdateTicketTransferExpertiseMutation();
//     const { data: res, isSuccess: isDetailSuccess, refetch: getById } =
//         action === Actions.Edit ? useTicketTransferExpertiseByIdQuery(route.params.id!) : { data: null, };

//     const { useCommonCodeById } = useCommonCode();
//     const { useGetAllAgencyQuery } = useAgency();
//     const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading, isError: isAgencyError } = useGetAllAgencyQuery({ isUsed: true });
//     const [totalChildQuantity, setTotalChildQuantity] = useState<number>(0);
//     const [totalChildValue, setTotalChildValue] = useState<number>(0);
//     const [childrendDatas, setChildrendData] = useState<TableChildrendData[]>([]);
//     const [modalVisible, setModalVisible] = useState(false);

//     const [totalDetailQuantity, settotalDetailQuantity] = useState<number>(0);
//     const [totalDetailValue, settotalDetailValue] = useState<number>(0);

//     const { control, handleSubmit, getValues, setValue, formState: { errors }, reset } = useForm<ticketTransferExpertiseSchemaType>({
//         resolver: zodResolver(ticketTransferExpertiseCreateSchema),
//         defaultValues: {
//             ticketTransferExpertiseOrderDate: new Date().toISOString(),
//             stubsComparedDateStartDate: moment().weekday(1).startOf('day').toISOString(),
//             stubsComparedDateEndDate: moment().weekday(7).endOf('day').toISOString(),
//             ticketTypeName: 'Vé số truyền thống'
//         },
//     });
//     const isNullOrWhiteSpace = (str: string | null) => {
//         return !str || /^\s*$/.test(str);
//     }

//     type ticketTransferExpertiseSchemaType = z.infer<typeof ticketTransferExpertiseCreateSchema>;
//     const [memberAgency, setMemberAgency] = useState<AgencyMemberRes[]>([]);
//     const onSubmit = async () => {
//         if (isNullOrWhiteSpace(createReq.stubsComparedDateEndDate)
//             || isNullOrWhiteSpace(createReq.stubsComparedDateStartDate)
//             || isNullOrWhiteSpace(createReq.ticketTypePriceId)
//             || isNullOrWhiteSpace(createReq.ticketTransferExpertiseOrderDate)
//             || isNullOrWhiteSpace(createReq.deliveryById)) {
//             alert(t('lottery.pleaseEnterFullRequired'));
//             return;
//         }
//         if (action == Actions.New) {
//             try {
//                 const ticketTransferExpertiseOrderCreateReq: TicketTransferExpertiseOrderCreateReq = cloneDeep(createReq) as TicketTransferExpertiseOrderCreateReq;
//                 if (details) {
//                     const ticketTransferExpertiseOrderDetails: TicketTransferExpertiseOrderDetailCreateReq[] = details.map(e => ({
//                         ticketPeriodId: e.ticketPeriodId!,
//                         rewardDate: e.rewardDate,
//                         prizeStructureDetailId: e.prizeStructureDetailId!,
//                         quantity: e.quantity,
//                         prizePrice: e.prizePrice,
//                         remark: null,
//                         ticketTransferExpertiseOrderId: null
//                     }));
//                     ticketTransferExpertiseOrderCreateReq.ticketTransferExpertiseOrderDetails = ticketTransferExpertiseOrderDetails;
//                 }
//                 setIsLoading(true);
//                 await create(ticketTransferExpertiseOrderCreateReq);
//                 setIsLoading(false);
//                 setIsDialogOpen(true);
//             } catch (error) {
//                 if (error == "message.paymentProposalTicketUnusualExisted") {
//                     console.log(error);
//                     setIsDialogOpenError(true);

//                 }
//                 setIsLoading(false);
//             }
//         } else if (action == Actions.Edit) {
//             try {
//                 const ticketTransferExpertiseOrderUpdateReq: TicketTransferExpertiseOrderUpdateReq = cloneDeep(createReq) as TicketTransferExpertiseOrderUpdateReq
//                 if (details) {
//                     const ticketTransferExpertiseOrderDetails: TicketTransferExpertiseOrderDetailUpdateReq[] = details.map(e => ({
//                         ticketTransferExpertiseOrderDetailId: null,
//                         ticketPeriodId: e.ticketPeriodId!,
//                         rewardDate: e.rewardDate,
//                         prizeStructureDetailId: e.prizeStructureDetailId!,
//                         quantity: e.quantity,
//                         prizePrice: e.prizePrice,
//                         remark: null,
//                         ticketTransferExpertiseOrderId: null
//                     }));
//                     ticketTransferExpertiseOrderUpdateReq.ticketTransferExpertiseOrderDetails = ticketTransferExpertiseOrderDetails;
//                 }
//                 setIsLoading(true);
//                 await update({ id: ticketTransferExpertiseOrderUpdateReq.ticketTransferExpertiseOrderId!, req: ticketTransferExpertiseOrderUpdateReq });
//                 setIsLoading(false);
//                 setIsDialogOpen(true);
//             } catch (error) {
//                 if (error == "message.paymentProposalTicketUnusualExisted") {
//                     console.log(error);
//                     setIsDialogOpenError(true);
//                 }
//                 setIsLoading(false);
//             }
//         }


//     };
//     const handleClose = () => {
//         setIsDialogOpenError(false);
//     }
//     const handleKeyPress = () => {
//         Keyboard.dismiss();
//         handleSubmit(onSubmit)();
//     };
//     const handleCloseDialog = () => {
//         setIsDialogOpen(false);
//         navigation.goBack();
//     }
//     const calculateChild = (data: TableChildrendData[]) => {
//         const totalQuantity = data.reduce((acc, item) => {
//             return acc + (item.quantity ?? 0);
//         }, 0);
//         const totalValue = data.reduce((acc, item) => {
//             return acc + (item.prizePrice * (item.quantity ?? 0));
//         }, 0);
//         setTotalChildQuantity(totalQuantity);
//         setTotalChildValue(totalValue);
//     }
//     const onPressDetail = (childDatas: TableChildrendData[]) => {
//         calculateChild(childDatas);
//         setChildrendData(childDatas)
//         setModalVisible(true);
//     }

//     useEffect(() => {
//         if (isDetailSuccess && res && action == Actions.Edit) {
//             reset({
//                 ticketTransferExpertiseOrderId: res.ticketTransferExpertiseOrderId,
//                 ticketTransferExpertiseOrderDate: res.ticketTransferExpertiseOrderDate,
//                 stubsComparedDateStartDate: res.stubsComparedDateStartDate!,
//                 stubsComparedDateEndDate: res.stubsComparedDateEndDate!,
//                 ticketTypeName: res.ticketTypeName ?? '',
//                 ticketTypePriceName: res.ticketTypePriceName ?? '',
//                 paymentProposalTicketUnusualId: res.paymentProposalTicketUnusualId ?? '',
//                 deliveryByName: res.deliveryByName ?? '',
//                 deliveryUnit: res.deliveryByDepartmentName ?? '',
//                 receivedByName: res.receivedByName ?? '',
//                 receivedUnit: res.receivedByDepartmentName ?? '',
//                 remark: res.remark ?? '',
//             });
//             createReq.ticketTransferExpertiseOrderId = res.ticketTransferExpertiseOrderId
//             createReq.ticketTransferExpertiseOrderDate = res.ticketTransferExpertiseOrderDate
//             createReq.paymentProposalTicketUnusualId = res.paymentProposalTicketUnusualId
//             createReq.statusId = res.statusId
//             createReq.ticketTypeId = res.ticketTypeId
//             createReq.ticketTypePriceId = res.ticketTypePriceId
//             createReq.deliveryById = res.deliveryById
//             createReq.receivedById = res.receivedById
//             createReq.stubsComparedDateStartDate = res.stubsComparedDateStartDate
//             createReq.stubsComparedDateEndDate = res.stubsComparedDateEndDate
//             createReq.remark = res.remark
//             createReq.requestId = res.requestId
//             createReq.isUsed = res.isUsed
//             createReq.ticketTransferExpertiseOrderDetails = res.ticketTransferExpertiseOrderDetails
//             setCreateReq(createReq);
//             mapDataToTable(res.ticketTransferExpertiseOrderDetails);
//             calculateDetail(res.ticketTransferExpertiseOrderDetails);
//         }
//     }, [isDetailSuccess, res]);

//     const [isCalendarVisible, setCalendarVisible] = useState(false);
//     const [isCalendarStartDateVisible, setCalendarStartDateVisible] = useState(false);
//     const [isCalendarEndDateVisible, setCalendarEndDateVisible] = useState(false);

//     const showCalendar = () => {
//         setCalendarVisible(true);
//     };
//     const showCalendarStartDate = () => {
//         setCalendarStartDateVisible(true);
//     };
//     const showCalendarEndDate = () => {
//         setCalendarEndDateVisible(true);
//     };

//     const onRefresh = React.useCallback(() => {
//         setRefreshing(true);
//         setTimeout(async () => {
//             setRefreshing(false);
//             if (getById) {
//                 await getById();
//             }
//         }, 2000);
//     }, []);
//     const onChooseAgency = () => {
//         // if (!agencies || !createReq.businessAgencyId) return;
//         // const selectedAgency = agencies!.find(agency => agency.businessAgencyId === createReq.businessAgencyId);
//         // if (selectedAgency) {

//         //     setMemberAgency([...selectedAgency.members]);
//         // }
//     }

//     const handleChoosePaymentOrder = (id: string) => {
//         // if (!paymentOder) return;
//         // var selectedOrder = paymentOder!.find(agency => agency.paymentOrderId === id);
//         // if (selectedOrder) {
//         //     // createReq.paymentOrderDate = selectedOrder.paymentOrderDate;
//         //     const createReqAmount = selectedOrder.paymentOrderDetails?.find((e) => e.totalIncomeExpenditureId == 'BANK_TRANSFER_REQUEST_ODER')?.amount;
//         //     createReq.totalAmount = createReqAmount ?? null;
//         //     createReq.businessAgencyId = selectedOrder.businessAgencyId ?? '';
//         //     onChooseAgency();
//         //     createReq.businessAgencyMemberId = selectedOrder.businessAgencyMemberId;
//         //     setValue('paymentOrderDate', selectedOrder?.paymentOrderDate ? new Date(selectedOrder!.paymentOrderDate).toLocaleDateString('vi-VN') : '');
//         //     setValue('requestByType', selectedOrder.customerTypeName ?? '');
//         //     setValue('businessAgency', selectedOrder.businessAgencyName ?? '');
//         //     setValue('businessAgencyMember', selectedOrder.businessAgencyMemberName ?? '');

//         // } else {
//         //     createReq.totalAmount = null;
//         //     createReq.businessAgencyId = '';
//         //     createReq.businessAgencyMemberId = null;
//         // }

//     }


//     return (
//         <View className="h-full w-full bg-background-0">
//             <VStack className="flex-1">

//                 <Box className="md:hidden">
//                     <MobileHeader title={t('lottery.ticketTransferExpertiseOrder')} />
//                 </Box>
//                 <SegmentedControl
//                     values={[t('lottery.general'), t('lottery.handoverInformation')]}
//                     selectedIndex={tabIndex}
//                     onChange={(event) => {
//                         setTabIndex(event.nativeEvent.selectedSegmentIndex)
//                     }}
//                     style={{
//                         height: 40,
//                         margin: 10,
//                     }}
//                 />
//                 {tabIndex == 0 && (
//                     <View className="h-full w-full bg-background-0">
//                         <VStack className="flex-1">
//                             <VStack className="h-full w-full bg-background-0">
//                                 {isLoading || isPaymentProposalTicketUnusualLoading ? <ActivityIndicator className="items-center" size="small" /> : (isAgencyError) ? <Heading>Vui lòng kiểm tra kết nối</Heading> : (
//                                     <ScrollView showsVerticalScrollIndicator={false}
//                                         contentContainerStyle={{
//                                             paddingBottom: 160,
//                                             flexGrow: 1,
//                                         }}>
//                                         <VStack className="gap-4 p-4 w-full">
//                                             <CmFormInput
//                                                 className="w-full"
//                                                 name="ticketTransferExpertiseOrderId"
//                                                 control={control}
//                                                 placeholder="lottery.autoGenerateCode"
//                                                 label="lottery.votes"
//                                                 handleKeyPress={handleKeyPress}
//                                                 errors={errors}
//                                                 isReadOnly={isLoading || action == Actions.Edit}
//                                                 validationSchema={ticketTransferExpertiseCreateSchema}
//                                                 onInputChange={function (value: string): void {
//                                                     createReq.ticketTransferExpertiseOrderId = value
//                                                 }}
//                                             />
//                                             <Pressable onPress={showCalendar}>
//                                                 <CmFormInput
//                                                     className="w-full"
//                                                     name="ticketTransferExpertiseOrderDate"
//                                                     control={control}
//                                                     label="lottery.handoverDate"
//                                                     handleKeyPress={handleKeyPress}
//                                                     errors={errors}
//                                                     isReadOnly={true}
//                                                     validationSchema={ticketTransferExpertiseCreateSchema}
//                                                     isRequired={true}
//                                                     handleInPutPress={() => showCalendar()}
//                                                     type="datepicker" />
//                                             </Pressable>
//                                             <Pressable onPress={showCalendarStartDate}>
//                                                 <CmFormInput
//                                                     className="w-full"
//                                                     name="stubsComparedDateStartDate"
//                                                     control={control}
//                                                     label="lottery.comparisonDate"
//                                                     handleKeyPress={handleKeyPress}
//                                                     errors={errors}
//                                                     isReadOnly={true}
//                                                     validationSchema={ticketTransferExpertiseCreateSchema}
//                                                     isRequired={true}
//                                                     handleInPutPress={() => showCalendarStartDate()}
//                                                     type="datepicker" />
//                                             </Pressable>
//                                             <Pressable onPress={showCalendarEndDate}>
//                                                 <CmFormInput
//                                                     className="w-full"
//                                                     name="stubsComparedDateEndDate"
//                                                     control={control}
//                                                     label="lottery.comparisonDate"
//                                                     handleKeyPress={handleKeyPress}
//                                                     errors={errors}
//                                                     isReadOnly={true}
//                                                     validationSchema={ticketTransferExpertiseCreateSchema}
//                                                     isRequired={true}
//                                                     handleInPutPress={() => showCalendarEndDate()}
//                                                     type="datepicker" />
//                                             </Pressable>

//                                             <CmFormInput
//                                                 className="w-full ios:pb-20 android:pb-10"
//                                                 name="ticketTypeName"
//                                                 control={control}
//                                                 label="lottery.ticketType"
//                                                 type="text"
//                                                 isReadOnly={true}
//                                                 validationSchema={ticketTransferExpertiseCreateSchema}
//                                                 errors={errors}
//                                             />
//                                             <CmFormInput
//                                                 className="w-full"
//                                                 name="ticketTypePriceName"
//                                                 control={control}
//                                                 label="lottery.faceValue"
//                                                 isReadOnly={Actions.Edit == action}
//                                                 handleKeyPress={handleKeyPress}
//                                                 errors={errors}
//                                                 validationSchema={ticketTransferExpertiseCreateSchema}
//                                                 type="select"
//                                                 isRequired={true}
//                                                 options={ticketTypes?.map((e) => ({
//                                                     label: e.name ?? '',
//                                                     value: e.ticketTypePriceId ?? "",
//                                                 }))}
//                                                 onInputChange={function (value: string): void {
//                                                     createReq.ticketTypePriceId = value;
//                                                     createReq.ticketTransferExpertiseOrderDetails = [];
//                                                     mapDataToTable([])
//                                                 }}
//                                             />
//                                             <CmFormInput
//                                                 className="w-full"
//                                                 name="paymentProposalTicketUnusualId"
//                                                 control={control}
//                                                 label="lottery.winningTicketHasUnusualElement"
//                                                 handleKeyPress={handleKeyPress}
//                                                 errors={errors}
//                                                 validationSchema={ticketTransferExpertiseCreateSchema}
//                                                 type="select"
//                                                 isRequired={true}
//                                                 options={paymentProposalTicketUnusual?.map((e) => ({
//                                                     label: e.paymentProposalTicketUnusualId ?? '',
//                                                     value: e.paymentProposalTicketUnusualId ?? "",
//                                                 }))}
//                                                 onInputChange={function (value: string): void {
//                                                     createReq.paymentProposalTicketUnusualId = value;
//                                                 }}
//                                             />

//                                             <CmFormInput
//                                                 className="w-full"
//                                                 name="deliveryByName"
//                                                 control={control}
//                                                 label="lottery.deliver"
//                                                 isRequired={true}
//                                                 handleKeyPress={handleKeyPress}
//                                                 errors={errors}
//                                                 validationSchema={ticketTransferExpertiseCreateSchema}
//                                                 type="select"
//                                                 options={users?.map((e) => ({
//                                                     label: e.fullName ?? '',
//                                                     value: e.id ?? "",
//                                                 }))}
//                                                 onInputChange={function (value: string): void {
//                                                     createReq.deliveryById = value;
//                                                     setValue('deliveryUnit', users?.find((e) => e.id == value)?.departmentName ?? '');
//                                                 }}
//                                             />
//                                             <CmFormInput
//                                                 className="w-full ios:pb-20 android:pb-10"
//                                                 name="deliveryUnit"
//                                                 control={control}
//                                                 label="lottery.deliveryUnit"
//                                                 type="text"
//                                                 isReadOnly={true}
//                                                 validationSchema={ticketTransferExpertiseCreateSchema}
//                                                 errors={errors}
//                                             />
//                                             <CmFormInput
//                                                 className="w-full"
//                                                 name="receivedByName"
//                                                 control={control}
//                                                 label="lottery.receiveBy"
//                                                 handleKeyPress={handleKeyPress}
//                                                 errors={errors}
//                                                 validationSchema={ticketTransferExpertiseCreateSchema}
//                                                 type="select"
//                                                 options={users?.map((e) => ({
//                                                     label: e.fullName ?? '',
//                                                     value: e.id ?? "",
//                                                 }))}
//                                                 onInputChange={function (value: string): void {
//                                                     createReq.receivedById = value;
//                                                     setValue('receivedUnit', users?.find((e) => e.id == value)?.departmentName ?? '');
//                                                 }}
//                                             />
//                                             <CmFormInput
//                                                 className="w-full ios:pb-20 android:pb-10"
//                                                 name="receivedUnit"
//                                                 control={control}
//                                                 label="lottery.receivedByUnit"
//                                                 type="text"
//                                                 isReadOnly={true}
//                                                 validationSchema={ticketTransferExpertiseCreateSchema}
//                                                 errors={errors}
//                                             />
//                                             <Text className="text-lg text-black font-medium">
//                                                 {t('lottery.note')}
//                                             </Text>
//                                             <Textarea size="lg" isReadOnly={isLoading}>
//                                                 <TextareaInput className='text-black text-xl' defaultValue={createReq.remark ?? ''}
//                                                     onChangeText={(value) => {
//                                                         createReq.remark = value;
//                                                     }}
//                                                 />
//                                             </Textarea>
//                                         </VStack>
//                                     </ScrollView>
//                                 )}
//                             </VStack>
//                         </VStack>

//                     </View>
//                 )}
//                 {tabIndex == 1 && (
//                     (isLoading || isPaymentProposalTicketUnusualLoading) ? <ActivityIndicator className="items-center" size="small" /> :
//                         <View className="h-[71vh] w-full bg-background-0">
//                             <VStack className="border border-border-300 rounded-lg p-4  gap-5 m-3" space="sm">
//                                 <HStack className="flex justify-between items-center">
//                                     <Text
//                                         className="text-typography-900 font-bold flex-shrink"
//                                         numberOfLines={2} // Limit to 2 lines
//                                         ellipsizeMode="tail" // Add "..." at the end if truncated
//                                     >
//                                         {t('lottery.handoverInformation')}
//                                     </Text>
//                                     <HStack className="gap-2">
//                                         <Button
//                                             onPress={getComparedTicketData}
//                                             size="md"
//                                             variant="solid"
//                                         >
//                                             {!isLoadingTicketCompare ? <ButtonText>{t('lottery.getComparedTicketData')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
//                                         </Button>
//                                     </HStack>
//                                 </HStack>
//                                 <Divider />
//                                 {
//                                     <View className="h-full pt-3">
//                                         <ScrollView className="h-full"
//                                             refreshControl={
//                                                 <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
//                                             }>
//                                             <VStack className="my-4 gap-5 px-4">
//                                                 {Array.isArray(groupedData) && groupedData.length > 0 ? (
//                                                     groupedData.map((item, index) => {
//                                                         return (
//                                                             <Pressable key={index} onPress={() => onPressDetail(item.details)}>
//                                                                 <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
//                                                                     <Text
//                                                                         className="text-typography-900 text-base font-medium"
//                                                                         numberOfLines={2} // Limit to 2 lines
//                                                                         ellipsizeMode="tail" // Add "..." at the end if truncated
//                                                                     >
//                                                                         {t('lottery.ticketPeriod')}:  #{item.ticketPeriodId}
//                                                                     </Text>
//                                                                     <HStack space="sm" reversed={false} >
//                                                                         <Text
//                                                                             className="text-typography-900 text-base font-medium"
//                                                                         >{t('lottery.rewardDate')}: </Text>
//                                                                         <Text>{new Date(item.rewardDate).toLocaleDateString('vi-VN')}</Text>
//                                                                     </HStack>
//                                                                 </VStack>
//                                                             </Pressable>
//                                                         );
//                                                     })
//                                                 ) : null}
//                                             </VStack>

//                                             <Actionsheet
//                                                 isOpen={modalVisible}
//                                                 onClose={() => setModalVisible(false)}
//                                                 className="flex justify-end"
//                                             >
//                                                 <ActionsheetBackdrop></ActionsheetBackdrop>
//                                                 <ActionsheetContent >
//                                                     <ActionsheetDragIndicatorWrapper>
//                                                         <ActionsheetDragIndicator />
//                                                     </ActionsheetDragIndicatorWrapper>
//                                                     <View className="bg-white  p-5 rounded-lg w-full h-[80vh]">
//                                                         <ScrollView>
//                                                             <VStack className="my-4 gap-5 px-4">
//                                                                 {Array.isArray(childrendDatas) && childrendDatas.length > 0 ? (
//                                                                     childrendDatas.map((item, index) => {
//                                                                         return (
//                                                                             <Pressable key={index}>
//                                                                                 <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
//                                                                                     <Text
//                                                                                         className="text-typography-900 text-base font-medium"
//                                                                                         numberOfLines={2} // Limit to 2 lines
//                                                                                         ellipsizeMode="tail" // Add "..." at the end if truncated
//                                                                                     >
//                                                                                         {t('lottery.winningPrize')}:  {new Intl.NumberFormat('de-DE').format(item.prizePrice)}
//                                                                                     </Text>
//                                                                                     <HStack space="sm" reversed={false} >
//                                                                                         <Text
//                                                                                             className="text-typography-900 text-base font-medium"
//                                                                                         >{t('lottery.qtyByAgency')}: </Text>
//                                                                                         <Text>{item.quantity}</Text>
//                                                                                     </HStack>
//                                                                                 </VStack>
//                                                                             </Pressable>
//                                                                         );
//                                                                     })
//                                                                 ) : null}
//                                                             </VStack>
//                                                         </ScrollView>
//                                                         <HStack className="text-lg my-2 p-4 justify-between bg-white border-t border-b border-border-300 fixed bottom-0 left-0 right-0">
//                                                             <HStack className="gap-2">
//                                                                 <Text className="text-slate-800 font-semibold">
//                                                                     {t('lottery.quantity(ticket)')}:
//                                                                 </Text>
//                                                                 <Text className="text-slate-800 text-base font-semibold">
//                                                                     {new Intl.NumberFormat('de-DE').format(totalChildQuantity ?? 0)}
//                                                                 </Text>
//                                                             </HStack>
//                                                             <HStack className="gap-2">
//                                                                 <Text className="text-slate-800 font-semibold">
//                                                                     {t('lottery.intoMoney')}:
//                                                                 </Text>
//                                                                 <Text className="text-slate-800 text-base font-semibold">
//                                                                     {new Intl.NumberFormat('de-DE').format(totalChildValue ?? 0)}
//                                                                 </Text>
//                                                             </HStack>
//                                                         </HStack>
//                                                         <Button onPress={() => setModalVisible(false)}>
//                                                             <Text className="text-white">Close</Text>
//                                                         </Button>
//                                                     </View>

//                                                 </ActionsheetContent>
//                                             </Actionsheet>
//                                         </ScrollView>
//                                     </View>
//                                 }
//                             </VStack>
//                             <Footer>
//                                 <HStack className="text-lg p-4 justify-between bg-white border-t border-b border-border-300 fixed bottom-0 left-0 right-0">
//                                     <HStack className="gap-2">
//                                         <Text className="text-slate-800 font-semibold">
//                                             {t('lottery.quantity(ticket)')}:
//                                         </Text>
//                                         <Text className="text-slate-800 text-base font-semibold">
//                                             {new Intl.NumberFormat('de-DE').format(totalDetailQuantity ?? 0)}
//                                         </Text>
//                                     </HStack>
//                                     <HStack className="gap-2">
//                                         <Text className="text-slate-800 font-semibold">
//                                             {t('lottery.intoMoney')}:
//                                         </Text>
//                                         <Text className="text-slate-800 text-base font-semibold">
//                                             {new Intl.NumberFormat('de-DE').format(totalDetailValue ?? 0)}
//                                         </Text>
//                                     </HStack>
//                                 </HStack>
//                             </Footer>
//                         </View>
//                 )}
//             </VStack>
//             <Footer className="pt-2 bg-white border-t border-border-300">
//                 <Button
//                     className="m-3  bg-primary"
//                     size="md"
//                     variant="solid"
//                     onPress={onSubmit}
//                     disabled={isLoading}
//                 >
//                     {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
//                 </Button>
//             </Footer>
//             <CalendarPicker visible={isCalendarVisible} onClose={function (): void {
//                 setCalendarVisible(false)
//             }} onDateSelect={function (date: string): void {
//                 setValue('ticketTransferExpertiseOrderDate', date)
//                 createReq.ticketTransferExpertiseOrderDate = date;
//                 setCalendarVisible(false)
//                 // setParams((prev) => ({ ...prev, startDate: date }));
//             }} />
//             <CalendarPicker visible={isCalendarStartDateVisible} onClose={function (): void {
//                 setCalendarStartDateVisible(false)
//             }} onDateSelect={function (date: string): void {
//                 setValue('stubsComparedDateStartDate', date)
//                 createReq.stubsComparedDateStartDate = date;
//                 createReq.ticketTransferExpertiseOrderDetails = [];
//                 mapDataToTable([])
//                 setCalendarStartDateVisible(false)
//                 // setParams((prev) => ({ ...prev, startDate: date }));
//             }} />
//             <CalendarPicker visible={isCalendarEndDateVisible} onClose={function (): void {
//                 setCalendarEndDateVisible(false)
//             }} onDateSelect={function (date: string): void {
//                 setValue('stubsComparedDateEndDate', date)
//                 createReq.stubsComparedDateEndDate = date;
//                 createReq.ticketTransferExpertiseOrderDetails = [];
//                 mapDataToTable([])
//                 setCalendarEndDateVisible(false)
//                 // setParams((prev) => ({ ...prev, startDate: date }));
//             }} />
//             <CustomAlertDialog
//                 isOpen={isDialogOpen}
//                 onClose={handleCloseDialog}
//                 title={t('lottery.savedSuccessfully')}
//                 description={t('lottery.dataSuccessfully')}
//                 cancelText={t('lottery.close')}
//                 onCancel={() => handleClose}
//             />
//             <CustomAlertDialog
//                 isOpen={isDialogOpenError}
//                 onClose={handleClose}
//                 title={t('lottery.idExit')}
//                 description={t('lottery.ticketRewardedOrderIdAlreadyInSystem')}
//                 cancelText={t('lottery.close')}
//                 onCancel={() => handleClose}
//             />

//         </View>
//     );
// };
// export { TicketTransferExpertiseOrderCreateScreen };
