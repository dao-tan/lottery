import { apiClient } from "@/src/services/instance";
import {Response} from "@/src/hooks/response.types";
import { CashDepositOrderInternalCreateReq, CashDepositOrderInternalRes, CashDepositOrderInternalStatusUpdateReq, CashDepositOrderInternalUpdateReq } from "../summary-cash-deposit-order-internal/types";

export const CashDepositOrderInternalRepo = {
    async getAll(params?: { textSearch?: string,
        isUsed?: boolean,
        startDate?: string,
        endDate?: string,
        statusId?: string,
        incomeExpenditureIds?: string[] }) {
        return (await apiClient.get<Response<CashDepositOrderInternalRes[]>>('api/cash-deposit-order-internals/list', { params })).data.data;
    },
    async getById(id: string) {
        return (await apiClient.get<Response<CashDepositOrderInternalRes>>(`api/cash-deposit-order-internals/${encodeURIComponent(id)}`)).data.data;
    },
    async create(body: CashDepositOrderInternalCreateReq) {
        return (await apiClient.post<Response<CashDepositOrderInternalRes>>('api/cash-deposit-order-internals', body)).data.data;
    },
    async update(id: string, body: CashDepositOrderInternalUpdateReq) {
        return (await apiClient.put<Response<CashDepositOrderInternalRes>>(`api/cash-deposit-order-internals/${encodeURIComponent(id)}`, body)).data.data;
    },
    async delete(id: string) {
        return (await apiClient.delete<Response<CashDepositOrderInternalRes>>(`api/cash-deposit-order-internals/${encodeURIComponent(id)}`)).data.data;
    },
    async updateStatus(id: string, req: CashDepositOrderInternalStatusUpdateReq) {
        return (await apiClient.put<Response<CashDepositOrderInternalRes>>(`api/cash-deposit-order-internals/${encodeURIComponent(id)}/status`, req)).data.data;
    },
    async exportHtmlForm(ids: string[]) {
       return (await apiClient.post<Response<string[]>>('api/cash-deposit-order-internals/export-pdf-forms', ids)).data.data
   },
};