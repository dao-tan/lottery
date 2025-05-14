export interface WorkingWeekRes {
    workingWeekId: string;
    month: string;
    weekId: string;
    weekName?: string;
    startDate: string;
    endDate: string;
    isUsed: boolean;
    createdUser?: string;
    createDate?: string;
}

export interface WorkingWeekReq {
    workingWeekId?: string;
    month: string;
    weekId: string;
    startDate: string;
    endDate: string;
    isUsed: boolean;
}
