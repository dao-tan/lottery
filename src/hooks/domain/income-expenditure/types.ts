export interface IncomeExpenditureRes {
    incomeExpenditureId: string;
    content: string;
    typeId: string;
    typeName?: string;
    displayOrder?: Number;
    isUsed: boolean;
    createdUserId?: string;
    createDate?: string;
    createdUserName?: string;
}

export interface IncomeExpenditureCreateReq {
    content: string;
    typeId: string;
    displayOrder?: Number;
    isUsed: boolean;
}

export interface IncomeExpenditureUpdateReq {
    incomeExpenditureId: string;
    content: string;
    typeId: string;
    displayOrder?: Number;
    isUsed: boolean;
}

export interface IncomeExpenditureTypeRes {
    id?: string;
    name?: string;
}
