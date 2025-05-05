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
    incomeExpenditureType?: string;
    remark?: string;
    isUsed: boolean;
    receivedByName?: string;
    masterBankId?: string;
    masterBankName?: string;
    cashPaymentOrderInternalTotalAmount?: number;
    odd?: number;
    cashPaymentOrderInternalDetails: CashPaymentOrderInternalDetailItemRes[];
}

export interface CashPaymentOrderInternalCreateReq {
    cashPaymentOrderInternalId?: string;
    cashPaymentOrderInternalDate: string;
    statusId: string;
    deliveryById: string;
    receivedById?: string;
    incomeExpenditureId: string;
    remark?: string;
    isUsed: boolean;
    receivedByName?: string;
    masterBankId?: string;
    cashPaymentOrderInternalTotalAmount?: number;
    odd?: number;
    cashPaymentOrderInternalDetails: CashPaymentOrderInternalDetailReq[];

}

export interface CashPaymentOrderInternalUpdateReq {
    cashPaymentOrderInternalId: string;
    cashPaymentOrderInternalDate: string;
    statusId: string;
    deliveryById: string;
    receivedById?: string;
    incomeExpenditureId: string;
    remark?: string;
    isUsed: boolean;
    receivedByName?: string;
    masterBankId?: string;
    cashPaymentOrderInternalTotalAmount?: number;
    odd?: number;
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

export interface CashPaymentOrderInternalStatusUpdateReq {
    statusId: string;
}
