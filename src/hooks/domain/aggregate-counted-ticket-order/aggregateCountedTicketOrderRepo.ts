import { Response } from "../../response.types";
import {
    AggregateCountedTicketOrderReq,
    AggregateCountedTicketOrderRes, AggregateCountedTicketOrderStatusReq
} from "@/src/hooks/domain/aggregate-counted-ticket-order/types";
import { apiClient } from "@/src/services/instance";


export const AggregateCountedTicketOrderRepo = {
    async get(params?: { starDate?: string, endDate?: string, status?: string, deliveryBys?: string[], receivedBys?: string[], textSearch?: string }) {
        return (await apiClient.get<Response<AggregateCountedTicketOrderRes[]>>('api/aggregate-counted-ticket-orders', { params })).data.data;
    },

    async getById(aggregateCountedTicketOrderId: string) {
        return (await apiClient.get<Response<AggregateCountedTicketOrderRes>>(`api/aggregate-counted-ticket-orders/${encodeURIComponent(aggregateCountedTicketOrderId)}`)).data.data;
    },

    async add(req: AggregateCountedTicketOrderReq) {
        const response = await apiClient.post<Response<AggregateCountedTicketOrderRes>>('api/aggregate-counted-ticket-orders', req);
        return response.data.data;
    },

    async update(aggregateCountedTicketOrderId: string, req: AggregateCountedTicketOrderReq) {
        const response = await apiClient.put<Response<AggregateCountedTicketOrderRes>>(`api/aggregate-counted-ticket-orders/${encodeURIComponent(aggregateCountedTicketOrderId)}`, req);
        return response.data.data;
    },

    async updateStatus(aggregateCountedTicketOrderId: string, req: AggregateCountedTicketOrderStatusReq) {
        const response = await apiClient.put<Response<AggregateCountedTicketOrderRes>>(`api/aggregate-counted-ticket-orders/${encodeURIComponent(aggregateCountedTicketOrderId)}/status`, req);
        return response.data.data;
    },

    async softDelete(aggregateCountedTicketOrderId: string) {
        const response = await apiClient.patch<Response<AggregateCountedTicketOrderRes>>(`api/aggregate-counted-ticket-orders/${encodeURIComponent(aggregateCountedTicketOrderId)}/unused`, {});
        return response.data.data;
    },

    async nextId() {
        return (await apiClient.get<Response<{ id: string }>>('api/aggregate-counted-ticket-orders/next-id')).data.data;
    }
};