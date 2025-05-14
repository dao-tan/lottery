import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { UserReq } from "../user/types";
import { WorkingWeekReq, WorkingWeekRes } from "./types";


export const WorkingWeekService = {
    async get(params?: {startDate?: string, endDate?: string, isUsed?: boolean}) {
        return (await apiClient.get<Response<WorkingWeekRes[]>>(`api/working-weeks`, { params })).data.data;
    },

    async getById(workingWeekId: string) {
        return (await apiClient.get<Response<WorkingWeekRes>>(`api/working-weeks/${encodeURIComponent(workingWeekId)}`)).data.data;
    },

   async add(req: WorkingWeekReq)
    {
        return (await apiClient.post<Response<WorkingWeekRes>>(`api/working-weeks`, req)

        ).data.data;
    },

   async update(req: WorkingWeekReq, workingWeekId: string) {
        return (await apiClient.put<Response<WorkingWeekRes>>(`api/working-weeks/${encodeURIComponent(workingWeekId)}`, req)
        ).data.data;
    },

   async updateIsUseFalse(workingWeekId: string){
        return (await apiClient.patch<Response<WorkingWeekRes>>(`api/working-weeks/${encodeURIComponent(workingWeekId)}/unused`, {})
        ).data.data;
    }
};
