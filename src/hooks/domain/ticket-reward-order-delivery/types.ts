export interface TicketRewardedOrderDeliveryCreateReq {
    deliveryById?: string;
    description?: string;
    details: TicketRewardedOrderDeliveryItemDetailReq[];
    receiverById?: string;
    ticketRewardedOrderDeliveryDate: string;
    ticketRewardedOrderDeliveryId?: string;
    totalTicketRewardedOrder?: number;
    totalTransferred?: number;
    zoneId: string;
    statusId: string
}

export interface TicketRewardedOrderDeliveryDetailRes {
    ticketRewardedWorkOrderId?: string;
    ticketRewardedOrderDeliveryId: string;
    ticketRewardedOrderDeliveryDate: string;
    statusId: string;
    zoneId: string;
    deliveryById?: string;
    receiverById?: string;
    totalTicketRewardedOrder?: number;
    totalTransferred?: number;
    description?: string;
    statusName?: string;
    statusColor?: string;
    zoneName?: string;
    deliveryFullName?: string;
    deliveryDepartmentName?: string;
    receivedByFullName?: string;
    receivedByDepartmentName?: string;
    deliveryJobTitleName?: string;
receivedByJobTitleName?: string;
    details: TicketRewardedOrderDeliveryItemDetailRes[];
}

export interface TicketRewardedOrderDeliveryItemDetailReq {
    ticketRewardedOrderDeliveryDetailId: string|null;
    ticketRewardedOrderDeliveryId?: string;
    ticketRewardedOrderId: string;
    ticketDetail15?: number;
    ticketDetail30?: number;
    ticketDetail50?: number;
    ticketDetail2T?: number;
}

export interface TicketRewardedOrderDeliveryItemDetailRes {
    ticketRewardedOrderDeliveryDetailId: string;
    ticketRewardedOrderDeliveryId?: string|null;
    ticketRewardedOrderId: string;
    ticketDetail15?: number;
    ticketDetail30?: number;
    ticketDetail50?: number;
    ticketDetail2T?: number;
    agencyName?: string;
    totalAmount?: number;
    totalTicketQuantity: number;
    isRequestTransferred: boolean;
    hasBankTransferRequestOrder?: boolean;
    performerId?: string;
    performerFullName?: string;
}

export interface TicketRewardedOrderDeliveryRes {
    ticketRewardedOrderDeliveryId: string;
    ticketRewardedWorkOrderId?: string;
    ticketRewardedOrderDeliveryDate: string;
    statusId: string;
    zoneId: string;
    deliveryById?: string;
    receiverById?: string;
    totalTicketRewardedOrder?: number;
    totalTransferred?: number;
    description?: string;
    statusName?: string;
    statusColor?: string;
    zoneName?: string;
    deliveryFullName?: string;
    deliveryDepartmentName?: string;
    receivedByFullName?: string;
    receivedByDepartmentName?: string;
}

export interface TicketRewardedOrderDeliveryUpdateReq {
    ticketRewardedOrderDeliveryId: string;
    ticketRewardedOrderDeliveryDate: string;
    statusId: string;
    zoneId: string;
    deliveryById?: string;
    receiverById?: string;
    totalTicketRewardedOrder?: number;
    totalTransferred?: number;
    description?: string;
    details: TicketRewardedOrderDeliveryItemDetailReq[];
}
export interface RewardOrderDeliverParams
{
    textSearch?: string|null;
        startDate?: string|null
        endDate?: string|null;
        status?: string|null;
    zoneId?: string | null;
    isUsed?: boolean;
    isTicketRewardedWorkOrder?: boolean;
}
export interface TicketRewardedOrderDeliveryUpdateStatusReq {
    statusId: string;
}
