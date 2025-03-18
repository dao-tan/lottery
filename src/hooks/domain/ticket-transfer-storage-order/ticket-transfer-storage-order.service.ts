import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { SearchParam, TicketRewardedTransferStorageReportRes, TicketTransferStorageOrderReq, TicketTransferStorageOrderRes, TicketTransferStorageOrderStatusReq, TicketTransferStorageOrderUpdateWorkflowRequestReq } from "./types";


export const TicketTransferStorageOrderService = {
    // async get(params?: { starDate?: string, endDate?: string, status?: string, deliveryBys?: string, receivedBys?: string, textSearch?: string, isUsed?: boolean, isUseByTicketRewardedStockIn?: boolean, isStorageDepartmentReturnStatusDone?: boolean }) {
    //     return (await apiClient.get<Response<TicketTransferStorageOrderRes[]>>(`api/ticket-transfer-storage-orders`, { params })).data.data;
    // },

    async getAll(params: { startDate?: string, endDate?: string, status?: string, textSearch?: string, isUsed?: boolean, isUseByTicketRewardedStockIn?: boolean, isStorageDepartmentReturnStatusDone?: boolean}) {
        var res = (await apiClient.get<Response<TicketTransferStorageOrderRes[]>>(`api/ticket-transfer-storage-orders`, {
            params: params
        })).data.data;
        console.log(res);
        return res;
    },

    async getById(ticketTransferStorageOrderId : string) {
        return (await apiClient.get<Response<TicketTransferStorageOrderRes>>(`api/ticket-transfer-storage-orders/${encodeURIComponent(ticketTransferStorageOrderId )}`)).data.data;
    },

    async add(req: TicketTransferStorageOrderReq) {
        return (await apiClient.post<Response<TicketTransferStorageOrderRes>>(`api/ticket-transfer-storage-orders`, req)).data.data;
    },

    async update(req: TicketTransferStorageOrderReq, ticketTransferStorageOrderId : string) {
        return (await apiClient.put<Response<TicketTransferStorageOrderRes>>(`api/ticket-transfer-storage-orders/${encodeURIComponent(ticketTransferStorageOrderId )}`, req)).data.data;
    },

    async updateStatus(req: TicketTransferStorageOrderStatusReq, ticketTransferStorageOrderId : string) {
        return(await apiClient.put<Response<TicketTransferStorageOrderRes>>(`api/ticket-transfer-storage-orders/${encodeURIComponent(ticketTransferStorageOrderId )}/status`, req)).data.data;
    },

    async updateWorkflowRequest(ticketTransferStorageOrderId: string, req: TicketTransferStorageOrderUpdateWorkflowRequestReq) {
        return(await apiClient.put<Response<TicketTransferStorageOrderRes>>(`api/ticket-transfer-storage-orders/${encodeURIComponent(ticketTransferStorageOrderId)}/workflow-request`, req)).data.data;
    },

    async updateIsUseFalse(ticketTransferStorageOrderId : string) {
        return(await apiClient.patch<Response<TicketTransferStorageOrderRes>>(`api/ticket-transfer-storage-orders/${encodeURIComponent(ticketTransferStorageOrderId )}/unused`, {})).data.data;
    },

    async nextId() {
        return(await apiClient.get<Response<{ id: string }>>(`api/ticket-transfer-storage-orders/next-id`)).data.data;
    },

    async getAllNotInStorageReturn() {
        return(await apiClient.get<Response<TicketTransferStorageOrderRes[]>>('api/ticket-transfer-storage-orders/not-in-storage-return')).data.data;
    },
     async   getTicketRewardStockInReport(params: {ticketTypePriceId?: string, startDate?: string, endDate?: string} ) {
        return (await apiClient.get<Response<TicketRewardedTransferStorageReportRes[]>>('api/ticket-transfer-storage-orders/report', {params})).data.data;
    }

}