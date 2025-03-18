import { QuantityByPrizeStructureDetailRes } from "../ticket-comparison/types";

export interface SearchParam{
    textSearch?: string| null;
    startDate?: string| null;
    endDate?: string| null;
    status?: string| null;
    customerTypeId?: string| null;
    deliveryBys?: string | null;
    receivedBys?: string | null;
    isUsed?: boolean | null;
    isUseByTicketRewardedStockIn?: boolean | null;
    isStorageDepartmentReturnStatusDone?: boolean | null;
}

export interface TicketTransferStorageOrderDetailReq {
    ticketTransferStorageOrderDetailId?: string;
    ticketTransferStorageOrderId?: string;
    ticketPeriodId: string;
    rewardDate?: string;
    prizeStructureDetailId: string;
    quantity?: number;
    remark?: string;
    prizePrice?: number;
    totalPrice?: number;
    totalTicket?: number;
}

export interface TicketTransferStorageOrderDetailRes {
    ticketTransferStorageOrderDetailId: string;
    ticketTransferStorageOrderId?: string;
    ticketPeriodId: string;
    rewardDate?: string;
    prizeStructureDetailId: string;
    quantity?: number;
    remark?: string;
    prizePrice?: number;
    totalPrice?: number;
    totalTicket?: number;
}

export interface TicketTransferStorageOrderMemberReq {
    ticketTransferStorageOrderMemberId?: string;
    ticketTransferStorageOrderId?: string;
    userId?: string;
    userName?: string;
    userJobTitle?: string;
    isDelivery: boolean;
    isConfirmed: boolean;
    confirmedDate?: string;
}

export interface TicketTransferStorageOrderMemberRes {
    ticketTransferStorageOrderMemberId?: string;
    ticketTransferStorageOrderId?: string;
    userId?: string;
    userName?: string;
    userJobTitle?: string;
    isDelivery: boolean;
    isConfirmed: boolean;
    confirmedDate?: string;
}

export interface TicketTransferStorageOrderReq {
    ticketTransferStorageOrderId?: string;
    ticketTransferStorageOrderDate: string;
    statusId: string;
    statusName?: string;
    statusColor?: string;
    ticketTransferExpertiseOrderId: string;
    stubsComparedDateStartDate?: string;
    stubsComparedDateEndDate?: string;
    typePrize?: string;
    typePrizeName?: string;
    remark?: string;
    requestId?: string;
    isUsed?: boolean;
    details?: TicketTransferStorageOrderDetailReq[];
    members?: TicketTransferStorageOrderMemberReq[];
}

export interface TicketTransferStorageOrderRes {
    ticketTransferStorageOrderId: string;
    ticketTransferStorageOrderDate: string;
    statusId: string;
    statusName?: string;
    statusColor?: string;
    ticketTransferExpertiseOrderId: string;
    stubsComparedDateStartDate?: string;
    stubsComparedDateEndDate?: string;
    typePrize?: string;
    typePrizeName?: string;
    remark?: string;
    requestId?: string;
    isUsed?: boolean;
    createdUserId?: string;
    createDate?: string;
    updateDate?: string;
    details?: TicketTransferStorageOrderDetailRes[];
    members?: TicketTransferStorageOrderMemberRes[];
    totalQuantity?: number;
    totalAmount?: number;
}

export interface TicketTransferStorageOrderStatusReq {
    ticketTransferStorageOrderId?: string;
    statusId: string;
}

export interface TicketTransferStorageOrderUpdateWorkflowRequestReq {
    requestId?: string;
}

export interface TicketRewardedTransferStorageReportRes {
    ticketRewardedStockInId: string;
    ticketPeriodId: string;
    rewardDate: string;
    prizeStructureDetailId: string;
    prizeName: string;
    prizePrice: number;
    totalAmount: number;
    quantity?: number;
    quantityByRewardType: QuantityByPrizeStructureDetailRes[];
    proportionCompareToRewardPeriod?: number;
}

export interface TicketTransferStorageOrderApproveReq {
    ticketTransferStorageOrderMemberId: string;
    ticketTransferStorageOrderId: string;
    userId: string;
    confirmedDate: string;
}
