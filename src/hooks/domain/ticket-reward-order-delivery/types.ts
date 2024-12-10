export interface TicketRewardedOrderDeliveryCreateReq {
    ticketRewardedOrderDeliveryId?: string;
    ticketRewardedOrderDeliveryDate: string;
    zoneId: string;
    deliveryById?: string;
    receiverById?: string;
    totalTicketRewardedOrder?: number;
    totalTransferred?: number;
    description?: string;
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
    details: TicketRewardedOrderDeliveryItemDetailRes[];
}

export interface TicketRewardedOrderDeliveryItemDetailReq {
    ticketRewardedOrderDeliveryDetailId: string;
    ticketRewardedOrderDeliveryId: string;
    ticketRewardedOrderId: string;
    ticketDetail15?: number;
    ticketDetail30?: number;
    ticketDetail50?: number;
    ticketDetail2T?: number;
}

export interface TicketRewardedOrderDeliveryItemDetailRes {
    ticketRewardedOrderDeliveryDetailId: string;
    ticketRewardedOrderDeliveryId: string;
    ticketRewardedOrderId: string;
    ticketDetail15?: number;
    ticketDetail30?: number;
    ticketDetail50?: number;
    ticketDetail2T?: number;
    agencyName?: string;
    totalAmount?: number;
    totalTicketQuantity: number;
    isRequestTransferred: boolean;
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
