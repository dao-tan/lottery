import { ReturnTicketCountingScreenRes } from "../return-ticket-counting-screen/types";

export interface TicketReturnCounting2stOrderReq {
    ticketReturnCounting2stOrderId?: string;
    ticketReturnCounting2stOrderDate: string;
    ticketReturnCounting1stOrderId: string;
    statusId: string;
    statusName?: string;
    statusColor?: string;
    deliveryById: string;
    ticketTypeName?: string;
    ticketTypePrice?: string;
    ticketPeriod?: string;
    rewardDate?: string;
    deliveryByJob?: string;
    zone?: string;
    receivedByDepartmentId: string;
    requestId?: string;
    remark?: string;
    isUsed?: boolean;
    details: TicketReturnCounting2stOrderDetailReq[];
    members: TicketReturnCounting2stOrderMemberReq[];
}

export interface TicketReturnCounting2stOrderRes {
    ticketReturnCounting2stOrderId: string;
    ticketReturnCounting2stOrderDate: string;
    ticketReturnCounting1stOrderId: string;
    statusId: string;
    statusName?: string;
    statusColor?: string;
    deliveryById: string;
    deliveryByName?: string;
    deliveryByJob?: string;
    receivedByDepartmentId: string;
    receivedByDepartmentName?: string;
    requestId?: string;
    remark?: string;
    isUsed?: boolean;
    ticketTypeName?: string;
    ticketTypePrice?: string;
    ticketPeriod?: string;
    rewardDate?: string;
    zone?: string;
    deliveryByJobTitle?: string;
    createdUserId?: string;
    createDate?: string;
    updateDate?: string;
    details: TicketReturnCounting2stOrderDetailRes[];
    members: TicketReturnCounting2stOrderMemberRes[];
}

export interface TicketReturnCounting2stOrderDetailReq {
    ticketReturnCounting2stOrderDetailId?: string;
    ticketReturnCounting2stOrderId?: string;
    codeNumber?: string;
    ticketReturnOrderId: string;
    statusId: string;
    ticketReturnQuantity?: number;
    bigBundle?: number;
    smallBundle?: number;
    odd?: number;
    remark?: string;
    performerId?: string;
    performDate?: string;
    packageCodes?: string[];
    countedQuantity?: number;
    surplusQuantity?: number;
    missingQuantity?: number;
    reviewer?: string;
    reviewDate?: string;
    reason?: string;
    businessAgencyName?: string;
}

export interface TicketReturnCounting2stOrderDetailRes {
    ticketReturnCounting2stOrderDetailId: string;
    ticketReturnCounting2stOrderId: string;
    codeNumber: string;
    ticketReturnOrderId: string;
    statusId: string;
    statusName?: string;
    statusColor?: string;
    ticketReturnQuantity?: number;
    bigBundle?: number;
    smallBundle?: number;
    odd?: number;
    remark?: string;
    performerId?: string;
    performerName?: string;
    performDate?: string;
    packageCodes?: string[];
    countedQuantity?: number;
    surplusQuantity?: number;
    missingQuantity?: number;
    reviewer: string;
    reviewDate: string;
    reason: string;
    createDate?: string;
    createdUserId: string;
    updateDate?: string;
    updatedUserId: string;
    businessAgencyId?: string;
    businessAgencyName?: string;
    returnTicketCountingScreens: ReturnTicketCountingScreenRes[];
}

export interface TicketReturnCounting2stOrderMemberReq {
    ticketReturnCounting2stOrderMemberId?: string;
    ticketReturnCounting2stOrderId?: string;
    receivedById: string;
    receivedByName?: string;
    receiveByAvatar?: string;
}

export interface TicketReturnCounting2stOrderMemberRes {
    ticketReturnCounting2stOrderMemberId: string;
    ticketReturnCounting2stOrderId: string;
    receivedById: string;
    receivedByName?: string;
    receiveByAvatar?: string;
}

export interface TicketReturnCounting2stOrderStatusReq {
    ticketReturnCounting2stOrderId?: string;
    statusId: string;
}

export interface TicketReturnCounting2stOrderUpdateWorkflowRequestReq {
    requestId?: string;
}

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
export interface NonConsumedResultReportRes {
    ticketTypeName: string | null;
    ticketPeriodId: string | null;
    rewardDate?: string | null;
    ticketReturnQuantity: number | null;
    countedQuantity: number | null;
    surplusQuantity: number | null;
    missingQuantity: number | null;
    businessAgencyId: string | null;
    businessAgencyName: string | null;
}