import { CashDepositOrderInternalRes } from "../summary-cash-deposit-order-internal/types";


export interface CashFlowStatementRes {
    cashFlowStatementId: string;
    cashFlowStatementDate?: string;
    statusId: string;
    statusName?: string;
    statusColor?: string;
    summaryStartDate?: string;
    summaryEndDate?: string;
    userId?: string;
    userName?: string;
    remark?: string;
    requestId?: string;
    isUsed?: boolean;
    createdUserName?: string;
    beginningCashBalance: number;
    endingCashBalance: number;
    details: CashFlowStatementDepositOrderDetailRes[];
}

export interface CashFlowStatementReq {
    cashFlowStatementId?: string;
    cashFlowStatementDate?: string;
    statusId: string;
    summaryStartDate?: string;
    summaryEndDate?: string;
    userId?: string;
    remark?: string;
    isUsed?: boolean;
    requestId?: string;
    details: CashFlowStatementDepositOrderDetailReq[];
}

export interface CashFlowStatementDepositOrderDetailRes {
    cashFlowStatementDepositOrderDetailId?: string;
    cashFlowStatementId?: string;
    businessAgencyId?: string;
    businessAgencyName?: string;
    zoneId?: string;
    zoneName?: string;
    cashDepositTotalAmount?: number;
    cashPaymentTotalAmount?: number;
    actualTotalAmount?: number;
    incomeVtt?: number;
    incomeLttc?: number;
    orderIndex?: number;
    remark?: string;
    detailIndex?: number;
}

export interface CashFlowStatementDepositOrderDetailReq {
    cashFlowStatementDepositOrderDetailId?: string;
    cashFlowStatementId?: string;
    businessAgencyId?: string;
    cashDepositTotalAmount?: number;
    cashPaymentTotalAmount?: number;
    actualTotalAmount?: number;
    incomeVtt?: number;
    incomeLttc?: number;
    remark?: string;
}
export interface CashFlowStatementLastWeekRes {
    beginningCashBalance: number;
    endingCashBalance: number;
}

export interface CashFlowStatementBalanceUpdateReq {
    endingCashBalance: number;
}

export interface CashFlowStatementAgencyDataRes {
    beginningCashBalance?: number;
    totalCashDepositTotalAmount?: number;
    totalCashPaymentTotalAmount?: number;
    totalCashPrePaymentAmount?: number;
    totalCashPaymentRemainingAmount?: number;
    totalIncomeVttBP?: number;
    totalIncomeLttcBP?: number;
    totalAgencyAmount?: number;
}
export interface CashFlowStatementInternalDataRes {
    totalAgencyAmount?: number;
    totalInternalIncomeAmount?: number;
    totalInternalOutcomeAmount?: number;
    totalDepositAmount?: number;
    details: CashDepositOrderInternalRes[];
    totalDetailAmount?: number;
    totalAgencySurplus?: number;
    totalAgencyMissing?: number;
    totalWithdrawSendToBank?: number;
    totalCashSendToBank?: number;
    totalInternalAmount?: number;
}

export interface CashFlowStatementWorkflowUpdateReq {
    requestId: string;
}

export interface CashSummaryOrderParams
{
    textSearch?: string,
    startDate?: string,
    endDate?: string,
    statusId?: string,
    isUsed?: boolean
}