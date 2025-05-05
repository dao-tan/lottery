export interface SummaryCashDepositOrderInternalRes {
    summaryCashDepositOrderInternalId?: string;
    summaryCashDepositOrderInternalDate: string;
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


export interface SummaryCashDepositOrderInternalCreateReq {
    summaryCashDepositOrderInternalId?: string;
    summaryCashDepositOrderInternalDate: string;
    statusId: string;
    summaryStartDate?: string;
    summaryEndDate?: string;
    remark?: string;
    isUsed: boolean;
    totalAmount?: number;
}

export interface SummaryCashDepositOrderInternalDetailRes {
    summaryCashDepositOrderInternalId?: string;
    summaryCashDepositOrderInternalDate: string;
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

export interface SummaryCashDepositOrderInternalPatchStatusReq {
    statusId: string;
}

export interface SummaryCashDepositOrderInternalUpdateReq {
    summaryCashDepositOrderInternalId: string;
    summaryCashDepositOrderInternalDate: string;
    statusId: string;
    summaryStartDate?: string;
    summaryEndDate?: string;
    remark?: string;
    isUsed: boolean;
    totalAmount?: number;
}

export interface CashDepositOrderInternalRes {
    cashDepositOrderInternalId?: string;
    cashDepositOrderInternalDate: string;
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
    incomeExpenditureType?: string;
    remark?: string;
    isUsed: boolean;
    cashDepositOrderInternalTotalAmount?: number;
    odd?: number;
    cashDepositOrderInternalDetails: CashDepositOrderInternalDetailItemRes[];
}

export interface CashDepositOrderInternalCreateReq {
    cashDepositOrderInternalId?: string;
    cashDepositOrderInternalDate: string;
    statusId: string;
    deliveryById: string;
    receivedById: string;
    incomeExpenditureId: string;
    remark?: string;
    isUsed: boolean;
    receivedByName?: string;
    masterBankId?: string;
    cashDepositOrderInternalTotalAmount?: number;
    odd?: number;
    cashDepositOrderInternalDetails: CashDepositOrderInternalDetailReq[];

}

export interface CashDepositOrderInternalUpdateReq {
    cashDepositOrderInternalId: string;
    cashDepositOrderInternalDate: string;
    statusId: string;
    deliveryById: string;
    receivedById: string;
    incomeExpenditureId: string;
    remark?: string;
    isUsed: boolean;
    receivedByName?: string;
    masterBankId?: string;
    cashDepositOrderInternalTotalAmount?: number;
    odd?: number;
    cashDepositOrderInternalDetails: CashDepositOrderInternalDetailReq[];
}

export interface CashDepositOrderInternalDetailItemRes {
    cashDepositOrderInternalDetailId?: string;
    cashDepositOrderInternalId?: string;
    moneyTypeId?: string;
    moneyTypeName?: string;
    moneyValue?: number;
    moneyQuantity?: number;
    totalAmount?: number;
    orderIndex?: number;
}

export interface CashDepositOrderInternalDetailReq {
    cashDepositOrderInternalDetailId?: string;
    cashDepositOrderInternalId?: string;
    moneyTypeId: string;
    moneyTypeName?: string;
    moneyValue?: number;
    moneyQuantity?: number;
    totalAmount?: number;
    orderIndex?: number;
}

export interface CashDepositOrderInternalStatusUpdateReq {
    statusId: string;
}