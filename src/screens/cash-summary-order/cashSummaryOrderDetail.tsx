import {
    Box,
    Button,
    ButtonText,
    Divider,
    HStack,
    Icon,
    Menu,
    MenuItem,
    MenuItemLabel,
    Pressable,
    ScrollView,
    Text,
    TrashIcon,
    VStack,
    View,
    useToast
} from "@common-ui";
import { t } from "i18next";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Keyboard, KeyboardAvoidingView, Platform, RefreshControl, TouchableWithoutFeedback } from "react-native";
import MobileHeader from "../../components/ui/header/header";

import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomerSegmentedControl";
import { Footer } from "@expo/html-elements";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Edit } from "lucide-react-native";
import moment from "moment/moment";
import { toDotNumberUnit } from "../../common/util/util";
import { CmActivity } from "../../components/system/activity/activity";
import { CmDocument } from "../../components/system/document/document";
import Refresh from "../../components/ui/error/error";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import { CashFlowStatementDepositOrderDetailRes } from "@/src/hooks/domain/cash-summary-order/types";
import { useCashSummaryOrder } from "@/src/hooks/domain/cash-summary-order/useCashSummaryOrder";

const DetailCashSummaryOrder = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailCashDepositOrder> }) => {
    const [isLoadingEdit, setIsLoading] = useState<boolean>(false);
    const [actualAmountPaidFund, setActualAmountPaidFund] = useState<number>(null);
    const [tabIndex, setTabIndex] = useState(0);
    const [cashTransferFundOrderDetail, setCashTransferFundOrderDetail] = useState<CashFlowStatementDepositOrderDetailRes[]>([]);
    const [isEdit, setIsEdit] = useState(false);
    const [isShare, setIsShare] = useState(false);
    const { useCashSummaryOrderByIdQuery, useDeleteCashSummaryOrder } = useCashSummaryOrder();
    const { data: res, error, isLoading, isError, refetch, isSuccess } = useCashTransferFundOrderById(route.params.id);
    const {
        mutateAsync: updateAsync
    } = useUpdateCashTransferFundOrder();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { mutateAsync: updateStatusAsync } = useUpdateStatusCashTransferFundOrder();
    const { mutateAsync: deleteAsync } = useDeleteCashTransferFundOrder();
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.CreateCashTransferFundOrder, { action: Actions.Edit, id: id });
    };
    const toast = useToast()
    const [refreshing, setRefreshing] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const [isRecall, setIsRecall] = useState(false);
    useEffect(() => {
        if (isSuccess && res) {
            setCashTransferFundOrderDetail(res.details ?? []);
            setActualAmountPaidFund(res.actualAmountPaidFund)
        }
    }, [isSuccess, res]);
    const handleUpdateStatus = async (status: string) => {
        const req = res as CashTransferFundOrderUpdateStatusReq;
        req.statusId = status ?? 'CASH_TRANSFER_FUND_ORDER_STATUS_NEW';
        if (!res.cashTransferFundOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        try {
            await updateStatusAsync({ id: res.cashTransferFundOrderId!, body: req });
            setIsDialogOpen(false);
            if (isRecall) setIsRecall(false)
        } catch (e) {
            alert('Lỗi khởi tạo quy trình duyệt, vui lòng thử lại sau');
            console.log(e);
        }
    }
    const handleDelete = async () => {
        if (!res.cashTransferFundOrderId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }
        await deleteAsync({ id: res.cashTransferFundOrderId! });
        navigation.goBack();
    }
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    const navigateToEditCashDepositOrder = (id: string) => {
        navigation.navigate(Paths.CreateCashDepositOrder, { action: Actions.Edit, id: id });
    };
    const navigateToCashDepositOder = (cashTransferFundOrderId: string) => {
        navigation.navigate(Paths.CreateCashDepositOrder, { action: Actions.New, type: 'ADD-DETAIL', cashTransferFundOrderId: cashTransferFundOrderId });
    };
    const handleUpdate = async () => {
        setIsLoading(true);
        res.details = [...cashTransferFundOrderDetail];
        res.actualAmountPaidFund = actualAmountPaidFundData;
        const req = res as CashTransferFundOrderUpdateReq;
        if (!req.cashTransferFundOrderId) { alert(t('Mã không tồn tại')); return; }
        try {
            await updateAsync({ id: req.cashTransferFundOrderId!, body: req })
            setIsLoading(false);
            setIsEdit(!isEdit)
        } catch (e) {
            setIsLoading(false);
            alert(t('message.pleaseTryAgain'));
        }

    }

    // Hàm tính tổng theo cột
    const sumColumn = (columnName: keyof CashTransferFundOrderDetailRes) => {
        if (!cashTransferFundOrderDetail.length) return 0;
        return cashTransferFundOrderDetail.reduce((total, item) => {
            const value = item[columnName];
            return typeof value !== 'number' || Number.isNaN(value) || value === undefined ? total : total + value;
        }, 0);
    };

    // Tính toán tổng số tiền và số tiền thực tế phải trả
    const totalAmount = useMemo(() => {
        if (!res) return 0; // Nếu res chưa có, trả về 0
        return sumColumn("cashDepositTotalAmount") + res.advanceAmount;
    }, [cashTransferFundOrderDetail, res]);

    const actualAmountPaidFundData = useMemo(() => {
        if (!res) return 0; // Nếu res chưa có, trả về 0
        return totalAmount - sumColumn("paymentOther");
    }, [res, cashTransferFundOrderDetail]);
};
export default DetailCashSummaryOrder;