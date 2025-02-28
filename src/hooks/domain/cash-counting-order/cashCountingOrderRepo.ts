import {apiClient} from "@/src/services/instance";
import {Response} from "@/src/hooks/response.types";
import { CashCountingOrderParam, CashCountingOrderRes, CashCountingOrderDetailRes, CashCountingOrderCreateReq, CashCountingOrderUpdateReq, CashCountingOrderUpdateWorkflowRequestReq, CashCountingOrderDetailPerformReq, CashCountingOrderDetailReq, CashCountingOrderReportParam, CashCountConfirmationReportRes } from "./types";

export const CashCountingOrderRepo = {
   async getAll(param: CashCountingOrderParam) {
        return (await apiClient.get<Response<CashCountingOrderRes[]>>('api/cash-counting-orders', {
            params: { ...param }
        })).data.data;
    },

    async getById(id: string) {
        console.log('aa');

        return (await apiClient.get<Response<CashCountingOrderRes>>(`api/cash-counting-orders/${encodeURIComponent(id)}`)).data.data
    },

    async getDetail(id: string, params?: {
        cashDepositOrderId?: string;
    }) {
        console.log(id);
        return (await apiClient.get<Response<CashCountingOrderDetailRes[]>>(`api/cash-counting-orders/${encodeURIComponent(id)}/details`, { params })).data.data
    },

    async add(body: CashCountingOrderCreateReq) {
        return (await apiClient.post<Response<CashCountingOrderRes>>('api/cash-counting-orders', body)).data.data
    },

    async update(id: string, body: CashCountingOrderUpdateReq) {
        return (await apiClient.put<Response<CashCountingOrderRes>>(`api/cash-counting-orders/${encodeURIComponent(id)}`, body)).data.data;
    },

    async updateWorkflow(id: string, body: CashCountingOrderUpdateWorkflowRequestReq)
    {
        return (await apiClient.put<Response<CashCountingOrderRes>>(`api/cash-counting-orders/${encodeURIComponent(id)}/workflow-request`, body)).data.data
    },

    async remove(id: string)
    {
        return (await apiClient.patch<Response<CashCountingOrderRes>>(`api/cash-counting-orders/${encodeURIComponent(id)}/unused`, null)).data.data
    },

    async getDetailById(cashCountingOrderDetailId: string)
    {
        return (await apiClient.get<Response<CashCountingOrderDetailRes>>(`api/cash-counting-orders/details/${encodeURIComponent(cashCountingOrderDetailId)}`)).data.data

    },

    async performCounting(cashCountingOrderDetailId: string, req: CashCountingOrderDetailPerformReq)
    {
        return (await apiClient.put<Response<CashCountingOrderDetailRes>>(`api/cash-counting-orders/details/${encodeURIComponent(cashCountingOrderDetailId)}/perform`, req)).data.data

    },

    async updateDetailStatus(cashCountingOrderDetailId: string, req: CashCountingOrderDetailPerformReq)
    {
        console.log(req);

        return (await apiClient.put<Response<CashCountingOrderDetailRes>>(`api/cash-counting-orders/details/${encodeURIComponent(cashCountingOrderDetailId)}/update-status`, req)).data.data
    },

    async updateDetail(cashCountingOrderDetailId: string, req: CashCountingOrderDetailReq)
    {
        console.log(cashCountingOrderDetailId, req);

        return (await apiClient.put<Response<CashCountingOrderDetailRes>>(`api/cash-counting-orders/details/${encodeURIComponent(cashCountingOrderDetailId)}`, req)).data.data

    },

    async getCashCountConfirmationReport(param: CashCountingOrderReportParam) {
        return (await apiClient.get<Response<CashCountConfirmationReportRes[]>>('api/cash-counting-orders/cash-count-confirmation-report', {
            params: { ...param }
        })).data.data;
    }

};