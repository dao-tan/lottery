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
import { ActivityIndicator, Keyboard } from "react-native";
import { z } from "zod";
import MobileHeader from "../../components/ui/header/header";

import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomerSegmentedControl";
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
import { useTicketPrintingPlan } from "@/src/hooks/domain/ticket-printing-plan/useTicketPrintingPlan";
import { useCommonCode } from "@/src/hooks/domain/common-code/use-common-code";
import { useTicketPrintingStockIn } from "@/src/hooks/domain/ticket-printing-stock-in/use-ticket-printing-stock-in";
import { TicketPrintingStockInRes } from "@/src/hooks/domain/ticket-printing-stock-in/types";

const CreateTicketPrintingStockInScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateTicketPrintingStockInScreen> }) => {
    const action = route.params.action;
    const customerCreateSchema = z.object({
        ticketPrintingStockInId: z.string(),//Số Phiếu
        ticketPrintingStockInDate: z.string().min(1, t("lottery.required"),),//Ngày nhập kho
        stockZoneId: z.string().min(1, t("lottery.required")),//Kho
        stockZoneName: z.string().min(1, t("lottery.required")),//Tên kho
        statusId: z.string().min(1, t("lottery.required"),),//Trạng thái
        statusName: z.string(),//Tên trạng thái
        statusColor: z.string(),//Màu trạng thái
        ticketPrintingPlanId: z.string().min(1, t("lottery.required"),),//Kế hoạch in vé
        vendorName: z.string(),//Nhà cung cấp
        deliveryByName: z.string().min(1, t("lottery.required"),),//Người giao
        stockOutId: z.string(),//Số phiếu xuất kho
        remark: z.string(),//Ghi chú
        ticketPeriodId: z.string(),//Kỳ vé
        rewardDate: z.string(),//Ngày mở thưởng
        ticketTypeName: z.string(),//Loại vé
        ticketTypePriceName: z.string(),//Tên mệnh giá vé
        printingQuantity: z.string(),//SL theo chứng từ
        stockInQuantity: z.string(),//SL theo thực nhận
        price: z.string(),//Đơn giá
        totalAmount: z.string(),//Thành tiền
        qrDeliveryByName: z.string().min(1, t("lottery.required"),),//Người gửi
        qrDeliveryByPhone: z.string().min(1, t("lottery.required"),),//Số điện thoại
        qrDeliveryByEmail: z.string().min(1, t("lottery.required"),),//Địa chỉ email
        qrReceivedByName: z.string().min(1, t("lottery.required"),),//Người nhận
        qrReceivedByPhone: z.string().min(1, t("lottery.required"),),//Số điện thoại
        qrReceivedByEmail: z.string().min(1, t("lottery.required"),),//Địa chỉ email
        requestId: z.string().nullable(),//Yêu cầu
        isUsed: z.boolean(),//Trạng thái sử dụng
    });
    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const isNullOrWhiteSpace = (str: string | undefined | null) => {
        return !str || /^\s*$/.test(str);
    }

    const [ticketPrintingPlanId, setTicketPrintingPlanId] = useState<string>();
    const { useTicketPrintingPlanByIdQuery, useTicketPrintingPlanUpdateMutation, useUpdateWorkflowRequestMutation } = useTicketPrintingPlan();
    const { data: ticketPrintingPlanRes, error: ticketPrintingPlanIsError, isLoading: ticketPrintingPlanIsLoading, refetch } = useTicketPrintingPlanByIdQuery(ticketPrintingPlanId);

    const { useCommonCodeById } = useCommonCode(); // use common code
    const { data: zones, refetch: getZone } = useCommonCodeById('STOCK_ZONE');

    const { useTicketPrintingStockInUpdateMutation, useTicketPrintingStockInCreateMutation, useGetAllTicketPrintingStockInQuery, useTicketPrintingStockInByIdQuery } = useTicketPrintingStockIn();
    const { mutateAsync: updateTicketPrintingStockInAsync, isSuccess: isUpdateSuccess, } = useTicketPrintingStockInUpdateMutation();
    const { mutateAsync: createTicketPrintingStockInAsync, isSuccess: isCreateSuccess, isError: isCreateError, error: createError } = useTicketPrintingStockInCreateMutation();
    const { data: res, isSuccess: isDetailSuccess, refetch: getById } = action === Actions.Edit ? useTicketPrintingStockInByIdQuery(route.params?.id!) : { data: null, };

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);

    const [ticketPrintingStockInRes, setTicketPrintingStockInRes] = React.useState<TicketPrintingStockInRes>({
        ticketPrintingStockInId: null,
        ticketPrintingStockInDate: null,
        stockZoneId: null,
        stockZoneName: null,
        statusId: "TICKET_PRINTING_STOCKIN_STATUS_NEW",
        statusName: null,
        ticketPrintingPlanId: null,
        ticketPrintingPlanDetailId: null,
        deliveryByName: null,
        stockOutId: null,
        printingQuantity: null,
        stockInQuantity: null,
        price: null,
        totalAmount: null,
        qrDeliveryByEmail: null,
        qrDeliveryByPhone: null,
        qrDeliveryByName: null,
        qrReceivedByName: null,
        qrReceivedByPhone: null,
        qrReceivedByEmail: null,
        remark: null,
        isUsed: true,
        requestId: null,
        vendorCode: null,
        vendorName: null,
        createdUserName: null,
        createDate: null,
    });
};
export default CreateTicketPrintingStockInScreen;