import {apiClient} from "@/src/services/instance";
import {
    TicketPrintingStockOutCreateReq,
    TicketPrintingStockOutRes,
    TicketPrintingStockOutStatusUpdateReq,
    TicketPrintingStockOutUpdateReq,
    TicketPrintingStockOutWorkflowUpdateReq
} from "@/src/hooks/domain/ticket-printing-stock-out/types";
import {Response} from "@/src/hooks/response.types";


export const TicketPrintingStockOutRepo = {
    async getAll(params?: { textSearch?: string, startDate?: string, endDate?: string, statusId?: string, isUsed?: boolean, agencyId?: string }) {
        return (await apiClient.get<Response<TicketPrintingStockOutRes[]>>('api/ticket-printing-stock-out', { params })).data.data;
    },
    async getAllAgency(params?: { textSearch?: string, startDate?: string, endDate?: string, statusId?: string, isUsed?: boolean, agencyId?: string }) {
        return (await apiClient.get<Response<TicketPrintingStockOutRes[]>>('api/ticket-printing-stock-out/agency', { params })).data.data;
    },
    async getById(id: string) {
        return (await apiClient.get<Response<TicketPrintingStockOutRes>>(`api/ticket-printing-stock-out/${encodeURIComponent(id)}`)).data.data;
    },
    async create(body: TicketPrintingStockOutCreateReq) {
        return (await apiClient.post<Response<TicketPrintingStockOutRes>>('api/ticket-printing-stock-out', body)).data.data;
    },
    async update(id: string, body: TicketPrintingStockOutUpdateReq) {
        return (await apiClient.put<Response<TicketPrintingStockOutRes>>(`api/ticket-printing-stock-out/${encodeURIComponent(id)}`, body)).data.data;
    },
    async delete(id: string) {
        return (await apiClient.delete<Response<TicketPrintingStockOutRes>>(`api/ticket-printing-stock-out/${encodeURIComponent(id)}`)).data.data;
    },
    async updateStatus(id: string, req: TicketPrintingStockOutStatusUpdateReq) {
        return (await apiClient.put<Response<TicketPrintingStockOutRes>>(`api/ticket-printing-stock-out/${encodeURIComponent(id)}/status`, req)).data.data;
    },
    async updateWorkflow(id: string, req: TicketPrintingStockOutWorkflowUpdateReq) {
        return (await apiClient.put<Response<TicketPrintingStockOutRes>>(`api/ticket-printing-stock-out/${encodeURIComponent(id)}/workflow`, req)).data.data;
    },
    async exportFileExcel(id: string) {
        return (await apiClient.get<Response<string>>(`api/ticket-printing-stock-out/${encodeURIComponent(id)}/export`)).data.data;
    }
};