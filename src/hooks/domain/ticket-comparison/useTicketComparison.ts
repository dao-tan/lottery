import {useMutation, useQuery} from "@tanstack/react-query";
import {TicketComparisonRepo} from "@/src/hooks/domain/ticket-comparison/ticketComparisonRepo";

const enum TicketComparisonQueryKey {
    getCompareReport = 'getCompareReport',
    getCompareReportByUserCreated = 'getCompareReportByUserCreated',
}


const useGetCompareReport = (params?: {ticketPeriodId?: string, startDate?: string, endDate?: string}) => {
    return useQuery({
        queryKey: [TicketComparisonQueryKey.getCompareReport, params],
        queryFn: () => TicketComparisonRepo.getCompareReport(params),
    });
}

const useManualCompare = () => {
    return useMutation({
        mutationFn: (body: { ticketPeriodId: string, rewardDate: string, ticketCharacters: string, ticketNumber: string }) => TicketComparisonRepo.manualCompare(body),
    });
}


const useGetCompareReportByUserCreated = (params?: {ticketPeriodId?: string, userId?: string, startDate?: string, endDate?: string}) => {
    return useQuery({
        queryKey: [TicketComparisonQueryKey.getCompareReportByUserCreated, params],
        queryFn: () => TicketComparisonRepo.getCompareReportByUserCreated(params),
    });
}

export const useTicketComparison = () => ({
    useGetCompareReport,
    useGetCompareReportByUserCreated,
    useManualCompare
})