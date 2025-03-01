import {apiClient} from "@/src/services/instance";
import {Response} from "@/src/hooks/response.types";
import { SummaryCashPaymentOrderInternalRes, SummaryCashPaymentOrderInternalDetailRes, SummaryCashPaymentOrderInternalCreateReq, SummaryCashPaymentOrderInternalUpdateReq, SummaryCashPaymentOrderInternalPatchStatusReq, CashPaymentOrderInternalRes, CashPaymentOrderInternalCreateReq, CashPaymentOrderInternalUpdateReq } from "./types";

export const SummaryCashPaymentOrderInternalRepo = {

    async get(
        params: {textSearch?: string,
            startDate?: string,
            endDate?: string,
            statusId?: string,
            isUsed?: boolean,
            hasCashCountingOrder?: boolean}
    ) {
        return (await apiClient.get<Response<SummaryCashPaymentOrderInternalRes[]>>(`api/summary-cash-payment-order-internals`, { params })).data.data;
    },

    async getById(summaryCashPaymentOrderInternalId: string) {
        return (await apiClient.get<Response<SummaryCashPaymentOrderInternalDetailRes>>(`api/summary-cash-payment-order-internals/${encodeURIComponent(summaryCashPaymentOrderInternalId)}`)).data.data;
    },

    async add(req: SummaryCashPaymentOrderInternalCreateReq) {
        return (await apiClient.post<Response<SummaryCashPaymentOrderInternalDetailRes>>(`api/summary-cash-payment-order-internals`, req)).data.data;
    },

    async update(summaryCashPaymentOrderInternalId: string, req: SummaryCashPaymentOrderInternalUpdateReq) {
        return (await apiClient.put<Response<SummaryCashPaymentOrderInternalDetailRes>>(`api/summary-cash-payment-order-internals/${encodeURIComponent(summaryCashPaymentOrderInternalId)}`, req)).data.data;
    },

    async updateStatus(summaryCashPaymentOrderInternalId: string, req: SummaryCashPaymentOrderInternalPatchStatusReq) {
        return (await apiClient.patch<Response<SummaryCashPaymentOrderInternalDetailRes>>(`api/summary-cash-payment-order-internals/${encodeURIComponent(summaryCashPaymentOrderInternalId)}/statuses`, req)).data.data;
    },

    async softDelete(summaryCashPaymentOrderInternalId: string) {
        return (await apiClient.delete<Response<void>>(`api/summary-cash-payment-order-internals/${encodeURIComponent(summaryCashPaymentOrderInternalId)}/soft-delete`)).data.data;
    },

    async softDeleteDetail(summaryCashPaymentOrderInternalId: string, cashPaymentOrderInternalId: string) {
        return (await apiClient.delete<Response<void>>(`api/summary-cash-payment-order-internals/${encodeURIComponent(summaryCashPaymentOrderInternalId)}/orders/${encodeURIComponent(cashPaymentOrderInternalId)}/soft-delete`)).data.data;
    },

    async softBatchDeleteDetail(summaryCashPaymentOrderInternalId: string, cashPaymentOrderInternalIds: string[]) {
        return (await apiClient.delete<Response<void>>(`api/summary-cash-payment-order-internals/${encodeURIComponent(summaryCashPaymentOrderInternalId)}/orders/soft-delete/batch`, {params: cashPaymentOrderInternalIds})).data.data;
    },

    async getOrders(summaryCashPaymentOrderInternalId: string, params?: {isUsed?: boolean, textSearch?: string}) {
        return (await apiClient.get<Response<CashPaymentOrderInternalRes[]>>(`api/summary-cash-payment-order-internals/${encodeURIComponent(summaryCashPaymentOrderInternalId)}/orders`, { params })).data.data;
    },

    async getOrder(summaryCashPaymentOrderInternalId: string, cashPaymentOrderInternalId: string) {
        return (await apiClient.get<Response<CashPaymentOrderInternalRes>>(`api/summary-cash-payment-order-internals/${encodeURIComponent(summaryCashPaymentOrderInternalId)}/orders/${encodeURIComponent(cashPaymentOrderInternalId)}`)).data.data;
    },

    async addOrder(summaryCashPaymentOrderInternalId: string, req: CashPaymentOrderInternalCreateReq) {
        return (await apiClient.post<Response<CashPaymentOrderInternalRes>>(`api/summary-cash-payment-order-internals/${encodeURIComponent(summaryCashPaymentOrderInternalId)}/orders`, req)).data.data;
    },

    async insertOrder(summaryCashPaymentOrderInternalId: string, req: CashPaymentOrderInternalUpdateReq) {
        return (await apiClient.post<Response<CashPaymentOrderInternalRes>>(`api/summary-cash-payment-order-internals/${encodeURIComponent(summaryCashPaymentOrderInternalId)}/orders/insert`, req)).data.data;
    },

    async updateOrder(summaryCashPaymentOrderInternalId: string, cashPaymentOrderInternalId: string, req: CashPaymentOrderInternalCreateReq) {
        return (await apiClient.put<Response<CashPaymentOrderInternalRes>>(`api/summary-cash-payment-order-internals/${encodeURIComponent(summaryCashPaymentOrderInternalId)}/orders/${encodeURIComponent(cashPaymentOrderInternalId)}`, req)).data.data;
    }
};