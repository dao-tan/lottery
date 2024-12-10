export interface TicketPeriodRes {
    ticketPeriodId: string;
    rewardDate: string;
    ticketTypeId?: string;
    ticketTypePriceId?: string;
    ticketPeriodStatusId?: string;
    serialNumber: string[];
    requestId?: string;
    createDate?: string;
    createdUserId?: string;
    updateDate?: string;
    updatedUserId?: string;
    ticketPeriodStatusCodeName?: string;
    ticketPeriodStatusColorValue?: string;
    ticketTypeName?: string;
    ticketTypePriceName?: string;
    ticketTypePricePrice: number;
}
export interface TicketPeriodDetailRes {
    requestStatusId?: string;
    ticketPeriodId: string;
    rewardDate: string;
    ticketTypeId?: string;
    ticketTypePriceId?: string;
    ticketPeriodStatusId?: string;
    serialNumber: string[];
    requestId?: string;
    createDate?: string;
    createdUserId?: string;
    updateDate?: string;
    updatedUserId?: string;
    createdUserFullName?: string;
    createdUserImageUrl?: string;
    ticketPeriodStatusCodeName?: string;
    ticketPeriodStatusColorValue?: string;
    ticketTypeName?: string;
    ticketTypePriceName?: string;
    ticketPeriodRewards?: TicketPeriodRewardRes[];
}
export interface TicketPeriodCreateReq {
    ticketPeriodId: string;
    rewardDate: string;
    ticketTypeId: string;
    ticketTypePriceId: string;
    serialNumber?: string[];
}
export interface TicketPeriodConfirmReq {
    code: string;
}
export interface TicketPeriodUpdateReq {
    ticketPeriodId: string;
    rewardDate: string;
    ticketTypeId?: string;
    ticketTypePriceId?: string;
    serialNumber?: string[];
}

export interface TicketPeriodRewardRes {
    ticketPeriodRewardId?: string;
    ticketPeriodId?: string;
    ticketPeriodRewardImageUrl?: string;
    ticketPeriodRewardStatusId?: string;
    requestId?: string;
    rewardDate?: string;
    ticketPeriodRewardDetails?: TicketPeriodRewardDetailRes[];
}
export interface TicketPeriodRewardDetailRes {
    ticketPeriodRewardDetailId?: string;
    rewardTypeId?: string;
    ticketPeriodRewardId?: string;
    prizeStructureDetailId?: string;
    requestId?: string;
    values?: string[];
}

export interface TicketPeriodRewardUpdateReq {
    ticketPeriodRewardId: string;
    ticketPeriodId: string;
    ticketPeriodRewardImageUrl?: string;
    ticketPeriodRewardStatusId: string;
    requestId?: string;
    ticketPeriodRewardDetail?: TicketPeriodRewardDetailReq[];
}
export interface TicketPeriodRewardDetailReq {
    ticketPeriodRewardId: string;
    rewardTypeId?: string;
    values?: string[];
    ticketPeriodId?: string;
}
export interface TicketPeriodRes {
    ticketPeriodId: string;
    rewardDate: string;
    ticketTypeId?: string;
    ticketTypePriceId?: string;
    ticketPeriodStatusId?: string;
    serialNumber: string[];
    requestId?: string;
    createDate?: string;
    createdUserId?: string;
    updateDate?: string;
    updatedUserId?: string;
    ticketPeriodStatusCodeName?: string;
    ticketPeriodStatusColorValue?: string;
    ticketTypeName?: string;
    ticketTypePriceName?: string;
    ticketTypePricePrice: number;
}
export interface TicketPeriodDetailRes {
    requestStatusId?: string;
    ticketPeriodId: string;
    rewardDate: string;
    ticketTypeId?: string;
    ticketTypePriceId?: string;
    ticketPeriodStatusId?: string;
    serialNumber: string[];
    requestId?: string;
    createDate?: string;
    createdUserId?: string;
    updateDate?: string;
    updatedUserId?: string;
    createdUserFullName?: string;
    createdUserImageUrl?: string;
    ticketPeriodStatusCodeName?: string;
    ticketPeriodStatusColorValue?: string;
    ticketTypeName?: string;
    ticketTypePriceName?: string;
    ticketPeriodRewards?: TicketPeriodRewardRes[];
}
export interface TicketPeriodCreateReq {
    ticketPeriodId: string;
    rewardDate: string;
    ticketTypeId: string;
    ticketTypePriceId: string;
    serialNumber?: string[];
}
export interface TicketPeriodConfirmReq {
    code: string;
}
export interface TicketPeriodUpdateReq {
    ticketPeriodId: string;
    rewardDate: string;
    ticketTypeId?: string;
    ticketTypePriceId?: string;
    serialNumber?: string[];
}

export interface TicketPeriodRewardRes {
    ticketPeriodRewardId?: string;
    ticketPeriodId?: string;
    ticketPeriodRewardImageUrl?: string;
    ticketPeriodRewardStatusId?: string;
    requestId?: string;
    rewardDate?:string;
    ticketPeriodRewardDetails?: TicketPeriodRewardDetailRes[];
}
export interface TicketPeriodRewardDetailRes {
    ticketPeriodRewardDetailId?: string;
    rewardTypeId?: string;
    ticketPeriodRewardId?: string;
    prizeStructureDetailId?: string;
    requestId?: string;
    values?: string[];
}

export interface TicketPeriodRewardUpdateReq {
    ticketPeriodRewardId: string;
    ticketPeriodId: string;
    ticketPeriodRewardImageUrl?: string;
    ticketPeriodRewardStatusId: string;
    requestId?: string;
    ticketPeriodRewardDetail?: TicketPeriodRewardDetailReq[];
}
export interface TicketPeriodRewardDetailReq {
    ticketPeriodRewardId: string;
    rewardTypeId?: string;
    values?: string[];
    ticketPeriodId?: string;
}
