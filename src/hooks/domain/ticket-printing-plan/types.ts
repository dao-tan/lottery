export interface TicketPrintingPlanRes {
    ticketPrintingPlanId: string;
    ticketPrintingPlanDate: string;
    month: string;
    statusId: string;
    statusName: string | null;
    statusColor: string | null;
    contractAppendixNumber: string | null;
    contractNumber: string;
    businessVendorId: string;
    businessVendorName: string | null;
    ticketPeriodQuantity: number | null;
    ticketTypeId: string;
    ticketTypeName: string | null;
    ticketTypePriceId: string;
    ticketTypePricePrice: number;
    ticketTypePriceName: string | null;
    totalTicketQuantity: number | null;
    remark: string | null;
    createdUserId: string | null;
    createdUserName: string | null;
    createDate: string | null;
    requestId: string | null;
    isUsed: boolean;
    details: TicketPrintingPlanDetailRes[];
}
export interface TicketPrintingPlanDetailRes {
    serialNumber?: string[];
    ticketPrintingPlanDetailId: string;
    ticketPrintingPlanId: string;
    ticketPeriodId: string | null;
    rewardDate: string;
    deliveryDate: string | null;
    sampleTicketImage: string | null;
    setOfPrintedNumberId: string | null;
    setOfPrintedNumberName: string | null;
    ticketQuantity: number | null;
    statusId: string | null;
    statusName: string | null;
    statusColor: string | null;
    hasStockIn?: boolean
}

export interface TicketPrintingPlanCreateReq {
    ticketPrintingPlanId: string | null;
    ticketPrintingPlanDate: string;
    statusId: string;
    month: string;
    contractNumber: string;
    contractAppendixNumber: string | null;
    businessVendorId: string;
    ticketTypeId: string;
    ticketTypePriceId: string;
    ticketPeriodQuantity: number | null;
    totalTicketQuantity: number | null;
    remark: string | null;
    isUsed: boolean;
    requestId: string | null;
    details: TicketPrintingPlanDetailCreateReq[];
}
export interface TicketPrintingPlanDetailCreateReq {
    ticketPeriodId: string | null;
    deliveryDate: string | null;
    sampleTicketImage: string | null;
    setOfPrintedNumberId: string | null;
    ticketQuantity: number | null;
    statusId: string | null;
}

export interface TicketPrintingPlanUpdateReq {
    ticketPrintingPlanId: string;
    ticketPrintingPlanDate: string;
    statusId: string;
    month: string;
    contractNumber: string;
    contractAppendixNumber: string | null;
    businessVendorId: string;
    ticketTypeId: string;
    ticketTypePriceId: string;
    ticketPeriodQuantity: number | null;
    totalTicketQuantity: number | null;
    remark: string | null;
    isUsed: boolean;
    requestId: string | null;
    details: TicketPrintingPlanDetailUpdateReq[];
}
export interface TicketPrintingPlanDetailUpdateReq {
    ticketPrintingPlanDetailId: string | null;
    ticketPrintingPlanId: string | null;
    ticketPeriodId: string | null;
    deliveryDate: string | null;
    sampleTicketImage: string | null;
    setOfPrintedNumberId: string | null;
    ticketQuantity: number | null;
    statusId: string | null;
}
export interface TicketPrintingPlanUpdateWorkflowRequestReq {
    requestId: string;
}

export interface PrintingPlanParams
{
    textSearch?: string;
    endDate?: string;
    startDate?: string;
    statusId?: string;
    vendorId?: string;
    isUsed?: boolean
}