import { Response } from "@/src/hooks/response.types";
import { apiClient } from "@/src/services/instance";
import { ReturnTicketCountingResultRes, ReturnTicketCountingResultCreateReq, ReturnTicketCountingResultUpdateReq, ReturnTicketCountingResultApproveReq, ReturnTicketCountingResultDetailRes } from "./types";


export const ReturnCountingTicketResultRepo = {
    async getAll(filter?: { textSearch?: string, startDate?: string, endDate?: string, statusId?: string, ticketPeriodId?: string, isUsed?: boolean }) {
        return (await apiClient.get<Response<ReturnTicketCountingResultRes[]>>(`api/return-ticket-counting-results`, {
            params: {
                textSearch: filter?.textSearch,
                startDate: filter?.startDate,
                endDate: filter?.endDate,
                statusId: filter?.statusId,
                ticketPeriodId: filter?.ticketPeriodId,
                isUsed: filter?.isUsed
            }
        })).data.data;
    },

    async getById(returnTicketCountedResultId: string) {
        return (await apiClient.get<Response<ReturnTicketCountingResultRes>>(`api/return-ticket-counting-results/${encodeURIComponent(returnTicketCountedResultId)}`)).data.data;
    },

    async add(req: ReturnTicketCountingResultCreateReq) {
        console.log(req);

        return (await apiClient.post<Response<ReturnTicketCountingResultRes>>('api/return-ticket-counting-results', req)).data.data;
    },

    async update(returnTicketCountedResultId: string, req: ReturnTicketCountingResultUpdateReq) {
        return (await apiClient.put<Response<ReturnTicketCountingResultRes>>(`api/return-ticket-counting-results/${encodeURIComponent(returnTicketCountedResultId)}`, req)).data.data;
    },

    async delete(returnTicketCountedResultId: string) {
        return (await apiClient.delete<Response<boolean>>(`api/return-ticket-counting-results/${encodeURIComponent(returnTicketCountedResultId)}`)).data.data;
    },

    async approve(req: ReturnTicketCountingResultApproveReq) {
        return (await apiClient.put<Response<ReturnTicketCountingResultRes>>(`api/return-ticket-counting-results/${encodeURIComponent(req.returnTicketCountingResultId)}/approve`, req)).data.data;
    },

    async getDetails(returnTicketCountedResultId: string, countingStartDate: string, countingEndDate: string, ticketPeriodId: string) {
        return (await apiClient.get<Response<ReturnTicketCountingResultDetailRes[]>>(`api/return-ticket-counting-results/${encodeURIComponent(returnTicketCountedResultId)}/details`, {
            params: {
                countingStartDate: countingStartDate,
                countingEndDate: countingEndDate,
                ticketPeriodId: ticketPeriodId
            }
        })).data.data;
    },

    async exportFileExcel(id: string) {
        return (await apiClient.get<Response<string>>(`api/return-ticket-counting-results/${encodeURIComponent(id)}/export`)).data.data;
    }
};
