// import React, { Fragment, useState } from 'react';
// import { RouteProp, useNavigation } from "@react-navigation/native";
// import { Actions, RootStackParamList } from "@/src/navigation/types";
// import { Paths } from "@/src/navigation/paths";
// import { undefined, z } from "zod";
// import { t } from "i18next";
// import { useUser } from "@/src/hooks";
// import { StackNavigationProp } from "@react-navigation/stack";
// import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
// import {
//     TicketReturnCounting1stOrderCreateReq,
//     TicketReturnCounting1stOrderUpdateReq
// } from "@/src/hooks/domain/ticket-return-counting-1st-order/types";
// import {
//     Box,
//     Button,
//     ButtonText, Divider,
//     FormControl,
//     FormControlLabel,
//     FormControlLabelText,
//     HStack, Icon,
//     Input,
//     InputField, Pressable,
//     ScrollView,
//     Text,
//     Textarea,
//     TextareaInput,
//     View,
//     VStack
// } from "@common-ui";
// import MobileHeader from "@/src/components/ui/header/header";
// import { ActivityIndicator, Keyboard, RefreshControl } from "react-native";
// import Refresh from "@/src/components/ui/error/error";
// import CmFormInput from "@/src/components/ui/cm-input/cm-form-input";
// import CustomAlertDialog from "@/src/components/ui/custom_dialog/custom_dialog";
// import { useAgency } from "@/src/hooks/domain/agency/use-agency";
// import { useFieldArray, useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { useCommonCode } from "@/src/hooks/domain/common-code/use-common-code";
// import { usePrizeStructure } from "@/src/hooks/domain/prize-structure/use-prize-structure";
// import { useTicketType } from "@/src/hooks/domain/ticket-type/use-ticket-type";
// import moment from "moment";
// import CalendarPicker from "@/src/components/system/calendar/calendar";
// import { CirclePlus, PrinterIcon } from "lucide-react-native";

// const CreateReturnCountingTicketResult = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketReturnCounting2stOrderScreen> }) => {

//     // @ ------------------ Props ------------------ @ //
//     const action = route.params.action;
//     // @ ------------------ Props ------------------ @ //

//     // @ ------------------ States ------------------ @ //
//     const [refreshing, setRefreshing] = useState<boolean>(false);
//     const [showActionSheet, setShowActionSheet] = useState<boolean>(false);
//     const [isLoading, setIsLoading] = useState<boolean>(false);
//     const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
//     const [isDialogOpenError, setIsDialogOpenError] = useState<boolean>(false);
//     const [isCalendarVisible, setCalendarVisible] = useState(false);
//     // @ ------------------ States ------------------ @ //


//     // @ ------------------ Variables (No need to use state) ------------------ @ //
//     // @ ------------------ Variables (No need to use state) ------------------ @ //


//     // @ ------------------ Schemas ------------------ @ //
//     const schema = z.object({
//         ticketReturnCounting1stOrderId: z.string().trim().optional(),
//         ticketReturnCounting1stOrderDate: z.string(), // ISO 8601,
//         statusId: z.string(),
//         zoneId: z.string(),
//         ticketTypeId: z.string().optional(),
//         ticketTypePriceId: z.string().optional(),
//         ticketPeriodId: z.string(),
//         rewardDate: z.string().optional(),
//         remark: z.string().optional(),
//         isUsed: z.boolean().optional(),
//         requestId: z.string().optional(),
//         ticketReturnCounting1stOrderDetails: z.array(
//             z.object({
//                 ticketReturnCounting1stOrderDetailId: z.string().optional(),
//                 ticketReturnCounting1stOrderId: z.string().optional(),
//                 ticketReturnOrderId: z.string(),
//                 quantity: z.number().optional(),
//             })
//         ).optional(),
//         ticketReturnCounting1stOrderIsBoardOfSupervisorMembers: z.array(
//             z.object({
//                 ticketReturnCounting1stOrderMemberId: z.string().optional(),
//                 ticketReturnCounting1stOrderId: z.string().optional(),
//                 fullName: z.string().optional(),
//                 jobTitle: z.string().optional(),
//                 userId: z.string(),
//                 isBoardOfSupervisor: z.boolean(),
//             })
//         ).optional(),
//         ticketReturnCounting1stOrderMembers: z.array(
//             z.object({
//                 ticketReturnCounting1stOrderMemberId: z.string().optional(),
//                 ticketReturnCounting1stOrderId: z.string().optional(),
//                 fullName: z.string().optional(),
//                 jobTitle: z.string().optional(),
//                 userId: z.string(),
//                 isBoardOfSupervisor: z.boolean(),
//             })
//         ).optional(),
//     });

//     type SchemaType = z.infer<typeof schema>;
//     // @ ------------------ Schemas ------------------ @ //



//     // @ ------------------ Hooks ------------------ @ //
//     const navigation = useNavigation<StackNavigationProp<RootStackParamList>>(); // use navigation

//     const { control, handleSubmit, setValue, formState: { errors, isValid }, reset, getValues, getFieldState, register } = useForm<SchemaType>({
//         resolver: zodResolver(schema),
//         defaultValues: {
//             ticketTypeId: 'ITEM_TYPE_VTT',
//             statusId: 'TICKET_RETURN_COUNTING_1ST_STATUS_NEW',
//             isUsed: true,
//             ticketReturnCounting1stOrderIsBoardOfSupervisorMembers: [],
//             ticketReturnCounting1stOrderMembers: [],
//             ticketReturnCounting1stOrderDetails: []
//         },
//     }); // use form
//     const {
//         fields: supervisorMembersFields,
//         append: appendSupervisorMember,
//         prepend: prependSupervisorMember,
//         remove: removeSupervisorMember
//     } = useFieldArray({
//         control, // control props comes from useForm (optional: if you are using FormProvider)
//         name: "ticketReturnCounting1stOrderIsBoardOfSupervisorMembers", // unique name for your Field Array
//     });

//     const {
//         fields: membersFields,
//         append: appendMember,
//         prepend: prependMember,
//         remove: removeMember
//     } = useFieldArray({
//         control, // control props comes from useForm (optional: if you are using FormProvider)
//         name: "ticketReturnCounting1stOrderMembers", // unique name for your Field Array
//     });


//     // @ ------------------ Hooks ------------------ @ //


//     // @ ------------------ Queries & Mutations ------------------ @ //

//     const { useGetAllUserQuery } = useUser(); // use users
//     const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: userError, refetch: getAllUser } = useGetAllUserQuery(); // use query to retrieve users

//     const { userGetAllTicketPeriod } = useTicketPeriod(); // use ticket period
//     const { data: ticketPeriods, isLoading: isTicketPeriodLoading, isError: isTicketPeriodError, isSuccess: getTicket, refetch } = userGetAllTicketPeriod(); // use query to retrieve ticket periods

//     const { useCommonCodeById } = useCommonCode(); // use common code
//     const { data: zones, refetch: getZone } = useCommonCodeById('ZONE');

//     const { useTicketTypeByIdQuery, useGetAllTicketTypeQuery } = useTicketType()
//     const { data: listOfItemTypeVtt } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');
//     const { data: ticketTypes } = useGetAllTicketTypeQuery();

//     // @ ------------------ Queries & Mutations ------------------ @ //


//     // @ ------------------ Functions & Callback functions ------------------ @ //
//     const onRefresh = () => {
//         refetch();
//         getAllUser();
//     }

//     const handleClose = () => {
//         setShowActionSheet(false);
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

//     const showCalendar = () => {
//         setCalendarVisible(true);
//     };


//     const onSubmit = async () => {
//         // const payload = {...getValues()}

//         // if (!ticketReturnOrderCreateReq.businessAgencyMemberName || !ticketReturnOrderCreateReq.businessAgencyId || !ticketReturnOrderCreateReq.ticketPeriodId || !ticketReturnOrderCreateReq.ticketReturnOrderDate || !ticketReturnOrderCreateReq.quantity) { alert(t('lottery.pleaseEnterFullRequired')); return; }
//         // if (action == Actions.New) {
//         //     setIsLoading(true);
//         //     try {
//         //         await createTicketReturnOrderAsync({ body: ticketReturnOrderCreateReq })
//         //         setIsLoading(false);
//         //         setIsDialogOpen(true);
//         //         reset();
//         //     } catch (error) {
//         //         if (error == "error.ticketReturnOrderIdExist") {
//         //             setIsDialogOpenError(true);
//         //             console.log(error);
//         //         }
//         //         setIsLoading(false);
//         //     }
//         // }
//         // if (action == Actions.Edit) {
//         //     setIsLoading(true);
//         //     ticketReturnOrderUpdateReq = ticketReturnOrderCreateReq as CompanyTicketReturnOrderUpdateReq;
//         //     if (!ticketReturnOrderUpdateReq.ticketReturnOrderId) { alert(t('Mã không tồn tại')); return; }
//         //     try {
//         //         console.log('update', ticketReturnOrderUpdateReq);
//         //         await updateTicketReturnOrderAsync({ id: ticketReturnOrderUpdateReq.ticketReturnOrderId!, body: ticketReturnOrderUpdateReq })
//         //         setIsLoading(false);
//         //         setIsDialogOpen(true);
//         //         //refetch();
//         //     } catch (error) {
//         //         console.error('Error updating order:', error);
//         //         setIsLoading(false);
//         //
//         //     }
//         // }

//     };

//     const onAddSuperiorMember = () => {
//         appendSupervisorMember({
//             ticketReturnCounting1stOrderMemberId: null,
//             ticketReturnCounting1stOrderId: null,
//             fullName: null,
//             jobTitle: null,
//             userId: null,
//             isBoardOfSupervisor: true
//         })
//     }

//     const onRemoveSuperiorMember = (id: string) => {
//         const indexOf = supervisorMembersFields.findIndex(t => t.id === id);

//         if (indexOf !== -1) {
//             removeSupervisorMember(indexOf);
//         }
//     }


//     const onAddMember = () => {
//         appendMember({
//             ticketReturnCounting1stOrderMemberId: null,
//             ticketReturnCounting1stOrderId: null,
//             fullName: null,
//             jobTitle: null,
//             userId: null,
//             isBoardOfSupervisor: false
//         })
//     }

//     const onRemoveMember = (id: string) => {
//         const indexOf = membersFields.findIndex(t => t.id === id);

//         if (indexOf !== -1) {
//             removeMember(indexOf);
//         }
//     }
//     // @ ------------------ Functions & Callback functions ------------------ @ //




//     return (
//         <>
//             <View className="h-full w-full bg-background-0">
//                 <Box className="md:hidden">
//                     <MobileHeader title={t('lottery.ticketReturnCounting1stOrder')} />
//                 </Box>
//                 <VStack className="bg-background-0 flex-1">
//                     {isUserLoading || isTicketPeriodLoading ? <ActivityIndicator className="items-center" size="small" /> : (isTicketPeriodError || userError) ? <Refresh onPress={refetch} /> : (
//                         <ScrollView showsVerticalScrollIndicator={false}
//                             refreshControl={
//                                 <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
//                             }
//                             contentContainerStyle={{
//                                 paddingBottom: 160,
//                                 flexGrow: 1,
//                             }}>

//                             <VStack
//                                 className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3"
//                                 space="sm">
//                                 <HStack className="justify-between">
//                                     <Text className="text-slate-800 font-semibold text-lg"
//                                     >
//                                         {t('lottery.general')}
//                                     </Text>
//                                 </HStack>

//                                 <CmFormInput
//                                     className="w-full"
//                                     name="ticketReturnCounting1stOrderId"
//                                     control={control}
//                                     placeholder="lottery.autoGenerateCode"
//                                     label="lottery.recordCode"
//                                     handleKeyPress={handleKeyPress}
//                                     errors={errors}
//                                     isReadOnly={isLoading || action == Actions.Edit}
//                                     validationSchema={schema}
//                                     onInputChange={function (value: string): void {
//                                         // ticketReturnOrderCreateReq.ticketReturnOrderId = value.trim();
//                                     }}
//                                 />
//                                 <Pressable onPress={showCalendar}>
//                                     <CmFormInput
//                                         className="w-full"
//                                         name="ticketReturnCounting1stOrderDate"
//                                         control={control}
//                                         label="lottery.recordDate"
//                                         handleKeyPress={handleKeyPress}
//                                         errors={errors}
//                                         isReadOnly={true}
//                                         validationSchema={schema}
//                                         isRequired={true}
//                                         handleInPutPress={() => { }}
//                                         type="datepicker" />
//                                 </Pressable>

//                                 <HStack className="gap-5">
//                                     <CmFormInput
//                                         name="zoneId"
//                                         isReadOnly={isLoading}
//                                         className="flex-1 ios:pb-20 android:pb-10"
//                                         control={control}
//                                         label="lottery.region"
//                                         type="select"
//                                         isRequired={true}
//                                         onInputChange={function (value: string): void {
//                                         }}
//                                         validationSchema={schema}
//                                         options={zones?.map((e) => ({
//                                             label: t(e.name) ?? "",
//                                             value: e.id ?? "",
//                                         }))}
//                                         errors={errors}
//                                     />
//                                 </HStack>
//                                 <HStack className="gap-5">
//                                     <CmFormInput
//                                         name="ticketTypeId"
//                                         className="flex-1"
//                                         control={control}
//                                         label="lottery.ticketType"
//                                         type="select"
//                                         handleKeyPress={handleKeyPress}
//                                         errors={errors}
//                                         isReadOnly={true}
//                                         validationSchema={schema}
//                                         onInputChange={function (value: string): void {
//                                         }}
//                                     />

//                                     <CmFormInput
//                                         name="ticketTypePriceId"
//                                         className="flex-1"
//                                         isRequired={true}
//                                         control={control}
//                                         label="lottery.faceValue"
//                                         type="select"
//                                         handleKeyPress={handleKeyPress}
//                                         errors={errors}
//                                         options={listOfItemTypeVtt?.map(val => ({
//                                             value: val.ticketTypePriceId,
//                                             label: t(val.name)
//                                         }))}
//                                         validationSchema={schema}
//                                         onInputChange={function (value: string): void {
//                                         }}
//                                     />
//                                 </HStack>

//                                 <HStack className="gap-5">
//                                     <CmFormInput
//                                         name="ticketPeriodId"
//                                         isReadOnly={isLoading}
//                                         className="flex-1 ios:pb-20 android:pb-10"
//                                         control={control}

//                                         label="lottery.ticketPeriod"
//                                         type="select"
//                                         isRequired={true}
//                                         onInputChange={function (value: string): void {
//                                             const ticketPeriod = ticketPeriods?.find(t => t.ticketPeriodId === value);
//                                             const rewardDate = !!ticketPeriod ? moment(ticketPeriod.rewardDate).format('DD/MM/yyyy') : null
//                                             setValue('rewardDate', rewardDate);
//                                         }}
//                                         validationSchema={schema}
//                                         options={ticketPeriods?.map((e) => ({
//                                             label: e.ticketPeriodId ?? '',
//                                             value: e.ticketPeriodId ?? "",
//                                         }))}
//                                         errors={errors}
//                                     />
//                                     <CmFormInput
//                                         name="rewardDate"
//                                         className="flex-1"
//                                         control={control}
//                                         label="lottery.rewardDate"
//                                         handleKeyPress={handleKeyPress}
//                                         errors={errors}
//                                         isReadOnly={true}
//                                         validationSchema={schema}
//                                         onInputChange={function (value: string): void {
//                                         }}
//                                     />
//                                 </HStack>

//                                 <CmFormInput
//                                     className="flex-1"
//                                     name="remark"
//                                     control={control}
//                                     isReadOnly={isLoading}
//                                     label="lottery.note"
//                                     type="textarea"
//                                     onInputChange={function (value: string): void {
//                                     }}
//                                     validationSchema={schema}
//                                     options={users?.map((e) => ({
//                                         label: e.fullName ?? "",
//                                         value: e.id ?? "",
//                                     }))}
//                                     errors={errors}
//                                 />
//                             </VStack>


//                             <VStack
//                                 className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3"
//                                 space="sm">
//                                 <HStack className="justify-between items-center">
//                                     <Text className="text-slate-800 font-semibold text-lg"
//                                     >
//                                         {t('lottery.supervisorCouncil')}
//                                     </Text>

//                                     <Pressable disabled={isLoading} onPress={() => onAddSuperiorMember()}>
//                                         {isLoading ? (
//                                             <ActivityIndicator className="items-center"
//                                                 size="small" />
//                                         ) : (
//                                             <Icon as={CirclePlus} size="xl" />
//                                         )}
//                                     </Pressable>
//                                 </HStack>

//                                 {supervisorMembersFields?.map((field, index) => (
//                                     <Fragment key={field.id}>
//                                         <Fragment>
//                                             <CmFormInput
//                                                 {...register(`ticketReturnCounting1stOrderIsBoardOfSupervisorMembers.${index}.userId` as const)}
//                                                 className="flex-1"
//                                                 control={control}
//                                                 label="Ông/Bà"
//                                                 type="select"
//                                                 handleKeyPress={handleKeyPress}
//                                                 errors={errors}
//                                                 isReadOnly={false}
//                                                 isRequired={true}
//                                                 validationSchema={schema}
//                                                 options={users?.map(t => ({
//                                                     label: t.fullName,
//                                                     value: t.id
//                                                 }))}
//                                                 onInputChange={function (userId: string): void {
//                                                     const user = users?.find(u => u.id === userId);
//                                                     setValue(`ticketReturnCounting1stOrderIsBoardOfSupervisorMembers.${index}.jobTitle`, user?.jobTitleName)
//                                                 }}
//                                             />

//                                             <CmFormInput
//                                                 {...register(`ticketReturnCounting1stOrderIsBoardOfSupervisorMembers.${index}.jobTitle` as const)}
//                                                 className="flex-1"
//                                                 isRequired={false}
//                                                 isReadOnly={true}
//                                                 control={control}
//                                                 label="lottery.position"
//                                                 type="text"
//                                                 errors={errors}
//                                                 validationSchema={schema}
//                                                 onInputChange={function (value: string): void {
//                                                 }}
//                                             />

//                                             <HStack className="flex-1" reversed={true}>
//                                                 {index !== 0 && (
//                                                     <Button onPress={() => onRemoveSuperiorMember(field.id)} className="bg-red-600">
//                                                         <ButtonText>{t('remove')}</ButtonText>
//                                                     </Button>
//                                                 )}
//                                             </HStack>
//                                         </Fragment>
//                                         <Divider />
//                                     </Fragment>
//                                 ))}
//                             </VStack>


//                             <VStack
//                                 className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3"
//                                 space="sm">
//                                 <HStack className="justify-between items-center">
//                                     <Text className="text-slate-800 font-semibold text-lg"
//                                     >
//                                         {t('lottery.companyRepresentative')}
//                                     </Text>

//                                     <Pressable disabled={isLoading} onPress={() => onAddMember()}>
//                                         {isLoading ? (
//                                             <ActivityIndicator className="items-center"
//                                                 size="small" />
//                                         ) : (
//                                             <Icon as={CirclePlus} size="xl" />
//                                         )}
//                                     </Pressable>
//                                 </HStack>

//                                 {membersFields?.map((field, index) => (
//                                     <Fragment key={field.id}>
//                                         <Fragment>
//                                             <CmFormInput
//                                                 {...register(`ticketReturnCounting1stOrderMembers.${index}.userId` as const)}
//                                                 className="flex-1"
//                                                 control={control}
//                                                 label="Ông/Bà"
//                                                 type="select"
//                                                 handleKeyPress={handleKeyPress}
//                                                 errors={errors}
//                                                 isReadOnly={false}
//                                                 isRequired={true}
//                                                 validationSchema={schema}
//                                                 options={users?.map(t => ({
//                                                     label: t.fullName,
//                                                     value: t.id
//                                                 }))}
//                                                 onInputChange={function (userId: string): void {
//                                                     const user = users?.find(u => u.id === userId);
//                                                     setValue(`ticketReturnCounting1stOrderMembers.${index}.jobTitle`, user?.jobTitleName)
//                                                 }}
//                                             />

//                                             <CmFormInput
//                                                 {...register(`ticketReturnCounting1stOrderMembers.${index}.jobTitle` as const)}
//                                                 className="flex-1"
//                                                 isRequired={false}
//                                                 isReadOnly={true}
//                                                 control={control}
//                                                 label="lottery.position"
//                                                 type="text"
//                                                 errors={errors}
//                                                 validationSchema={schema}
//                                                 onInputChange={function (value: string): void {
//                                                 }}
//                                             />

//                                             <HStack className="flex-1" reversed={true}>
//                                                 {index !== 0 && (
//                                                     <Button onPress={() => onRemoveMember(field.id)} className="bg-red-600">
//                                                         <ButtonText>{t('remove')}</ButtonText>
//                                                     </Button>
//                                                 )}

//                                             </HStack>
//                                         </Fragment>
//                                         <Divider />
//                                     </Fragment>
//                                 ))}
//                             </VStack>

//                         </ScrollView>

//                     )}


//                 </VStack>
//                 {
//                     !isUserLoading || !isTicketPeriodLoading ? <Button
//                         className="m-3 "
//                         size="md"
//                         variant="solid"
//                         onPress={onSubmit}
//                         disabled={isLoading}
//                     >
//                         {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
//                     </Button> : null
//                 }

//                 <CalendarPicker visible={isCalendarVisible} onClose={function (): void {
//                     setCalendarVisible(false)
//                 }} onDateSelect={function (date: string): void {
//                     setValue('ticketReturnCounting1stOrderDate', date)
//                     setCalendarVisible(false)
//                 }} />
//                 <CustomAlertDialog
//                     isOpen={isDialogOpen}
//                     onClose={handleCloseDialog}
//                     title={t('lottery.savedSuccessfully')}
//                     description={t('lottery.dataSuccessfully')}
//                     cancelText={t('lottery.close')}
//                     onCancel={() => handleClose}
//                 />
//                 <CustomAlertDialog
//                     isOpen={isDialogOpenError}
//                     onClose={handleClose}
//                     title={t('lottery.idExit')}
//                     description={t('lottery.ticketRewardedOrderIdAlreadyInSystem')}
//                     cancelText={t('lottery.close')}
//                     onCancel={() => handleClose}
//                 />
//             </View>
//         </>
//     );
// };

// export default CreateReturnCountingTicketResult;