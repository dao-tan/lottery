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
    totalPaymentOther?: number;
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
    cashPaymentOrders :CashPaymentOrderRes[];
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

export interface CashPaymentOrderRes {
    cashPaymentOrderId: string;
    cashTransferFundOrderDetailId?: string;
    cashTransferFundOrderId?: string;
    cashPaymentOrderDate: string;
    statusId: string;
    statusName?: string;
    statusColor?: string;
    businessAgencyId?: string;
    businessAgencyName?: string;
    businessAgencyMemberName?: string;
    deliveryById?: string;
    deliveryByName?: string;
    deliveryByPosition?: string;
    remark?: string;
    isUsed: boolean;
    paymentOrderTypeId: string;
    cashPaymentTotalAmount?: number;
    cashPaymentOrderDetails: CashPaymentOrderDetailRes[];
    cashTransferFundOrderPayments: CashTransferFundOrderPaymentRes[];
}

export interface CashPaymentOrderDetailRes {
    cashPaymentOrderDetailId: string;
    cashPaymentOrderId: string;
    moneyTypeId: string;
    moneyTypeName?: string;
    moneyValue?: number;
    moneyQuantity?: number;
    totalAmount?: number;
}

export interface CashTransferFundOrderPaymentRes {
    cashTransferFundOrderPaymentId: string;
    cashTransferFundOrderDetailId: string;
    cashPaymentOrderId: string;
}

export interface CashPaymentOrderCreateReq {
    cashPaymentOrderId?: string;
    cashPaymentOrderDate: string;
    statusId: string;
    businessAgencyId?: string;
    businessAgencyMemberName?: string;
    deliveryById?: string;
    remark?: string;
    isUsed: boolean;
    paymentOrderTypeId: string;
    cashPaymentTotalAmount?: number;
    cashPaymentOrderDetails: CashPaymentOrderDetailCreateReq[];
    cashTransferFundOrderPayments: CashTransferFundOrderPaymentCreateReq[];
}

export interface CashPaymentOrderDetailCreateReq {
    cashPaymentOrderDetailId?: string;
    cashPaymentOrderId?: string;
    moneyTypeId: string;
    moneyQuantity?: number;
    totalAmount?: number;
}

export interface CashTransferFundOrderPaymentCreateReq {
    cashTransferFundOrderPaymentId?: string;
    cashTransferFundOrderDetailId: string;
    cashPaymentOrderId: string;
}

export interface CashPaymentOrderUpdateReq {
    cashPaymentOrderId: string;
    cashPaymentOrderDate: string;
    statusId: string;
    businessAgencyId?: string;
    businessAgencyMemberName?: string;
    deliveryById?: string;
    remark?: string;
    isUsed: boolean;
    paymentOrderTypeId: string;
    cashPaymentTotalAmount?: number;
    cashPaymentOrderDetails: CashPaymentOrderDetailUpdateReq[];
    cashTransferFundOrderPayments: CashTransferFundOrderPaymentUpdateReq[];
}

export interface CashPaymentOrderDetailUpdateReq {
    cashPaymentOrderDetailId?: string;
    cashPaymentOrderId: string;
    moneyTypeId: string;
    moneyQuantity?: number;
    totalAmount?: number;
}

export interface CashTransferFundOrderPaymentUpdateReq {
    cashTransferFundOrderPaymentId: string;
    cashTransferFundOrderDetailId: string;
    cashPaymentOrderId: string;
}
