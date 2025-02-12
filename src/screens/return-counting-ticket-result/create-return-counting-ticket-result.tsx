import React, {useEffect, useState} from 'react';
import {useReturnCountingTicket} from "@/src/hooks/domain/return-counting-ticket-result/useReturnCountingTicketResult";
import {useUser} from "@/src/hooks";
import {RouteProp, useNavigation} from "@react-navigation/native";
import {StackNavigationProp} from "@react-navigation/stack";
import {Actions, RootStackParamList} from "@/src/navigation/types";
import {
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    ActionsheetItem,
    ActionsheetItemText,
    Box,
    Button,
    ButtonText,
    Divider,
    HStack,
    ScrollView,
    Text,
    Toast,
    ToastTitle,
    useToast,
    View,
    VStack
} from "@common-ui";
import {
    ReturnTicketCountingResultCreateReq,
    ReturnTicketCountingResultMemberRes,
    ReturnTicketCountingResultUpdateReq
} from "@/src/hooks/domain/return-counting-ticket-result/types";
import MobileHeader from "@/src/components/ui/header/header";
import {t} from "i18next";
import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomerSegmentedControl";
import {ActivityIndicator, Keyboard, RefreshControl} from "react-native";
import Refresh from "@/src/components/ui/error/error";
import {isNullOrWhiteSpace, toDotNumberUnit} from "@/src/common/util/util";
import CustomAlertDialog from "@/src/components/ui/custom_dialog/custom_dialog";
import {Paths} from "@/src/navigation/paths";
import {z} from "zod";
import {useFieldArray, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import CmFormInput from "@/src/components/ui/cm-input/cm-form-input";
import {useTicketPeriod} from "@/src/hooks/domain/ticket-period/use-ticket-period";
import {useTicketType} from "@/src/hooks/domain/ticket-type/use-ticket-type";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import {cloneDeep} from "lodash";
import CalendarPicker from "@/src/components/system/calendar/calendar";
import CurencyInput from "@/src/components/system/curency-input/curency-input";
import {AxiosError} from "axios";

function CreateReturnCountingTicketResult({ route }: {
    route: RouteProp<RootStackParamList, Paths.CreateReturnCountingTicketResultScreen>
}) {
    const action = route.params.action;
    const [tabIndex, setTabIndex] = React.useState(0);
    const handleCloseSuccessDialog = () => {
        setIsDialogOpen(false);
    }
    const handleCloseErrorDialog = () => {
        setIsErrorDialogOpen(false);
    }
    const [refreshing, setRefreshing] = React.useState(false);
    const [showActionsheet, setShowActionsheet] = React.useState(false)
    const handleClose = () => setShowActionsheet(false)
    const [isSuccessDialogOpen, setIsDialogOpen] = useState(false);
    const [isErrorDialogOpen, setIsErrorDialogOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isCalendarStartVisible, setCalendarStartVisible] = useState(false);
    const [isCalendarEndVisible, setCalendarEndVisible] = useState(false);



    const returnCountingTicketResultReqSchema = z.object({
        returnTicketCountingResultId: z.string().optional(),
        countingDateStart: z.string(),
        countingDateEnd: z.string(),
        statusId: z.string(),
        ticketPeriodId: z.string(),
        rewardDate: z.string().optional(),
        ticketTypeName: z.string().optional(),
        ticketTypePriceName: z.string().optional(),
        remark: z.string().optional(),
        isUsed: z.boolean(),
        returnTicketCountingResultDetails: z.array(
            z.object({
                returnTicketCountingResultDetailId: z.string().optional(),
                returnTicketCountingResultId: z.string().optional(),
                countedById: z.string().optional(),
                quantity: z.number(),
                countedByName: z.string().optional(),
                remark: z.string().optional(),
            })),
        returnTicketCountingResultMembers: z.array(z.object({
            returnTicketCountingResultMemberId: z.string().optional(),
            returnTicketCountingResultId: z.string().optional(),
            type: z.string().optional(),
            userId: z.string().optional(),
            userName: z.string().optional(),
            isApproved: z.boolean(),
            approvedDate: z.string().optional()
        }))
    })

    type Schema = z.infer<typeof returnCountingTicketResultReqSchema>;

    const { control, handleSubmit, setValue, formState: { errors, isValid }, reset, getValues, register

    } = useForm<Schema>({
        resolver: zodResolver(returnCountingTicketResultReqSchema),
        defaultValues: {
            returnTicketCountingResultId: null,
            countingDateStart: null,
            countingDateEnd: null,
            statusId: 'RETURN_TICKET_COUNTING_RESULT_STATUS_NEW',
            ticketPeriodId: null,
            rewardDate: null,
            ticketTypeName: null,
            ticketTypePriceName: null,
            remark: null,
            isUsed: null,
            returnTicketCountingResultDetails: [],
            returnTicketCountingResultMembers: [
                {
                    "userId": null,
                    "userName": null,
                    "type": "STT",
                    "returnTicketCountingResultId": null,
                    "approvedDate": null,
                    "isApproved": false,
                    "returnTicketCountingResultMemberId": null
                },
                {
                    "userId": null,
                    "userName": null,
                    "type": "STP",
                    "returnTicketCountingResultId": null,
                    "approvedDate": null,
                    "isApproved": false,
                    "returnTicketCountingResultMemberId": null
                },
                {
                    "userId": null,
                    "userName": null,
                    "type": "TTT",
                    "returnTicketCountingResultId": null,
                    "approvedDate": null,
                    "isApproved": false,
                    "returnTicketCountingResultMemberId": null
                },
                {
                    "userId": null,
                    "userName": null,
                    "type": "MTTQT",
                    "returnTicketCountingResultId": null,
                    "approvedDate": null,
                    "isApproved": false,
                    "returnTicketCountingResultMemberId": null
                }
            ]
        },
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "returnTicketCountingResultDetails",
    });

    const {
        useGetByIdReturnCountingTicket,
        useAddReturnCountingTicket,
        useUpdateReturnCountingTicket,
        useGetDetailsReturnCountingTicket
    } = useReturnCountingTicket();

    const {
        data: res,
        error,
        isLoading,
        isError,
        refetch
    } = useGetByIdReturnCountingTicket(route.params?.id);


    const params = getValues();
    const { data: details, refetch: refetchDetails } = useGetDetailsReturnCountingTicket(params.returnTicketCountingResultId, params.countingDateStart, params.countingDateEnd, params.ticketPeriodId);

    const {
        mutateAsync: addAsync
    } = useAddReturnCountingTicket();

    const {
        mutateAsync: updateAsync
    } = useUpdateReturnCountingTicket();

    const { useGetCurrentUserQuery, useGetAllUserQuery } = useUser();
    const { data: users } = useGetAllUserQuery();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const {
        userGetAllTicketPeriod
    } = useTicketPeriod();
    const { useGetAllTicketTypeQuery } = useTicketType();

    const { data: listOfTicketPeriods } = userGetAllTicketPeriod();
    const { data: listOfTicketTypes } = useGetAllTicketTypeQuery();

    const toast = useToast()


    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);

    // use Effect
    useEffect(() => {
        if (!res)
        {
            return;
        }

        const payload = {
            ...res
        };


        reset({
            ...payload
        });

    }, [res])


    // const handleUpdateStatus = async (status: string) => {
    //     const req = res as ReturnTicketCountingResultReq;
    //     req.statusId = status ?? 'RETURN_TICKET_COUNTING_RESULT_STATUS_NEW';
    //     console.log(req);
    //     if (!req.returnTicketCountingResultId) {
    //         alert('Mã bảng kê chưa có');
    //     }
    //     try {

    //         await updateStatus({ returnTicketCountingResultDetailId: req.returnTicketCountingResultId!, body: req });
    //         setIsDialogOpen(false);
    //         if (isRecall) setIsRecall(false)
    //     } catch (e) {
    //         alert('Vui lòng thử lại sau');
    //         refetch();

    //     }
    // }

    // const totalQuantity = () => {
    //     return res.details.map(e => e.ticketReturnQuantity).reduce((a, b) => a + b, 0);
    // }


    const getLabelByType = (type: string) => {
        switch (type)
        {
            case 'STT':
                return 'lottery.departmentOfFinance'

            case 'STP':
                return 'lottery.departmentOfJustice'

            case 'TTT':
                return 'lottery.provincialInspector'

            case 'MTTQT':
                return 'lottery.provincialFatherlandFront'
        }
    }



    const getTotal = () => {
        return getValues('returnTicketCountingResultDetails')?.reduce((acc, curr) => acc + curr.quantity, 0)
    }

    const onTicketPeriodChange = (value: string) => {
        const ticketPeriod = listOfTicketPeriods?.find(tp => tp.ticketPeriodId === value);

        if (!ticketPeriod)
        {
            return;
        }

        setValue('rewardDate', ticketPeriod.rewardDate)

        const ticketType = listOfTicketTypes.find(t => t.ticketTypeId === ticketPeriod.ticketTypeId);

        if (!ticketType)
        {
            return;
        }

        const ticketTypePrice = ticketType.ticketTypePrices.find(tpr => tpr.ticketTypePriceId === ticketPeriod.ticketTypePriceId);

        setValue('ticketTypeName', ticketType.ticketTypeName);

        if (!ticketTypePrice)
        {
            return;
        }

        setValue('ticketTypePriceName', ticketTypePrice.name);
    }

    const handleSave = async () => {
        if (action === Actions.Edit)
        {
            const payload = {
                ...getValues()
            } as ReturnTicketCountingResultUpdateReq;

            if (!payload.countingDateStart || !payload.countingDateEnd)
            {
                alert(t('lottery.pleaseEnterFullRequired'));

                return;
            }
            setIsProcessing(true);
            try {
                await updateAsync({
                    id: payload.returnTicketCountingResultId,
                    body: payload
                });

                setIsProcessing(false);
                setIsDialogOpen(true);
            } catch (err)
            {
                const axiosErr = (err as AxiosError);

                if (axiosErr.response)
                {
                    const data = axiosErr.response.data as Record<any, any>;
                    const errors = data['errors'] as {key: string, description?: string}[];
                    toast.show({
                        placement: "top right",
                        render: ({ id }) => {
                            return (
                                <Toast nativeID={id} action="error">
                                    <ToastTitle>{t(errors[0].key)}</ToastTitle>
                                </Toast>
                            );
                        },
                    })
                    return;
                }
            }

            setIsProcessing(false);


            navigation.navigate(Paths.DetailReturnCountingTicketResultScreen, { id: res?.returnTicketCountingResultId });
        } else if (action === Actions.New)
        {
            const payload = {
                ...getValues()
            } as ReturnTicketCountingResultCreateReq;

            if (!payload.countingDateStart || !payload.countingDateEnd)
            {
                alert(t('lottery.pleaseEnterFullRequired'));

                return;
            }

            setIsProcessing(true);
            try {
                const resp = await addAsync({
                    body: payload
                });

                setIsProcessing(false);
                setIsDialogOpen(true);

                navigation.navigate(Paths.DetailReturnCountingTicketResultScreen, { id: resp?.returnTicketCountingResultId });
            } catch (err)
            {
                const axiosErr = (err as AxiosError);

                if (axiosErr.response)
                {
                    const data = axiosErr.response.data as Record<any, any>;
                    const errors = data['errors'] as {key: string, description?: string}[];
                    toast.show({
                        placement: "top right",
                        render: ({ id }) => {
                            return (
                                <Toast nativeID={id} action="error">
                                    <ToastTitle>{t(errors[0].key)}</ToastTitle>
                                </Toast>
                            );
                        },
                    })
                    return;
                }
            }

            setIsProcessing(false);

        }

    }

    const getMemberByType = (type: string, members: ReturnTicketCountingResultMemberRes[]) => {
        return members?.find(member => member.type === type);
    }

    function onMemberChange(type: string, value: string): void {
        const user = users.find(u => u.id === value);

        if (!user)
        {
            return;
        }

        const newMembers = getValues('returnTicketCountingResultMembers');

        const memberOfTypeIndex = newMembers.findIndex(m => m.type === type);

        if (memberOfTypeIndex === -1)
        {
            return;
        }

        const newMember = cloneDeep(newMembers[memberOfTypeIndex]);

        newMembers[memberOfTypeIndex] = {
            ...newMember,
            userId: value,
            userName: user.fullName
        }

        setValue('returnTicketCountingResultMembers', newMembers)
    }

    const handleKeyPress = () => {
        Keyboard.dismiss();
    };

    const showCalendar = (type: 'start' | 'end') => {
        if (type === 'start')
        {
            setCalendarStartVisible(true);
        } else if (type === 'end')
        {
            setCalendarEndVisible(true)
        }

    };

    const handleGetDetail = async () => {
        const payload = getValues();

        if (isNullOrWhiteSpace(payload.countingDateStart) || isNullOrWhiteSpace(payload.countingDateEnd)) {
            toast.show({
                placement: "top right",
                render: ({ id }) => {
                    return (
                        <Toast nativeID={id} action="warning">
                            <ToastTitle>{t('message.pleaseSelect', { text: t("lottery.countingDate") })}</ToastTitle>
                        </Toast>
                    );
                },
            })
            return;
        }
        if (isNullOrWhiteSpace(payload.ticketPeriodId)) {
            toast.show({
                placement: "top right",
                render: ({ id }) => {
                    return (
                        <Toast nativeID={id} action="warning">
                            <ToastTitle >{t('message.pleaseSelect', { text: t("lottery.ticketPeriod") })}</ToastTitle>
                        </Toast>
                    );
                },
            })
            return;
        }

        setIsProcessing(true);
        const resp = await refetchDetails();
        setValue('returnTicketCountingResultDetails', resp.data);
        setIsProcessing(false);

        toast.show({
            placement: "top right",
            render: ({ id }) => {
                return (
                    <Toast nativeID={id} action="success">
                        <ToastTitle >{t('message.getReturnTicketCountingResultDetailSuccess')}</ToastTitle>
                    </Toast>
                );
            },
        })
    }


    return (
        <View className="flex-1 h-full w-full bg-background-0">
            <VStack className="gap-3 h-full w-full">
                <Box className="">
                    <MobileHeader
                        title={
                        action === Actions.New ? (t('lottery.newReturnTicketCountingResult')) : (t('lottery.returnTicketCountingResult') + ' #' + res?.returnTicketCountingResultId)

                    }
                    />

                </Box>
                <CustomSegmentedControl
                    values={[t('lottery.detail'), t('com.result')]}
                    selectedIndex={tabIndex}
                    onChange={
                        setTabIndex}
                />
                {tabIndex == 0 && (
                    <VStack className="w-full h-full flex-1">
                        {isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ?
                            <Refresh onPress={refetch} /> : (
                                <VStack className="h-full w-full flex-1">
                                    <ScrollView refreshControl={
                                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                    }>
                                        <VStack
                                            className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3"
                                            space="sm">
                                            <HStack className="justify-between">
                                                <Text className="text-slate-800 font-semibold text-lg"
                                                >
                                                    {t('lottery.general')}
                                                </Text>
                                                {/* {
                                                    res ?
                                                        <Pressable disabled={isLoadingPrint} onPress={null}>
                                                            {isLoadingPrint ? (
                                                                <ActivityIndicator className="items-center"
                                                                    size="small" />
                                                            ) : (
                                                                <Icon as={PrinterIcon} size="xl" />
                                                            )}
                                                        </Pressable> : null
                                                } */}
                                            </HStack>
                                            <Divider />
                                            {/* {
                                                res?.requestId != null ?
                                                    <CmProcess requestId={res?.requestId!}
                                                        modelChange={function (value: string): void {
                                                            if (value == 'DONE') {
                                                                handleUpdateStatus('RETURN_TICKET_COUNTING_RESULT_STATUS_DONE');
                                                                return;
                                                            }
                                                            if (value == 'RETURN') {
                                                                handleUpdateStatus('RETURN_TICKET_COUNTING_RESULT_STATUS_NEW');
                                                                return;
                                                            }
                                                            console.log(value, 'QUY TRINH');

                                                        }} /> : null} */}
                                            <HStack className="gap-3">
                                                <CmFormInput isReadOnly={action === Actions.Edit}
                                                             placeholder="lottery.autoGenerateCode"
                                                             name='returnTicketCountingResultId' className="flex-1 ios:pb-20 android:pb-10" control={control} label={t('lottery.applicationNumber')}/>

                                                <VStack className="flex-1 gap-3">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.status')}
                                                    </Text>
                                                    <HStack space="md" reversed={false}>
                                                        <Box
                                                            className={`border border-border-300 rounded-lg  py-2 px-5 ${getValues('statusId') === 'RETURN_TICKET_COUNTING_RESULT_STATUS_NEW'
                                                                ? "bg-gray-700" : getValues('statusId') === 'RETURN_TICKET_COUNTING_RESULT_STATUS_DONE' ? "bg-green-600"
                                                                    : ""
                                                            }`}
                                                        >
                                                            <Text className='text-typography-0'>
                                                                {
                                                                    getValues('statusId') === 'RETURN_TICKET_COUNTING_RESULT_STATUS_NEW' ? t('lottery.new') : getValues('statusId') === 'RETURN_TICKET_COUNTING_RESULT_STATUS_DONE' ? t('lottery.done') : ''
                                                                }
                                                            </Text>
                                                        </Box>
                                                    </HStack>
                                                </VStack>
                                            </HStack>
                                            <HStack className="gap-3">
                                                <CmFormInput
                                                    className="flex-1 ios:pb-20 android:pb-10"
                                                    name="countingDateStart"
                                                    control={control}
                                                    label="lottery.countingDateStart"
                                                    handleKeyPress={handleKeyPress}
                                                    errors={errors}
                                                    isReadOnly={true}
                                                    validationSchema={returnCountingTicketResultReqSchema}
                                                    isRequired={true}
                                                    handleInPutPress={() => showCalendar('start')}
                                                    type="datepicker" />

                                                <CmFormInput name='countingDateEnd'
                                                             type='datepicker'
                                                             className="flex-1 ios:pb-20 android:pb-10"
                                                             control={control}
                                                             handleKeyPress={handleKeyPress}
                                                             errors={errors}
                                                             isReadOnly={true}
                                                             validationSchema={returnCountingTicketResultReqSchema}
                                                             isRequired={true}
                                                             handleInPutPress={() => showCalendar('end')}
                                                             label={t('lottery.countingDateEnd')} />
                                            </HStack>

                                            <HStack className="gap-3">
                                                <CmFormInput name='ticketPeriodId'
                                                             type='select'
                                                             className="flex-1 ios:pb-20 android:pb-10"
                                                             control={control}
                                                             label={t('lottery.ticketPeriod')}
                                                             options={listOfTicketPeriods?.map(tp => ({
                                                                 label: tp.ticketPeriodId,
                                                                 value: tp.ticketPeriodId
                                                             }))}
                                                             onInputChange={onTicketPeriodChange}
                                                />

                                                <CmFormInput name='rewardDate'
                                                             type='datepicker'
                                                             className="flex-1 ios:pb-20 android:pb-10"
                                                             control={control}
                                                             isReadOnly={true}
                                                             label={t('lottery.rewardDate')}
                                                />
                                            </HStack>

                                            <HStack className="gap-3">
                                                <CmFormInput name='ticketTypePriceName'
                                                             className="flex-1 ios:pb-20 android:pb-10"
                                                             control={control}
                                                             isReadOnly={true}
                                                             label={t('lottery.faceValue')}
                                                />

                                                <CmFormInput name='ticketTypeName'
                                                             className="flex-1 ios:pb-20 android:pb-10"
                                                             control={control}
                                                             isReadOnly={true}
                                                             label={t('lottery.ticketType')}
                                                />
                                            </HStack>

                                            <HStack className="gap-3">
                                                <CmFormInput name='remark'
                                                             type='textarea'
                                                             className="flex-1 ios:pb-20 android:pb-10"
                                                             control={control}
                                                             label={t('lottery.note')}
                                                />
                                            </HStack>


                                            <VStack className="flex-1 gap-3">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.tunSupervisorCouncil')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >

                                                    <VStack className="flex flex-1 gap-3 flex-wrap">
                                                        <CmInput
                                                            isReadOnly={false}
                                                            inputText={getMemberByType(
                                                                'STT',
                                                                getValues('returnTicketCountingResultMembers') as ReturnTicketCountingResultMemberRes[]
                                                            )?.userName}
                                                            className="flex-1 ios:pb-20 android:pb-10"
                                                            type='select'
                                                            label={t(getLabelByType('STT'))}
                                                            options={users?.map(u => ({
                                                                label: u.fullName,
                                                                value: u.id
                                                            }))}

                                                            onInputChange={(value) => onMemberChange('STT', value)}
                                                        />

                                                        <CmInput
                                                            isReadOnly={false}
                                                            className="flex-1 ios:pb-20 android:pb-10"
                                                            type='select'
                                                            inputText={getMemberByType(
                                                                'STP',
                                                                getValues('returnTicketCountingResultMembers') as ReturnTicketCountingResultMemberRes[]
                                                            )?.userName}
                                                            label={t(getLabelByType('STP'))}
                                                            options={users?.map(u => ({
                                                                label: u.fullName,
                                                                value: u.id
                                                            }))}

                                                            onInputChange={(value) => onMemberChange('STP', value)}
                                                        />

                                                        <CmInput
                                                            isReadOnly={false}
                                                            className="flex-1 ios:pb-20 android:pb-10"
                                                            type='select'
                                                            inputText={getMemberByType(
                                                                'TTT',
                                                                getValues('returnTicketCountingResultMembers') as ReturnTicketCountingResultMemberRes[]
                                                            )?.userName}
                                                            label={t(getLabelByType('TTT'))}
                                                            options={users?.map(u => ({
                                                                label: u.fullName,
                                                                value: u.id
                                                            }))}

                                                            onInputChange={(value) => onMemberChange('TTT', value)}
                                                        />

                                                        <CmInput
                                                            isReadOnly={false}
                                                            className="flex-1 ios:pb-20 android:pb-10"
                                                            type='select'
                                                            inputText={getMemberByType(
                                                                'MTTQT',
                                                                getValues('returnTicketCountingResultMembers') as ReturnTicketCountingResultMemberRes[]
                                                            )?.userName}
                                                            label={t(getLabelByType('MTTQT'))}
                                                            options={users?.map(u => ({
                                                                label: u.fullName,
                                                                value: u.id
                                                            }))}

                                                            onInputChange={(value) => onMemberChange('MTTQT', value)}
                                                        />
                                                    </VStack>


                                                </Text>
                                            </VStack>
                                        </VStack>
                                    </ScrollView>
                                </VStack>
                            )}

                    </VStack>
                )
                }
                {
                    tabIndex == 1 && (
                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ?
                            <Refresh onPress={refetch} /> : (
                                <VStack className="flex-1">
                                    <Button className="m-3" size="md" variant="solid" action="primary" onPress={handleGetDetail} disabled={isLoading}>
                                        <ButtonText>{t('lottery.getReturnTicketCountingResultDetail')}</ButtonText>
                                    </Button>

                                    <Text className="text-slate-800  px-2 font-semibold text-lg">
                                        {t('lottery.total')}: {toDotNumberUnit(getTotal())}
                                    </Text>
                                    <ScrollView>
                                        <VStack
                                        >
                                            { fields?.map((r, index) => (
                                                <VStack key={index} className="border border-border-300 rounded-md p-3 justify-between mx-3 my-2">
                                                    <Text className="text-slate-800"
                                                    ><Text className="font-medium text-slate-800">{t('lottery.countingUser')}:</Text> {r.countedByName}</Text>

                                                    <VStack className='gap-2 pt-2'>
                                                        <Text className="text-slate-800 font-medium">
                                                            { t('lottery.actualCountedAmount') }
                                                        </Text>
                                                        <CurencyInput
                                                            value={r.quantity}
                                                            onChange={(value) => {
                                                                const newDetails = getValues('returnTicketCountingResultDetails');

                                                                const newDetail = cloneDeep(newDetails[index]);
                                                                newDetails[index] = {
                                                                    ...newDetail,
                                                                    quantity: value
                                                                }

                                                                setValue('returnTicketCountingResultDetails', newDetails);
                                                            }} />
                                                    </VStack>

                                                    <CmInput className='w-full pt-2'
                                                             label={t('lottery.note')}
                                                             inputText={r.remark}
                                                             onInputChange={(value) => {
                                                                 const newDetails = getValues('returnTicketCountingResultDetails');

                                                                 const newDetail = cloneDeep(newDetails[index]);
                                                                 newDetails[index] = {
                                                                     ...newDetail,
                                                                     remark: value
                                                                 }

                                                                 setValue('returnTicketCountingResultDetails', newDetails);
                                                             }}
                                                    ></CmInput>
                                                </VStack>
                                            )) }
                                        </VStack>
                                    </ScrollView>
                                </VStack>
                            )
                    )
                }

                <Button className="m-3" size="md" variant="solid" action="primary" onPress={handleSave} disabled={isProcessing}>
                    {!isProcessing ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                </Button>
            </VStack >
            <CustomAlertDialog
                isOpen={isSuccessDialogOpen}
                onClose={handleCloseSuccessDialog}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
                cancelText={t('lottery.close')}
                onCancel={() => handleCloseSuccessDialog}
            />

            <CustomAlertDialog
                isOpen={isErrorDialogOpen}
                onClose={handleCloseErrorDialog}
                title={t('message.saveError')}
                description={t('message.saveError')}
                cancelText={t('lottery.close')}
                onCancel={() => handleCloseErrorDialog}
            />


            <Actionsheet isOpen={showActionsheet} onClose={handleClose}>
                <ActionsheetBackdrop />
                <ActionsheetContent>
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <ActionsheetItem onPress={handleClose}>
                        <ActionsheetItemText>Tải xuống</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={handleClose}>
                        <ActionsheetItemText>Chia sẻ</ActionsheetItemText>
                    </ActionsheetItem>
                </ActionsheetContent>
            </Actionsheet>

            <CalendarPicker visible={isCalendarStartVisible} onClose={function (): void {
                setCalendarStartVisible(false)
            }} onDateSelect={function (date: string): void {
                setValue('countingDateStart', date);
                setCalendarStartVisible(false)
            }} />

            <CalendarPicker visible={isCalendarEndVisible} onClose={function (): void {
                setCalendarEndVisible(false)
            }} onDateSelect={function (date: string): void {
                setValue('countingDateEnd', date);
                setCalendarEndVisible(false)
            }} />
        </View >

    );
}


export default CreateReturnCountingTicketResult;