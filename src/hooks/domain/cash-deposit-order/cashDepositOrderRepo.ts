import {apiClient} from "@/src/services/instance";
import {Response} from "@/src/hooks/response.types";
import { AgencyCashDepositOrderRes, CashDepositOrderCreateReq, CashDepositOrderParams, CashDepositOrderRes, CashDepositOrderStatusUpdateReq, CashDepositOrderUpdateReq } from "./types";

export const CashDepositOrderRepo = {
    async getAll(filter?: CashDepositOrderParams) {
        return (await apiClient.get<Response<CashDepositOrderRes[]>>('api/cash-deposit-orders', {
            params: { ...filter }
        })).data.data;
    },
    async getById(id: string) {
        return (await apiClient.get<Response<CashDepositOrderRes>>(`api/cash-deposit-orders/${encodeURIComponent(id)}`)).data.data
    },
    async getAllAgency(filter?: CashDepositOrderParams) {
        return (await apiClient.get<Response<AgencyCashDepositOrderRes[]>>('api/cash-deposit-orders/agencies', {
            params: { ...filter }
        })).data.data;
    },
    async getByIdAgency(id: string) {
        return (await apiClient.get<Response<AgencyCashDepositOrderRes>>(`api/cash-deposit-orders/${encodeURIComponent(id)}/agencies`)).data.data
    },
    async create(body: CashDepositOrderCreateReq) {
        return (await apiClient.post<Response<CashDepositOrderRes>>('api/cash-deposit-orders', body)).data.data
    },
    async update(id: string, body: CashDepositOrderUpdateReq) {
        return (await apiClient.put<Response<CashDepositOrderRes>>(`api/cash-deposit-orders/${encodeURIComponent(id)}`, body)).data.data

    },
    async delete(id: string) {
        return (await apiClient.delete<Response<CashDepositOrderRes>>(`api/cash-deposit-orders/${encodeURIComponent(id)}`)).data.data
    },
    async deleteMany(ids: string[]) {
        return (await apiClient.delete<Response<boolean>>(`api/cash-deposit-orders/delete-many`)).data.data
    },
    async updateStatus(id: string, req: CashDepositOrderStatusUpdateReq) {
        return (await apiClient.put<Response<CashDepositOrderRes>>(`api/cash-deposit-orders/${encodeURIComponent(id)}/status`, req)).data.data
    },
    async exportToHtml(ids: string[]) {
        return (await apiClient.post<Response<string[]>>('api/cash-deposit-orders/export-html-forms', ids)).data.data;
    }
};