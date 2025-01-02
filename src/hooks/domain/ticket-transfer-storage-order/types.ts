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
    ticketTransferStorageOrderDetailId: string | null;
    ticketTransferStorageOrderId: string | null;
    ticketPeriodId: string;
    rewardDate: string;
    prizeStructureDetailId: string;
    quantity: number | null;
    remark: string | null;
    prizePrice: number;
    totalPrice?: number;
    totalTicket?: number;
}

export interface TicketTransferStorageOrderDetailRes {
    ticketTransferStorageOrderDetailId: string;
    ticketTransferStorageOrderId: string | null;
    ticketPeriodId: string;
    rewardDate: string;
    prizeStructureDetailId: string;
    quantity: number | null;
    remark: string | null;
    prizePrice: number;
    totalPrice?: number;
    totalTicket?: number;
}

export interface TicketTransferStorageOrderReq {
    ticketTransferStorageOrderId?: string;
    ticketTransferStorageOrderDate: string;
    statusId: string;
    statusName?: string;
    statusColor?: string;
    ticketTypeId: string;
    ticketTypePriceId: string;
    deliveryById: string;
    deliveryByDepartmentName?: string;
    receivedByDepartmentName?: string;
    receivedById?: string;
    stubsExpertiseStartDate?: string;
    stubsExpertiseEndDate?: string;
    remark: string | null;
    requestId: string | null;
    isUsed?: boolean;
    details?: TicketTransferStorageOrderDetailReq[];
}

export interface TicketTransferStorageOrderRes {
    ticketTransferStorageOrderId: string;
    ticketTransferStorageOrderDate: string;
    statusId: string;
    statusName?: string;
    statusColor?: string;
    ticketTypeId: string;
    ticketTypeName?: string;
    ticketTypePriceId: string;
    ticketTypePriceName?: string;
    deliveryById: string;
    deliveryByName?: string;
    deliveryByDepartmentName?: string;
    receivedById?: string;
    receivedByName?: string;
    receivedByDepartmentName?: string;
    stubsExpertiseStartDate?: string;
    stubsExpertiseEndDate?: string;
    remark: string;
    requestId: string | null;
    isUsed?: boolean;
    createdUserId?: string;
    createDate?: string;
    updateDate?: string;
    details?: TicketTransferStorageOrderDetailRes[];
}

export interface TicketTransferStorageOrderStatusReq {
    ticketTransferStorageOrderId?: string;
    statusId: string;
}

export interface TicketTransferStorageOrderUpdateWorkflowRequestReq {
    requestId: string | null;
}


// export const mapPaymentOrderDetailResToUpdateReq = (
//     resList: PaymentOrderDetailRes[]
// ): PaymentOrderDetailUpdateReq[] => {
//     console.log('resList',resList);

//     return resList.map((res) => ({
//         paymentOrderDetailId: res.paymentOrderDetailId,
//         paymentOrderId: res.paymentOrderId,
//         incomeExpenditureId: res.incomeExpenditureId,
//         amount: res.amount ?? null, // Default to null if `amount` is undefined
//         totalIncomeExpenditureId: res.totalIncomeExpenditureId,
//     }));
// };