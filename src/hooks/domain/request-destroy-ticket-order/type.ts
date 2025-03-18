
export interface RequestDestroyTicketOrderRes {
    requestDestroyTicketOrderId: string;
    requestDestroyTicketOrderDate: string;
    requestById: string;
    requestByName: string;
    statusId: string;
    statusName: string;
    statusColor: string;
    ticketTypeId: string;
    ticketTypeName: string;
    yearId: string;
    destroyType: string;
    remark?: string;
    isUsed: boolean;
    requestId?: string;
    requestDestroyTicketTypePrices: RequestDestroyTicketTypePriceRes[];
}

export interface RequestDestroyTicketTypePriceRes {
    requestDestroyTicketTypePriceId: string;
    requestDestroyTicketOrderId: string;
    ticketTypePriceId: string;
    ticketTypePriceName: string;
    totalQuantity?: number;
    totalAmount?: number;
    requestDestroyTicketOrderDetails: RequestDestroyTicketOrderDetailRes[];
}
export interface RequestDestroyTicketOrderDetailRes {
    requestDestroyTicketOrderDetailId: string;
    requestDestroyTicketTypePriceId: string;
    ticketPeriodId: string;
    prizeStructureDetailId: string;
    prizePrice: number;
    quantity?: number;
}


export interface RequestDestroyTicketOrderCreateReq {
    requestDestroyTicketOrderId?: string;
    requestDestroyTicketOrderDate: string;
    requestById: string;
    statusId: string;
    ticketTypeId: string;
    yearId: string;
    destroyType: string;
    remark?: string;
    requestId?: string;
    isUsed: boolean;
    requestDestroyTicketTypePrices: RequestDestroyTicketTypePriceCreateReq[];
}

export interface RequestDestroyTicketTypePriceCreateReq {
    requestDestroyTicketOrderId: string;
    ticketTypePriceId: string;
    totalQuantity?: number;
    totalAmount?: number;
    requestDestroyTicketOrderDetails: RequestDestroyTicketOrderDetailCreateReq[];
}
export interface RequestDestroyTicketOrderDetailCreateReq {
    requestDestroyTicketOrderDetailId: string;
    requestDestroyTicketTypePriceId: string;
    ticketPeriodId: string;
    prizeStructureDetailId: string;
    prizePrice: number;
    quantity?: number;
}


export interface RequestDestroyTicketOrderUpdateReq {
    requestDestroyTicketOrderId: string;
    requestDestroyTicketOrderDate: string;
    requestById: string;
    statusId: string;
    ticketTypeId: string;
    yearId: string;
    destroyType: string;
    remark?: string;
    requestId?: string;
    isUsed: boolean;
    requestDestroyTicketTypePrices: RequestDestroyTicketTypePriceUpdateReq[];
}

export interface RequestDestroyTicketTypePriceUpdateReq {
    requestDestroyTicketTypePriceId?: string;
    requestDestroyTicketOrderId: string;
    ticketTypePriceId: string;
    totalQuantity?: number;
    totalAmount?: number;
    requestDestroyTicketOrderDetails: RequestDestroyTicketOrderDetailUpdateReq[];
}
export interface RequestDestroyTicketOrderDetailUpdateReq {
    requestDestroyTicketOrderDetailId?: string;
    requestDestroyTicketTypePriceId: string;
    ticketPeriodId: string;
    prizeStructureDetailId: string;
    quantity?: number;
}

export interface RequestDestroyTicketOrderGeneralRes {
    ticketTypePriceId: string;
    ticketTypePriceName: string;
    requestDestroyTicketOrderGeneralDetailRes: RequestDestroyTicketOrderGeneralDetailRes[];
}

export interface RequestDestroyTicketOrderGeneralDetailRes {
    ticketPeriodId: string;
    prizeStructureDetails: RequestDestroyTicketOrderPrizeStructureDetailsRes[];
    prizePrice: number;
    rewardDate: string;
    quantity?: number;
}

export interface RequestDestroyTicketOrderPrizeStructureDetailsRes {
    prizeStructureDetailId: string;
    prizePrice: number;
    quantity?: number;
}

export interface RequestDestroyTicketOrderStatusUpdateReq {
    statusId: string;
}
export interface RequestDestroyTicketOrderWorkflowUpdateReq{
    requestId: string;
}

