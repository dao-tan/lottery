import { CashPaymentOrderRes } from "../cash-transfer-fund-order/types";

export interface CashCountingOrderRes {
    cashCountingOrderId?: string;
    cashCountingOrderDate: string;
    statusId: string;
    statusName?: string;
    statusColor?: string;
    cashTransferFundOrderId: string;
    zoneName?: string;
    cashDepositOrderQuantity?: number;
    cashDepositTotalAmount?: number;
    actualAmountPaidFund?: number;
    totalActualCashCounted?: number;
    totalSurplusCash?: number;
    totalMissingCash?: number;
    remark?: string;
    requestId?: string;
    createDate?: string;
    updateDate?: string;
    isUsed?: boolean;
    details: CashCountingOrderDetailRes[];
    members: CashCountingOrderMemberRes[];
}

export interface CashCountingOrderCreateReq {
    cashCountingOrderId?: string;
    cashCountingOrderDate: string;
    statusId: string;
    statusName?: string;
    statusColor?: string;
    zoneName?: string;
    cashTransferFundOrderId: string;
    cashDepositOrderQuantity?: number;
    cashDepositTotalAmount?: number;
    actualAmountPaidFund?: number;
    remark?: string;
    requestId?: string;
    isUsed?: boolean;
    details: CashCountingOrderDetailReq[];
    members: CashCountingOrderMemberReq[];
}

export interface CashCountingOrderUpdateReq {
    cashCountingOrderId: string;
    cashCountingOrderDate: string;
    statusId: string;
    cashTransferFundOrderId: string;
    cashDepositOrderQuantity?: number;
    cashDepositTotalAmount?: number;
    actualAmountPaidFund?: number;
    remark?: string;
    requestId?: string;
    isUsed?: boolean;
    details: CashCountingOrderDetailReq[];
    members: CashCountingOrderMemberReq[];
}

export interface CashCountingOrderDetailRes {
    cashCountingOrderDetailId: string;
    cashCountingOrderId: string;
    cashDepositOrderId: string;
    agencyId?: string;
    agencyName?: string;
    actualCashCounted?: number;
    cashDepositTotalAmount?: number;
    paymentOther?: number;
    remark?: string;
    paymentOtherReason?: string;
    surplusCash?: number;
    missingCash?: number;
    counterfeitCash?: number;
    performerId?: string;
    performerName?: string;
    performDate?: string;
    statusId?: string;
    statusName?: string;
    reviewer?: string;
    reviewDate?: string;
    reviewer2?: string;
    review2Date?: string;
    reason?: string;
    cashPaymentOrders?: CashPaymentOrderRes[];
    cashCountingOrderCounterfeitMoneyDetails: CashCountingOrderCounterfeitMoneyDetailRes[];
    cashCountingOrderCountingDetails: CashCountingOrderCountingDetailRes[];
    cashCountingOrderSurplusMissingDetails: CashCountingOrderSurplusMissingDetailRes[];
}
export interface CashCountingOrderDetailReq {
    cashCountingOrderDetailId?: string;
    cashCountingOrderId?: string;
    cashDepositOrderId: string;
    actualCashCounted?: number;
    agencyName?: string;
    agencyId?: string;
    cashDepositTotalAmount?: number;
    paymentOther?: number;
    remark?: string;
    paymentOtherReason?: string;
    surplusCash?: number;
    missingCash?: number;
    performerId?: string;
    performDate?: string;
    statusId?: string;
    reviewer?: string;
    reviewDate?: string;
    reviewer2?: string;
    review2Date?: string;
    reason?: string;
    isReviewerApproved?: boolean;
    cashPaymentOrders?: CashPaymentOrderRes[];
    cashCountingOrderCounterfeitMoneyDetails?: CashCountingOrderCounterfeitMoneyDetailReq[];
    cashCountingOrderCountingDetails?: CashCountingOrderCountingDetailReq[];
    cashCountingOrderSurplusMissingDetails?: CashCountingOrderSurplusMissingDetailReq[];
}
export interface CashCountingOrderMemberReq {
    cashCountingOrderMemberId: string;
    cashCountingOrderId?: string;
    userId: string;
    jobtitleName?: string;
     userName?: string;
}

export interface CashCountingOrderMemberRes {
    cashCountingOrderMemberId: string;
    cashCountingOrderId?: string;
    userId: string;
    userName?: string;
    jobTitleName?: string;
}

export interface CashCountingOrderCounterfeitMoneyDetailRes {
    cashCountingOrderCounterfeitMoneyDetailId: string;
    cashCountingOrderDetailId: string;
    moneyTypeId?: string;
    serialNumber?: string;
    moneyTypeName?: string;
    moneyTypeValue?: number;
}

export interface CashCountingOrderCounterfeitMoneyDetailReq {
    cashCountingOrderCounterfeitMoneyDetailId: string;
    cashCountingOrderDetailId: string;
    moneyTypeId?: string;
    serialNumber?: string;
}

export interface CashCountingOrderCountingDetailRes {
    cashCountingOrderCountingDetailId: string;
    cashCountingOrderDetailId: string;
    cashDepositOrderDetailId: string;
    moneyTypeName?: string;
    moneyTypeId?: string;
    moneyTypeValue?: number;
    moneyQuantity?: number;
    totalAmount?: number;
    actualQuantity?: number;
    actualTotalAmount?: number;
    cashPaymentTotalAmount?: number;
    cashPaymentQuantity?: number;
}

export interface CashCountingOrderCountingDetailReq {
    cashCountingOrderCountingDetailId?: string;
    cashCountingOrderDetailId: string;
    cashDepositOrderDetailId: string;
    actualQuantity?: number;
    actualTotalAmount?: number;
}

export interface CashCountingOrderSurplusMissingDetailRes {
    cashCountingOrderSurplusMissingDetailId?: string;
    cashCountingOrderDetailId: string;
    moneyTypeId?: string;
    moneyTypeName?: string;
    moneyTypeValue?: number;
    surplusQuantity?: number;
    surplusTotalAmount?: number;
    missingQuantity?: number;
    misingTotalAmount?: number;
    reason?: string;
}

export interface CashCountingOrderSurplusMissingDetailReq {
    cashCountingOrderSurplusMissingDetailId?: string;
    cashCountingOrderDetailId: string;
    moneyTypeId?: string;
    surplusQuantity?: number;
    surplusTotalAmount?: number;
    missingQuantity?: number;
    misingTotalAmount?: number;
    reason?: string;
}

export interface CashCountingOrderUpdateWorkflowRequestReq {
    requestId?: string;
}

export interface CashCountingOrderDetailPerformReq {
    performerId?: string;
    performDate?: string;
    statusId?: string;
}

export interface CashCountingOrderParam
{
    startDate?: string;
    endDate?: string;
    status?: string;
    textSearch?: string;
    zoneId?: string;
    isUsed?: boolean;
    hasCashCountingOrder?: boolean;
}

export interface CashCountingOrderReportParam
{
    startDate?: string;
    endDate?: string;
    textSearch?: string;
    zoneId?: string;
    statusId?: string;
}

export interface CashCountConfirmationReportRes {
    cashCountingOrderDetailId?: string;
    cashDepositOrderId?: string;
    agencyId?: string;
    agencyName?: string;
    cashDepositTotalAmount?: number;
    actualCashCounted?: number;
    surplusCash?: number;
    missingCash?: number;
    counterfeitMoney?: number;
    performerId?: string;
    performerName?: string;
    performDate?: string;
    statusId?: string;
    statusName?: string;
    statusColor?: string;
    reviewer?: string;
    reviewDate?: string;
    reviewer2?: string;
    review2Date?: string;
    reason?: string;
    isReviewerApproved?: boolean;
}
