import { CashDepositOrderDetailRes } from "../cash-deposit-order/types";

export interface CashTransferFundOrderRes {
    cashTransferFundOrderId: string;
    cashTransferFundOrderDate: string;
    statusId: string;
    statusName?: string;
    statusColor?: string;
    zoneId: string;
    zoneName?: string;
    deliveredById?: string;
    deliveredUserName?: string;
    deliveredUserJobTitle?: string;
    receivedById?: string;
    receivedUserName?: string;
    receivedUserJobTitle?: string;
    remark?: string;
    isUsed: boolean;
    advanceAmount?: number;
    totalAmount?: number;
    actualAmountPaidFund?: number;
    details: CashTransferFundOrderDetailRes[];
}
export interface CashTransferFundOrderDetailRes {
    cashTransferFundOrderDetailId: string;
    cashTransferFundOrderId: string;
    cashDepositOrderDate: string;
    statusId: string;
    statusName: string | null;
    statusColor: string | null;
    businessAgencyMemberName: string | null;
    cashDepositOrderRemark: string | null;
    cashDepositOrderId: string;
    businessAgencyId: string | null;
    businessAgencyName: string | null;
    cashDepositTotalAmount: number | null;
    redundantAmount: number | null;
    paymentOther: number | null;
    remark: string | null;
    paymentOtherReason: string | null;
    cashDepositOrderDetailRes: CashDepositOrderDetailRes[];
}

export interface CashTransferFundOrderCreateReq {
    cashTransferFundOrderId?: string;
    cashTransferFundOrderDate: string;
    statusId: string;
    zoneId: string;
    deliveredById?: string;
    receivedById?: string;
    remark?: string;
    isUsed: boolean;
    advanceAmount?: number;
    totalAmount?: number;
    actualAmountPaidFund?: number;
    details: CashTransferFundOrderDetailCreateReq[];
}

export interface CashTransferFundOrderDetailCreateReq {
    cashTransferFundOrderId: string;
    cashDepositOrderId: string;
    redundantAmount?: number;
    paymentOther?: number;
    remark?: string;
    paymentOtherReason?: string;
}

export interface CashTransferFundOrderUpdateReq {
    cashTransferFundOrderId: string;
    cashTransferFundOrderDate: string;
    statusId: string;
    zoneId: string;
    deliveredById?: string;
    receivedById?: string;
    remark?: string;
    isUsed: boolean;
    advanceAmount?: number;
    totalAmount?: number;
    actualAmountPaidFund?: number;
    details: CashTransferFundOrderDetailUpdateReq[];
}
export interface CashTransferFundOrderDetailUpdateReq {
    cashTransferFundOrderDetailId?: string;
    cashTransferFundOrderId: string;
    cashDepositOrderId: string;
    redundantAmount?: number;
    paymentOther?: number;
    remark?: string;
    paymentOtherReason?: string;
}
export interface CashTransferFundOrderUpdateStatusReq {
    statusId: string;
}
export interface CashTransferFundOrderUpdateWorkflowRequestReq {
    requestId?: string;
}
