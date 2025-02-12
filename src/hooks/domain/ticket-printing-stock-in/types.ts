export interface TicketPrintingStockInRes {
    ticketPrintingStockInId: string;
    ticketPrintingStockInDate: string;
    stockZoneId: string;
    stockZoneName?: string;
    statusId: string;
    statusName?: string;
    ticketPrintingPlanId: string;
    ticketPrintingPlanDetailId?: string;
    ticketQuantity?: number;
    // deliveryById: string;
    deliveryByName?: string;
    stockOutId?: string;
    ticketPeriodId?: string;
    rewardDate?: string;
    ticketTypeName?: string;
    ticketTypePriceName?: string;
    printingQuantity?: number;
    stockInQuantity?: number;
    price?: number;
    totalAmount?: number;
    // qrDeliveryById: string;
    qrDeliveryByName?: string;
    qrDeliveryByPhone?: string;
    qrDeliveryByEmail?: string;
    // qrReceivedById: string;
    qrReceivedByName?: string;
    qrReceivedByPhone?: string;
    qrReceivedByEmail?: string;
    remark?: string;
    isUsed: boolean;
    requestId: string;
    vendorCode?: string;
    vendorName?: string;
    createdUserName?: string;
    createDate?: string;
}

export interface TicketPrintingStockInReq {
    ticketPrintingStockInId?: string;
    ticketPrintingStockInDate: string;
    stockZoneId: string;
    statusId: string;
    ticketPrintingPlanId: string;
    ticketPrintingPlanDetailId?: string;
    // deliveryById: string;
    deliveryByName?: string;
    stockOutId?: string;
    printingQuantity?: number;
    stockInQuantity?: number;
    price?: number;
    totalAmount?: number;
    // qrDeliveryById: string;
    qrDeliveryByName?: string;
    qrDeliveryByPhone?: string;
    qrDeliveryByEmail?: string;
    // qrReceivedById: string;
    qrReceivedByName?: string;
    qrReceivedByPhone?: string;
    qrReceivedByEmail?: string;
    remark?: string;
    isUsed: boolean;
}

export interface TicketStockInParams
{
    textSearch?: string;
    startDate?: string;
    endDate?: string;
    statusId?: string;
    vendorId?: string;
    isUsed?: boolean
}

export interface TicketPrintingStockInStatusReq {
    statusId: string;
}
export interface TicketPrintingStockInWorkflowReq {
    requestId: string;
}
