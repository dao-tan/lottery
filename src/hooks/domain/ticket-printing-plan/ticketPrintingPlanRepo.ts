import { apiClient } from "@/src/services/instance";
import {Response} from "@/src/hooks/response.types";
import { TicketPrintingPlanCreateReq, TicketPrintingPlanRes, TicketPrintingPlanUpdateReq, TicketPrintingPlanUpdateWorkflowRequestReq } from "./types";

export const TicketPrintingPlanService = {
    async get(params?:{textSearch?: string, isUsed?: boolean, statusId?: string, vendorId?: string, startDate?: string, endDate?: string}) {
        return (await apiClient.get<Response<TicketPrintingPlanRes[]>>('api/ticket-printing-plans', { params })).data.data;
    },

    async getById(id: string) {
        return (await apiClient.get<Response<TicketPrintingPlanRes>>(`api/ticket-printing-plans/${encodeURIComponent(id)}`)).data.data;
    },

    async create(body: TicketPrintingPlanCreateReq) {
        return (await apiClient.post<Response<TicketPrintingPlanRes>>('api/ticket-printing-plans', body)).data.data;
    },

    async update(id: string, body: TicketPrintingPlanUpdateReq) {
        return (await apiClient.put<Response<TicketPrintingPlanRes>>(`api/ticket-printing-plans/${encodeURIComponent(id)}`, body)).data.data;
    },

    async delete(id: string) {
        return (await apiClient.patch<Response<TicketPrintingPlanRes>>(`api/ticket-printing-plans/${encodeURIComponent(id)}/unused`,{})).data.data;
    },

    async updateWorkflowRequest(ticketPrintingPlanId: string, request: TicketPrintingPlanUpdateWorkflowRequestReq) {
        return (await apiClient.put<Response<TicketPrintingPlanRes>>(`api/ticket-printing-plans/${encodeURIComponent(ticketPrintingPlanId)}/workflow-request`, request)).data.data;
    },

    async exportWord(id: string)
    {
        return (await apiClient.get<Response<string>>(`api/ticket-printing-plans/${encodeURIComponent(id)}/export-word`)).data.data;
    },
};