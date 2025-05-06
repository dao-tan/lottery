export interface CashDepositOrderParams
{
    textSearch?: string;
    startDate?: string;
    endDate?: string;
    statusId?: string;
    isUsed?: boolean;
    isLoTo?: boolean;
    agencyId?: string;
}

export interface CashDepositOrderRes {
    cashDepositOrderId: string;
    cashDepositOrderDate: string;
    statusId: string;
    statusName: string;
    statusColor: string;
    businessAgencyId?: string;
    businessAgencyName?: string;
    businessAgencyMemberName?: string;
    receivedById?: string;
    receivedByName?: string;
    receivedByPosition?: string;
    remark?: string;
    isUsed: boolean;
    isLoTo?: boolean;
    cashDepositTotalAmount?: number;
    cashDepositOrderDetails: CashDepositOrderDetailRes[];
}

export interface AgencyCashDepositOrderRes {
    cashDepositOrderId: string;
    cashDepositOrderDate: string;
    statusId: string;
    statusName: string;
    statusColor: string;
    businessAgencyMemberName?: string;
    remark?: string;
    isUsed: boolean;
    isLoTo?: boolean;
    cashDepositTotalAmount?: number;
    cashDepositOrderDetails: AgencyCashDepositOrderDetailRes[];
}

export interface CashDepositOrderCreateReq {
    cashDepositOrderId?: string;
    cashDepositOrderDate: string;
    statusId: string;
    businessAgencyId?: string;
    businessAgencyMemberName?: string;
    receivedById?: string;
    remark?: string;
    isUsed: boolean;
    isLoTo?: boolean;
    cashDepositTotalAmount?: number;
    cashDepositOrderDetails: CashDepositOrderDetailCreateReq[];
}

export interface CashDepositOrderUpdateReq {
    cashDepositOrderId: string;
    cashDepositOrderDate: string;
    statusId: string;
    businessAgencyId?: string;
    businessAgencyMemberName?: string;
    receivedById?: string;
    remark?: string;
    isUsed: boolean;
    isLoTo?: boolean;
    cashDepositTotalAmount?: number;
    cashDepositOrderDetails: CashDepositOrderDetailUpdateReq[];
}

export interface CashDepositOrderDetailRes {
    cashDepositOrderDetailId: string;
    cashDepositOrderId: string;
    moneyTypeId: string;
    moneyTypeName: string;
    moneyValue: number;
    moneyQuantity?: number;
    totalAmount?: number;
    orderIndex?: number;
}

export interface AgencyCashDepositOrderDetailRes {
    cashDepositOrderDetailId: string;
    cashDepositOrderId: string;
    moneyTypeId: string;
    moneyTypeName: string;
    moneyValue: number;
    moneyQuantity?: number;
    totalAmount?: number;
}

export interface CashDepositOrderDetailCreateReq {
    cashDepositOrderDetailId?: string;
    cashDepositOrderId?: string;
    moneyTypeId: string;
    moneyQuantity?: number;
    totalAmount?: number;
    //
    moneyTypeName?: string;
    moneyValue?: number;
}

export interface CashDepositOrderDetailUpdateReq {
    cashDepositOrderDetailId?: string;
    cashDepositOrderId: string;
    moneyTypeId: string;
    moneyQuantity?: number;
    totalAmount?: number;
}

export interface CashDepositOrderStatusUpdateReq {
    statusId: string;
}
export interface CashDifferenceSummaryReportRes {
    agencyId: string | null;
    agencyName: string | null;
    province: string | null;
    cashDepositTotalAmount: number | null;
    actualTotalAmount: number | null;
    surplusTotalAmount: number | null;
    misingTotalAmount: number | null;
    counterfeitMoney: number | null;
    calcNextPayment50kPlusRedundant: number | null;
    calcNextPayment50kPlusLack: number | null;
    treasuryAdjustUnder50kRedundant: number | null;
    treasuryAdjustUnder50kLack: number | null;
}