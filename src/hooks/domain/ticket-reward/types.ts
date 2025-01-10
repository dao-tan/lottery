import { TicketDecodeRes } from "../lottery-tickets/types";

export interface TicketRewardRes {
    rewardDetails: TicketRewardDetailRes[];
    originalRewardDetails: TicketRewardDetailRes[];
    isWinPrize: boolean;
    isOpenPrize: boolean;
    isRealTicket: boolean;
    isOverdue: boolean;
    message?: string;
    isRewarded: boolean;
    ticketDecode?: TicketDecodeRes;
}

export interface TicketRewardDetailRes {
    winningNumber?: string;
    ticketPeriodRewardId?: string;
    prizeStructureDetailId?: string;
    prizeName?: string;
    prizePrice?: number;
}


// After have ticket period reward feature, please remove it.
export interface TicketPeriodRewardRes {
    ticketPeriodRewardId: string;
    ticketPeriodId: string;
    rewardDate?: string;
    ticketPeriodRewardImageUrl?: string;
    ticketPeriodRewardDetails?: TicketPeriodRewardDetailRes[];
}

// After have ticket period reward feature, please remove it.
export interface TicketPeriodRewardDetailRes {
    rewardTypeId?: string;
    ticketPeriodId?: string;
    ticketPeriodRewardId?: string;
    values?: string[];
}

export interface TicketRewardCheckManualRewardReq {
    ticketNumbers: string;
    ticketCharacters: string;
    rewardDate: string;
}
