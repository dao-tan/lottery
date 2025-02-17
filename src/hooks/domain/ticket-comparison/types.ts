export interface StubsCompareReportRes {
    createDate?: string;
    quantityByRewardType: (QuantityByPrizeStructureDetailRes | null)[];
    rewardDate?: string;
    ticketPeriodId: string;
    rewardTypeId: string;
    totalPrice?: number;
    totalTicket?: number;
    prizeStructureDetailId: string;
    quantity?: number;
}

export interface QuantityByPrizeStructureDetailRes {
    prizeStructureDetailId: string;
    prizeStructureName?: string;
    prizeStructureValue?: number;
    rewardTypeId?: string;
    quantity?: number;
    totalPrice?: number;
    prizePrice?: number;
    prizeName?: string;
}

export interface StubsCompareByUserCreatedReportRes {
    createDate?: string;
    quantityByRewardType: QuantityByPrizeStructureDetailRes[];
    rewardDate?: string;
    stubsComparedDate?: string;
    ticketPeriodId: string;
    totalPrice?: number;
    totalTicket?: number;
    totalTicketReward?: number;
    prizeStructureDetailId: string;
    quantity?: number;
    quantityTicket?: number;
    rewardScale?: number;
    locationId?: string;
    createdUserId?: string;
}
