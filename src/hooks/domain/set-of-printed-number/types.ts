export interface SetOfPrintedNumberRes {
    createDate?: string | null;
    createdUserName?: string;
    description?: string;
    name?: string;
    setOfPrintedNumberId?: string;
    setOfPrintedNumberVersionId?: string;
    createdDateVersion?: string | null;
    details?: SetOfPrintedNumberItemDetailRes[];
}

/**
 * SetOfPrintedNumberVersionReq
 */

export interface SetOfPrintedNumberVersionRes {
    createDate?: string | null;
    createdUserName?: string;
    setOfNumberName?: string;
    details?: SetOfPrintedNumberItemDetailRes[];
    isDefault: boolean;
    setOfPrintedNumberId: string;
    setOfPrintedNumberVersionId: string;
}

export interface SetOfPrintedNumberItemDetailRes {
    numberPrefix1?: SetOfPrintedNumberPrefix;
    numberPrefix2?: SetOfPrintedNumberPrefix;
    numberPrefix3?: SetOfPrintedNumberPrefix;
    numberPrefix4?: SetOfPrintedNumberPrefix;
    numberPrefix5?: SetOfPrintedNumberPrefix;
    numberPrefix6?: SetOfPrintedNumberPrefix;
    numberPrefix7?: SetOfPrintedNumberPrefix;
    numberPrefix8?: SetOfPrintedNumberPrefix;
    numberPrefix9?: SetOfPrintedNumberPrefix;
    numberPrefix10?: SetOfPrintedNumberPrefix;
    rowNumber: number;
    numberPrefixCode: string;
    setOfPrintedNumberDetailId?: string;
    setOfPrintedNumberVersionId?: string;
}

export interface SetOfPrintedNumberActivityRes {
    createDate: string;
    createdUserFullName: string;
    createdUserId: string;
    createdUserImageUrl: string;
    ticketTransferExpertiseOrderActivityId: string;
    ticketTransferExpertiseOrderId: string;
    title: string;
}



export interface SetOfPrintedNumberCreateReq {
    description: string | null;
    name: string;
    setOfPrintedNumberId: string | null;
    versions: SetOfPrintedNumberVersionCreateReq[] | null;
}
export interface SetOfPrintedNumberVersionCreateReq {
    isDefault: boolean;
    setOfPrintedNumberId: string | null;
    setOfPrintedNumberVersionId: string | null;
    details: SetOfPrintedNumberItemDetailCreateReq[] | null;
}
export interface SetOfPrintedNumberItemDetailCreateReq {
    numberPrefix1?: string;
    numberPrefix2?: string;
    numberPrefix3?: string;
    numberPrefix4?: string;
    numberPrefix5?: string;
    numberPrefix6?: string;
    numberPrefix7?: string;
    numberPrefix8?: string;
    numberPrefix9?: string;
    numberPrefix10?: string;
    rowNumber: number;
    numberPrefixCode: string;
    setOfPrintedNumberDetailId?: string;
    setOfPrintedNumberVersionId?: string;
}

export interface SetOfPrintedNumberUpdateReq {
    description: string | null;
    name: string;
    setOfPrintedNumberId: string | null;
    versions: SetOfPrintedNumberVersionUpdateReq[] | null;
}
export interface SetOfPrintedNumberVersionUpdateReq {
    isDefault: boolean;
    setOfPrintedNumberId: string | null;
    setOfPrintedNumberVersionId: string | null;
    details: SetOfPrintedNumberItemDetailUpdateReq[] | null;
}
export interface SetOfPrintedNumberItemDetailUpdateReq {
    numberPrefix1?: string;
    numberPrefix2?: string;
    numberPrefix3?: string;
    numberPrefix4?: string;
    numberPrefix5?: string;
    numberPrefix6?: string;
    numberPrefix7?: string;
    numberPrefix8?: string;
    numberPrefix9?: string;
    numberPrefix10?: string;
    rowNumber: number;
    numberPrefixCode: string;
    setOfPrintedNumberDetailId?: string;
    setOfPrintedNumberVersionId?: string;
}

export interface SetOfPrintedNumberPrefix {
    numberPrefixName?: string;
    numberIndex: number;
    numberPrefixDetails: SetOfPrintedNumberPrefixDetail[];
}

export interface SetOfPrintedNumberPrefixDetail {
    index: number;
    name: string;
}
