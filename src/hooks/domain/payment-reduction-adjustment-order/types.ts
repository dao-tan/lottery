
export interface PaymentReductionAdjustmentOrderRes {
    paymentReductionAdjustmentOrderId: string;
    paymentReductionAdjustmentOrderDate: string;
    statusId: string;
    statusName: string;
    statusColor?: string;
    ticketTypeId: string;
    ticketTypeName: string;
    ticketTypePriceId: string;
    ticketTypePriceName: string;
    countingStartDate: string;
    countingEndDate: string;
    remark?: string;
    isUsed?: boolean;
    requestId?: string;
    rewardDate: string;
    paymentReductionAdjustmentOrderDetails: PaymentReductionAdjustmentOrderDetailRes[];
}
export interface PaymentReductionAdjustmentOrderDetailRes {
    paymentReductionAdjustmentOrderDetailId: string;
    paymentReductionAdjustmentOrderId: string;
    businessAgencyId: string;
    businessAgencyName: string;
    prizeStructureDetailId: string;
    prizeName: string;
    prizePrice: number;
    ticketQuantity: number;
    totalAmount?: number;
    errorTicketTypeId: string;
    errorTicketTypeName: string;
}

export interface PaymentReductionAdjustmentOrderUpdateReq {
    paymentReductionAdjustmentOrderId: string;
    paymentReductionAdjustmentOrderDate: string;
    statusId: string;
    ticketTypeId: string;
    ticketTypePriceId: string;
    countingStartDate: string;
    countingEndDate: string;
    remark?: string;
    isUsed?: boolean;
    requestId?: string;
    rewardDate: string;
    paymentReductionAdjustmentOrderDetails: PaymentReductionAdjustmentOrderDetailUpdateReq[];
}
export interface PaymentReductionAdjustmentOrderDetailUpdateReq {
    paymentReductionAdjustmentOrderDetailId?: string;
    paymentReductionAdjustmentOrderId?: string;
    businessAgencyId: string;
    prizeStructureDetailId: string;
    ticketQuantity: number;
    totalAmount?: number;
    errorTicketTypeId: string;
}

export interface PaymentReductionAdjustmentOrderCreateReq {
    paymentReductionAdjustmentOrderId?: string;
    paymentReductionAdjustmentOrderDate: string;
    statusId: string;
    ticketTypeId: string;
    ticketTypePriceId: string;
    countingStartDate: string;
    countingEndDate: string;
    remark?: string;
    isUsed?: boolean;
    requestId?: string;
    rewardDate: string;
    paymentReductionAdjustmentOrderDetails: PaymentReductionAdjustmentOrderDetailCreateReq[];
}
export interface PaymentReductionAdjustmentOrderDetailCreateReq {
    paymentReductionAdjustmentOrderDetailId?: string;
    paymentReductionAdjustmentOrderId?: string;
    businessAgencyId: string;
    prizeStructureDetailId: string;
    ticketQuantity: number;
    totalAmount?: number;
    errorTicketTypeId: string;
}
export interface PaymentReductionAdjustmentOrderStatusUpdateReq {
    statusId: string;
}
export interface PaymentReductionAdjustmentOrderWorkflowUpdateReq {
    requestId: string;
}

export interface PaymentReductionAdjustmentOrderReportAgencyRes {
    businessAgencyId?: string;
    prizeStructureDetailId?: string;
    prizeName?: string;
    prizePrice?: number;
    ticketQuantity: number;
    totalAmount?: number;
    errorTicketTypeId?: string;
    errorTicketTypeName?: string;
}
