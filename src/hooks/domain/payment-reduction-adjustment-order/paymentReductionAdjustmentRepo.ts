import { apiClient } from "@/src/services/instance";
import { Response } from "../../response.types";
import { PaymentReductionAdjustmentOrderReportAgencyRes } from "./types";

export const PaymentReductionAdjustMentRepository = {
    async getReportByAgency(params?: {agencyId?: string, startDate?: string, endDate?: string}) {
        return (await apiClient.get<Response<PaymentReductionAdjustmentOrderReportAgencyRes[]>>(`api/payment-reduction-adjustment-order/report-current-agency`, 
            {params}
        )).data.data
    }
};