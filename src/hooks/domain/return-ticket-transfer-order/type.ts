export interface ReturnTicketTransferStorageOrderReq {
    returnTicketTransferStorageOrderId: string;
    returnTicketTransferStorageOrderDate: string;
    stockZoneId: string;
    statusId: string;
    ticketPeriodId: string;
    deliveryById?: string;
    receivedById?: string;
    requestId?: string;
    remark?: string;
    isUsed: boolean;
    details: ReturnTicketTransferStorageOrderItemDetailIReq[]
}

export interface ReturnTicketTransferStorageOrderRes {
    returnTicketTransferStorageOrderId: string;
    returnTicketTransferStorageOrderDate: string;
    stockZoneId: string;
    statusId: string;

    ticketPeriodId: string;
    deliveryById?: string;
    receivedById?: string;
    requestId?: string;
    remark?: string;
    isUsed: boolean;
    details: ReturnTicketTransferStorageOrderItemDetailIRes[];
    zoneName?: string;
    delivererDepartment?: string;
    receiverDepartment?: string;

    statusColor?: string;
    statusName?: string;
    rewardDate: string;
    ticketTypeName: string;
    ticketTypePriceValue: number;
}
export interface ReturnTicketTransferStorageOrderDetailRes {
    returnTicketTransferStorageOrderId: string;
    returnTicketTransferStorageOrderDate: string;
    stockZoneId: string;
    statusId: string;
    ticketPeriodId: string;
    deliveryById?: string;
    receivedById?: string;
    deliveryByName?: string;
    receivedByName?: string;
    deliveryByJobTitle?: string;
    receivedByJobTitle?: string;
    requestId?: string;
    remark?: string;
    isUsed: boolean;
    details: ReturnTicketTransferStorageOrderItemDetailIRes[]

    zoneName?: string;
    statusColor?: string;
    statusName?: string;
    rewardDate?: string;
    ticketTypeName?: string;
    ticketTypePriceValue?: number;
    delivererName?: string;
    delivererDepartment?: string;
    receiverName?: string;
    receiverDepartment?: string;
    packageQuantity?: number;
    ticketQuantity?: number;
    returnTicketBagCount?: number
    returnTicketCount?: number
}

export interface ReturnTicketTransferStorageOrderItemDetailIRes {
    returnTicketTransferStorageOrderDetailId: string;
    returnTicketTransferStorageOrderId: string;
    ticketReturnCounting2stOrderDetailId: string;
    codeNumber?: string;
    ticketReturnOrderId: string;
    performerId?: string;
    performerName?: string;
    packageCodes?: string[];
    countedQuantity: number | null;
}

export interface ReturnTicketTransferStorageOrderItemDetailIReq {
    returnTicketTransferStorageOrderDetailId: string;
    returnTicketTransferStorageOrderId: string;
    ticketReturnCounting2stOrderDetailId: string;
    codeNumber?: string;
    ticketReturnOrderId: string;
    performerId?: string;
    packageCodes?: string[];
    countedQuantity: number | null;

}
export interface ReturnTicketTransferStorageOrderStatusUpdateReq {
    statusId: string;
}
export interface ReturnTicketTransferStorageOrderWorkflowUpdateReq {
    requestId: string;
}
