

export interface ReturnTicketCountingResultCreateReq {
    returnTicketCountingResultId?: string;
    countingDateStart: string;
    countingDateEnd: string;
    statusId: string;
    ticketPeriodId: string;
    remark?: string;
    isUsed?: boolean;
    returnTicketCountingResultDetails: ReturnTicketCountingResultDetailCreateReq[];
    returnTicketCountingResultMembers: ReturnTicketCountingResultMemberCreateReq[];
}
export interface ReturnTicketCountingResultDetailCreateReq {
    returnTicketCountingResultDetailId: string;
    returnTicketCountingResultId?: string;
    countedById: string;
    quantity?: number;
    remark?: string;
}
export interface ReturnTicketCountingResultMemberCreateReq {
    returnTicketCountingResultMemberId?: string;
    returnTicketCountingResultId?: string;
    type?: string;
    userId: string;
    isApproved?: boolean;
    approvedDate?: string;
}


export interface ReturnTicketCountingResultUpdateReq {
    returnTicketCountingResultId: string;
    countingDateStart: string;
    countingDateEnd: string;
    statusId: string;
    ticketPeriodId: string;
    remark?: string;
    isUsed?: boolean;
    returnTicketCountingResultDetails: ReturnTicketCountingResultDetailUpdateReq[];
    returnTicketCountingResultMembers: ReturnTicketCountingResultMemberUpdateReq[];
}


export interface ReturnTicketCountingResultDetailUpdateReq {
    returnTicketCountingResultDetailId?: string;
    returnTicketCountingResultId: string;
    countedById: string;
    quantity?: number;
    remark?: string;
}
export interface ReturnTicketCountingResultMemberUpdateReq {
    returnTicketCountingResultMemberId?: string;
    returnTicketCountingResultId: string;
    type?: string;
    userId: string;
    isApproved?: boolean;
    approvedDate?: string;
}
export interface ReturnTicketCountingResultRes {
    returnTicketCountingResultId: string;
    countingDateStart: string;
    countingDateEnd: string;
    statusId: string;
    statusColor: string;
    statusName: string;
    ticketPeriodId: string;
    rewardDate: string;
    ticketTypeId?: string;
    ticketTypeName?: string;
    ticketTypePriceId?: string;
    ticketTypePriceName?: string;
    remark?: string;
    isUsed?: boolean;
    returnTicketCountingResultDetails: ReturnTicketCountingResultDetailRes[];
    returnTicketCountingResultMembers: ReturnTicketCountingResultMemberRes[];
}
export interface ReturnTicketCountingResultDetailRes {
    returnTicketCountingResultDetailId: string;
    returnTicketCountingResultId: string;
    countedById: string;
    countedByName: string;
    quantity?: number;
    remark?: string;
}
export interface ReturnTicketCountingResultMemberRes {
    returnTicketCountingResultMemberId: string;
    returnTicketCountingResultId: string;
    type?: string;
    userId: string;
    userName: string;
    isApproved?: boolean;
    approvedDate?: string;
}
export interface ReturnTicketCountingResultApproveReq {
    returnTicketCountingResultId: string;
    returnTicketCountingResultMemberId: string;
    userId: string;
    approvedDate?: string;
}
