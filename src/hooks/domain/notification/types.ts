export interface Notification
{
    id: string;
    icon?: string;
    image?: string;
    title?: string;
    remark?: string;
    description?: string;
    time: string;
    link?: string;
    useRouter?: boolean;
    read: boolean;
}

export interface NotificationRes {
    notificationId: string;
    title: string;
    remark: string;
    image: string;
    isSeen: boolean;
    appLink: string;
    webLink: string;
    createDate: string | null;
    sendUserName: string;
    receiveUserName: string;
}

export interface NotificationTokenReq {
    tokenFirebase: string;
    deviceId: string;
    deviceName: string;
}
