import {QuantityByPrizeStructureDetailRes} from "@/src/hooks/domain/ticket-comparison/types";

export interface TicketCountingScreenRes {
    ticketCountingScreenId: string;
    ticketRewardedWorkOrderDetailId?: string;
    prizeStructureDetailId: string;
    defectiveQuantity?: number;
    ticketQuantity?: number;
    prizePrice: number;
    prizeName?: string;
    ticketCountingBigPrizeScreens: TicketCountingBigPrizeScreenRes[];
    ticketCountingBigPrizeScreenValidDefects: TicketCountingBigPrizeScreenValidDefectRes[];
    ticketCountingBigPrizeScreenInvalidDefects: TicketCountingBigPrizeScreenInvalidDefectRes[];
    ticketCountingSmallPrizeScreen?: TicketCountingSmallPrizeScreenRes;
    ticketCountingSmallPrizeScreens?: TicketCountingSmallPrizeScreenRes;
    ticketCountingBigPrizeScreenSummary: TicketCountingBigPrizeScreenSummaryRes;
    ticketCountingSmallPrizeScreenValidDefects: TicketCountingSmallPrizeScreenValidDefectRes[];
    ticketCountingSmallPrizeScreenInvalidDefects: TicketCountingSmallPrizeScreenInvalidDefectRes[];
}

export interface TicketCountingSmallPrizeScreenRes {
    ticketCountingSmallPrizeScreenId: string;
    ticketCountingScreenId?: string;
    quantity?: number;
    missingQuantity?: number;
    redundantQuantity?: number;
    defectiveQuantity?: number;
    // ticketCountingSmallPrizeScreenValidDefects: TicketCountingSmallPrizeScreenValidDefectRes[];
    // ticketCountingSmallPrizeScreenInvalidDefects: TicketCountingSmallPrizeScreenInvalidDefectRes[];
}
export interface TicketCountingBigPrizeScreenSummaryRes {
    ticketCountingBigPrizeScreenSummaryId?: string;
    ticketCountingScreenId?: string;
    quantity?: number;
    missingQuantity?: number;
    redundantQuantity?: number;
    defectiveQuantity?: number;
    // ticketCountingSmallPrizeScreenValidDefects: TicketCountingSmallPrizeScreenValidDefectRes[];
    // ticketCountingSmallPrizeScreenInvalidDefects: TicketCountingSmallPrizeScreenInvalidDefectRes[];
}

export interface TicketCountingSmallPrizeScreenInvalidDefectRes {
    ticketCountingSmallPrizeScreenInvalidDefectId: string;
    ticketCountingScreenId: string;
    prizeStructureDetailId: string;
    errorTicketTypeId: string;
    errorTicketTypeName?: string;
    quantity: number;
    totalPrice: number;
    prizeName?: string;
    prizePrice?: number;
}

export interface TicketCountingSmallPrizeScreenValidDefectRes {
    ticketCountingSmallPrizeScreenValidDefectId: string;
    prizeStructureDetailId: string;
    ticketPeriodId: string;
    ticketCharacter?: string;
    ticketNumber?: string;
    ticketId: string;
    description?: string;
    ticketCountingScreenId?: string;
    prizeName?: string;
    prizePrice?: number;
}

export interface TicketCountingBigPrizeScreenRes {
    ticketCountingBigPrizeScreenId: string;
    ticketCountingScreenId?: string;
    ticketPeriodId?: string;
    rewardDate?: string;
    winningNumbers?: string;
    ticketId?: string;
    ticketNumber?: string;
    ticketCharacters?: string;
    defectiveQuantity?: number;
    ticketCountingBigPrizeScreenValidDefects: TicketCountingBigPrizeScreenValidDefectRes[];
    ticketCountingBigPrizeScreenInvalidDefects: TicketCountingBigPrizeScreenInvalidDefectRes[];
}

export interface TicketCountingBigPrizeScreenValidDefectRes {
    ticketCountingBigPrizeScreenValidDefectId: string;
    ticketCountingScreenId: string;
    prizeStructureDetailId: string;
    ticketId: string;
    ticketPeriodId: string;
    ticketCharacter?: string;
    ticketNumber?: string;
    description?: string;
    prizeName?: string;
    prizePrice?: number;
}

export interface TicketCountingBigPrizeScreenInvalidDefectRes {
    ticketCountingBigPrizeScreenInvalidDefectId: string;
    ticketCountingScreenId: string;
    prizeStructureDetailId: string;
    errorTicketTypeId: string;
    errorTicketTypeName?: string;
    quantity: number;
    totalPrice: number;
    prizeName?: string;
    prizePrice?: number;
}


export interface TicketCountingScreenReq {
    defectiveQuantity?: number;
    ticketCountingBigPrizeScreens?: TicketCountingBigPrizeScreenReq[];
    ticketCountingBigPrizeScreenValidDefects?: TicketCountingBigPrizeScreenValidDefectReq[];
    ticketCountingBigPrizeScreenInvalidDefects?: TicketCountingBigPrizeScreenInvalidDefectReq[];
    ticketCountingSmallPrizeScreens?: TicketCountingSmallPrizeScreenReq;
    ticketCountingBigPrizeScreenSummary?: TicketCountingBigPrizeScreenSummaryReq;
    ticketCountingSmallPrizeScreenValidDefects?: TicketCountingSmallPrizeScreenValidDefectReq[];
    ticketCountingSmallPrizeScreenInvalidDefects?: TicketCountingSmallPrizeScreenInvalidDefectReq[];
}

export interface TicketCountingBigPrizeScreenReq {
    ticketCountingBigPrizeScreenId?: string;
    ticketCountingScreenId?: string;
    ticketPeriodId?: string;
    winningNumbers?: string;
    ticketId?: string;
    ticketNumber?: string;
    ticketCharacters?: string;
}

export interface TicketCountingBigPrizeScreenInvalidDefectReq {
    ticketCountingBigPrizeScreenInvalidDefectId?: string;
    ticketCountingScreenId: string;
    prizeStructureDetailId: string;
    errorTicketTypeId: string;
    quantity: number;
    totalPrice: number;
}

export interface TicketCountingBigPrizeScreenValidDefectReq {
    ticketCountingBigPrizeScreenValidDefectId?: string;
    ticketId: string;
    ticketCountingScreenId: string;
    prizeStructureDetailId: string;
    ticketPeriodId: string;
    ticketCharacter?: string;
    ticketNumber?: string;
    description?: string;
}

export interface TicketCountingSmallPrizeScreenReq {
    ticketCountingSmallPrizeScreenId?: string;
    ticketCountingScreenId?: string;
    quantity?: number;
    missingQuantity?: number;
    redundantQuantity?: number;
}
export interface TicketCountingBigPrizeScreenSummaryReq {
    ticketCountingBigPrizeScreenSummaryId?: string;
    ticketCountingScreenId?: string;
    quantity?: number;
    missingQuantity?: number;
    redundantQuantity?: number;
}

export interface TicketCountingSmallPrizeScreenValidDefectReq {
    ticketCountingSmallPrizeScreenValidDefectId?: string;
    prizeStructureDetailId: string;
    ticketPeriodId: string;
    ticketCharacter?: string;
    ticketNumber?: string;
    description?: string;
    ticketCountingScreenId?: string;
}

export interface TicketCountingSmallPrizeScreenInvalidDefectReq {
    ticketCountingSmallPrizeScreenInvalidDefectId?: string;
    ticketCountingScreenId: string;
    prizeStructureDetailId: string;
    errorTicketTypeId: string;
    quantity: number;
    totalPrice: number;
}
export interface TicketRewardedWorkOrderDetailItemPerformReq {
    ticketRewardedWorkOrderDetailId: string;
    performerId?: string;
    performDate?: string;
}
export interface TicketRewardedWorkOrderDetailCountingScreenRes {
    ticketRewardedWorkOrderDetailId: string;
    ticketRewardedWorkOrderId?: string;
    ticketRewardedOrderId?: string;
    businessAgencyId?: string;
    agencyName?: string;
    receivedQuantity?: number;
    performerId?: string;
    performDate?: string;
    remark?: string;
    zoneId?: string;
    zoneName?: string;
    dueDate: string;
    defectiveQuantity?: number;
    totalTicketCountingSmallPrizeScreen: number;
    totalTicketCountingBigPrizeScreen: number;
    spareTicketCount: number;
    missingTicketCount: number;
    totalTicketQuantity: number;
    requestId?: string;
    requestStateTypeId?: string;
    requestActionDescription?: string;
    ticketCountingScreens: TicketCountingScreenRes[];
}


export interface TicketCountingStatisticBigPrizeScreenRes {
    ticketPeriodId?: string;
    rewardDate?: string;
    performDate?: string;
    quantity?: number;
    prizeStructureDetailId?: string;
    totalTicketReward?: number;
    performerId?: string;
    quantityByRewardType: QuantityByPrizeStructureDetailRes[];
    totalTicket?: number;
}


export interface TicketCountingStatisticSmallPrizeScreenRes {
    performDate?: string;
    performerId?: string;
    quantity?: number;
}

