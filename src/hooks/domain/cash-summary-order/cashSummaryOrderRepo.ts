import { apiClient } from "@/src/services/instance";
import {Response} from "@/src/hooks/response.types";
import { CashFlowStatementAgencyDataRes, CashFlowStatementBalanceUpdateReq, CashFlowStatementDepositOrderDetailRes, CashFlowStatementInternalDataRes, CashFlowStatementLastWeekRes, CashFlowStatementReq, CashFlowStatementRes, CashFlowStatementWorkflowUpdateReq } from "./types";

export const CashFlowStatementRepo = {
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
        console.log('body', body);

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
    async getLastWeekStatement(startDate: string, endDate: string) {
        return (await apiClient.get<Response<CashFlowStatementLastWeekRes>>(`api/cash-flow-statement/last-week-statement`, {
            params: { startDate, endDate }
        })).data.data
    },

    async updateBalance(id: string, body: CashFlowStatementBalanceUpdateReq) {
        return (await apiClient.put<Response<CashFlowStatementRes>>(`api/cash-flow-statement/${encodeURIComponent(id)}/balance`, body)).data.data
    },

    async getAgencyData(id: string, startDate: string, endDate: string) {
        return (await apiClient.get<Response<CashFlowStatementAgencyDataRes>>(`api/cash-flow-statement/${encodeURIComponent(id)}/agency-data`, {
            params: { startDate, endDate }
        })).data.data
    },

    async getInternalData(id: string, startDate: string, endDate: string) {
        return (await apiClient.get<Response<CashFlowStatementInternalDataRes>>(`api/cash-flow-statement/${encodeURIComponent(id)}/internal-data`, {
            params: { startDate, endDate }
        })).data.data
    },

    async updateWorkflowRequest(id: string, request: CashFlowStatementWorkflowUpdateReq) {
        return (await apiClient.put<Response<CashFlowStatementRes>>(`api/cash-flow-statement/${encodeURIComponent(id)}/workflow-request`, request)).data.data;
    },

};