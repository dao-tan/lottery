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