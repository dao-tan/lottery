import React, { useCallback, useEffect, useState } from 'react';
import { RouteProp, useNavigation } from "@react-navigation/native";
import { Actions, RootStackParamList } from "@/src/navigation/types";
import { Paths } from "@/src/navigation/paths";
import { z } from "zod";
import { t } from "i18next";
import { useUser } from "@/src/hooks";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, ButtonText, HStack, ScrollView, View, VStack, Text, Divider, ChevronLeftIcon, Icon } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, RefreshControl } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmFormInput from "@/src/components/ui/cm-input/cm-form-input";
import CustomAlertDialog from "@/src/components/ui/custom_dialog/custom_dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCommonCode } from "@/src/hooks/domain/common-code/use-common-code";
import CalendarPicker from "@/src/components/system/calendar/calendar";
import { isNullOrWhiteSpace, toDotNumberUnit } from '../../common/util/util';
import { RotatingLogoLoading } from '../../components/ui/rotating-logo-loading/rotating-logo-loading';
import { useTicketReturnLiquidatorRequestOrder } from '../../hooks/domain/ticket-return-liquidator-request-order/use-ticket-return-liquidator-request-order';
import { TicketReturnLiquidatorRequestOrderCreateReq, TicketReturnLiquidatorRequestOrderDetail1Res, TicketReturnLiquidatorRequestOrderDetail2Res, TicketReturnLiquidatorRequestOrderDetail3Res } from '../../hooks/domain/ticket-return-liquidator-request-order/type';
import { v4 } from 'react-native-uuid/dist/v4';
import moment from 'moment';
import CmInput from '../../components/ui/cm-input/cm-input';
import { useTicketPeriod } from '../../hooks/domain/ticket-period/use-ticket-period';
import { useReturnTicketTransferOrder } from '../../hooks/domain/return-ticket-transfer-order/use-return-ticket-transfer-order';
import CurrencyInput from '../../components/system/curency-input/curency-input';
import { TrashIcon } from 'lucide-react-native';

const CreateTicketReturnLiquidatorRequestOrder = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketReturnLiquidatorRequestOrder> }) => {

    // @ ------------------ Props ------------------ @ //
    const action = route.params.action;
    // @ ------------------ Props ------------------ @ //

    // @ ------------------ States ------------------ @ //
    const [typeError, setTypeError] = useState<string>(null);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState<boolean>(false);
    const [isCalendarVisible, setCalendarVisible] = useState(false);
    // @ ------------------ States ------------------ @ //


    // @ ------------------ Variables (No need to use state) ------------------ @ //
    // @ ------------------ Variables (No need to use state) ------------------ @ //


    // @ ------------------ Schemas ------------------ @ //
    const schema = z.object({
        ticketReturnLiquidatorRequestOrderId: z.string().trim(),
        ticketReturnLiquidatorRequestOrderDate: z.string(), // ISO 8601,
        statusId: z.string(),
        userId: z.string(),
        remark: z.string().optional(),
        position: z.string().optional(),
        liquidationMethod: z.string(),
        isUsed: z.boolean().optional(),
    });

    type SchemaType = z.infer<typeof schema>;
    // @ ------------------ Schemas ------------------ @ //



    // @ ------------------ Hooks ------------------ @ //
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>(); // use navigation

    const { control, handleSubmit, setValue, formState: { errors, isValid }, reset, getValues, getFieldState, register } = useForm<SchemaType>({
        resolver: zodResolver(schema),
        defaultValues: {
            statusId: 'TICKET_RETURN_LIQUIDATOR_REQUEST_ORDERS_STATUS_NEW',
            ticketReturnLiquidatorRequestOrderDate: new Date().toISOString(),
            isUsed: true
        },
    });
    // @ ------------------ Hooks ------------------ @ //


    const { useCreateTicketReturnLiquidatorRequestOrder, useUpdateTicketReturnLiquidatorRequestOrder, useGetTicketReturnLiquidatorRequestOrderById } = useTicketReturnLiquidatorRequestOrder();
    const {
        mutateAsync: createTicketReturn1StOrderAsync
    } = useCreateTicketReturnLiquidatorRequestOrder();
    const {
        mutateAsync: updateTicketReturnOrder1StAsync
    } = useUpdateTicketReturnLiquidatorRequestOrder();

    const { useGetAllUserQuery } = useUser(); // use users
    const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: userError, refetch: getAllUser } = useGetAllUserQuery(); // use query to retrieve users
    const { useGetAllReturnTicketTransferOrderQuery } = useReturnTicketTransferOrder();

    const { data: returnTicketTransferStorageOrders, error, isLoading: isReturnTicketTransferStorageOrdersLoading, isError, refetch } = useGetAllReturnTicketTransferOrderQuery(
        {
            statusId: 'RETURN_TICKET_TRANSFER_STORAGE_ORDER_STATUS_DONE',
            isUse: true
        }
    );

    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isLoading: isTicketPeriodLoading, isError: isTicketPeriodError, isSuccess: isTicketPeriodSuccess, refetch: getTicketPeriod } = userGetAllTicketPeriod({
        ticketPeriodStatusId: 'TICKET_PERIOD_STATUS_CONFIRMED',
        hasTicketReturnLiquidatorRequestOrder: false
    });

    const { data: res, isSuccess: isDetailSuccess } =
        action === Actions.Edit ? useGetTicketReturnLiquidatorRequestOrderById(route.params?.id!) : { data: null, };

    const [listDetail1s, setListDetail1s] = useState<TicketReturnLiquidatorRequestOrderDetail1Res[]>([]);
    const [listDetail2s, setListDetail2s] = useState<TicketReturnLiquidatorRequestOrderDetail2Res[]>([]);
    const [listDetail3s, setListDetail3s] = useState<TicketReturnLiquidatorRequestOrderDetail3Res[]>([]);


    // @ ------------------ Queries & Mutations ------------------ @ //


    // @ ------------------ Functions & Callback functions ------------------ @ //

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await getAllUser();
            await getTicketPeriod();
        }, 2000);
    }, []);



    const handleClose = () => {
        setIsDialogOpen(false);
        setIsDialogOpenError(false);
        setIsLoading(false);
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


    const onSubmit = async () => {
        try {
            const payload = { ...res } as unknown as TicketReturnLiquidatorRequestOrderCreateReq;
            const payload2 = { ...getValues() } as unknown as TicketReturnLiquidatorRequestOrderCreateReq;
            payload.detail1s = [...listDetail1s];
            payload.detail2s = [...listDetail2s];
            payload.detail3s = [...listDetail3s];
            payload.ticketReturnLiquidatorRequestOrderDate = payload2.ticketReturnLiquidatorRequestOrderDate;
            payload.liquidationMethod = payload2.liquidationMethod;
            payload.userId = payload2.userId;
            payload.statusId = payload2.statusId;
            payload.isUsed = true;
            if (isNullOrWhiteSpace(payload.ticketReturnLiquidatorRequestOrderDate) || isNullOrWhiteSpace(payload.liquidationMethod) || isNullOrWhiteSpace(payload.userId) || isNullOrWhiteSpace(payload.liquidationMethod) || isNullOrWhiteSpace(payload.liquidationMethod) || isNullOrWhiteSpace(payload.userId) || isNullOrWhiteSpace(payload.userId)) {
                alert(t('lottery.pleaseEnterFullRequired'));
                return;
            }
            if (payload.detail1s.filter((e) => !e.ticketPeriodId).length > 0 || payload.detail2s.filter((e) => !e.ticketPeriodId || !e.storageDate).length > 0 || payload.detail3s.filter((e) => !e.ticketPeriodId || !e.storageDate).length > 0) {
                alert(t('lottery.pleaseEnterFullRequired'));
                console.log('kkkkkk', payload.detail1s, payload.detail2s, payload.detail3s);

                return;
            }

            if (action == Actions.New) {
                setIsLoading(true);
                await createTicketReturn1StOrderAsync({ req: payload })
                setIsLoading(false);
                setIsDialogOpen(true);
                reset();
                setListDetail1s([]);
                setListDetail2s([]);
                setListDetail3s([]);
            }
            if (action == Actions.Edit) {
                setIsLoading(true);
                console.log(payload);
                if (!payload.ticketReturnLiquidatorRequestOrderId) { alert(t('Mã không tồn tại')); return; }
                await updateTicketReturnOrder1StAsync({ ticketReturnLiquidatorRequestOrderId: payload.ticketReturnLiquidatorRequestOrderId!, req: payload as TicketReturnLiquidatorRequestOrderCreateReq })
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
                ticketReturnLiquidatorRequestOrderId: res.ticketReturnLiquidatorRequestOrderId,
                ticketReturnLiquidatorRequestOrderDate: res?.ticketReturnLiquidatorRequestOrderDate,
                statusId: res?.statusId || 'CASH_TRANSFER_FUND_ORDER_STATUS_NEW',
                userId: res?.userId,
                position: res?.userJobTitle,
                remark: res?.remark,
                liquidationMethod: res.liquidationMethod
            });
            setListDetail1s([...res.detail1s]);
            setListDetail2s([...res.detail2s]);
            setListDetail3s([...res.detail3s]);

        }
    }, [isDetailSuccess]);
    const addDetail1 = () => {
        setListDetail1s((prev) => [
            ...prev,
            {
                ticketReturnLiquidatorRequestOrderDetail1Id: v4(),
                ticketReturnLiquidatorRequestOrderId: null,
                ticketPeriodId: null,
                liquidationAmount: 0,
                liquidationQuantity: 0,
                numberOfDaysStorage: 0,
                returnDate: null,
                rewardDate: null,
                storageExpirationDate: null,
                ticketReturnQuantity: 0,
            },
        ]);
    };
    const addDetail2 = () => {
        setListDetail2s((prev) => [
            ...prev,
            {
                ticketReturnLiquidatorRequestOrderDetail2Id: v4(),
                ticketReturnLiquidatorRequestOrderId: null,
                ticketPeriodId: null,
                rewardDate: null,
                storageDate: null,
                storageExpirationDate: null,
                numberOfDaysStorage: 0,
                liquidationQuantity: 0,
            },
        ]);
    };
    const addDetail3 = () => {
        setListDetail3s((prev) => [
            ...prev,
            {
                ticketReturnLiquidatorRequestOrderDetail3Id: v4(),
                ticketReturnLiquidatorRequestOrderId: null,
                ticketPeriodId: null,
                rewardDate: null,
                storageDate: null,
                storageExpirationDate: null,
                numberOfDaysStorage: 0,
                liquidationQuantity: 0,
            },
        ]);
    };

    const sumColumn1 = (columnName: keyof TicketReturnLiquidatorRequestOrderDetail1Res) => {
        if (!res.detail1s.length) {
            return 0;
        }
        return res.detail1s.reduce(
            (previousValue, currentValue, currentIndex, array) => {
                if (Number.isNaN(currentValue[columnName])) {
                    return previousValue;
                }

                return previousValue + (currentValue[columnName] as number);
            },
            0
        );
    }
    const sumColumn2 = (columnName: keyof TicketReturnLiquidatorRequestOrderDetail2Res) => {
        if (!res.detail2s.length) {
            return 0;
        }
        return res.detail2s.reduce(
            (previousValue, currentValue, currentIndex, array) => {
                if (Number.isNaN(currentValue[columnName])) {
                    return previousValue;
                }

                return previousValue + (currentValue[columnName] as number);
            },
            0
        );
    }

    const onChooseTicketPeriod1 = (id: string, ticketPeriodId: string) => {
        setListDetail1s((prev) => {
            const now = moment();
            const updatedList = prev.map((detail) => {
                if (detail.ticketReturnLiquidatorRequestOrderDetail1Id !== id) return detail;

                const item = ticketPeriods.find(
                    (t) =>
                        t.ticketPeriodId === ticketPeriodId
                );

                if (!item) return detail;

                const returnTicket = returnTicketTransferStorageOrders.find((e) => e.ticketPeriodId === item.ticketPeriodId);
                const ticketReturnQuantity = returnTicket
                    ? returnTicket.details.reduce((total, value) => total + (value.countedQuantity || 0), 0)
                    : 0;
                const liquidationQuantity = ticketReturnQuantity;
                const liquidationAmount = ticketReturnQuantity * (item.ticketTypePricePrice || 0);
                return {
                    ...detail,
                    ticketPeriodId: item.ticketPeriodId,
                    rewardDate: item.rewardDate,
                    returnDate: item.rewardDate,
                    storageExpirationDate: moment(item.rewardDate).add(39, "days").toISOString(),
                    numberOfDaysStorage: now.diff(moment(item.rewardDate), "days"),
                    ticketReturnQuantity,
                    liquidationQuantity,
                    liquidationAmount,
                };
            });
            console.log(updatedList);

            return updatedList;
        });
    };
    const onChooseTicketPeriod2 = (id: string, ticketPeriodId: string) => {
        setListDetail2s((prev) => {
            const now = moment();
            const updatedList = prev.map((detail) => {
                if (detail.ticketReturnLiquidatorRequestOrderDetail2Id !== id) return detail;
                const item = ticketPeriods.find(
                    (t) =>
                        t.ticketPeriodId === ticketPeriodId
                );
                if (!item) return detail;
                return {
                    ...detail,
                    ticketPeriodId: item.ticketPeriodId,
                    rewardDate: item.rewardDate,
                    storageExpirationDate: moment(item.rewardDate).add(39, "days").toISOString(),
                    numberOfDaysStorage: now.diff(moment(item.rewardDate), "days"),
                };
            });
            return updatedList;
        });
    };
    const onChooseTicketPeriod3 = (id: string, ticketPeriodId: string) => {
        setListDetail3s((prev) => {
            const now = moment();
            const updatedList = prev.map((detail) => {
                if (detail.ticketReturnLiquidatorRequestOrderDetail3Id !== id) return detail;
                const item = ticketPeriods.find(
                    (t) =>
                        t.ticketPeriodId === ticketPeriodId
                );
                if (!item) return detail;
                return {
                    ...detail,
                    ticketPeriodId: item.ticketPeriodId,
                    rewardDate: item.rewardDate,
                    storageExpirationDate: moment(item.rewardDate).add(39, "days").toISOString(),
                    numberOfDaysStorage: now.diff(moment(item.rewardDate), "days"),
                };
            });
            return updatedList;
        });
    };
    const handleDeleteItem1 = (id: string) => {
        setListDetail1s((prev) => prev.filter((item) => item.ticketReturnLiquidatorRequestOrderDetail1Id !== id));
    };
    const handleDeleteItem2 = (id: string) => {
        setListDetail2s((prev) => prev.filter((item) => item.ticketReturnLiquidatorRequestOrderDetail2Id !== id));
    };
    const handleDeleteItem3 = (id: string) => {
        setListDetail3s((prev) => prev.filter((item) => item.ticketReturnLiquidatorRequestOrderDetail3Id !== id));
    };

    return (
        <View className="h-full w-full bg-background-0">
            <MobileHeader title={t('lottery.ticketReturnLiquidatorRequestOrder')} />
            <VStack className="bg-background-0 flex-1">
                {isUserLoading || isTicketPeriodLoading || isReturnTicketTransferStorageOrdersLoading ? <RotatingLogoLoading /> : (userError) ? <Refresh onPress={onRefresh} /> : (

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
                                    name="ticketReturnLiquidatorRequestOrderId"
                                    control={control}
                                    placeholder="lottery.autoGenerateCode"
                                    label="lottery.numberOfSubmissions"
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
                                    name="ticketReturnLiquidatorRequestOrderDate"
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
                                    name="ticketReturnLiquidatorRequestOrderDate"
                                    control={control}
                                    label="lottery.dateOfCancellation"
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isReadOnly={true}
                                    validationSchema={schema}
                                    isRequired={true}
                                    handleInPutPress={showCalendar}
                                    type="datepicker" />
                                <CmFormInput
                                    className="w-full"
                                    name='liquidationMethod'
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
                                    name="userId"
                                    control={control}
                                    label={t("lottery.creator")}
                                    type="select"
                                    isReadOnly={isLoading}
                                    isRequired={true}
                                    onInputChange={(value: string) => {
                                        setValue('position', users?.find(e => e.id == value)?.jobTitleName ?? '')
                                    }}
                                    validationSchema={schema}
                                    options={users?.map(u => ({
                                        label: u.fullName,
                                        value: u.id
                                    }))}
                                    errors={errors}
                                />
                                <CmFormInput
                                    className="w-full ios:pb-20 android:pb-10"
                                    name="position"
                                    control={control}
                                    label={t("lottery.position")}
                                    isReadOnly={true}
                                    onInputChange={(value: string) => {
                                    }}
                                    validationSchema={schema}
                                    errors={errors}
                                />
                                <HStack className="justify-between items-center">
                                    <Text className="text-slate-800 font-semibold text-md flex-3"
                                    >
                                        {t('lottery.traditionalLotteryTicketsAreNotSoldOut')}
                                    </Text>
                                    <Button onPress={addDetail1} className='flex-1'>
                                        <ButtonText>{t('lottery.add')}</ButtonText>
                                    </Button>
                                </HStack>
                                {listDetail1s.map((item, index) => (
                                    <VStack key={index} className="border border-border-300 rounded-lg p-4 justify-between gap-5" space="sm">
                                        <HStack className='justify-between'>
                                            <Text className="text-md font-medium text-typography-900">
                                                {t('com.stt')}(1): {index + 1}
                                            </Text>
                                            <Icon
                                                as={TrashIcon}
                                                className="text-red-600"
                                                onPress={() => handleDeleteItem1(item.ticketReturnLiquidatorRequestOrderDetail1Id)}
                                            />
                                        </HStack>
                                        <HStack className='gap-3'>
                                            <VStack className="flex-1 gap-1">
                                                <CmInput
                                                    isReadOnly={isLoading}
                                                    className="flex-1"
                                                    type="select"
                                                    label={`${t('lottery.symbol')}(2)`}
                                                    placeholder={t("lottery.chooseTicketPeriod")}
                                                    isRequired={true}
                                                    isShowNotSelectedOption={false}
                                                    onInputChange={function (value: string): void {
                                                        onChooseTicketPeriod1(item.ticketReturnLiquidatorRequestOrderDetail1Id, value);
                                                    }}
                                                    options={ticketPeriods?.map((e) => ({
                                                        label: e.ticketPeriodId,
                                                        value: e.ticketPeriodId ?? "",
                                                    }))}
                                                    inputText={item.ticketPeriodId ?? ""}
                                                />
                                            </VStack>
                                            <VStack className="flex-1 gap-1">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.rewardDate')}(3)
                                                </Text>
                                                <Text numberOfLines={2} ellipsizeMode="tail">
                                                    {item?.rewardDate ? moment(item.rewardDate).format('DD/MM/YYYY') : '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>

                                        <HStack >
                                            <VStack className="flex-1 gap-1">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.revocationDate')}(4)
                                                </Text>
                                                <Text numberOfLines={2} ellipsizeMode="tail">
                                                    {item?.returnDate ? moment(item.returnDate).format('DD/MM/YYYY') : '_'}
                                                </Text>
                                            </VStack>
                                            <VStack className="flex-1 gap-1">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.storageExpirationDate')}(5)
                                                </Text>
                                                <Text numberOfLines={2} ellipsizeMode="tail">
                                                    {item?.storageExpirationDate ? moment(item.storageExpirationDate).format('DD/MM/YYYY') : '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack >
                                            <VStack className="flex-1 gap-1">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.numberOfDaysOfStorage')}(6)
                                                </Text>
                                                <Text numberOfLines={2} ellipsizeMode="tail">
                                                    {item?.numberOfDaysStorage ? toDotNumberUnit(item.numberOfDaysStorage) : '_'}
                                                </Text>
                                            </VStack>
                                            <VStack className="flex-1 gap-1">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.theNumberOfTicketsIsNotSoldOut')}(7)
                                                </Text>
                                                <Text numberOfLines={2} ellipsizeMode="tail">
                                                    {item?.ticketReturnQuantity ? toDotNumberUnit(item.ticketReturnQuantity) : '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack >
                                            <VStack className="flex-1 gap-1">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.totalNumberOfDestroyedTickets')}(8)
                                                </Text>
                                                <Text numberOfLines={2} ellipsizeMode="tail">
                                                    {item?.liquidationQuantity ? toDotNumberUnit(item.liquidationQuantity) : '_'}
                                                </Text>
                                            </VStack>
                                            <VStack className="flex-1 gap-1">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.valueOfDestroyedLotteryTickets')}(đồng)(9)=(8)*10.000
                                                </Text>
                                                <Text numberOfLines={2} ellipsizeMode="tail">
                                                    {item?.liquidationAmount ? toDotNumberUnit(item.liquidationAmount) : '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        {index !== listDetail1s.length - 1 && <Divider className="mb-5" />}
                                    </VStack>
                                ))}
                                <HStack className="justify-between items-center">
                                    <Text className="text-slate-800 font-semibold text-md flex-3"
                                    >
                                        {t('lottery.traditionalLotteryTicketsDoNotWinPrizes')}
                                    </Text>
                                    <Button onPress={addDetail2} className='flex-1'>
                                        <ButtonText>{t('lottery.add')}</ButtonText>
                                    </Button>
                                </HStack>
                                {listDetail2s.map((item, index) => (
                                    <VStack key={index} className="border border-border-300 rounded-lg p-4 justify-between gap-5" space="sm">
                                        <HStack className='justify-between'>
                                            <Text className="text-md font-medium text-typography-900">
                                                {t('com.stt')}(1): {index + 1}
                                            </Text>
                                            <Icon
                                                as={TrashIcon}
                                                className="text-red-600"
                                                onPress={() => handleDeleteItem2(item.ticketReturnLiquidatorRequestOrderDetail2Id)}
                                            />
                                        </HStack>

                                        <HStack className="gap-2">
                                            <VStack className="flex-1 gap-1">
                                                <CmInput
                                                    isReadOnly={isLoading}
                                                    className="flex-1"
                                                    type="select"
                                                    label={`${t('lottery.symbol')}(2)`}
                                                    placeholder={t("lottery.chooseTicketPeriod")}
                                                    isRequired={true}
                                                    isShowNotSelectedOption={false}
                                                    onInputChange={function (value: string): void {
                                                        onChooseTicketPeriod2(item.ticketReturnLiquidatorRequestOrderDetail2Id, value);
                                                    }}
                                                    options={ticketPeriods?.map((e) => ({
                                                        label: e.ticketPeriodId,
                                                        value: e.ticketPeriodId ?? "",
                                                    }))}
                                                    inputText={item.ticketPeriodId ?? ""}
                                                />
                                            </VStack>
                                            <VStack className="flex-1 gap-2">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.rewardDate')}(3)
                                                </Text>
                                                <Text numberOfLines={2} ellipsizeMode="tail">
                                                    {item?.rewardDate ? moment(item.rewardDate).format('DD/MM/YYYY') : '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>

                                        <HStack className="gap-2">
                                            <VStack className="flex-1 gap-2">
                                                {/* <Text className="font-medium text-slate-500">
                                                {t('lottery.repositoryEntryDate')}(4)
                                            </Text>
                                            <Text numberOfLines={2} ellipsizeMode="tail">
                                                {item?.storageDate ? moment(item.storageDate).format('DD/MM/YYYY') : '_'}
                                            </Text> */}
                                                <CmInput
                                                    className="w-full flex-1"
                                                    label={`${t('lottery.repositoryEntryDate')}(4)`}
                                                    handleKeyPress={handleKeyPress}
                                                    errors={errors}
                                                    isReadOnly={true}
                                                    validationSchema={schema}
                                                    isRequired={true}
                                                    inputText={item.storageDate}
                                                    onInputChange={(value) => {
                                                        setListDetail2s((prev) =>
                                                            prev.map((i) =>
                                                                i.ticketReturnLiquidatorRequestOrderDetail2Id === item.ticketReturnLiquidatorRequestOrderDetail2Id
                                                                    ? { ...i, storageDate: value }
                                                                    : i
                                                            )
                                                        );
                                                    }}

                                                    type='datepicker' />
                                            </VStack>
                                            <VStack className="flex-1 gap-2">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.storageExpirationDate')}(5)
                                                </Text>
                                                <Text numberOfLines={2} ellipsizeMode="tail">
                                                    {item?.storageExpirationDate ? moment(item.storageExpirationDate).format('DD/MM/YYYY') : '_'}
                                                </Text>
                                            </VStack>

                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1 gap-2">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.numberOfDaysOfStorage')}(6)
                                                </Text>
                                                <Text numberOfLines={2} ellipsizeMode="tail">
                                                    {item?.numberOfDaysStorage ? toDotNumberUnit(item.numberOfDaysStorage) : '_'}
                                                </Text>
                                            </VStack>
                                            <VStack className="flex-1 gap-2">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.quantity')}(7)
                                                </Text>
                                                {/* <Text numberOfLines={2} ellipsizeMode="tail">
                                                {item?.liquidationQuantity ? toDotNumberUnit(item.liquidationQuantity) : '_'}
                                            </Text> */}
                                                <CurrencyInput value={item.liquidationQuantity} onChange={function (value: number): void {
                                                    setListDetail2s((prev) =>
                                                        prev.map((i) =>
                                                            i.ticketReturnLiquidatorRequestOrderDetail2Id === item.ticketReturnLiquidatorRequestOrderDetail2Id
                                                                ? { ...i, liquidationQuantity: value }
                                                                : i
                                                        )
                                                    );
                                                }} />
                                            </VStack>
                                        </HStack>
                                        {/* <Text className="text-slate-800 font-semibold text-md italic">
                                        {t('lottery.total')}(7): {toDotNumberUnit(sumColumn2('liquidationQuantity'))}
                                    </Text> */}
                                        {index !== listDetail2s.length - 1 && <Divider className="mb-5" />}
                                    </VStack>

                                ))}
                                <HStack className="justify-between items-center">
                                    <Text className="text-slate-800 font-semibold text-md flex-3"
                                    >
                                        {t('lottery.theTraditionalLotteryTicketWonAPrizeButTheCustomerDidNotReceiveThePrize')}
                                    </Text>
                                    <Button onPress={addDetail3} className='flex-1'>
                                        <ButtonText>{t('lottery.add')}</ButtonText>
                                    </Button>
                                </HStack>
                                {listDetail3s.map((item, index) => (
                                    <VStack key={index} className="border border-border-300 rounded-lg p-4 justify-between gap-5" space="sm">
                                        <HStack className='justify-between'>
                                            <Text className="text-md font-medium text-typography-900">
                                                {t('com.stt')}(1): {index + 1}
                                            </Text>
                                            <Icon
                                                as={TrashIcon}
                                                className="text-red-600"
                                                onPress={() => handleDeleteItem3(item.ticketReturnLiquidatorRequestOrderDetail3Id)}
                                            />
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1 gap-1">
                                                <CmInput
                                                    isReadOnly={isLoading}
                                                    className="flex-1"
                                                    type="select"
                                                    label={`${t('lottery.symbol')}(2)`}
                                                    placeholder={t("lottery.chooseTicketPeriod")}
                                                    isRequired={true}
                                                    isShowNotSelectedOption={false}
                                                    onInputChange={function (value: string): void {
                                                        onChooseTicketPeriod3(item.ticketReturnLiquidatorRequestOrderDetail3Id, value);
                                                    }}
                                                    options={ticketPeriods?.map((e) => ({
                                                        label: e.ticketPeriodId,
                                                        value: e.ticketPeriodId ?? "",
                                                    }))}
                                                    inputText={item.ticketPeriodId ?? ""}
                                                />
                                            </VStack>
                                            <VStack className="flex-1 gap-2">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.rewardDate')}(3)
                                                </Text>
                                                <Text numberOfLines={2} ellipsizeMode="tail">
                                                    {item?.rewardDate ? moment(item.rewardDate).format('DD/MM/YYYY') : '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>

                                        <HStack className="gap-2">
                                            <VStack className="flex-1 gap-2">
                                                {/* <Text className="font-medium text-slate-500">
                                                {t('lottery.repositoryEntryDate')}(4)
                                            </Text>
                                            <Text numberOfLines={2} ellipsizeMode="tail">
                                                {item?.storageDate ? moment(item.storageDate).format('DD/MM/YYYY') : '_'}
                                            </Text> */}
                                                <CmInput
                                                    className="w-full flex-1"
                                                    label={`${t('lottery.repositoryEntryDate')}(4)`}
                                                    handleKeyPress={handleKeyPress}
                                                    errors={errors}
                                                    isReadOnly={true}
                                                    validationSchema={schema}
                                                    isRequired={true}
                                                    inputText={item.storageDate}
                                                    onInputChange={(value) => {
                                                        setListDetail3s((prev) =>
                                                            prev.map((i) =>
                                                                i.ticketReturnLiquidatorRequestOrderDetail3Id === item.ticketReturnLiquidatorRequestOrderDetail3Id
                                                                    ? { ...i, storageDate: value }
                                                                    : i
                                                            )
                                                        );
                                                    }}

                                                    type='datepicker' />
                                            </VStack>
                                            <VStack className="flex-1 gap-2">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.storageExpirationDate')}(5)
                                                </Text>
                                                <Text numberOfLines={2} ellipsizeMode="tail">
                                                    {item?.storageExpirationDate ? moment(item.storageExpirationDate).format('DD/MM/YYYY') : '_'}
                                                </Text>
                                            </VStack>

                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1 gap-2">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.numberOfDaysOfStorage')}(6)
                                                </Text>
                                                <Text numberOfLines={2} ellipsizeMode="tail">
                                                    {item?.numberOfDaysStorage ? toDotNumberUnit(item.numberOfDaysStorage) : '_'}
                                                </Text>
                                            </VStack>
                                            <VStack className="flex-1 gap-2">
                                                <Text className="font-medium text-slate-500">
                                                    {t('lottery.quantity')}(7)
                                                </Text>
                                                {/* <Text numberOfLines={2} ellipsizeMode="tail">
                                                {item?.liquidationQuantity ? toDotNumberUnit(item.liquidationQuantity) : '_'}
                                            </Text> */}
                                                <CurrencyInput value={item.liquidationQuantity} onChange={function (value: number): void {
                                                    setListDetail3s((prev) =>
                                                        prev.map((i) =>
                                                            i.ticketReturnLiquidatorRequestOrderDetail3Id === item.ticketReturnLiquidatorRequestOrderDetail3Id
                                                                ? { ...i, liquidationQuantity: value }
                                                                : i
                                                        )
                                                    );
                                                }} />
                                            </VStack>
                                        </HStack>
                                        {/* <Text className="text-slate-800 font-semibold text-md italic">
                                        {t('lottery.total')}(7): {toDotNumberUnit(sumColumn2('liquidationQuantity'))}
                                    </Text> */}
                                        {index !== listDetail3s.length - 1 && <Divider className="mb-5" />}
                                    </VStack>

                                ))}
                            </VStack>
                        </ScrollView>
                    </KeyboardAvoidingView>

                )}


            </VStack>

            {
                !isUserLoading || !isReturnTicketTransferStorageOrdersLoading ? <Button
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
                setValue('ticketReturnLiquidatorRequestOrderDate', date)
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

export default CreateTicketReturnLiquidatorRequestOrder;