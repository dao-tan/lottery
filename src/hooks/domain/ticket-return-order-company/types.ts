import { TicketPeriodRes } from "../ticket-period/types";

export interface CompanyTicketReturnOrderRes {
    ticketReturnOrderId: string;
    ticketReturnOrderDate: string;
    ticketPeriodId: string;
    ticketPeriod: TicketPeriodRes;
    statusId: string | null;
    status: string | null;
    quantity: number;
    totalAmount: number;
    businessAgencyId: string;
    agencyName: string;
    businessAgencyMemberId: string;
    agencyMemberName: string;
    receivedById: string | null;
    receivedByName: string | null;
    receivedByDepartmentName: string | null;
    description: string | null;
    isUsed: boolean | null;
    requestId: string | null;
    businessAgencyMemberName: string | null;
}
export interface CompanyTicketReturnOrderCreateReq {
    ticketReturnOrderId: string | null;
    ticketReturnOrderDate: string;
    ticketPeriodId: string;
    quantity: number;
    totalAmount: number | null;
    businessAgencyId: string;
    businessAgencyMemberName: string;
    receivedById: string | null;
    description: string | null;
    isUsed: boolean | null;
    statusId: string | null;
}
export interface CompanyTicketReturnOrderUpdateReq {
    ticketReturnOrderId: string;
    ticketReturnOrderDate: string;
    ticketPeriodId: string;
    quantity: number;
    totalAmount: number | null;
    businessAgencyId: string;
    businessAgencyMemberName: string;
    receivedById: string | null;
    description: string | null;
    isUsed: boolean | null;
    statusId: string | null;
}
export interface TicketReturnAtZoneByPeriodReportRes {
    agencyId: string ;
    agencyName : string ;
    zoneId: string;
    zoneName: string;

    rewardedOrderReturnDifference: number;
    ticketReturnDifference: number;

    newRewardedOrderReturnAmount: number;
    newTicketReturnAmount: number;
    newTicketPeriodId: string;
    newRewardDate?: string;
    newTicketTypePrice?: string;

    oldRewardedOrderReturnAmount: number;
    oldTicketReturnAmount: number;
    oldTTicketPeriodId: string;

    orderIndex?: number;
    details?: TicketReturnAtZoneByPeriodReportRes[];
}

export interface TicketConsumptionResultSummaryReportRes {
    totalPrintedQuantity: number;
    totalPrintedAmount: number;
    totalStockQuantity: number;
    totalStockAmount: number;
    totalStockOutQuantity: number;
    totalStockOutAmount: number;
    totalReturnedQuantity: number;
    totalReturnedAmount: number;
    totalConsumedQuantity: number;
    totalConsumedAmount: number;
    ticketTypeName?: string;
    ticketTypePrice?: number;
    ticketPeriodId?: string;
    rewardDate: string;
}
export interface TicketPeriodConsumedReportRes {
    agencyId: string;
    agencyName: string;
    zoneId: string;
    zoneName: string;
    newStockOutQuantity: number;
    newReturnedQuantity: number;
    newConsumedQuantity: number;
    newConsumedAmount: number;
    newConsumedPercent: number;
    oldReturnedQuantity: number;
    oldConsumedQuantity: number;
    oldConsumedAmount: number;
    oldConsumedPercent: number;
    oldStockOutQuantity: number;
    consumedDiffQuantity: number;
    consumedDiffPercent: number;
    consumedDiffAmount: number
    ticketPeriodId?: string;
    rewardDate?: string;
    ticketTypePrice?: number;
    orderIndex?: number;
    details?: TicketPeriodConsumedReportRes[];
}

export interface ReturnedTicketZonePeriodReportRes {
    agencyId: string;
    agencyName: string;
    zoneId: string;
    zoneName: string;
    newStockOutQuantity: number;
    newReturnedQuantity: number;
    newConsumedQuantity: number;
    newConsumedAmount: number;
    consumedPercent: number;
    oldConsumedAmount: number;
    diffAmount: number;
    ticketPeriodId?: string;
    rewardDate?: string;
    ticketTypePrice?: number;
    orderIndex?: number;
    details?: ReturnedTicketZonePeriodReportRes[];
}

export interface MonthlyConsumedReportRes {
    orderIndex: number;
    zoneId: string;
    zoneName: string;
    agencyId: string;
    agencyName: string;
    stockOutQuantity: number;
    returnedQuantity: number;
    consumedQuantity: number;
    consumedAmount: number;
    ticketIssuanceRate: number;
    totalAccumulatedFromBeginOfYear: number;
    details: MonthlyConsumedReportRes[];
}

export interface ConsumedReportByTimeFilterRes {
    orderIndex: number;
    zoneId: string;
    zoneName: string;
    agencyId: string;
    agencyName: string;
    stockOutQuantity: number;
    returnedQuantity: number;
    consumedQuantity: number;
    consumedAmount: number;
    ticketIssuanceRate: number;
    totalAccumulatedFromBeginOfYear: number;
    details: ConsumedReportByTimeFilterRes[];
}