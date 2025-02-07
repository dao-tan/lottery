export interface TicketRes {
    ticketId: string;
    hashTicketId: string;
    ticketCharacters?: string | null;
    ticketPeriodId?: string | null;
    ticketNumber?: string | null;
    rewardDate?: string | null;
}


export interface ResPaginationModel<T> {
    total: number;
    currentIndex: number | null;
    results: T;
}

export interface ReqPaginationModel {
    pageIndex: number;
    pageSize: number;
    ticketPeriodId: string;
}
export interface TicketActivityRes {
    ticketActivityId: string;
    title: string | null;
    createdUserId:string;
    createDate:string;
    createdUserFullName:string;
    createdUserImageUrl:string;
}

export interface OtpValidReq {
    file: FormData;
    ticketPeriodId: string;

}

export interface TicketDecodeRes {
    ticketId: string;
    ticketPeriodId: string;
    ticketCharacters: string;
    ticketNumber: string;
    rewardDate: string;
}
