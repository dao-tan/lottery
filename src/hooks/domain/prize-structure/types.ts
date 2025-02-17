export interface PrizeStructureRes {
    prizeStructureId: string;
    name: string;
    ticketTypePriceId: string;
    ticketTypePricePrice: number;
    appliedDate: string | null;
    isUsed: boolean;
    prizeStructureStatusId: string | null;
    requestId: string | null;
    prizeStructureStatus: string | null;
    prizeStructureDetails: PrizeStructureDetailRes[];
}
export interface PrizeStructureDetailRes {
    prizeStructureDetailId: string;
    prizeStructureId: string;
    prizeName: string;
    prizePrice: number;
    rewardTypeId: string | null;
    prizeStructure: PrizeStructureRes;
    //temp
    ticketQuantity: number | null;
}

export interface PrizeStructureCreateReq {
    name: string;
    ticketTypePriceId: string;
    appliedDate: string | null;
    isUsed: boolean;
    prizeStructureStatusId: string | null;
    requestId: string | null;
    prizeStructureDetails: PrizeStructureDetailCreateReq[];
}

export interface PrizeStructureUpdateReq {
    prizeStructureId: string;
    name: string;
    ticketTypePriceId: string;
    appliedDate: string | null;
    isUsed: boolean;
    prizeStructureStatusId: string | null;
    requestId: string | null;
    prizeStructureDetails: PrizeStructureDetailUpdateReq[];
}

export interface PrizeStructureDetailCreateReq {
    prizeName: string;
    prizePrice: number;
    rewardTypeId: string | null;
}
export interface PrizeStructureDetailUpdateReq {
    prizeStructureDetailId: string;
    prizeStructureId: string;
    prizeName: string;
    prizePrice: number;
    rewardTypeId: string | null;
}
export interface PrizeStructureTotalRewardReportRes {
    prizeStructureDetailId: string;
    prizeStructureId: string;
    prizeName: string;
    prizePrice: number;
    rewardTypeId?: string;
    ticketQuantity?: number;
    ticketAmount?: number;
    ticketQuantityNotEligable?: number;
    ticketNotEligableAmount?: number;
    ticketQuantityExpense?: number;
    ticketExpenseAmount?: number;
    winnerPersonalIncomeTax?: number;
    proportionCompareToPrice?: number;
}
