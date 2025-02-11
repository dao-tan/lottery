import {StubsCompareByUserCreatedReportRes, StubsCompareReportRes} from "@/src/hooks/domain/ticket-comparison/types";
import {Response} from "../../response.types";
import {apiClient} from "@/src/services/instance";
import {TicketRes} from "@/src/hooks/domain/lottery-tickets/types"; // Adjust this line if you're using axios instead


export const TicketComparisonRepo = {
    async getCompareReport(params?: {ticketPeriodId?: string, startDate?: string, endDate?: string})
    {
        return (await apiClient.get<Response<StubsCompareReportRes[]>>(`api/ticket-comparison/compare-report`, {params})).data.data;
    },

    async getCompareReportByUserCreated(params?: {ticketPeriodId?: string, userId?: string, startDate?: string, endDate?: string})
    {
        return (await apiClient.get<Response<StubsCompareByUserCreatedReportRes[]>>(`api/ticket-comparison/compare-report-user-created`, {params})).data.data
    },
    async manualCompare(body: {
        ticketPeriodId: string;
        rewardDate: string;
        ticketCharacters: string;
        ticketNumber: string
    }) {
        return (await apiClient.post<Response<TicketRes>>(`api/ticket-comparison/manual-compare-ticket`, body)).data.data
    }
}