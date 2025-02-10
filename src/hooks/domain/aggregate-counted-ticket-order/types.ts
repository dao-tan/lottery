export interface AggregateCountedTicketOrderRes {
    aggregateCountedTicketOrderId: string;
    aggregateCountedTicketOrderDate: string;
    statusId: string;
    statusName: string;
    statusColor: string;
    ticketTypeId: string;
    ticketTypeName: string;
    ticketTypePriceId: string;
    ticketTypePriceName: string;
    deliveryById: string;
    deliveryByName?: string;
    receivedById: string;
    receivedByName?: string;
    startDate: string;
    endDate: string;
    description?: string;
    isUsed?: boolean;
    createdUserId?: string;
    createDate?: string;
    updateDate?: string;
    details?: AggregateCountedTicketOrderDetailRes[];

}

export interface AggregateCountedTicketOrderReq {
    aggregateCountedTicketOrderId?: string;
    aggregateCountedTicketOrderDate: string;
    statusId: string;
    statusName: string;
    statusColor: string;
    ticketTypeId: string;
    ticketTypePriceId: string;
    deliveryById: string;
    receivedById: string;
    startDate: string;
    endDate: string;
    description?: string;
    isUsed?: boolean;
    details?: AggregateCountedTicketOrderDetailReq[];
}

export interface AggregateCountedTicketOrderDetailReq {
    aggregateCountedTicketOrderDetailId: string;
    aggregateCountedTicketOrderId: string;
    ticketPeriodId?: string;
    prizePrice?: number;
    rewardDate?: string;
    prizeStructureDetailId?: string;
    quantity?: number;
    remark?: string;
    totalPrice?: number;
    totalTicket?: number;
}

export interface AggregateCountedTicketOrderDetailRes {
    aggregateCountedTicketOrderDetailId: string;
    aggregateCountedTicketOrderId: string;
    ticketPeriodId?: string;
    rewardDate?: string;
    prizePrice?: number;
    prizeStructureDetailId?: string;
    quantity?: number;
    remark?: string;
    totalPrice?: number;
    totalTicket?: number;
}

export interface AggregateCountedTicketOrderStatusReq {
    aggregateCountedTicketOrderId?: string;
    statusId?: string;
}
