import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { NotificationUserSettingReq, NotificationUserSettingRes } from "./types";


export const NotificationSettingService = {
    async getNotificationSetting( userId?: string ) {
        return (await apiClient.get<Response<NotificationUserSettingRes>>(`api/notifications/notification-setting`, {
            params:{userId}
        })).data.data;
    },
    async updateNotificationSetting(userId: string, req: NotificationUserSettingReq) {
        console.log(req);

        return (await apiClient.put<Response<NotificationUserSettingRes>>(
           `api/notifications/${encodeURIComponent(userId)}/notification-setting`, req
        )).data.data;
    },
};
