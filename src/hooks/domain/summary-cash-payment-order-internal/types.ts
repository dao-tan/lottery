export interface SummaryCashPaymentOrderInternalRes {
    summaryCashPaymentOrderInternalId?: string;
    summaryCashPaymentOrderInternalDate: string;
    statusId: string;
    summaryStartDate?: string;
    summaryEndDate?: string;
    remark?: string;
    isUsed: boolean;
    totalAmount?: number;
    totalOrderQuantity?: number;
    statusName?: string;
    statusColor?: string;
    createdUserFullName?: string;
    updatedUserFullName?: string;
}


export interface SummaryCashPaymentOrderInternalCreateReq {
    summaryCashPaymentOrderInternalId?: string;
    summaryCashPaymentOrderInternalDate: string;
    statusId: string;
    summaryStartDate?: string;
    summaryEndDate?: string;
    remark?: string;
    isUsed: boolean;
    totalAmount?: number;
}

export interface SummaryCashPaymentOrderInternalDetailRes {
    summaryCashPaymentOrderInternalId?: string;
    summaryCashPaymentOrderInternalDate: string;
    statusId: string;
    summaryStartDate?: string;
    summaryEndDate?: string;
    remark?: string;
    isUsed: boolean;
    totalAmount?: number;
    totalOrderQuantity?: number;
    statusName?: string;
    statusColor?: string;
    createdUserFullName?: string;
    updatedUserFullName?: string;
}

export interface SummaryCashPaymentOrderInternalPatchStatusReq {
    statusId: string;
}

export interface SummaryCashPaymentOrderInternalUpdateReq {
    summaryCashPaymentOrderInternalId: string;
    summaryCashPaymentOrderInternalDate: string;
    statusId: string;
    summaryStartDate?: string;
    summaryEndDate?: string;
    remark?: string;
    isUsed: boolean;
    totalAmount?: number;
}

export interface CashPaymentOrderInternalRes {
    cashPaymentOrderInternalId?: string;
    cashPaymentOrderInternalDate: string;
    statusId: string;
    statusName?: string;
    statusColor?: string
    deliveryById: string;
    deliveryByFullName?: string;
    deliveryByPosition?: string;
    receivedById: string;
    receivedByFullName?: string;
    receivedByPosition?: string;
    incomeExpenditureId: string;
    remark?: string;
    isUsed: boolean;
    cashPaymentOrderInternalTotalAmount?: number;
    cashPaymentOrderInternalDetails: CashPaymentOrderInternalDetailItemRes[];
    odd?: number;
}

export interface CashPaymentOrderInternalCreateReq {
    cashPaymentOrderInternalId?: string;
    cashPaymentOrderInternalDate: string;
    statusId: string;
    deliveryById: string;
    receivedById: string;
    incomeExpenditureId: string;
    remark?: string;
    isUsed: boolean;
    cashPaymentOrderInternalTotalAmount?: number;
    cashPaymentOrderInternalDetails: CashPaymentOrderInternalDetailReq[];

}

export interface CashPaymentOrderInternalUpdateReq {
    cashPaymentOrderInternalId: string;
    cashPaymentOrderInternalDate: string;
    statusId: string;
    deliveryById: string;
    receivedById: string;
    incomeExpenditureId: string;
    remark?: string;
    isUsed: boolean;
    cashPaymentOrderInternalTotalAmount?: number;
    cashPaymentOrderInternalDetails: CashPaymentOrderInternalDetailReq[];
}

export interface CashPaymentOrderInternalDetailItemRes {
    cashPaymentOrderInternalDetailId?: string;
    cashPaymentOrderInternalId?: string;
    moneyTypeId?: string;
    moneyTypeName?: string;
    moneyValue?: number;
    moneyQuantity?: number;
    totalAmount?: number;
    orderIndex?: number;
}

export interface CashPaymentOrderInternalDetailReq {
    cashPaymentOrderInternalDetailId?: string;
    cashPaymentOrderInternalId?: string;
    moneyTypeId: string;
    moneyTypeName?: string;
    moneyValue?: number;
    moneyQuantity?: number;
    totalAmount?: number;
    orderIndex?: number;
}
