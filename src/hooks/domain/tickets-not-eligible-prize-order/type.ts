import { PrizeStructureDetailRes } from "../prize-structure/types";

export interface TicketsNotEligiblePrizeOrderRes {
    ticketsNotEligiblePrizeOrderId: string;
    ticketsNotEligiblePrizeOrderDate: string;
    statusId: string;
    statusName: string;
    ticketTypeId: string;
    ticketTypeName: string;
    ticketTypePriceId: string;
    ticketTypePriceName: string;
    ticketTypePricePrice: number;
    payPrizeDate: string;
    businessAgencyId: string;
    businessAgencyName: string;
    businessAgencyMemberId: string | null;
    businessAgencyMemberName: string | null;
    deliveryById: string | null;
    deliveryByName: string | null;
    description: string | null;
    isUsed: boolean | null;
    ticketsNotEligiblePrizeOrderDetails: TicketsNotEligiblePrizeOrderDetailRes[];
}

export interface TicketsNotEligiblePrizeOrderDetailRes {
    ticketsNotEligiblePrizeOrderDetailId: string;
    ticketsNotEligiblePrizeOrderId: string;
    prizeStructureDetailId: string;
    prizeStructureDetail: PrizeStructureDetailRes;
    ticketQuantity: number;
    totalAmount: number | null;
    content: string;
    ticketsNotEligiblePrizeOrder: TicketsNotEligiblePrizeOrderRes;
}

export interface TicketsNotEligiblePrizeOrderCreateReq {
    ticketsNotEligiblePrizeOrderId: string | null;
    ticketsNotEligiblePrizeOrderDate: string;
    statusId: string;
    ticketTypeId: string;
    ticketTypePriceId: string;
    payPrizeDate: string;
    businessAgencyId: string;
    businessAgencyMemberId: string | null;
    deliveryById: string | null;
    description: string | null;
    isUsed: boolean | null;
    ticketsNotEligiblePrizeOrderDetails: TicketsNotEligiblePrizeOrderDetailCreateReq[];
}

export interface TicketsNotEligiblePrizeOrderDetailCreateReq {
    ticketsNotEligiblePrizeOrderId: string;
    prizeStructureDetailId: string;
    ticketQuantity: number;
    totalAmount: number | null;
    content: string;
}

export interface TicketsNotEligiblePrizeOrderUpdateReq {
    ticketsNotEligiblePrizeOrderId: string;
    ticketsNotEligiblePrizeOrderDate: string;
    statusId: string;
    ticketTypeId: string;
    ticketTypePriceId: string;
    payPrizeDate: string;
    businessAgencyId: string;
    businessAgencyMemberId: string | null;
    deliveryById: string | null;
    description: string | null;
    isUsed: boolean | null;
    ticketsNotEligiblePrizeOrderDetails: TicketsNotEligiblePrizeOrderDetailUpdateReq[];
}
export interface TicketsNotEligiblePrizeOrderDetailUpdateReq {
    ticketsNotEligiblePrizeOrderDetailId: string;
    ticketsNotEligiblePrizeOrderId: string;
    prizeStructureDetailId: string;
    ticketQuantity: number;
    totalAmount: number | null;
    content: string;
}
export interface TicketsNotEligiblePrizeOrderUpdateStatusReq {
    statusId: string;
}
export interface TicketsNotEligiblePrizeOrderSearchParam
{
    textSearch?: string|null;
    isUsed?: boolean|null;
    agencyId?: string|null;
    startDate?: string|null;
    endDate?: string|null;
    statusId?: string | null;
}