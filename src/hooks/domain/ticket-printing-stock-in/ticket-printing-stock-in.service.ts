import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { TicketPrintingStockInReq, TicketPrintingStockInRes, TicketPrintingStockInStatusReq, TicketPrintingStockInWorkflowReq, TicketStockInParams } from "./types";
export const TicketPrintingStockInService = {

    async getAll(params?: TicketStockInParams) {
        return (await apiClient.get<Response<TicketPrintingStockInRes[]>>('api/ticket-printing-stock-in', { params })).data.data;
    },

    async getById(id: string) {
        return (await apiClient.get<Response<TicketPrintingStockInRes>>(`api/ticket-printing-stock-in/${encodeURIComponent(id)}`)).data.data;
    },

    async create(req: TicketPrintingStockInReq) {
        return (await apiClient.post<Response<TicketPrintingStockInRes>>('api/ticket-printing-stock-in', req)).data.data;
    },

    async update(id: string, body: TicketPrintingStockInReq) {
        return (await apiClient.put<Response<TicketPrintingStockInRes>>(`api/ticket-printing-stock-in/${encodeURIComponent(id)}`, body)).data.data;
    },

    async delete(id: string) {
        return (await apiClient.delete<Response<TicketPrintingStockInRes>>(`api/ticket-printing-stock-in/${encodeURIComponent(id)}`)).data.data;
    },

    async patchStatus(id: string, req: TicketPrintingStockInStatusReq)
    {
        return (await apiClient.patch<Response<TicketPrintingStockInRes>>(`api/ticket-printing-stock-in/${encodeURIComponent(id)}/status`, req)).data.data;
    },

    async patchWorkflow(id: string, req: TicketPrintingStockInWorkflowReq)
    {
        return (await apiClient.patch<Response<TicketPrintingStockInRes>>(`api/ticket-printing-stock-in/${encodeURIComponent(id)}/workflow-request`, req)).data.data;
    },

    async patchRecall(id: string, req: TicketPrintingStockInStatusReq)
    {
        return (await apiClient.patch<Response<TicketPrintingStockInRes>>(`api/ticket-printing-stock-in/${encodeURIComponent(id)}/recall-workflow`, req)).data.data;
    },

    async exportWord(id: string)
    {
        return (await apiClient.get<Response<string>>(`api/ticket-printing-stock-in/${encodeURIComponent(id)}/export-word`)).data.data;
    },
};