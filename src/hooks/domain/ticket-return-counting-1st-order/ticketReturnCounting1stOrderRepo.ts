import {apiClient} from "@/src/services/instance";
import {
    TicketReturnCounting1stOrderCreateReq,
    TicketReturnCounting1stOrderDetailRes,
    TicketReturnCounting1stOrderDetailUpdateReq,
    TicketReturnCounting1stOrderRes,
    TicketReturnCounting1stOrderUpdateReq,
    TicketReturnCounting1stOrderUpdateWorkflowRequestReq,
    TicketReturnQuickReportByZoneRes,
    TicketReturnReportByZoneRes
} from "./types";
import {Response} from "@/src/hooks/response.types";
import {CompanyTicketReturnOrderCreateReq} from "@/src/hooks/domain/ticket-return-order-company/types";

export const TicketReturnCounting1stOrderRepo = {
    async getAll(params?: {
        textSearch?: string;
        startDate?: string;
        endDate?: string;
        statusId?: string;
        zoneId?: string;
        ticketPeriodId?: string;
        agencyId?: string;
        hasTicketReturnCounting2ndOrderDetail?: boolean;
    }) {
        return (await apiClient.get<Response<TicketReturnCounting1stOrderRes[]>>('api/ticket-return-counting-1st-orders', { params })).data.data;
    },

    async getById(id: string) {
        return (await apiClient.get<Response<TicketReturnCounting1stOrderRes>>(`api/ticket-return-counting-1st-orders/${encodeURIComponent(id)}`)).data.data;
    },

    async create(body: TicketReturnCounting1stOrderCreateReq) {
        const response = await apiClient.post<Response<TicketReturnCounting1stOrderRes>>('api/ticket-return-counting-1st-orders', body);
        return response.data.data;
    },

    async update(id: string, body: TicketReturnCounting1stOrderUpdateReq) {
        return (await apiClient.put<Response<TicketReturnCounting1stOrderRes>>(`api/ticket-return-counting-1st-orders/${encodeURIComponent(id)}`, body)).data.data;
    },

    async delete(id: string) {
        const response = await apiClient.delete<Response<TicketReturnCounting1stOrderRes>>(`api/ticket-return-counting-1st-orders/${encodeURIComponent(id)}`);
        return response.data.data;
    },

    async updateWorkflowRequest(id: string, request: TicketReturnCounting1stOrderUpdateWorkflowRequestReq) {
        return (await apiClient.put<Response<TicketReturnCounting1stOrderRes>>(`api/ticket-return-counting-1st-orders/${encodeURIComponent(id)}/workflow-request`, request)).data.data;
    },

    async confirm(id: string, req: {ticketReturnCounting1stOrderMemberId: string}) {
        return (await apiClient.put<Response<TicketReturnCounting1stOrderRes>>(`api/ticket-return-counting-1st-orders/members/${encodeURIComponent(req.ticketReturnCounting1stOrderMemberId)}/confirm`, null)).data.data;
    },

    async updateDetailById(ticketReturnCounting1stOrderDetailId: string, req: TicketReturnCounting1stOrderDetailUpdateReq) {
        console.log(ticketReturnCounting1stOrderDetailId, req);

        const url = `api/ticket-return-counting-1st-orders/details/${encodeURIComponent(ticketReturnCounting1stOrderDetailId)}`;
        return (await apiClient.put<Response<boolean>>(url, req)).data.data;
    },

    async deleteDetails(ticketReturnCounting1stOrderId: string, ticketReturnCounting1stOrderDetailIds: string[]) {
      const url = `api/ticket-return-counting-1st-orders/${encodeURIComponent(ticketReturnCounting1stOrderId)}/details`;
        return (await apiClient.delete<Response<boolean>>(url, {
            params: ticketReturnCounting1stOrderDetailIds,
        })).data.data;
    },

    async getDetailByZone(params?: { zoneId: string, agencyId: string }) {
        return (await apiClient.get<Response<TicketReturnReportByZoneRes[]>>(`api/ticket-return-counting-1st-orders/details-by-zone`, { params })).data.data;
    },

    async exportPdf(id: string) {
        return (await apiClient.get<Response<string>>(`api/ticket-return-counting-1st-orders/${encodeURIComponent(id)}/export-pdf`)).data.data;
    },

    async createTicketReturnOrder(ticketReturnCounting1stOrderId: string, req: CompanyTicketReturnOrderCreateReq) {
        const response = await apiClient.post<Response<TicketReturnCounting1stOrderDetailRes>>(`api/ticket-return-counting-1st-orders/${encodeURIComponent(ticketReturnCounting1stOrderId)}/ticket-return-orders`, req);
        return response.data.data;
    },

    async getByIdOrQuantity(idOrQuantity: string, ticketReturnCounting1stOrderId: string) {
        return (await apiClient.get<Response<TicketReturnCounting1stOrderRes>>(`api/ticket-return-counting-1st-orders/${ticketReturnCounting1stOrderId}/id-or-quantity`, {
            params: { ticketReturnCounting1stOrderIdOrQuantity: encodeURIComponent(idOrQuantity) }
        })).data.data;
    },
    async getDataQuickReportByZone(params?: { zoneId: string }) {
        return (await apiClient.get<Response<TicketReturnQuickReportByZoneRes[]>>(`api/ticket-return-counting-1st-orders/quick-report-by-zone`,
            {
                params: { ...params }
            }
        )).data.data;
    },
    async exportReportExcel(params?: { zoneId?: string }) {
        return (await apiClient.get<Response<string>>(`api/ticket-return-counting-1st-orders/export-report-excel`, { params })).data.data;
    },
    async getDataQuickReportByZoneAgency(params?: { ticketPeriodId?: string, agencyId?: string }) {
        return (await apiClient.get<Response<TicketReturnQuickReportByZoneRes[]>>(`api/ticket-return-counting-1st-orders/quick-report-by-zone-agency`,
            {
                params: { ...params }
            })
        ).data.data
    }
};