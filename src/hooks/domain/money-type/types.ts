export interface MoneyTypeRes {
    moneyTypeId: string;
    moneyTypeName: string;
    value: number;
    isUse?: boolean;
    orderIndex?: number;
    createdUserName?: string;
    createDate?: string;
}

export interface MoneyTypeReq {
    moneyTypeId?: string;
    moneyTypeName: string;
    value: number;
    isUse?: boolean;
    orderIndex?: number;
}
