import { apiClient } from "@/src/services/instance";
import {Response} from "@/src/hooks/response.types";
import { CashFlowStatementDepositOrderDetailRes, CashFlowStatementReq, CashFlowStatementRes } from "./types";

export const CashSummaryOrderService = {
    async getAll(params?: { textSearch?: string, startDate?: string, endDate?: string, statusId?: string, isUsed?: boolean }) {
        return (await apiClient.get<Response<CashFlowStatementRes[]>>('api/cash-flow-statement', { params })).data.data;
    },
    async getById(id: string) {
        return (await apiClient.get<Response<CashFlowStatementRes>>(`api/cash-flow-statement/${encodeURIComponent(id)}`)).data.data;
    },
    async create(body: CashFlowStatementReq) {
        return (await apiClient.post<Response<CashFlowStatementRes>>('api/cash-flow-statement', body)).data.data;
    },
    async update(id: string, body: CashFlowStatementReq) {
        return (await apiClient.put<Response<CashFlowStatementRes>>(`api/cash-flow-statement/${encodeURIComponent(id)}`, body)).data.data;
    },
    async delete(id: string) {
        return (await apiClient.delete<Response<CashFlowStatementRes>>(`api/cash-flow-statement/${encodeURIComponent(id)}`)).data.data;
    },
    async isTicketInAnotherDetail(id: string, ticketId: string) {
        return (await apiClient.get<Response<boolean>>(`api/cash-flow-statement/${encodeURIComponent(id)}/is-exist-in-another-detail/${encodeURIComponent(ticketId)}`)).data.data;
    },

    async getDetail(startDate: string, endDate: string) {
        return (await apiClient.get<Response<CashFlowStatementDepositOrderDetailRes[]>>(`api/cash-flow-statement/details`, {
            params: { startDate, endDate }
        })).data.data;
    },
};