import { apiClient } from "@/src/services/instance";
import { ReturnOrderReportParams, TicketReturnCounting2stOrderReportRes } from "./types";
import { Response } from "../../response.types";

export const TicketReturnCounting2ndOrderService = {
    async getReportDetail(params?: ReturnOrderReportParams) {
        var res = (await apiClient.get<Response<TicketReturnCounting2stOrderReportRes[]>>('/api/ticket-return-counting-2st-orders/report', {
            params: { ...params }
        })).data.data;
        console.log(res);

        return res;
    },
}