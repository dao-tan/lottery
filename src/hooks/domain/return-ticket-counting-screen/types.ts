export interface TicketReturnCounting2stOrderDetailUpdateReturnCountingScreenReq {
    ticketReturnCounting2stOrderDetailId?: string;
    performerId?: string;
    performDate?: string;
    // packageCode?: string;
    packageCodes?: string[];
    remark?: string;
    countedQuantity?: number;
    surplusQuantity?: number;
    missingQuantity?: number;
    returnTicketCountingScreens: ReturnTicketCountingScreenReq;
}

export interface TicketReturnCounting2stOrderDetailPerformReturnCountingScreenReq {
    performDate?: string;
}

export interface TicketReturnCounting2stOrderDetailReturnCountingScreenRes {
    isFulfill: boolean;
    ticketReturnCounting2stOrderDetailId: string;
    ticketReturnCounting2stOrderId: string;
    codeNumber: string;
    ticketReturnOrderId: string;
    statusId: string;
    statusName?: string;
    statusColor?: string;
    bigBundle?: number;
    smallBundle?: number;
    odd?: number;
    remark?: string;
    performerId?: string;
    performFullName?: string;
    performDate?: string;
    ticketReturnQuantity?: number;
    // packageCode?: string;
    packageCodes?: string[];
    countedQuantity?: number;
    surplusQuantity?: number;
    missingQuantity?: number;
    reviewer: string;
    reviewDate: string;
    reason: string;
    isCompleted: boolean;
    nextTime: number;
    currentTime: number;
    returnTicketCountingScreens: ReturnTicketCountingScreenRes;
}


export interface ReturnTicketCountingScreenReq {
    returnTicketCountingScreenId: string;
    ticketReturnCounting2stOrderDetailId: string;
    countedQuantity1nd?: number;
    surplusQuantity1nd?: number;
    missingQuantity1nd?: number;
    countedQuantity2nd?: number;
    surplusQuantity2nd?: number;
    missingQuantity2nd?: number;
    countedQuantity3st?: number;
    surplusQuantity3nd?: number;
    missingQuantity3nd?: number;
    remark?: string;
}

export interface ReturnTicketCountingScreenRes {
    returnTicketCountingScreenId: string;
    ticketReturnCounting2stOrderDetailId: string;
    countedQuantity1nd?: number;
    isSubmitCountedQuantity1nd: boolean;
    surplusQuantity1nd?: number;
    isSubmitSurplusQuantity1nd: boolean;
    missingQuantity1nd?: number;
    isSubmitMissingQuantity1nd: boolean;
    countedQuantity2nd?: number;
    isSubmitCountedQuantity2nd: boolean;
    surplusQuantity2nd?: number;
    isSubmitSurplusQuantity2nd: boolean;
    missingQuantity2nd?: number;
    isSubmitMissingQuantity2nd: boolean;
    countedQuantity3st?: number;
    isSubmitCountedQuantity3st: boolean;
    surplusQuantity3nd?: number;
    isSubmitSurplusQuantity3nd: boolean;
    missingQuantity3nd?: number;
    isSubmitMissingQuantity3nd: boolean;
    remark?: string;
}

export interface TicketReturnCounting2stOrderDetailUpdateStatusReq {
    ticketReturnCounting2stOrderDetailId: string;
    codeNumber: string;
    statusId: string;
    reason?: string;
}

export interface TicketReturnCountingByAgencyReportRes {
    ticketReturnCounting2stOrderDetailId: string;
    ticketReturnCounting2stOrderId?: string;
    ticketReturnOrderId?: string;
    agencyName?: string;
    zoneName?: string;
    ticketReturnQuantity?: number;
    remark?: string;
    performerId?: string;
    performFullName?: string;
    returnerName?: string;
    performDate?: string;
    // packageCode?: string;
    packageCodes?: string[];
    countedQuantity?: number;
    surplusQuantity?: number;
    missingQuantity?: number;
    returnTicketCountingScreens?: ReturnTicketCountingScreenRes;
}
