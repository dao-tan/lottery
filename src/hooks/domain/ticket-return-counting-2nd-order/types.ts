export interface TicketReturnCounting2stOrderReportRes {
    agencyId?: string;
    ticketPeriodId?: string;
    agencyName?: string;
    zone?: string;
    countedQuantity?: number;
    performId?: string;
    performName?: string;
    performDate?: string;
}

export interface ReturnOrderReportParams
{
    ticketPeriodId?: string | null;
    startDate?: string | null;
    endDate?: string | null;
}