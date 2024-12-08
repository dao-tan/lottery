import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { UserReq } from "../user/types";
import { ActivityRes, LogParam } from "./types";


export const ActivityService = {
 async  getById(pageId: string, pageKey: string) {
        return (await apiClient.get<Response<ActivityRes[]>>(
            `api/activities/${pageId}/${pageKey}`
        )).data.data;
    },

   async getAll(params?: LogParam)
    {
        return (await apiClient.get<Response<ActivityRes[]>>(`api/activities`, {
            params: {...params}
        })).data.data;
    }
};
