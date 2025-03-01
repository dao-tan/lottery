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
    isUsed?: boolean;
    createdUserName?: string;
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

export interface CashSummaryOrderParams
{
    textSearch?: string, 
    startDate?: string, 
    endDate?: string, 
    statusId?: string, 
    isUsed?: boolean
}