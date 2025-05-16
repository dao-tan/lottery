export interface NotificationUserSettingReq {
    userId?: string;
    ticketReturnCompletedCounting?: SettingDetail;
    ticketReturnApproved?: SettingDetail;
    ticketReturnRejected?: SettingDetail;
    rejectedTicketReturnCompletedCounting?: SettingDetail;
}

export interface NotificationUserSettingRes {
    userId?: string;
    ticketReturnCompletedCounting?: SettingDetail;
    ticketReturnApproved?: SettingDetail;
    ticketReturnRejected?: SettingDetail;
    rejectedTicketReturnCompletedCounting?: SettingDetail;
}

export interface SettingDetail {
    email: boolean
    inApp: boolean
    users: string[]
}
