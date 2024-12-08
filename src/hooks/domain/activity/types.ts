export interface ActivityRes {
    activityId: string;
    pageId: string | null;
    pageKey: string | null;
    pageName: string | null;
    actionType: string | null;
    content: string | null;
    dataBefore: any | null;
    dataAfter: any | null;
    createDate: string | null;
    createdUserImage: string | null;
    createdUserName: string | null;
    departmentName: string | null;
}

export interface LogParam
{
    pageId?: string,
    pageKey?: string,
    startDate?: string,
    endDate?: string
}
