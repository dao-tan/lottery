import { isNullOrWhiteSpace } from "@/src/common/util/util";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import { PaymentReductionAdjustmentOrderReportAgencyRes } from "@/src/hooks/domain/payment-reduction-adjustment-order/types";
import { usePaymentReductionAdjustMentOrder } from "@/src/hooks/domain/payment-reduction-adjustment-order/usePaymentReductionAdjustmentOrder";
import moment from "moment";
import { useCallback, useEffect, useState } from "react";

const PaymentReductionAdjustmentReportAgency = () => {
    const [showActionsheet, setShowActionsheet] = useState(false)
    const handleClose = () => setShowActionsheet(false);
    // @ ------------------ States ------------------ @ //
    const [refreshing, setRefreshing] = useState(false);
    const [params, setParams] = useState<{ agencyId?: string, startDate?: string, endDate?: string }>(
        {
            agencyId: null,
            startDate: moment().startOf('month').toISOString(),
            endDate: moment().endOf('month').toISOString(),
        }
    );
    const [localParams, setLocalParams] = useState<{ agencyId?: string, startDate?: string, endDate?: string }>({
        agencyId: null,
        startDate: moment().startOf('month').toISOString(),
        endDate: moment().endOf('month').toISOString(),
    });
    
    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetReportByAgency } = usePaymentReductionAdjustMentOrder();
    const { data: res, error, isLoading, isError, refetch, isSuccess: getReportSuccess } = useGetReportByAgency(
        params,
    );
    const { useGetCurrentUserAgencyQuery } = useAgency();
    const { data: currentAgency, error: currentAgencyErr, isError: isCurrentAgencyError, error: userAgencyError } = useGetCurrentUserAgencyQuery()
    
    // @ ------------------ Hooks ------------------ @ //
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);

    // @ ------------------ Functions & Callback functions ------------------ @ //
    const handleFilter = () => {
        setParams(localParams);
        setShowActionsheet(false);
    };
    const [tableData, setTableData] = useState<PaymentReductionAdjustmentOrderReportAgencyRes[]>([]);

    useEffect(() => {
        if (currentAgency && !isNullOrWhiteSpace(currentAgency.businessAgencyId)) {
            setParams(prev => ({
                ...prev,
                agencyId: currentAgency.businessAgencyId
            }))
            params.agencyId = currentAgency.businessAgencyId;
        }

    }, [currentAgency]);
    
};

export default PaymentReductionAdjustmentReportAgency;