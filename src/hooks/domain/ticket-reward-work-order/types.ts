// import { TicketRewardedOrderDeliveryItemDetailRes } from "../ticket-reward-order-delivery/types";

export interface SearchTicketRewardWordOrderParam
{
    textSearch?: string| null;
    startDate?: string| null;
    endDate?: string| null;
    status?: string| null;
    zoneId?: string| null;
}

// export interface TicketRewardedWorkOrderRes {
//     deliveryByUserFullName?: string;
//     receiverByUserFullName?: string;
//     ticketRewardedWorkOrderId: string;
//     ticketRewardedWorkOrderDate: string;
//     statusId: string;
//     startDate?: string;
//     dueDate: string;
//     deliveryById: string;
//     totalTicketRewardedOrder?: number;
//     totalReceived?: number;
//     description?: string;
//     isUsed?: boolean;
//     requestId?: string;
//     statusColor?: string;
//     statusName?: string;
//     ticketRewardedOrderDeliveryId?: string;
//     zoneId?: string;
//     zoneName?: string;
//     members: TicketRewardedWorkOrderMemberRes[];
//     details: TicketRewardedWorkOrderDetailItemRes[];
// }

// export interface TicketRewardedWorkOrderDetailRes {
//     ticketRewardedWorkOrderId: string;
//     ticketRewardedWorkOrderDate: string;
//     statusId: string;
//     startDate?: string|null;
//     dueDate: string;
//     deliveryById: string;
//     totalTicketRewardedOrder?: number;
//     totalReceived?: number;
//     description?: string|null;
//     isUsed?: boolean;

//     requestId?: string|null;
//     statusColor?: string;
//     statusName?: string;
//     ticketRewardedOrderDeliveryId?: string;
//     zoneId?: string;
//     zoneName?: string;
//     deliveryByUserFullName?: string;
//     details: TicketRewardedWorkOrderDetailItemRes[];
//     members: TicketRewardedWorkOrderMemberRes[];
// }
// export interface TicketRewardedWorkOrderDetailItemRes {
//     createDate?: string;
//     createdByUserFullName?: string;
//     ticketRewardedWorkOrderDetailId: string;
//     ticketRewardedWorkOrderId?: string;
//     ticketRewardedOrderId?: string;
//     businessAgencyId?: string;
//     agencyName?: string;
//     receivedQuantity?: number;
//     performerId?: string;
//     performDate?: string;
//     performerFullName?:string;
//     remark?: string;
//     zoneId?: string;
//     zoneName?: string;
//     dueDate: string;
//     defectiveQuantity?: number;
//     totalTicketCountingSmallPrizeScreen: number;
//     totalTicketCountingBigPrizeScreen: number;
//     spareTicketCount: number;
//     missingTicketCount: number;
//     totalCheckedTicketCount: number;
//     totalTicketQuantity: number;
//     requestId?: string;
//     requestStateTypeId?: string;
//     requestActionDescription?: string;
//     // ticketRewardedOrder?: TicketRewardedOrderRes;
//     // ticketCountingScreens?: TicketCountingScreenRes[];
//     cancelReason?: string;
//     hasTicketCountingScreens?: boolean;
// }

// export interface TicketRewardedWorkOrderCreateReq {
//     ticketRewardedWorkOrderId: string;
//     ticketRewardedWorkOrderDate: string;
//     statusId: string;
//     startDate?: string;
//     dueDate: string;
//     deliveryById: string;
//     totalTicketRewardedOrder?: number;
//     totalReceived?: number;
//     description?: string;
//     isUsed?: boolean;
//     requestId?: string;
//     details: TicketRewardedWorkOrderDetailItemReq;
// }

// export interface TicketRewardedWorkOrderUpdateReq {
//     ticketRewardedWorkOrderId: string;
//     ticketRewardedWorkOrderDate: string;
//     statusId: string;
//     startDate?: string|null;
//     dueDate: string;
//     deliveryById: string;
//     totalTicketRewardedOrder?: number;
//     totalReceived?: number;
//     description?: string;
//     isUsed?: boolean;
//     requestId?: string | null;
//     details: TicketRewardedWorkOrderDetailItemReq[];
//     members: TicketRewardedWorkOrderMemberRes[];
//     ticketRewardedOrderDeliveryId: string;

// }


// export interface TicketRewardedWorkOrderDetailItemReq {
//     ticketRewardedWorkOrderDetailId: string;
//     ticketRewardedWorkOrderId?: string;
//     ticketRewardedOrderId?: string;
//     businessAgencyId?: string;
//     receivedQuantity?: number;
//     performerId?: string;
//     performDate?: string;
//     remark?: string;
// }

// export interface TicketRewardedWorkOrderMemberRes {
//     ticketRewardedWorkOrderMemberId: string;
//     ticketRewardedWorkOrderId?: string;
//     receivedById: string;
//     receivedByUserFullName?: string;
//     receivedByUserImageUrl?: string;
// }

// export interface TicketRewardedWorkOrderMemberReq {
//     ticketRewardedWorkOrderId?: string;
//     receivedById: string;
// }

// export interface TicketRewardedWorkOrderUpdateStatusReq {
//     statusId: string;
// }

// export interface TicketRewardedWorkOrderUpdateWorkflowRequestReq {
//     requestId: string;
// }

// export interface TicketCountingScreenTicketRes {
//     ticketPeriodId?: string;
//     rewardDate?: string;
//     prizeStructureDetailId?: string;
//     prizePrice?: number;
//     quantity?: number;
// }
import { TicketRewardedOrderRes } from "../ticket-reward-order/types";

export interface TicketRewardedWorkOrderRes {
    deliveryByUserFullName?: string;
    receiverByUserFullName?: string;
    ticketRewardedWorkOrderId: string;
    ticketRewardedWorkOrderDate: string;
    statusId: string;
    startDate?: string;
    dueDate: string;
    deliveryById: string;
    totalTicketRewardedOrder?: number;
    totalReceived?: number;
    description?: string;
    isUsed?: boolean;
    requestId?: string;
    statusColor?: string;
    statusName?: string;
    ticketRewardedOrderDeliveryId?: string;
    zoneId?: string;
    zoneName?: string;
    members: TicketRewardedWorkOrderMemberRes[];
    details: TicketRewardedWorkOrderDetailItemRes[];
}

export interface TicketRewardedWorkOrderDetailRes {
    ticketRewardedWorkOrderId: string;
    ticketRewardedWorkOrderDate: string;
    statusId: string;
    startDate?: string;
    dueDate: string;
    deliveryById: string;
    totalTicketRewardedOrder?: number;
    totalReceived?: number;
    description?: string;
    isUsed?: boolean;

    requestId?: string;
    statusColor?: string;
    statusName?: string;
    ticketRewardedOrderDeliveryId?: string;
    zoneId?: string;
    zoneName?: string;
    deliveryByUserFullName?: string;
    details: TicketRewardedWorkOrderDetailItemRes[];
    members: TicketRewardedWorkOrderMemberRes[];
}
export interface TicketRewardedWorkOrderDetailItemRes {
    createDate?: string;
    createdByUserFullName?: string;
    ticketRewardedWorkOrderDetailId: string;
    ticketRewardedWorkOrderId?: string;
    ticketRewardedOrderId?: string;
    businessAgencyId?: string;
    agencyName?: string;
    receivedQuantity?: number;
    performerId?: string;
    performDate?: string;
    performerFullName?:string;
    remark?: string;
    zoneId?: string;
    zoneName?: string;
    dueDate: string;
    defectiveQuantity?: number;
    totalTicketCountingSmallPrizeScreen: number;
    totalTicketCountingBigPrizeScreen: number;
    spareTicketCount: number;
    missingTicketCount: number;
    totalCheckedTicketCount: number;
    totalTicketQuantity: number;
    requestId?: string;
    requestStateTypeId?: string;
    requestActionDescription?: string;
    // ticketRewardedOrder?: TicketRewardedOrderRes;
    // ticketCountingScreens?: TicketCountingScreenRes[];
    cancelReason?: string;
    hasTicketCountingScreens?: boolean;
}

export interface TicketRewardedWorkOrderCreateReq {
    ticketRewardedWorkOrderId: string;
    ticketRewardedWorkOrderDate: string;
    statusId: string;
    startDate?: string;
    dueDate: string;
    deliveryById: string;
    totalTicketRewardedOrder?: number;
    totalReceived?: number;
    description?: string;
    isUsed?: boolean;
    requestId?: string;
    details: TicketRewardedWorkOrderDetailItemReq;
}

export interface TicketRewardedWorkOrderUpdateReq {
    ticketRewardedWorkOrderId: string;
    ticketRewardedWorkOrderDate: string;
    statusId: string;
    startDate?: string;
    dueDate: string;
    deliveryById: string;
    totalTicketRewardedOrder?: number;
    totalReceived?: number;
    description?: string;
    isUsed?: boolean;
    requestId?: string;
    details: TicketRewardedWorkOrderDetailItemReq[];
}


export interface TicketRewardedWorkOrderDetailItemReq {
    ticketRewardedWorkOrderDetailId: string;
    ticketRewardedWorkOrderId?: string;
    ticketRewardedOrderId?: string;
    businessAgencyId?: string;
    receivedQuantity?: number;
    performerId?: string;
    performDate?: string;
    remark?: string;
}

export interface TicketRewardedWorkOrderMemberRes {
    ticketRewardedWorkOrderMemberId: string;
    ticketRewardedWorkOrderId?: string;
    receivedById: string;
    receivedByUserFullName?: string;
    receivedByUserImageUrl?: string;
}

export interface TicketRewardedWorkOrderMemberReq {
    ticketRewardedWorkOrderId?: string;
    receivedById: string;
}

export interface TicketRewardedWorkOrderUpdateStatusReq {
    statusId: string;
}

export interface TicketRewardedWorkOrderUpdateWorkflowRequestReq {
    requestId: string;
}

export interface TicketCountingScreenTicketRes {
    ticketPeriodId?: string;
    rewardDate?: string;
    prizeStructureDetailId?: string;
    prizePrice?: number;
    quantity?: number;
}
