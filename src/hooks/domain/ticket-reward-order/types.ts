export interface TicketRewardedOrderRes {
    ticketRewardedOrderId: string;
    ticketRewardedOrderDate: string;
    statusId: string;
    statusName?: string;
    ticketTypePriceId: string;
    ticketTypePriceName?: string;
    ticketPeriodId?: string;
    rewardDate?: string;
    customerTypeId: string;
    customerTypeName?: string;
    businessAgencyId: string | null;
    businessAgencyName: string | null;
    businessAgencyMemberId: string | null;
    businessAgencyMemberName: string | null;
    customerName: string | null;
    citizenIdNumber: string | null;
    customerAddress: string | null;
    businessAgencyAddress: string | null;
    receivedById: string | null;
    receivedUserName: string | null;
    receivedUserDepartmentName: string | null;
    description: string | null;
    isUsed: boolean | null;
    requestId: string | null;
    totalAmount?: number;
    hasBankTransferRequestOrder: boolean;
    paymentOrderId?: string;
    bankTransferRequestOrderId?: string;
    createdUserName?:string
    ticketRewardedOrderDetails: TicketRewardedOrderDetailRes[];
    tax?: number;
       citizenCardIssuedPlace?: string | null;
    citizenCardIssuedDate?: string | null;
    customerPhoneNumber?: string | null;
}
export interface TicketRewardedOrderReq {
    ticketRewardedOrderId: string | null;
    ticketRewardedOrderDate: string;
    statusId: string;
    ticketTypePriceId: string;
    customerTypeId: string;
    businessAgencyId: string | null;
    businessAgencyMemberId: string | null;
    businessAgencyMemberName: string | null;
    customerName: string | null;
    citizenIdNumber: string | null;
    customerAddress: string | null;
    receivedById: string | null;
    description: string | null;
    isUsed: boolean | null;
    requestId?: string | null;
    totalAmount?: number;
    citizenCardIssuedPlace?: string | null;
    citizenCardIssuedDate?: string | null;
    customerPhoneNumber?: string | null;
    tax?: number;
    ticketRewardedOrderDetails: TicketRewardedOrderDetailReq[];
}

export interface TicketRewardedOrderDetailRes {
    ticketRewardedOrderDetailId?: string;
    ticketRewardedOrderId?: string;
    prizeStructureDetailId: string | null;
    ticketQuantity: number | null;
    prizePrice: number;
    prizeName?: string;
}

export interface TicketRewardedOrderDetailReq {
    ticketRewardedOrderDetailId?: string;
    ticketRewardedOrderId?: string;
    prizeStructureDetailId: string | null;
    ticketQuantity: number | null;
    prizePrice: number;
    prizeName?: string;

}

export interface RewardOrderParams
{
    textSearch?: string | null;
    startDate?: string | null;
    endDate?: string | null;
    statusId?: string | null;
    customerTypeId?: string | null;
    isUsed?: boolean
    customerId?: string | null;
    agencyId?:string | null;
}

export interface CustomerTypeRes {
    id: string | null;
    name: string | null;
}
