import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { TicketReturnLiquidatorRequestOrderRes, TicketReturnLiquidatorRequestOrderCreateReq, TicketReturnLiquidatorRequestOrderStatusReq } from "./type";
export const TicketReturnLiquidatorRequestOrderRepo = {
  async get(params?: { startDate?: string, endDate?: string, status?: string, textSearch?: string, isUsed?: boolean, hasTicketReturnLiquidatorOrder?: boolean }) {
        return (await apiClient.get<Response<TicketReturnLiquidatorRequestOrderRes[]>>(`api/ticket-return-liquidator-request-orders`, { params })).data.data;
    },

    async getById(ticketReturnLiquidatorRequestOrderId: string) {
        return (await apiClient.get<Response<TicketReturnLiquidatorRequestOrderRes>>(`api/ticket-return-liquidator-request-orders/${encodeURIComponent(ticketReturnLiquidatorRequestOrderId)}`)).data.data;
    },

    async add(req: TicketReturnLiquidatorRequestOrderCreateReq) {
        return (await apiClient.post<Response<TicketReturnLiquidatorRequestOrderRes>>(`api/ticket-return-liquidator-request-orders`, req)).data.data;
    },

    async update(req: TicketReturnLiquidatorRequestOrderCreateReq, ticketReturnLiquidatorRequestOrderId: string) {
        return (await apiClient.put<Response<TicketReturnLiquidatorRequestOrderRes>>(`api/ticket-return-liquidator-request-orders/${encodeURIComponent(ticketReturnLiquidatorRequestOrderId)}`, req)).data.data;
    },

    async updateStatus(req: TicketReturnLiquidatorRequestOrderStatusReq, ticketReturnLiquidatorRequestOrderId: string) {
        return (await apiClient.put<Response<TicketReturnLiquidatorRequestOrderRes>>(`api/ticket-return-liquidator-request-orders/${encodeURIComponent(ticketReturnLiquidatorRequestOrderId)}/status`, req)).data.data;
    },

    async updateIsUseFalse(ticketReturnLiquidatorRequestOrderId: string) {
        return (await apiClient.patch<Response<TicketReturnLiquidatorRequestOrderRes>>(`api/ticket-return-liquidator-request-orders/${encodeURIComponent(ticketReturnLiquidatorRequestOrderId)}/unused`, {})).data.data;
    },

    async exportExcel(ticketReturnLiquidatorRequestOrderId: string) {
        return (await apiClient.get<Response<string>>(`api/ticket-return-liquidator-request-orders/${encodeURIComponent(ticketReturnLiquidatorRequestOrderId)}/excel`)).data.data;
    },

    async exportPDF(ticketReturnLiquidatorRequestOrderId: string) {
        return (await apiClient.get<Response<string>>(`api/ticket-return-liquidator-request-orders/${encodeURIComponent(ticketReturnLiquidatorRequestOrderId)}/pdf`)).data.data;
    },
}