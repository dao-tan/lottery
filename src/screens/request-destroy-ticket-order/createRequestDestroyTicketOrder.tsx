import React, { useCallback, useEffect, useState } from 'react';
import { RouteProp, useNavigation } from "@react-navigation/native";
import { Actions, RootStackParamList } from "@/src/navigation/types";
import { Paths } from "@/src/navigation/paths";
import { z } from "zod";
import { t } from "i18next";
import { useUser } from "@/src/hooks";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, ButtonText, HStack, ScrollView, View, VStack, Text, Divider } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { ActivityIndicator, FlatList, Keyboard, KeyboardAvoidingView, Platform, RefreshControl } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmFormInput from "@/src/components/ui/cm-input/cm-form-input";
import CustomAlertDialog from "@/src/components/ui/custom_dialog/custom_dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import CalendarPicker from "@/src/components/system/calendar/calendar";
import { isNullOrWhiteSpace, toDotNumberUnit } from '../../common/util/util';
import { RotatingLogoLoading } from '../../components/ui/rotating-logo-loading/rotating-logo-loading';
import { useReturnTicketTransferOrder } from '../../hooks/domain/return-ticket-transfer-order/use-return-ticket-transfer-order';
import { useTicketType } from '../../hooks/domain/ticket-type/use-ticket-type';
import { useRequestDestroyTicketOrder } from '../../hooks/domain/request-destroy-ticket-order/useRequestDestroyTicketOrder';
import { RequestDestroyTicketOrderCreateReq, RequestDestroyTicketOrderDetailRes, RequestDestroyTicketOrderUpdateReq, RequestDestroyTicketTypePriceCreateReq, RequestDestroyTicketTypePriceRes } from '../../hooks/domain/request-destroy-ticket-order/type';
import CommonActionSheet from '../../components/ui/common-action-sheet/common-action-sheet';

const CreateRequestDestroyTicketOrder = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketReturnLiquidatorRequestOrder> }) => {

    // @ ------------------ Props ------------------ @ //
    const action = route.params.action;
    // @ ------------------ Props ------------------ @ //

    // @ ------------------ States ------------------ @ //
    const [typeError, setTypeError] = useState<string>(null);
    const [yearId, setYearId] = useState<string>(null);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
    const [isShowDetail, setIsShowDetail] = useState<boolean>(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState<boolean>(false);
    const [isCalendarVisible, setCalendarVisible] = useState(false);
    const [yearSession, setYearSession] = useState<{ id: string, name: string }[]>([]);
    const [tableData, setTableData] = useState([]);
    const [tableData2, setTableData2] = useState<RequestDestroyTicketTypePriceRes[]>([]);
    const [detail, SetDetail] = useState<RequestDestroyTicketOrderDetailRes[]>([]);

    // @ ------------------ States ------------------ @ //


    // @ ------------------ Variables (No need to use state) ------------------ @ //
    // @ ------------------ Variables (No need to use state) ------------------ @ //


    // @ ------------------ Schemas ------------------ @ //
    const schema = z.object({
        requestDestroyTicketOrderId: z.string().trim(),
        requestDestroyTicketOrderDate: z.string(), // ISO 8601,
        statusId: z.string(),
        requestById: z.string(),
        remark: z.string().optional(),
        position: z.string().optional(),
        destroyType: z.string(),
        isUsed: z.boolean().optional(),
        ticketTypeId: z.string().optional(),
        yearId: z.string(),
    });

    type SchemaType = z.infer<typeof schema>;
    // @ ------------------ Schemas ------------------ @ //



    // @ ------------------ Hooks ------------------ @ //
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>(); // use navigation

    const { control, handleSubmit, setValue, formState: { errors, isValid }, reset, getValues } = useForm<SchemaType>({
        resolver: zodResolver(schema),
        defaultValues: {
            statusId: 'REQUEST_DESTROY_TICKET_ORDER_STATUS_NEW',
            requestDestroyTicketOrderDate: new Date().toISOString(),
            isUsed: true
        },
    });
    // @ ------------------ Hooks ------------------ @ //


    const { useGetDetailInformation, useCreateRequestDestroyTicketOrder, useUpdateRequestDestroyTicketOrder, useGetRequestDestroyTicketOrderById } = useRequestDestroyTicketOrder();
    const {
        mutateAsync: createTicketReturn1StOrderAsync
    } = useCreateRequestDestroyTicketOrder();
    const {
        mutateAsync: updateTicketReturnOrder1StAsync
    } = useUpdateRequestDestroyTicketOrder();
    const { useGetAllUserQuery } = useUser(); // use users
    const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: userError, refetch: getAllUser } = useGetAllUserQuery(); // use query to retrieve users
    const { useTicketTypeByIdQuery } = useTicketType();
    const { data: ticketTypePrices, isSuccess: isGetByTicketTypeIdSuccess, isLoading: isTicketTypeLoading } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');
    const { data: res, isSuccess: isDetailSuccess } =
        action === Actions.Edit ? useGetRequestDestroyTicketOrderById(route.params?.id!) : { data: null, };
    const { data: details, isSuccess: isGetDetailSuccess, isLoading: isGetDetailLoading, isError: isGetDetailError, refetch: getDetail } = useGetDetailInformation(route.params?.id, yearId); // use query to retrieve users


    // @ ------------------ Queries & Mutations ------------------ @ //


    // @ ------------------ Functions & Callback functions ------------------ @ //

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await getAllUser();
        }, 2000);
    }, []);



    const handleClose = () => {
        setIsDialogOpen(false);
        setIsDialogOpenError(false);
        setIsLoading(false);
        setIsShowDetail(false);
    }

    const handleKeyPress = () => {
        Keyboard.dismiss();
        handleSubmit(onSubmit)();
    };

    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        navigation.goBack();
    }

    const showCalendar = () => {
        setCalendarVisible(true);
    };
    function mapResToReq(
        resData: RequestDestroyTicketTypePriceRes
    ): RequestDestroyTicketTypePriceCreateReq {
        return {
            requestDestroyTicketOrderId: resData.requestDestroyTicketOrderId,
            ticketTypePriceId: resData.ticketTypePriceId,
            totalQuantity: resData.totalQuantity,
            totalAmount: resData.totalAmount,
            requestDestroyTicketOrderDetails: []
            // requestDestroyTicketOrderDetails: resData.requestDestroyTicketOrderDetails.map(
            //     (detail) => ({
            //         requestDestroyTicketOrderDetailId: v4(),
            //         prizeStructureDetailId: detail.prizeStructureDetailId,
            //         prizePrice: detail.prizePrice,
            //         ticketPeriodId: detail.ticketPeriodId,
            //         requestDestroyTicketTypePriceId:
            //             resData.requestDestroyTicketTypePriceId,
            //     })
            // ),
        };
    }


    const onSubmit = async () => {
        try {
            const payload = { ...res } as unknown as RequestDestroyTicketOrderCreateReq;
            const payload2 = { ...getValues() } as unknown as RequestDestroyTicketOrderCreateReq;
            // payload.detail1s = [...listDetail1s];
            // payload.detail2s = [...listDetail2s];
            // payload.detail3s = [...listDetail3s];
            payload.requestDestroyTicketOrderDate = payload2.requestDestroyTicketOrderDate;
            payload.destroyType = payload2.destroyType;
            payload.requestById = payload2.requestById;
            payload.statusId = payload2.statusId;
            payload.yearId = payload2.yearId;
            payload.ticketTypeId = payload2.ticketTypeId;
            payload.isUsed = true;
            payload.remark = payload2.remark;
            payload.requestDestroyTicketTypePrices = tableData2.map((res) =>
                mapResToReq(res)
            ) as RequestDestroyTicketTypePriceCreateReq[];
            if (isNullOrWhiteSpace(payload.requestDestroyTicketOrderDate) || isNullOrWhiteSpace(payload.destroyType) || isNullOrWhiteSpace(payload.requestById) || isNullOrWhiteSpace(payload.destroyType) || isNullOrWhiteSpace(payload.destroyType) || isNullOrWhiteSpace(payload.requestById) || isNullOrWhiteSpace(payload.requestById)) {
                alert(t('lottery.pleaseEnterFullRequired'));
                return;
            }
            // if (payload.detail1s.filter((e) => !e.ticketPeriodId).length > 0 || payload.detail2s.filter((e) => !e.ticketPeriodId || !e.storageDate).length > 0 || payload.detail3s.filter((e) => !e.ticketPeriodId || !e.storageDate).length > 0) {
            //     alert(t('lottery.pleaseEnterFullRequired'));
            //     console.log('kkkkkk', payload.detail1s, payload.detail2s, payload.detail3s);

            //     return;
            // }

            if (action == Actions.New) {
                setIsLoading(true);
                await createTicketReturn1StOrderAsync({ req: payload })
                setIsLoading(false);
                setIsDialogOpen(true);
                reset();

            }
            if (action == Actions.Edit) {
                setIsLoading(true);
                console.log(payload);
                if (!payload.requestDestroyTicketOrderId) { alert(t('Mã không tồn tại')); return; }
                await updateTicketReturnOrder1StAsync({ requestDestroyTicketOrderId: payload.requestDestroyTicketOrderId!, req: payload as RequestDestroyTicketOrderUpdateReq })
                setIsLoading(false);
                setIsDialogOpen(true);
            }

        } catch (error) {
            //  if (error == "message.errorDeleteCashDepositOrder") {
            setIsDialogOpenError(true);
            console.log(error);
            setTypeError(error);
            //  }
            setIsLoading(false);
        }

    };


    useEffect(() => {
        if (isDetailSuccess && res && action == Actions.Edit) {
            reset({
                requestDestroyTicketOrderId: res.requestDestroyTicketOrderId,
                requestDestroyTicketOrderDate: res?.requestDestroyTicketOrderDate,
                statusId: res?.statusId || 'CASH_TRANSFER_FUND_ORDER_STATUS_NEW',
                requestById: res?.requestById,
                // position: res?.userJobTitle,
                remark: res?.remark,
                destroyType: res.destroyType,
                ticketTypeId: res.ticketTypeId,
                yearId: res.yearId
            });
            setYearId(res.yearId);
        }
    }, [isDetailSuccess]);

    useEffect(() => {
        const currentYear = new Date().getFullYear() - 1;
        const sessionList = [];
        for (let i = 0; i <= 10; i++) {
            sessionList.push({ id: (currentYear - i).toString(), name: (currentYear - i).toString() });
        }
        setYearSession(sessionList);
    }, []);


    useEffect(() => {
        if (Array.isArray(details)) {
            mapDataToTable(details);
        }
    }, [details]);
    useEffect(() => {
        if (Array.isArray(tableData)) {
            var res = mapDataToRequest();
            setTableData2(res);
        }
    }, [tableData]);
    const mapDataToTable = (data) => {
        const tableMap = new Map();
        data.forEach((ticketType) => {
            const { ticketTypePriceId, ticketTypePriceName } = ticketType;

            if (!tableMap.has(ticketTypePriceId)) {
                tableMap.set(ticketTypePriceId, {
                    ticketTypePriceName,
                    ticketTypePriceId,
                    data: [],
                    headers: new Set(),
                    periodTotals: new Map(),
                    totalOfTotals: 0,
                    totalQuantity: 0,
                    requestDestroyTicketTypePriceId: ticketTypePriceId || null
                });
            }

            ticketType.requestDestroyTicketOrderGeneralDetailRes.forEach((ticketPeriod) => {
                const { ticketPeriodId, rewardDate } = ticketPeriod;
                tableMap.get(ticketTypePriceId).headers.add({ ticketPeriodId, rewardDate });

                const periodTotals = tableMap.get(ticketTypePriceId).periodTotals;
                if (!periodTotals.has(ticketPeriodId)) {
                    periodTotals.set(ticketPeriodId, 0);
                }

                ticketPeriod.prizeStructureDetails.forEach((prize) => {
                    const { prizeStructureDetailId, prizePrice, quantity } = prize;

                    let row = tableMap.get(ticketTypePriceId).data.find((r) => r.prizeId === prizeStructureDetailId);
                    if (!row) {
                        row = {
                            ticketPeriodId,
                            prizeId: prizeStructureDetailId,
                            prizePrice,
                            values: {},
                            total: 0
                        };
                        tableMap.get(ticketTypePriceId).data.push(row);
                    }

                    row.values[ticketPeriodId] = (row.values[ticketPeriodId] || 0) + quantity;
                    row.total += quantity;
                    periodTotals.set(ticketPeriodId, periodTotals.get(ticketPeriodId) + quantity);
                    tableMap.get(ticketTypePriceId).totalOfTotals += quantity * prizePrice;
                    tableMap.get(ticketTypePriceId).totalQuantity += quantity;
                });
            });
        });

        const formattedData = Array.from(tableMap.values());
        setTableData(formattedData);
        // mapDataToRequest();
    };

    const mapDataToRequest = () => {
        return tableData.map((element) => ({
            ticketTypePriceId: element.ticketTypePriceId,
            ticketTypePriceName: element.ticketTypePriceName,
            totalQuantity: element.totalQuantity,
            totalAmount: element.totalOfTotals,
            requestDestroyTicketOrderDetails: element.data.map((item) => ({
                prizeStructureDetailId: item.prizeId,
                prizePrice: item.prizePrice,
                ticketPeriodId: item.ticketPeriodId,
                requestDestroyTicketTypePriceId: element.requestDestroyTicketTypePriceId,
                quantity: item.total
            })),
            requestDestroyTicketOrderId: route.params.id,
            requestDestroyTicketTypePriceId: element.requestDestroyTicketTypePriceId
        }));
    };


    return (
        <View className="h-full w-full bg-background-0">
            <MobileHeader title={t('lottery.ticketReturnLiquidatorRequestOrder')} />
            <VStack className="bg-background-0 flex-1">

                {isUserLoading || isTicketTypeLoading ? <RotatingLogoLoading /> : (userError) ? <Refresh onPress={onRefresh} /> : (
                    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
                        style={{ flex: 1 }}>
                        <ScrollView showsVerticalScrollIndicator={false}
                            refreshControl={
                                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                            }
                            contentContainerStyle={{
                                paddingBottom: 160,
                                flexGrow: 1,
                            }}>
                            <VStack className="gap-4 p-4 w-full">
                                <CmFormInput
                                    className="w-full"
                                    name="requestDestroyTicketOrderId"
                                    control={control}
                                    placeholder="lottery.autoGenerateCode"
                                    label="lottery.voteNumber"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isReadOnly={true}
                                    isRequired={true}
                                    validationSchema={schema}
                                    onInputChange={function (value: string): void {
                                    }}
                                />
                                {/* <CmFormInput
                                    className="w-full"
                                    name="requestDestroyTicketOrderDate"
                                    control={control}
                                    label="lottery.dateOfCancellation"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isReadOnly={true}
                                    validationSchema={schema}
                                    isRequired={true}
                                    onInputChange={(value) => {
                                    }}
                                    //  handleInPutPress={showCalendar}
                                    type='datepicker' /> */}
                                <CmFormInput
                                    className="w-full"
                                    name="requestDestroyTicketOrderDate"
                                    control={control}
                                    label="lottery.dateFounded"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isReadOnly={true}
                                    validationSchema={schema}
                                    isRequired={true}
                                    handleInPutPress={showCalendar}
                                    type="datepicker" />
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="requestById"
                                    control={control}
                                    label={t("lottery.creator")}
                                    type="select"
                                    isReadOnly={isLoading}
                                    isRequired={true}
                                    isShowNotSelectedOption={false}
                                    // onInputChange={(value: string) => {
                                    //     setValue('position', users?.find(e => e.id == value)?.jobTitleName ?? '')
                                    // }}
                                    validationSchema={schema}
                                    options={users?.map(u => ({
                                        label: u.fullName,
                                        value: u.id
                                    }))}
                                    errors={errors}
                                />
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="ticketTypeId"
                                    control={control}
                                    label={t("lottery.ticketType")}
                                    type="select"
                                    isReadOnly={isLoading}
                                    isRequired={true}
                                    isShowNotSelectedOption={false}
                                    validationSchema={schema}
                                    options={ticketTypePrices?.map(u => ({
                                        label: u.ticketTypeName,
                                        value: u.ticketTypeId
                                    }))}
                                    errors={errors}
                                />
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="yearId"
                                    control={control}
                                    label={t("lottery.yearSession")}
                                    type="select"
                                    isReadOnly={isLoading}
                                    isRequired={true}
                                    isShowNotSelectedOption={false}
                                    validationSchema={schema}
                                    options={yearSession?.map(u => ({
                                        label: u.name,
                                        value: u.id
                                    }))}
                                    errors={errors}
                                />
                                <CmFormInput
                                    className="w-full"
                                    name='destroyType'
                                    control={control}
                                    label="lottery.methodOfDestruction"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isRequired={true}
                                    validationSchema={schema}
                                    onInputChange={function (value: string): void {
                                    }}
                                />
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="remark"
                                    control={control}
                                    type='textarea'
                                    label={t("lottery.description")}
                                    isReadOnly={isLoading}
                                    validationSchema={schema}
                                    errors={errors}
                                />
                                <HStack className="justify-between items-center">
                                    <Text className="text-slate-800 font-semibold text-md flex-3"
                                    >
                                        {t('lottery.vttByYearSession')}
                                    </Text>
                                    <Button onPress={() => {
                                        console.log(getValues('yearId'));

                                        setYearId(getValues('yearId'))
                                    }} className='flex-1'>
                                        {!isGetDetailLoading ? <ButtonText>{t('lottery.getData')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                                    </Button>
                                </HStack>
                                {isGetDetailLoading ? <RotatingLogoLoading /> : (isGetDetailError) ? <Refresh onPress={onRefresh} /> : (
                                    tableData2.map((item, index) => (
                                        <VStack key={index} className="justify-between gap-5 border border-border-300 rounded-lg p-3" space="sm">
                                            <Text className="text-md font-medium text-typography-900">
                                                {t('com.stt')}: {index + 1}
                                            </Text>
                                            <HStack className="gap-2">
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.parValueTicket')}
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.ticketTypePriceName ?? '_'}
                                                    </Text>
                                                </VStack>
                                                <VStack className="flex-1 gap-2">
                                                    <Text className="font-medium text-slate-500">
                                                        {t('lottery.totalTicket')}
                                                    </Text>
                                                    <Text numberOfLines={2} ellipsizeMode="tail">
                                                        {item?.totalQuantity ? toDotNumberUnit(item?.totalQuantity) : '_'}
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                            <VStack className="flex-1 gap-2">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.value(d)')}
                                                </Text>
                                                <Text numberOfLines={2} ellipsizeMode="tail">
                                                    {item?.totalAmount ? toDotNumberUnit(item?.totalAmount) : '_'}
                                                </Text>
                                            </VStack>
                                            <Text onPress={() => { SetDetail(item.requestDestroyTicketOrderDetails); setIsShowDetail(true); }} className="text-blue-500 underline">
                                                {t('lottery.detailView')}
                                            </Text>
                                            {index !== tableData2.length - 1 && <Divider className="mb-5" />}
                                        </VStack>
                                    )))}

                            </VStack>
                        </ScrollView>
                    </KeyboardAvoidingView>

                )}
            </VStack>

            <CommonActionSheet isOpen={isShowDetail} onClose={handleClose}>
                <VStack className="w-full gap-3 my-3">
                    <FlatList
                        data={detail}
                        scrollEnabled={false}
                        // data={selected.quantityByRewardType}
                        renderItem={({ item, index }) => (
                            <VStack key={index} className="gap-2 justify-between">
                                <HStack className="gap-2">
                                    <VStack className="flex-1 gap-2">
                                        <Text className="font-medium text-slate-800">
                                            {t('lottery.prize')}
                                        </Text>
                                        <Text numberOfLines={2} ellipsizeMode="tail">
                                            {item?.prizePrice ? toDotNumberUnit(item?.prizePrice) : '_'}
                                        </Text>
                                    </VStack>
                                    <VStack className="flex-1 gap-2 items-end">
                                        <Text className="font-medium text-slate-800">
                                            {t('lottery.ticketPeriod')}
                                        </Text>
                                        <Text numberOfLines={2} ellipsizeMode="tail">
                                            {item?.ticketPeriodId ?? '_'}
                                        </Text>
                                    </VStack>
                                </HStack>
                                <HStack className="gap-2">
                                    <VStack className="flex-1 gap-2">
                                        <Text
                                            className="font-medium text-slate-800"
                                        >
                                            {t('lottery.quantity')}
                                        </Text>
                                        <Text
                                            numberOfLines={1}
                                            ellipsizeMode="tail"
                                        >
                                            {item.quantity ? toDotNumberUnit(item.quantity) : '_'}
                                        </Text>
                                    </VStack>
                                    <VStack className="flex-1 gap-2 items-end">
                                        <Text
                                            className="font-medium text-slate-800"
                                        >
                                            {t('lottery.intoMoney')}
                                        </Text>
                                        <Text
                                            numberOfLines={1}
                                            ellipsizeMode="tail"
                                        >
                                            {toDotNumberUnit(item.quantity * item.prizePrice)}
                                        </Text>
                                    </VStack>
                                </HStack>
                                {index !== detail.length - 1 && <Divider className="mb-5" />}

                            </VStack>)}
                        keyExtractor={(item, index) => `${index}`}
                    />
                </VStack>
            </CommonActionSheet>
            {
                !isUserLoading || !isGetDetailLoading || !isTicketTypeLoading ? <Button
                    className="m-3 "
                    size="md"
                    variant="solid"
                    onPress={onSubmit}
                    disabled={isLoading}
                >
                    {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                </Button> : null
            }

            <CalendarPicker visible={isCalendarVisible} onClose={function (): void {
                setCalendarVisible(false)
            }} onDateSelect={function (date: string): void {
                setValue('requestDestroyTicketOrderDate', date)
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
                title={t('lottery.notification')}
                description={t(typeError)}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
        </View>
    );
};

export default CreateRequestDestroyTicketOrder;