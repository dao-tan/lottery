import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { NotificationRes, NotificationTokenReq } from "./types";


export const NotificationService = {
    async getAll() {
        return (await apiClient.get<Response<NotificationRes[]>>(`api/notifications`)).data.data;
    },
    async getAllCountUnread() {
        return (await apiClient.get<Response<number>>(`api/notifications/count-unread`)).data.data;
    },
    async tokenNotifications(payload: NotificationTokenReq) {
        return (await apiClient.post<Response<string>>(
           `api/notifications/token-notifications`,payload
        )).data.data;
    },
    async registerNotificationToken(payload: NotificationTokenReq) {
        return (await apiClient.post<Response<NotificationRes[]>>(
           'api/notifications/token-notifications',payload
        )).data.data;
    },
    async deleteNotificationsToken( idToken: string ) {

        return (
          await apiClient.delete(`api/notifications/token-notifications/${idToken}`)
        ).data.data;
      }

};
