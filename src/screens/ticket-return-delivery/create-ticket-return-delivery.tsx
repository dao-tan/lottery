import {
    Box,
    Button,
    ButtonText,
    Divider,
    HStack,
    Pressable,
    ScrollView,
    Text,
    Textarea,
    TextareaInput,
    View,
    VStack
} from "../../components/ui";

import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomerSegmentedControl";
import { useUser } from "@/src/hooks";
import { ReturnTicketTransferStorageOrderDetailRes, ReturnTicketTransferStorageOrderItemDetailIRes, ReturnTicketTransferStorageOrderReq } from "@/src/hooks/domain/return-ticket-transfer-order/type";
import { useReturnTicketTransferOrder } from "@/src/hooks/domain/return-ticket-transfer-order/use-return-ticket-transfer-order";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { useTicketReturnCounting2stOrder } from "@/src/hooks/domain/ticket-return-counting-2st-order/useTicketReturnCounting2stOrder";
import { Footer } from "@expo/html-elements";
import { zodResolver } from "@hookform/resolvers/zod";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { t } from "i18next";
import { flattenDeep, uniq } from "lodash";
import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform } from "react-native";
import { v4 } from "react-native-uuid/dist/v4";
import { z } from "zod";
import CalendarPicker from "../../components/system/calendar/calendar";
import CurrencyInput from "../../components/system/curency-input/curency-input";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import Refresh from '../../components/ui/error/error';
import MobileHeader from '../../components/ui/header/header';
import { useCommonCode } from "../../hooks/domain/common-code/use-common-code";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";

export interface GroupedPackageViewGrouped {
    id: string;
    name: string;
    totalTickets: number | null;
    packages: GroupedPackageView[];
}
export interface GroupedPackageView {
    rowSpan: number;
    id: string; // ID nguoi
    name: string; // Tên người
    packageCode: string; // Mã bao
    totalTickets: number; // Tổng số vé trong nhóm
    ticketPerBag: number; // Số vé trên mỗi bao
    ticketPerCodeNumber: { codeNumber?: string, total?: number, ticketReturnCounting2stOrderDetailId: string }[]; // Số vé trên mỗi bao
    codeNumberPerBag: number; // Số mã vé trong mỗi bao
    details: string[][]; // Danh sách mã vé được chia thành các hàng
    ticketReturnCounting2stOrderDetailId: string,
    ticketReturnOrderId: string,
    performerId: string,
    returnTicketTransferStorageOrderDetailId: string;
    returnTicketTransferStorageOrderId: string;
}
const CreateTicketReturnDeliveryScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketReturnDeliveryScreen> }) => {
    const action = route.params.action;
    const ticketReturnDeliveryCreateSchema = z.object({
        returnTicketTransferStorageOrderId: z.string(),//MA BANG KE
        returnTicketTransferStorageOrderDate: z.string().min(1, t("lottery.required"),),//NGAY BANG KE
        zoneName: z.string(),
        ticketPeriod: z.string(),
        rewardDate: z.string(),
        ticketTypeName: z.string(),
        ticketTypePrice: z.string(),
        deliveryByName: z.string(),
        deliveryByDepartment: z.string(),
        receiveByName: z.string(),
        receiveByDepartment: z.string(),
        returnTicketBagCount: z.string(),
        returnTicketCount: z.string(),
        remark: z.string(),
    });
    const [createReq, setCreateReq] = useState<ReturnTicketTransferStorageOrderDetailRes>({
        returnTicketTransferStorageOrderId: null,
        returnTicketTransferStorageOrderDate: null,
        stockZoneId: null,
        statusId: "RETURN_TICKET_TRANSFER_STORAGE_ORDER_STATUS_NEW",
        statusColor: "#475569",
        statusName: "Tạo mới",
        ticketPeriodId: null,
        deliveryById: null,
        receivedById: null,
        requestId: null,
        remark: null,
        isUsed: true,
        details: []
    });
    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [returnTicketTransferOrderDetailViews, setReturnTicketTransferOrderDetailViews] = useState<GroupedPackageViewGrouped[]>([]);

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);

    const { useCommonCodeById } = useCommonCode(); // use common code
    const { data: zones, refetch: getZone } = useCommonCodeById('STOCK_ZONE');
    const { userGetAllTicketPeriod } = useTicketPeriod(); // use ticket period
    const { data: ticketPeriods, refetch: getTicketPeriod } = userGetAllTicketPeriod({ticketPeriodStatusId: 'TICKET_PERIOD_STATUS_CONFIRMED'});
    
    const { useGetAllUserQuery } = useUser();
    const { data: users } = useGetAllUserQuery({ activeFlag: 'Y' });
    const [tabIndex, setTabIndex] = React.useState(0);
    // const { data: details, isSuccess: isGetDetailSucess, isLoading: isGetDetailLoading, refetch: getDetail } = useGetDetailsFromTicketRewardedWorkOrderDetailTickets({ ticketTypePriceId: createReq.ticketTypePriceId, startDate: createReq.stubsComparedDateStartDate, endDate: createReq.stubsComparedDateEndDate });
    
    const [total, setTotal] = useState<{ codeNumber: number | null, packageCode: number | null, countedQuantity: number | null }>({ codeNumber: null, packageCode: null, countedQuantity: null });
    const [error, setError] = useState<{
        message: string;
        title: string;
    }>(null);
    
    const {useGetAllTicketReturnCounting2stOrder} = useTicketReturnCounting2stOrder();
    const { data: details, isSuccess: isGetDetailSuccess, isLoading: isGetDetailLoading, refetch: getDetail } = useGetAllTicketReturnCounting2stOrder({ status: 'CODE_NUMBER_STATUS_APPROVED', hasTransferOrder: false, ticketPeriodId: createReq.ticketPeriodId,  exceptTransferOrderId:createReq.returnTicketTransferStorageOrderId  });
    const { useGetByIdReturnTicketTransferOrderQuery, useReturnTicketTransferOrderUpdateMutation,useReturnTicketTransferOrderCreateMutation } = useReturnTicketTransferOrder();
    const { mutateAsync: update } = useReturnTicketTransferOrderUpdateMutation();
    const { mutateAsync: create } = useReturnTicketTransferOrderCreateMutation();
    const [prefix, setPrefix] = useState<string>('');
    const { data: res, isSuccess:isDetailSuccess, isError, refetch } = action === Actions.Edit ? useGetByIdReturnTicketTransferOrderQuery(route.params.id): { data: null, };
    const { control, handleSubmit, getValues, setValue, formState: { errors }, reset } = useForm<ticketReturnDeliveryCreateSchemaType>({
        resolver: zodResolver(ticketReturnDeliveryCreateSchema),
        defaultValues: {
        },
    });
    const isNullOrWhiteSpace = (str: string | null) => {
        return !str || /^\s*$/.test(str);
    }
    function groupByIdAndName(packages: GroupedPackageView[]): GroupedPackageViewGrouped[] {
    const grouped = packages.reduce((acc, pkg) => {
        const key = `${pkg.id}-${pkg.name}`;
        if (!acc[key]) {
            acc[key] = {
                id: pkg.id,
                name: pkg.name,
                totalTickets: pkg.totalTickets,
                packages: []
            };
        }
        acc[key].packages.push(pkg);
        return acc;
        }, {} as { [key: string]: GroupedPackageViewGrouped });

        return Object.values(grouped);
    }

    const splitDetailsToRows = (details: number[], chunkSize: number): number[][] => {
        const rows = [];
        for (let i = 0; i < details.length; i += chunkSize) {
            rows.push(details.slice(i, i + chunkSize));
        }
        
        // Bổ sung giá trị null cho các hàng chưa đủ kích thước
        rows.forEach(row => {
            while (row.length < chunkSize) {
                row.push(null);
            }
        });
        return rows;
    }
    const getRowspanAndTotalTicket = (id: string, arr: GroupedPackageView[]): { rowSpan: number, total: number } => {
            let a = arr.filter(t => t.performerId === id);
            let rowSpan = 0;
            let total = 0;
            a.forEach((e) => {
                rowSpan += e.details.length,
                    total += e.ticketPerBag
            })
    
    
            return { rowSpan: rowSpan, total: total };
        }
    const groupByPackageCode = (data: ReturnTicketTransferStorageOrderItemDetailIRes[], chunkSize: number): GroupedPackageView[] => {
            const grouped = data.reduce((acc, curr) => {
                const { packageCodes, countedQuantity, codeNumber, performerId, performerName, ticketReturnCounting2stOrderDetailId,
                    returnTicketTransferStorageOrderDetailId,
                    returnTicketTransferStorageOrderId,
                    ticketReturnOrderId } = curr;
        
                if (!packageCodes || !performerId) {
                    return acc;
                }
                for (let index = 0; index < packageCodes.length; index++) {
                    const packageCode = packageCodes[index];
                    if (!acc[`${performerId}:${packageCode}`]) {
                        acc[`${performerId}:${packageCode}`] = {
                            packageCode: packageCode,
                            totalTickets: 0,
                            details: [],
                            ticketPerBag: 0,
                            id: performerId,
                            name: performerName,
                            ticketReturnCounting2stOrderDetailId: ticketReturnCounting2stOrderDetailId,
                            ticketReturnOrderId: ticketReturnOrderId,
                            performerId: performerId,
                            returnTicketTransferStorageOrderDetailId: returnTicketTransferStorageOrderDetailId,
                            returnTicketTransferStorageOrderId: returnTicketTransferStorageOrderId
                        };
                    }
                    acc[`${performerId}:${packageCode}`].details.push(codeNumber);
                    acc[`${performerId}:${packageCode}`].codeNumberPerBag = acc[`${performerId}:${packageCode}`].details.length;
                    acc[`${performerId}:${packageCode}`].ticketPerCodeNumber = acc[`${performerId}:${packageCode}`].details.map(e => ({
                        codeNumber: e,
                        total: data.find(t => t.codeNumber == e)?.countedQuantity ?? 0,
                        ticketReturnCounting2stOrderDetailId: data.find(t => t.codeNumber == e)?.ticketReturnCounting2stOrderDetailId ?? 0
                    })).filter(e => e.codeNumber !== null);
                }
        
                if (acc[`${performerId}:${packageCodes[0]}`] && acc[`${performerId}:${packageCodes[0]}`].ticketPerBag != null) {
                    acc[`${performerId}:${packageCodes[0]}`].ticketPerBag += countedQuantity ?? 0;
                }
                return acc;
            }, {});
            
            return (Object.values(grouped) as any[]).map(group => ({
                ...group,
                details: splitDetailsToRows(group.details, chunkSize),
            }));
        }
    const mapToDataViewRes = (data: ReturnTicketTransferStorageOrderItemDetailIRes[]): GroupedPackageView[] => {
        
        const result = groupByPackageCode(data, 6);
        setTotal({
            packageCode: new Set(result.map(e => e.packageCode)).size,
            codeNumber: uniq(flattenDeep(createReq.details.map(d => d.codeNumber))).length,
            countedQuantity: createReq.details.reduce((sum, group) => sum + group.countedQuantity, 0)
        })

        result.forEach(e => {
            let item = getRowspanAndTotalTicket(e.performerId, result)
            e.rowSpan = item.rowSpan,
                e.totalTickets = item.total
        })
        return result;

    }
    useEffect(() => {
        if(total.packageCode!= null && total.countedQuantity != null){
            console.log(total);
            
            setValue('returnTicketBagCount',total.packageCode.toString())
            setValue('returnTicketCount',total.countedQuantity.toString())
        }
    }, [total]);

    type ticketReturnDeliveryCreateSchemaType = z.infer<typeof ticketReturnDeliveryCreateSchema>;
    const getInformationTicket = async () => {
        if (isNullOrWhiteSpace(createReq.ticketPeriodId)) return
        await getDetail();
        if (details && details.length !=0){
            createReq.details = details.map(e => ({
                ...e,
                reason:null,
                bigBundle: e.bigBundle,
                codeNumber: e.codeNumber,
                countedQuantity: e.countedQuantity,
                packageCodes: e.packageCodes,
                performerId: e.performerId,
                performerName: e.performerName,
                ticketReturnCounting2stOrderDetailId: e.ticketReturnCounting2stOrderDetailId,
                ticketReturnOrderId: e.ticketReturnOrderId,
                returnTicketTransferStorageOrderDetailId: v4(),
                returnTicketTransferStorageOrderId :createReq.returnTicketTransferStorageOrderId,

            }));
            setReturnTicketTransferOrderDetailViews(
                groupByIdAndName(mapToDataViewRes(createReq.details.map(e => ({
                    packageCodes: e.packageCodes, countedQuantity: e.countedQuantity, codeNumber: e.codeNumber, performerId: e.performerId, performerName: e.performerName, ticketReturnCounting2stOrderDetailId: e.ticketReturnCounting2stOrderDetailId,
                    ticketReturnOrderId: e.ticketReturnOrderId,
                    returnTicketTransferStorageOrderDetailId: e.returnTicketTransferStorageOrderDetailId,
                    returnTicketTransferStorageOrderId: e.returnTicketTransferStorageOrderId,
                }))).sort((a, b) => a.id.localeCompare(b.id)))
            )
            
        }
    }
    useEffect(() => {
        const entity = returnTicketTransferOrderDetailViews.find(e => e.packages.length && e.packages.some(pkg => pkg.details.length && pkg.details.some(d => d.some(d1 => d1 !== null))));
        const calculatedPrefix = entity ? entity.packages.find(pkg => pkg.details.some(d => d.some(d1 => d1 !== null)))?.details[0][0]?.slice(0, 2) : null;
        setPrefix(calculatedPrefix);
    }, [returnTicketTransferOrderDetailViews]);

    const onSubmit = async () => {
        if (isNullOrWhiteSpace(createReq.returnTicketTransferStorageOrderDate) || isNullOrWhiteSpace(createReq.stockZoneId) || isNullOrWhiteSpace(createReq.ticketPeriodId)) {
            setError({ title: 'lottery.error', message: 'lottery.pleaseEnterFullRequired' });
            setIsDialogOpenError(true);
            return
        }
        if (action == Actions.New) {
            try {
                let returnTicketTransferStorageOrderReq :ReturnTicketTransferStorageOrderReq = createReq 
                setIsLoading(true);
                await create(returnTicketTransferStorageOrderReq);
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
                let returnTicketTransferStorageOrderReq :ReturnTicketTransferStorageOrderReq = createReq 
                setIsLoading(true);
                await update({id:returnTicketTransferStorageOrderReq.returnTicketTransferStorageOrderId, body:returnTicketTransferStorageOrderReq});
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



    useEffect(() => {
        if (isDetailSuccess && res && action == Actions.Edit) {
            reset({
                deliveryByDepartment: res.delivererDepartment,
                deliveryByName: res.deliveryByName,
                receiveByDepartment: res.receiverDepartment,
                receiveByName: res.receivedByName,
                remark: res.remark,
                returnTicketCount: res.returnTicketCount.toString(),
                returnTicketBagCount: res.returnTicketBagCount.toString(),
                returnTicketTransferStorageOrderDate: res.returnTicketTransferStorageOrderDate,
                returnTicketTransferStorageOrderId: res.returnTicketTransferStorageOrderId,
                rewardDate: res.rewardDate,
                ticketPeriod: res.ticketPeriodId,
                ticketTypePrice: res.ticketTypePriceValue.toString(),
                zoneName: res.zoneName,
                ticketTypeName: res.ticketTypeName,
            });

            if (res && res.details) {
                createReq.details = res.details
                createReq.returnTicketTransferStorageOrderId = res.returnTicketTransferStorageOrderId
                createReq.returnTicketTransferStorageOrderDate = res.returnTicketTransferStorageOrderDate
                createReq.stockZoneId = res.stockZoneId
                createReq.ticketPeriodId = res.ticketPeriodId
                createReq.deliveryById = res.deliveryById
                createReq.receivedById = res.receivedById
                createReq.requestId = res.requestId
                createReq.remark = res.remark
                createReq.isUsed = res.isUsed
                createReq.statusId = res.statusId
                createReq.statusColor = res.statusColor
                createReq.statusName = res.statusName
                
                setReturnTicketTransferOrderDetailViews(
                    groupByIdAndName(mapToDataViewRes(res.details.map(e => ({
                        packageCodes: e.packageCodes, countedQuantity: e.countedQuantity, codeNumber: e.codeNumber, performerId: e.performerId, performerName: e.performerName, ticketReturnCounting2stOrderDetailId: e.ticketReturnCounting2stOrderDetailId,
                        ticketReturnOrderId: e.ticketReturnOrderId,
                        returnTicketTransferStorageOrderDetailId: e.returnTicketTransferStorageOrderDetailId,
                        returnTicketTransferStorageOrderId: e.returnTicketTransferStorageOrderId,
                    }))).sort((a, b) => a.id.localeCompare(b.id)))
    
                )
            }
        }
    }, [res]);

    const [isCalendarVisible, setCalendarVisible] = useState(false);

    const showCalendar = () => {
        setCalendarVisible(true);
    };
    const onRefresh = useCallback(() => {
        // setRefreshing(true);
        // setTimeout(async () => {
        //     setRefreshing(false);
        //     await refetch();
        // }, 2000);
    }, []);
    return (
        <View className="h-full w-full bg-background-0">
            <Box className="md:hidden">
                <MobileHeader title={t('lottery.ticketReturnDelivery')} />
            </Box>
            <CustomSegmentedControl
                values={[t('lottery.general'), t('lottery.handoverInformation')]}
                selectedIndex={tabIndex}
                onChange={
                    setTabIndex}
            />
            {tabIndex == 0 && (
                 <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
                                                                                        style={{ flex: 1 }}>
                <View className="h-full w-full bg-background-0 flex-1">
                    <VStack className="flex-1">
                       
                        <VStack className="h-full w-full bg-background-0">
                             
                            {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (
                               
                                    <ScrollView >
                                    <VStack className="gap-4 p-4 w-full">
                                        <CmFormInput
                                            className="w-full"
                                            name="returnTicketTransferStorageOrderId"
                                            control={control}
                                            placeholder="lottery.autoGenerateCode"
                                            label="lottery.votes"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading || action == Actions.Edit}
                                            validationSchema={ticketReturnDeliveryCreateSchema}
                                            onInputChange={function (value: string): void {
                                                createReq.returnTicketTransferStorageOrderId = value
                                            }}
                                        />
                                        <Pressable onPress={showCalendar}>
                                            <CmFormInput
                                                className="w-full"
                                                name="returnTicketTransferStorageOrderDate"
                                                control={control}
                                                label="lottery.deliveryDate"
                                                handleKeyPress={handleKeyPress}
                                                errors={errors}
                                                isReadOnly={true}
                                                validationSchema={ticketReturnDeliveryCreateSchema}
                                                isRequired={true}
                                                handleInPutPress={() => showCalendar()}
                                                type="datepicker" />
                                        </Pressable>
                                        <CmFormInput
                                            className="w-full"
                                            name="zoneName"
                                            control={control}
                                            label="lottery.warehouse"
                                            isReadOnly={Actions.Edit == action}
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            validationSchema={ticketReturnDeliveryCreateSchema}
                                            type="select"
                                            isRequired={true}
                                            options={zones?.map((e) => ({
                                                label: e.name ?? '',
                                                value: e.id ?? "",
                                            }))}
                                            onInputChange={function (value: string): void {
                                                createReq.stockZoneId = value;
                                            }}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="ticketPeriod"
                                            control={control}
                                            label="lottery.ticketPeriod"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            validationSchema={ticketReturnDeliveryCreateSchema}
                                            type="select"
                                            isRequired={true}
                                            options={ticketPeriods?.map((e) => ({
                                                label: e.ticketPeriodId ?? '',
                                                value: e.ticketPeriodId ?? "",
                                            }))}
                                            onInputChange={function (value: string): void {
                                                createReq.ticketPeriodId = value;
                                                setValue('rewardDate' , ticketPeriods?.find(e => e.ticketPeriodId == value)?.rewardDate ?? '')
                                                setValue('ticketTypeName' , ticketPeriods?.find(e => e.ticketPeriodId == value)?.ticketTypeName ?? '')
                                                setValue('ticketTypePrice' , ticketPeriods?.find(e => e.ticketPeriodId == value)?.ticketTypePriceName ?? '')
                                            }}
                                        />
                                         <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="rewardDate"
                                            control={control}
                                            label="lottery.rewardDate"
                                            type="datepicker"
                                            isReadOnly={true}
                                            validationSchema={ticketReturnDeliveryCreateSchema}
                                            errors={errors}
                                        />
                                         <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="ticketTypeName"
                                            control={control}
                                            label="lottery.ticketType"
                                            type="text"
                                            isReadOnly={true}
                                            validationSchema={ticketReturnDeliveryCreateSchema}
                                            errors={errors}
                                        />
                                        <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="ticketTypePrice"
                                            control={control}
                                            label="lottery.faceValue"
                                            type="text"
                                            isReadOnly={true}
                                            validationSchema={ticketReturnDeliveryCreateSchema}
                                            errors={errors}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="deliveryByName"
                                            control={control}
                                            label="lottery.deliver"
                                            isReadOnly={Actions.Edit == action}
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            validationSchema={ticketReturnDeliveryCreateSchema}
                                            type="select"
                                            options={users?.map((e) => ({
                                                label: e.fullName?? '',
                                                value: e.id ?? "",
                                            }))}
                                            onInputChange={function (value: string): void {
                                                createReq.deliveryById = value;
                                                setValue('deliveryByDepartment' , users?.find(e => e.id == value)?.departmentName ?? '')
                                            }}
                                        />
                                        <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="deliveryByDepartment"
                                            control={control}
                                            label="lottery.position"
                                            type="text"
                                            isReadOnly={true}
                                            validationSchema={ticketReturnDeliveryCreateSchema}
                                            errors={errors}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="receiveByName"
                                            control={control}
                                            label="lottery.receiveBy"
                                            isReadOnly={Actions.Edit == action}
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            validationSchema={ticketReturnDeliveryCreateSchema}
                                            type="select"
                                            options={users?.map((e) => ({
                                                label: e.fullName ?? '',
                                                value: e.id ?? "",
                                            }))}
                                            onInputChange={function (value: string): void {
                                                createReq.receivedById = value;
                                                setValue('receiveByDepartment' , users?.find(e => e.id == value)?.departmentName ?? '')
                                            }}
                                        />
                                        <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="receiveByDepartment"
                                            control={control}
                                            label="lottery.position"
                                            type="text"
                                            isReadOnly={true}
                                            validationSchema={ticketReturnDeliveryCreateSchema}
                                            errors={errors}
                                        />
                                        <Text className="text-lg text-black font-medium">
                                            {t('lottery.coversTicketsQuantity')}
                                        </Text>
                                        <CurrencyInput isDisabled={true} value={ total.packageCode} onChange={function (value: number): void {
                                        } }/>
                                        <Text className="text-lg text-black font-medium">
                                            {t('lottery.quantityTicket')}
                                        </Text>
                                        <CurrencyInput isDisabled={true} value={ total.countedQuantity} onChange={function (value: number): void {
                                        } }/>
                                        <Text className="text-lg text-black font-medium">
                                            {t('lottery.note')}
                                        </Text>
                                        <Textarea size="lg" isReadOnly={isLoading}>
                                            <TextareaInput className='text-black text-xl' defaultValue={createReq.remark ?? ''}
                                                onChangeText={(value) => {
                                                    createReq.remark = value;
                                                }}
                                            />
                                        </Textarea>
                                    </VStack>
                                    </ScrollView>
                            )}
                            <Footer className="pt-2 bg-white border-t border-border-300">
                                <Button
                                    className="m-3  bg-primary"
                                    size="md"
                                    variant="solid"
                                    onPress={onSubmit}
                                    disabled={isLoading || isGetDetailLoading}
                                >
                                    {!isLoading || !isGetDetailLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                                </Button>
                            </Footer>
                            </VStack>
                            
                    </VStack>
                    </View>
                </KeyboardAvoidingView>
                    
            )}
            {tabIndex == 1 && (
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        
                            // Details
                            <View className="h-full pt-3 flex-1">

                                <ScrollView>
                                    <Button
                                            className="m-3  bg-primary"
                                            size="md"
                                            variant="solid"
                                            onPress={getInformationTicket}
                                            disabled={isLoading || isGetDetailLoading}
                                        >
                                        {!isLoading || !isGetDetailLoading ? <ButtonText>{t('lottery.getTicketInformation')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                                    </Button>
                                    <VStack className="my-4 gap-5 px-4">
                                        {Array.isArray(returnTicketTransferOrderDetailViews) && returnTicketTransferOrderDetailViews.length > 0 ? (
                                            returnTicketTransferOrderDetailViews.map((data, i) => (
                                                <VStack key={data.id} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                                    <Text className="text-xl text-black font-medium">
                                                        {data.name}
                                                    </Text>
                                                    <Divider></Divider>
                                                    {Array.isArray(data.packages) && data.packages.length > 0 ? (
                                                        data.packages.map((p, i) => (
                                                            <VStack className="gap-4" key={i}>
                                                                <Text className="font-medium">{t('lottery.envelopeCode')}: {p?.packageCode}</Text>
                                                                <Text className="font-medium">{t('lottery.quantityCoupons')}: {new Intl.NumberFormat('vi-VN').format(p?.codeNumberPerBag)} </Text>
                                                                <Text className="font-medium">{t('lottery.couponCodeDetails')} {prefix ? '( ' + prefix + "... )" : null} :</Text>
                                                                <VStack>
                                                                    {p?.details?.map((d, i) =>
                                                                        <HStack key={i} className="">
                                                                            {d.map((e, i) => (
                                                                                <Text key={i}> {e ? e.slice(2) : null} </Text>
                                                                            ))}
                                                                        </HStack>
                                                                    )}
                                                                </VStack>
                                                                <Divider></Divider>
                                                            </VStack>

                                                        ))) : null}
                                                    <Text className="text-black text-xl font-medium">
                                                        {t('lottery.totalVotes')}: {new Intl.NumberFormat('vi-VN').format(data?.totalTickets)}
                                                    </Text>
                                                </VStack>
                                            ))
                                        ) : null}
                                    </VStack>

                                    {/* <Actionsheet
                                        isOpen={modalVisible}
                                        onClose={() => setModalVisible(false)}
                                        className="flex justify-end"
                                    >
                                        <ActionsheetBackdrop></ActionsheetBackdrop>
                                        <ActionsheetContent >
                                            <ActionsheetDragIndicatorWrapper>
                                                <ActionsheetDragIndicator />
                                            </ActionsheetDragIndicatorWrapper>
                                            <View className="bg-white  p-5 rounded-lg w-full h-[80vh]">
                                                <ScrollView>
                                                    <VStack className="my-4 gap-5 px-4">
                                                        {Array.isArray(childrendDatas) && childrendDatas.length > 0 ? (
                                                            childrendDatas.map((item, index) => {
                                                                return (
                                                                    <Pressable key={index}>
                                                                        <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                                                            <Text
                                                                                className="text-typography-900 text-base font-medium"
                                                                                numberOfLines={2} // Limit to 2 lines
                                                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                                                            >
                                                                                {t('lottery.winningPrize')}:  {new Intl.NumberFormat('de-DE').format(item.prizePrice)}
                                                                            </Text>
                                                                            <HStack space="sm" reversed={false} >
                                                                                <Text
                                                                                    className="text-typography-900 text-base font-medium"
                                                                                >{t('lottery.qtyByAgency')}: </Text>
                                                                                <Text>{item.quantity}</Text>
                                                                            </HStack>
                                                                        </VStack>
                                                                    </Pressable>
                                                                );
                                                            })
                                                        ) : null}
                                                    </VStack>
                                                </ScrollView>
                                                <HStack className="text-lg my-2 p-4 justify-between bg-white border-t border-b border-border-300 fixed bottom-0 left-0 right-0">
                                                    <HStack className="gap-2">
                                                        <Text className="text-slate-800 font-semibold">
                                                            {t('lottery.quantity(ticket)')}:
                                                        </Text>
                                                        <Text className="text-slate-800 text-base font-semibold">
                                                            {new Intl.NumberFormat('de-DE').format(totalChildQuantity ?? 0)}
                                                        </Text>
                                                    </HStack>
                                                    <HStack className="gap-2">
                                                        <Text className="text-slate-800 font-semibold">
                                                            {t('lottery.intoMoney')}:
                                                        </Text>
                                                        <Text className="text-slate-800 text-base font-semibold">
                                                            {new Intl.NumberFormat('de-DE').format(res.returnTicketCount ?? 0)}
                                                        </Text>
                                                    </HStack>
                                                </HStack>
                                                <Button onPress={() => setModalVisible(false)}>
                                                    <Text className="text-white">Close</Text>
                                                </Button>
                                            </View>

                                        </ActionsheetContent>
                                    </Actionsheet> */}
                                </ScrollView>
                                <Footer>
                                    <VStack className="p-3 bg-white border-t border-border-300">
                                        <HStack className="gap-2 justify-between">
                                            <Text className="text-black text-xl font-medium">
                                                {t('lottery.totalNumberVotesPerBag')}:
                                            </Text>
                                            <Text className="text-black text-xl font-medium">
                                                {new Intl.NumberFormat('de-DE').format(total.codeNumber ?? 0)}
                                            </Text>
                                        </HStack>
                                        <HStack className="gap-2 justify-between">
                                            <Text className="text-black text-xl font-medium">
                                                {t('lottery.totalTickets')}:
                                            </Text>
                                            <Text className="text-black text-xl font-medium">
                                                {new Intl.NumberFormat('de-DE').format(total?.countedQuantity ?? 0)}
                                            </Text>
                                        </HStack>
                                    </VStack>
                                </Footer>
                                <Button
                                    className="m-3 bg-primary"
                                    size="md"
                                    variant="solid"
                                    onPress={onSubmit}
                                    disabled={isLoading ||isGetDetailLoading}
                                >
                                    {!isLoading || !isGetDetailLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                                </Button>
                            </View>
                    )
                )
                }
            <CalendarPicker visible={isCalendarVisible} onClose={function (): void {
                setCalendarVisible(false)
            }} onDateSelect={function (date: string): void {
                setValue('returnTicketTransferStorageOrderDate', date)
                createReq.returnTicketTransferStorageOrderDate = date;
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
                title={t(error?.title)}
                description={t(error?.message)}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
        </View>
    );
};
export { CreateTicketReturnDeliveryScreen };

