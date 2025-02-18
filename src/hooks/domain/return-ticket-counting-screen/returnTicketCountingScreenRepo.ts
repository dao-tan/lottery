import { apiClient } from "@/src/services/instance";
import { Response } from "@/src/hooks/response.types";
import {
    TicketReturnCounting2stOrderDetailPerformReturnCountingScreenReq,
    TicketReturnCounting2stOrderDetailReturnCountingScreenRes,
    TicketReturnCounting2stOrderDetailUpdateReturnCountingScreenReq,
    TicketReturnCounting2stOrderDetailUpdateStatusReq,
    TicketReturnCountingByAgencyReportRes
} from "@/src/hooks/domain/return-ticket-counting-screen/types";

export const ReturnTicketCountingScreenRepo = {
    async getDetails(params?: {
        codeNumber?: string,
        statusId?: string,
        exceptStatusId?: string,
        performerId?: string,
        receivedById?: string,
        isCompleted?: boolean
    }) {
        var data = (await apiClient.get<Response<TicketReturnCounting2stOrderDetailReturnCountingScreenRes[]>>(`api/return-ticket-counting-screen`, { params })).data.data;
        return data;
    },
async getDetailedReportTallyingReturnedTickets(params?: {codeNumber?: string, ticketPeriodId?: string, statusId?: string, performerId?: string}) {
    return (await apiClient.get<Response<TicketReturnCounting2stOrderDetailReturnCountingScreenRes[]>>(
        `api/return-ticket-counting-screen/detailed-reports`, { params }
    )).data.data;
},

    async getReportDetails(params?: { codeNumber?: string }) {
        return (await apiClient.get<Response<TicketReturnCounting2stOrderDetailReturnCountingScreenRes[]>>(`api/return-ticket-counting-screen/reports`, { params })).data.data;
    },

    async perform(ticketReturnCounting2stOrderDetailId: string, returnTicketCountingScreenId: string, body: TicketReturnCounting2stOrderDetailPerformReturnCountingScreenReq) {
        return (await apiClient.put<Response<TicketReturnCounting2stOrderDetailReturnCountingScreenRes>>(`api/return-ticket-counting-screen/${encodeURIComponent(ticketReturnCounting2stOrderDetailId)}/return-counting-screens/${encodeURIComponent(returnTicketCountingScreenId)}/perform`, body)).data.data;
    },

    async update(ticketReturnCounting2stOrderDetailId: string, returnTicketCountingScreenId: string, body: TicketReturnCounting2stOrderDetailUpdateReturnCountingScreenReq) {
        return (await apiClient.put<Response<TicketReturnCounting2stOrderDetailReturnCountingScreenRes>>(`api/return-ticket-counting-screen/${encodeURIComponent(ticketReturnCounting2stOrderDetailId)}/return-counting-screens/${encodeURIComponent(returnTicketCountingScreenId)}`, body)).data.data;
    },

    async patchUpdate(ticketReturnCounting2stOrderDetailId: string, returnTicketCountingScreenId: string, body: TicketReturnCounting2stOrderDetailUpdateReturnCountingScreenReq) {
        return (await apiClient.patch<Response<TicketReturnCounting2stOrderDetailReturnCountingScreenRes>>(`api/return-ticket-counting-screen/${encodeURIComponent(ticketReturnCounting2stOrderDetailId)}/return-counting-screens/${encodeURIComponent(returnTicketCountingScreenId)}`, body)).data.data;
    },

    async updateStatus(ticketReturnCounting2stOrderDetailId: string, returnTicketCountingScreenId: string, body: TicketReturnCounting2stOrderDetailUpdateStatusReq) {
        return (await apiClient.put<Response<TicketReturnCounting2stOrderDetailReturnCountingScreenRes>>(`api/return-ticket-counting-screen/${encodeURIComponent(ticketReturnCounting2stOrderDetailId)}/return-counting-screens/${encodeURIComponent(returnTicketCountingScreenId)}/status`, body)).data.data;
    },

    async clearData(ticketReturnCounting2stOrderDetailId: string, returnTicketCountingScreenId: string) {
        return (await apiClient.post<Response<TicketReturnCounting2stOrderDetailReturnCountingScreenRes>>(`api/return-ticket-counting-screen/${encodeURIComponent(ticketReturnCounting2stOrderDetailId)}/return-counting-screens/${encodeURIComponent(returnTicketCountingScreenId)}/clear`, {})).data.data;
    },

    async getByAgencyReport(params?: { ticketPeriodId?: string, agencyId?: string }) {
        return (await apiClient.get<Response<TicketReturnCountingByAgencyReportRes[]>>(`api/return-ticket-counting-screen/report-by-agency`, { params })).data.data;
    },

    async exportExcel(ids: string[], params: {ticketPeriodId: string}) {
        return (await apiClient.post<Response<string>>('api/return-ticket-counting-screen/export-excel', ids, { params })).data.data;
    },

    async getByCurrentAgencyReport(params?: { ticketPeriodId?: string, agencyId?: string }) {
        return (await apiClient.get<Response<TicketReturnCountingByAgencyReportRes[]>>(`api/return-ticket-counting-screen/report-current-agency`, { params })).data.data
    }
};
