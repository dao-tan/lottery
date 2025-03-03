import { TicketPeriodRes } from "../ticket-period/types";
import { TicketTypePriceRes, TicketTypeRes } from "../ticket-type/types";



export interface TicketReturnCounting1stOrderParams {
    textSearch?: string;
    startDate?: string;
    endDate?: string;
    statusId?: string;
    zoneId?: string;
    ticketPeriodId?: string;
    agencyId?: string;
    hasTicketReturnCounting2ndOrderDetail?: boolean;
}

export interface TicketReturnCounting1stOrderRes {
    ticketReturnCounting1stOrderId: string;
    ticketReturnCounting1stOrderDate: string;
    statusId: string;
    statusColor: string;
    statusName: string;
    zoneId: string;
    zoneName: string;
    ticketTypeId?: string;
    ticketTypeName?: string;
    ticketTypePriceId?: string;
    ticketTypePriceName?: string;
    ticketPeriodId: string;
    ticketPeriodDate: string;
    remark?: string;
    isUsed?: boolean;
    requestId?: string;
    ticketPeriod: TicketPeriodRes;
    ticketReturnCounting1stOrderDetails: TicketReturnCounting1stOrderDetailRes[];
    ticketReturnCounting1stOrderMembers: TicketReturnCounting1stOrderMemberRes[];
    ticketType?: TicketTypeRes;
    ticketTypePrice?: TicketTypePriceRes;
}

export interface TicketReturnCounting1stOrderCreateReq {
    ticketReturnCounting1stOrderId?: string;
    ticketReturnCounting1stOrderDate: string;
    statusId: string;
    zoneId: string;
    ticketTypeId?: string;
    ticketTypePriceId?: string;
    ticketPeriodId: string;
    remark?: string;
    isUsed?: boolean;
    requestId?: string;
    ticketReturnCounting1stOrderDetails: TicketReturnCounting1stOrderDetailCreateReq[];
    ticketReturnCounting1stOrderMembers: TicketReturnCounting1stOrderMemberCreateReq[];
}


export interface TicketReturnCounting1stOrderUpdateReq {
    ticketReturnCounting1stOrderId: string;
    ticketReturnCounting1stOrderDate: string;
    statusId: string;
    zoneId: string;
    ticketTypeId?: string;
    ticketTypePriceId?: string;
    ticketPeriodId: string;
    remark?: string;
    isUsed?: boolean;
    requestId?: string;
    ticketReturnCounting1stOrderDetails: TicketReturnCounting1stOrderDetailUpdateReq[];
    ticketReturnCounting1stOrderMembers: TicketReturnCounting1stOrderMemberUpdateReq[];
}


export interface TicketReturnCounting1stOrderDetailRes {
    ticketReturnCounting1stOrderDetailId: string;
    ticketReturnCounting1stOrderId: string;
    ticketReturnOrderId: string;
    agencyName: string;
    agencyId: string
    businessAgencyMemberName?: string;
    ticketReturnOrderDate: string;
    quantity?: number;
    createDate?: string;
}

export interface TicketReturnCounting1stOrderDetailCreateReq {
    ticketReturnCounting1stOrderDetailId?: string;
    ticketReturnCounting1stOrderId?: string;
    ticketReturnOrderId: string;
    quantity?: number;
}

export interface TicketReturnCounting1stOrderDetailUpdateReq {
    ticketReturnCounting1stOrderDetailId: string;
    ticketReturnCounting1stOrderId: string;
    ticketReturnOrderId: string;
    quantity?: number;
}

export interface TicketReturnCounting1stOrderMemberRes {
    ticketReturnCounting1stOrderMemberId: string;
    ticketReturnCounting1stOrderId: string;
    // vocativeId: string;
    // vocativeName: string;
    fullName?: string;
    jobTitle?: string;
    userId?: string;
    userName?: string;
    userPosition?: string;
    isBoardOfSupervisor: boolean;
    isConfirmed?: boolean;
    confirmedDate?: string;
}
export interface TicketReturnCounting1stOrderMemberCreateReq {
    ticketReturnCounting1stOrderMemberId?: string;
    ticketReturnCounting1stOrderId?: string;
    // vocativeId: string;
    fullName?: string;
    jobTitle?: string;
    userId?: string;
    isBoardOfSupervisor: boolean;
}

export interface TicketReturnCounting1stOrderMemberUpdateReq {
    ticketReturnCounting1stOrderMemberId: string;
    ticketReturnCounting1stOrderId?: string;
    // vocativeId: string;
    fullName?: string;
    jobTitle?: string;
    userId?: string;
    isBoardOfSupervisor: boolean;
}

export interface TicketReturnCounting1stOrderUpdateWorkflowRequestReq {
    requestId: string;
}

export interface TicketReturnReportByZoneRes {
    ticketReturnCounting2stOrderDetailId?: string;
    ticketReturnCounting2stOrderId?: string;
    ticketReturnOrderId?: string;
    ticketReturnQuantity?: number;
    businessAgencyId?: string;
    businessAgencyName?: string;
    zoneId?: string;
    zoneName?: string;
}
export interface TicketReturnQuickReportByZoneRes {
    zoneId?: string;
    zoneName?: string;
    ticketCurrentPeriodId?: string;
    ticketReturnCurrentQuantity?: number;
    ticketPreviousPeriodId?: string;
    ticketReturnPreviousQuantity?: number;
    increaseDecreaseQuantity?: number;
    ticketPrizePriceCurrent?: number;
    ticketPrizePricePrevious?: number;
    totalDistributedTicketQuantityCurrent?: number;
    totalDistributedTicketQuantityPrevious?: number;
}export interface TicketReturnAtZoneAfterCountingReportRes {
    zoneId?: string;
    zoneName?: string;
    ticketCurrentPeriodId?: string;
    ticketReturnCurrentQuantity?: number;
    ticketPreviousPeriodId?: string;
    ticketReturnPreviousQuantity?: number;
    increaseDecreaseQuantity?: number;
    ticketPrizePriceCurrent?: number;
    ticketPrizePricePrevious?: number;
    totalDistributedTicketQuantityCurrent?: number;
    totalDistributedTicketQuantityPrevious?: number;
}
