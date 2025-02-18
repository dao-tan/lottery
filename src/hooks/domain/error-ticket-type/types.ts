export interface ErrorTicketTypeRes {
    errorTicketTypeId: string;
    errorName: string;
    isUsed: boolean;
    createdUserId?: string;
    createDate?: string;
    createdUserName?: string;
}

export interface ErrorTicketTypeReq {
    errorTicketTypeId: string;
    errorName?: string;
    isUsed: boolean;
}
