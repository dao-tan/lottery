
export interface TicketPrintingStockOutDetailRes {
    ticketPrintingStockOutDetailId: string;
    ticketPrintingStockOutId: string;
    numberPrefixCode?: string;
    numberPrefixName?: string;
    rowNumber?: number;
    prefixNumbers: StockOutNumberPrefix[];
}
export interface TicketPrintingStockOutDetailUpdateReq {
    ticketPrintingStockOutDetailId: string;
    ticketPrintingStockOutId: string;
    prefixNumbers: StockOutNumberPrefix[];
}
export interface TicketPrintingStockOutDetailCreateReq {
    ticketPrintingStockOutDetailId: string;
    ticketPrintingStockOutId: string;
    prefixNumbers: StockOutNumberPrefix[];
}

export interface StockOutNumberPrefix {
    rowNumber: number;
    numberPrefixCode: string;
    numberIndex: number;
    numberPrefixName: string;
    numberPrefixDetails: string[];
}
// export interface SetOfPrintedNumberPrefixDetail {
//     index: number;
//     name: string;
// }

export interface TicketPrintingStockOutStatusUpdateReq {
    statusId: string;
}
export interface TicketPrintingStockOutWorkflowUpdateReq {
    requestId: string;
}

export interface TicketPrintingStockOutRes {
    ticketPrintingStockOutId: string;
    ticketPrintingStockOutDate: string;
    ticketDistributionPlanId: string;
    ticketPeriodId?: string;
    rewardDate?: string;
    ticketTypePriceId?: string;
    ticketTypePriceName?: string;
    ticketTypeId?: string;
    ticketTypeName?: string;
    totalTicketTree?: number;
    totalTicket?: number;
    // ticketDistributionPlan?: TicketDistributionPlanRes;
    deliveryById: string;
    deliveryByName?: string;
    deliveryByDepartmentName?: string;
    stockZoneId: string;
    stockZoneName?: string;
    businessAgencyId: string;
    businessAgencyName?: string;
    businessAgencyAddress?: string;
    receiveById?: string;
    receiveByName?: string;
    receiveByPhoneNumber?: string;
    receiveByAddress?: string;
    description?: string;
    remark?: string;
    statusId: string;
    statusName?: string;
    statusColor?: string;
    isUsed: boolean;
    requestId?: string;
    createdUserId: string;
    createdUserName?: string;
    createDate: string;
    details?: TicketPrintingStockOutDetailRes[];
}

export interface TicketPrintingStockOutUpdateReq {
    ticketPrintingStockOutId: string;
    ticketDistributionPlanId?: string;
    ticketPrintingStockOutDate: string;
    deliveryById: string;
    stockZoneId: string;
    businessAgencyId: string;
    receiveById?: string;
    description?: string;
    remark?: string;
    statusId: string;
    isUsed: boolean;
    requestId?: string;
    details?: TicketPrintingStockOutDetailUpdateReq[];
}
export interface TicketPrintingStockOutCreateReq {
    ticketPrintingStockOutId?: string;
    ticketDistributionPlanId?: string;
    ticketPrintingStockOutDate: string;
    deliveryById: string;
    stockZoneId: string;
    businessAgencyId: string;
    receiveById?: string;
    description?: string;
    remark?: string;
    statusId: string;
    isUsed: boolean;
    requestId?: string;
    details?: TicketPrintingStockOutDetailCreateReq[];
}
