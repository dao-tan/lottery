import { apiClient } from "@/src/services/instance";
import {Response} from "@/src/hooks/response.types";
import { CashPaymentOrderInternalCreateReq, CashPaymentOrderInternalRes, CashPaymentOrderInternalStatusUpdateReq, CashPaymentOrderInternalUpdateReq } from "./types";

export const CashPaymentOrderInternalRepo = {
    async getAll(params?: { textSearch?: string,
        isUsed?: boolean,
        startDate?: string,
        endDate?: string,
        statusId?: string,
        incomeExpenditureIds?: string[] }) {
        return (await apiClient.get<Response<CashPaymentOrderInternalRes[]>>('api/cash-payment-order-internals', { params })).data.data;
    },
    async getById(id: string) {
        return (await apiClient.get<Response<CashPaymentOrderInternalRes>>(`api/cash-payment-order-internals/${encodeURIComponent(id)}`)).data.data;
    },
    async create(body: CashPaymentOrderInternalCreateReq) {
        return (await apiClient.post<Response<CashPaymentOrderInternalRes>>('api/cash-payment-order-internals', body)).data.data;
    },
    async update(id: string, body: CashPaymentOrderInternalUpdateReq) {
        return (await apiClient.put<Response<CashPaymentOrderInternalRes>>(`api/cash-payment-order-internals/${encodeURIComponent(id)}`, body)).data.data;
    },
    async delete(id: string) {
        return (await apiClient.patch<Response<CashPaymentOrderInternalRes>>(`api/cash-payment-order-internals/${encodeURIComponent(id)}`)).data.data;
    },
    async updateStatus(id: string, req: CashPaymentOrderInternalStatusUpdateReq) {
        return (await apiClient.put<Response<CashPaymentOrderInternalRes>>(`api/cash-payment-order-internals/${encodeURIComponent(id)}/status`, req)).data.data;
    },
    async exportHtmlForm(ids: string[]) {
       return (await apiClient.post<Response<string[]>>('api/cash-payment-order-internals/export-pdf-forms', ids)).data.data
   },
};