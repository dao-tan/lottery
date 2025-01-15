import { apiClient } from "@/src/services/instance";
import { ReturnOrderReportParams, TicketReturnCounting2stOrderReportRes } from "./types";
import { Response } from "../../response.types";
import { TicketReturnCounting2stOrderReq, TicketReturnCounting2stOrderRes } from "../ticket-return-counting-2st-order/types";

export const TicketReturnCounting2ndOrderService = {
    async getReportDetail(params?: ReturnOrderReportParams) {
        var res = (await apiClient.get<Response<TicketReturnCounting2stOrderReportRes[]>>('/api/ticket-return-counting-2st-orders/report', {
            params: { ...params }
        })).data.data;
        console.log(res);

        return res;
    },
    async getById(id: string) {
        return (await apiClient.get<Response<TicketReturnCounting2stOrderRes>>(`api/ticket-return-counting-2st-orders/${encodeURIComponent(id)}`)).data.data;
    },
    async getAll() {
        return (await apiClient.get<Response<TicketReturnCounting2stOrderRes[]>>('api/ticket-return-counting-2st-orders')).data.data;
    },
    async create(body: TicketReturnCounting2stOrderReq) {
        const response = await apiClient.post<Response<TicketReturnCounting2stOrderRes>>('api/ticket-return-counting-2st-orders', body);
        return response.data.data;
    },

    async update(id: string, body: TicketReturnCounting2stOrderReq) {
        return (await apiClient.put<Response<TicketReturnCounting2stOrderRes>>(`api/ticket-return-counting-2st-orders/${encodeURIComponent(id)}`, body)).data.data;
    },

    async delete(id: string) {
        const response = await apiClient.delete<Response<TicketReturnCounting2stOrderRes>>(`api/ticket-return-counting-2st-orders/${encodeURIComponent(id)}`);
        return response.data.data;
    },

}