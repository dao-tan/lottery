export interface SearchParam
{
    textSearch?: string|null;
    startDate?: string|null;
    endDate?: string|null;
    statusId?: string | null;
    isUsed?: boolean
}

export interface TicketTransferExpertiseOrderRes {
    ticketTypePricePrice: number
    ticketTransferExpertiseOrderId: string;
    ticketTransferExpertiseOrderDate: string;
    paymentProposalTicketUnusualId: string | null;
    statusId: string;
    statusName: string | null;
    ticketTypeId: string | null;
    ticketTypeName: string | null;
    ticketTypePriceId: string | null;
    ticketTypePriceName: string | null;
    deliveryById: string | null;
    deliveryByName: string | null;
    deliveryByDepartmentName: string | null;
    receivedById: string | null;
    receivedByName: string | null;
    receivedByDepartmentName: string | null;
    stubsComparedDateStartDate: string | null;
    stubsComparedDateEndDate: string | null;
    remark: string | null;
    requestId: string | null;
    isUsed: boolean;
    ticketTransferExpertiseOrderDetails: TicketTransferExpertiseOrderDetailRes[];
}
export interface TicketRewardedWorkOrderDetailTicketRes {
    ticketPeriodId: string | null;
    rewardDate: string;
    prizeStructureDetailId: string | null;
    prizePrice: number;
    quantity: number;
}
export interface TicketTransferExpertiseOrderDetailRes {
    ticketTransferExpertiseOrderDetailId: string;
    ticketTransferExpertiseOrderId: string | null;
    ticketPeriodId: string;
    rewardDate: string;
    prizeStructureDetailId: string;
    prizePrice: number;
    quantity: number | null;
    remark: string | null;
}

export interface TicketTransferExpertiseOrderCreateReq {
    ticketTransferExpertiseOrderId: string | null;
    ticketTransferExpertiseOrderDate: string;
    paymentProposalTicketUnusualId: string | null;
    statusId: string;
    ticketTypeId: string | null;
    ticketTypePriceId: string | null;
    deliveryById: string | null;
    receivedById: string | null;
    stubsComparedDateStartDate: string | null;
    stubsComparedDateEndDate: string | null;
    remark: string | null;
    requestId: string | null;
    isUsed: boolean;
    typePrize: string | null;
    workingWeekId?: string;
    ticketTransferExpertiseOrderDetails: TicketTransferExpertiseOrderDetailCreateReq[];
    ticketTransferExpertiseOrderMembers: TicketTransferExpertiseOrderMemberCreateReq[];
}
export interface TicketTransferExpertiseOrderMemberCreateReq {
    ticketTransferExpertiseOrderMemberId?: string;
    ticketTransferExpertiseOrderId?: string;
    userId?: string;
    isDelivery?: boolean;
}

export interface TicketTransferExpertiseOrderMemberUpdateReq {
    ticketTransferExpertiseOrderMemberId?: string;
    ticketTransferExpertiseOrderId?: string;
    userId?: string;
    isDelivery?: boolean;
}
export interface TicketTransferExpertiseOrderDetailCreateReq {
    ticketTransferExpertiseOrderId: string | null;
    ticketPeriodId: string;
    prizeStructureDetailId: string;
    quantity: number | null;
    remark: string | null;
}

export interface TicketTransferExpertiseOrderUpdateReq {
    ticketTransferExpertiseOrderId: string | null;
    ticketTransferExpertiseOrderDate: string;
    paymentProposalTicketUnusualId: string | null;
    statusId: string;
    ticketTypeId: string | null;
    ticketTypePriceId: string | null;
    deliveryById: string | null;
    receivedById: string | null;
    stubsComparedDateStartDate: string | null;
    stubsComparedDateEndDate: string | null;
    remark: string | null;
    requestId: string | null;
    isUsed: boolean;
    typePrize: string | null;
    workingWeekId?: string;
    ticketTransferExpertiseOrderDetails: TicketTransferExpertiseOrderDetailUpdateReq[];
    ticketTransferExpertiseOrderMembers: TicketTransferExpertiseOrderMemberCreateReq[];}
export interface TicketTransferExpertiseOrderDetailUpdateReq {
    ticketTransferExpertiseOrderDetailId: string | null;
    ticketTransferExpertiseOrderId: string | null;
    ticketPeriodId: string;
    prizeStructureDetailId: string;
    quantity: number | null;
    remark: string | null;
}
export interface TicketRewardedWorkOrderDetailTicketRes {
    ticketPeriodId: string | null;
    rewardDate: string;
    prizeStructureDetailId: string | null;
    prizePrice: number;
    quantity: number;
}

export interface TicketTransferExpertiseOrderUpdateWorkflowRequestReq {
    requestId?: string | null;
}