
export interface PaymentProposalTicketUnusualRes {
    paymentProposalTicketUnusualId: string;
    paymentProposalTicketUnusualDate: string;
    statusId: string;
    statusName: string;
    statusColor: string;
    ticketTypeId: string;
    ticketTypeName: string;
    ticketTypePriceId: string;
    ticketTypePriceName: string;
    requestById?: string;
    requestByName?: string;
    requestByDepartmentName?: string;
    startDate: string;
    endDate: string;
    description?: string;
    isUsed?: boolean;
    requestId?: string;
    paymentProposalTicketUnusualDetails: PaymentProposalTicketUnusualDetailRes[];
}
export interface PaymentProposalTicketUnusualDetailRes {
    paymentProposalTicketUnusualDetailId: string;
    paymentProposalTicketUnusualId: string;
    ticketId?: string;
    ticketNumber?: string;
    ticketCharacters?: string;
    ticketPeriodId?: string;
    rewardDate: string;
    prizeStructureDetailId: string;
    prizeName: string;
    prizePrice: number;
    content: string;
}


export interface PaymentProposalTicketUnusualCreateReq {
    paymentProposalTicketUnusualId?: string;
    paymentProposalTicketUnusualDate: string;
    statusId: string;
    ticketTypeId: string;
    ticketTypePriceId: string;
    requestById?: string;
    startDate: string;
    endDate: string;
    description?: string;
    isUsed?: boolean;
    requestId?: string;
    paymentProposalTicketUnusualDetails: PaymentProposalTicketUnusualDetailCreateReq[];
}
export interface PaymentProposalTicketUnusualDetailCreateReq {
    ticketId?: string;
    ticketNumber?: string;
    ticketCharacters?: string;
    ticketPeriodId?: string;
    rewardDate: string;
    prizeStructureDetailId: string;
    prizeName: string;
    content: string;
}

export interface PaymentProposalTicketUnusualUpdateReq {
    paymentProposalTicketUnusualId: string;
    paymentProposalTicketUnusualDate: string;
    statusId: string;
    ticketTypeId: string;
    ticketTypePriceId: string;
    requestById?: string;
    startDate: string;
    endDate: string;
    description?: string;
    isUsed?: boolean;
    requestId?: string;
    paymentProposalTicketUnusualDetails: PaymentProposalTicketUnusualDetailUpdateReq[];
}
export interface PaymentProposalTicketUnusualDetailUpdateReq {
    paymentProposalTicketUnusualDetailId?: string;
    paymentProposalTicketUnusualId: string;
    ticketId?: string;
    ticketNumber?: string;
    ticketCharacters?: string;
    ticketPeriodId?: string;
    rewardDate: string;
    prizeStructureDetailId: string;
    prizeName: string;
    content: string;
}
export interface PaymentProposalTicketUnusualStatusUpdateReq {
    statusId: string;
}
export interface PaymentProposalTicketUnusualWorkflowUpdateReq {
    requestId: string;
}
export interface PaymentProposalTicketUnusualParams
{
    textSearch?: string | null;
    startDate?: string | null;
    endDate?: string | null;
    statusId?: string | null;
    isUsed?: boolean
}