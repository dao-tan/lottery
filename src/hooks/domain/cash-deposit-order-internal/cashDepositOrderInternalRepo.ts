import {apiClient} from "@/src/services/instance";
import {Response} from "@/src/hooks/response.types";
import { CashDepositOrderInternalCreateReq, CashDepositOrderInternalRes, CashDepositOrderInternalUpdateReq, SummaryCashDepositOrderInternalCreateReq, SummaryCashDepositOrderInternalDetailRes, SummaryCashDepositOrderInternalPatchStatusReq, SummaryCashDepositOrderInternalRes, SummaryCashDepositOrderInternalUpdateReq } from "./types";

export const SummaryCashDepositOrderInternalRepo = {
     async get(
        params: {textSearch?: string,
            startDate?: string,
            endDate?: string,
            statusId?: string,
            isUsed?: boolean,
            hasCashCountingOrder?: boolean}
    ) {
        return (await apiClient<Response<SummaryCashDepositOrderInternalRes[]>>('api/summary-cash-deposit-order-internals', { params })).data.data;
    },

    async getById(summaryCashDepositOrderInternalId: string) {
        return (await apiClient<Response<SummaryCashDepositOrderInternalDetailRes>>(`api/summary-cash-deposit-order-internals/${encodeURIComponent(summaryCashDepositOrderInternalId)}`)).data.data;
    },

    async add(req: SummaryCashDepositOrderInternalCreateReq) {
        return (await apiClient.post<Response<SummaryCashDepositOrderInternalDetailRes>>('api/summary-cash-deposit-order-internals', req)).data.data;
    },

    async update(summaryCashDepositOrderInternalId: string, req: SummaryCashDepositOrderInternalUpdateReq) {
        return (await apiClient.put<Response<SummaryCashDepositOrderInternalDetailRes>>(`api/summary-cash-deposit-order-internals/${encodeURIComponent(summaryCashDepositOrderInternalId)}`, req)).data.data;
    },

    async updateStatus(summaryCashDepositOrderInternalId: string, req: SummaryCashDepositOrderInternalPatchStatusReq) {
        return (await apiClient.patch<Response<SummaryCashDepositOrderInternalDetailRes>>(`api/summary-cash-deposit-order-internals/${encodeURIComponent(summaryCashDepositOrderInternalId)}/statuses`, req)).data.data;
    },

    async softDelete(summaryCashDepositOrderInternalId: string) {
        return (await apiClient.delete<Response<void>>(`api/summary-cash-deposit-order-internals/${encodeURIComponent(summaryCashDepositOrderInternalId)}/soft-delete`)).data.data;
    },

    async softDeleteDetail(summaryCashDepositOrderInternalId: string, cashDepositOrderInternalId: string) {
        return (await apiClient.delete<Response<void>>(`api/summary-cash-deposit-order-internals/${encodeURIComponent(summaryCashDepositOrderInternalId)}/orders/${encodeURIComponent(cashDepositOrderInternalId)}/soft-delete`)).data.data;
    },

    async softBatchDeleteDetail(summaryCashDepositOrderInternalId: string, cashDepositOrderInternalIds: string[]) {
        return (await apiClient.delete<Response<void>>(`api/summary-cash-deposit-order-internals/${encodeURIComponent(summaryCashDepositOrderInternalId)}/orders/soft-delete/batch`, {params: cashDepositOrderInternalIds})).data.data;
    },

    async getOrders(summaryCashDepositOrderInternalId: string, params?: {isUsed?: boolean, textSearch?: string}) {
        return (await apiClient.get<Response<CashDepositOrderInternalRes[]>>(`api/summary-cash-deposit-order-internals/${encodeURIComponent(summaryCashDepositOrderInternalId)}/orders`, { params })).data.data;
    },

    async getOrder(summaryCashDepositOrderInternalId: string, cashDepositOrderInternalId: string) {
        return (await apiClient.get<Response<CashDepositOrderInternalRes>>(`api/summary-cash-deposit-order-internals/${encodeURIComponent(summaryCashDepositOrderInternalId)}/orders/${encodeURIComponent(cashDepositOrderInternalId)}`)).data.data;
    },

    async addOrder(summaryCashDepositOrderInternalId: string, req: CashDepositOrderInternalCreateReq) {
        console.log(summaryCashDepositOrderInternalId, req);

        return (await apiClient.post<Response<CashDepositOrderInternalRes>>(`api/summary-cash-deposit-order-internals/${encodeURIComponent(summaryCashDepositOrderInternalId)}/orders`, req)).data.data;
    },

    async insertOrder(summaryCashDepositOrderInternalId: string, req: CashDepositOrderInternalUpdateReq) {
        return (await apiClient.post<Response<CashDepositOrderInternalRes>>(`api/summary-cash-deposit-order-internals/${encodeURIComponent(summaryCashDepositOrderInternalId)}/orders/insert`, req)).data.data;
    },

    async updateOrder(summaryCashDepositOrderInternalId: string, cashDepositOrderInternalId: string, req: CashDepositOrderInternalCreateReq) {
        return (await apiClient.put<Response<CashDepositOrderInternalRes>>(`api/summary-cash-deposit-order-internals/${encodeURIComponent(summaryCashDepositOrderInternalId)}/orders/${encodeURIComponent(cashDepositOrderInternalId)}`, req)).data.data;
    }
};