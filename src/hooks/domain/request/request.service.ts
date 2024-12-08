import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { PrizeStructureRes, PrizeStructureUpdateReq } from "../prize-structure/types";
import { ProcessRes } from "../process/type";
import { ProcessLogRes, RequestButtonReq, RequestButtonRes } from "./types";


export const RequestService = {
  async  getActiveButton(requestId: string) {
        return (await apiClient.get<Response<RequestButtonRes[]>>(`/api/requests/${requestId}/actions`, {})).data.data;
    },

  async getLogs(requestId: string) {
    console.log('LOGGGGG');
        return (await apiClient.get<Response<ProcessLogRes[]>>(`/api/requests/${requestId}/logs`, {})).data.data;
    },

   async sendOtp() {
        return (await apiClient.post<Response<string>>(`/api/requests/send-otp`, {})).data.data;
    },

  async  invokeAction(requestId: string, requestActionId: string, req: RequestButtonReq) {
console.log(requestId, requestActionId, req);

        return (await apiClient.post<Response<null>>(`/api/requests/${requestId}/actions/${requestActionId}`, req)).data.data
    },
    async getCurrentStateOfRequest(requestId: string) {
        var res = (await apiClient.get<Response<string>>(`/api/requests/${requestId}/state-type-id`, {})).data.data;
        return res;
    }
};
