import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { PrizeStructureRes, PrizeStructureUpdateReq } from "../prize-structure/types";
import { ProcessDetailReq, ProcessRes } from "./type";


export const ProcessService = {
    async getAllProcess(param: { processTypeId?: string, processNameQuery?: string, isUsed: boolean }) {
        return (await apiClient.get<Response<ProcessRes[]>>('/api/processes', { params: param })).data.data;
    },
    async initProcess(processId: string, title: string) {
        console.log('/api/processes/${processId}/init-requests', processId);
var res = (await apiClient.post<Response<string>>(`/api/processes/${processId}/init-requests`, {}, {
            params: {
                title: title
            }
})).data
        console.log(res);

        return res.data
    },
     async updateProcess(processId: string, req: ProcessDetailReq) {
        return (await apiClient.put<Response<ProcessRes[]>>(`/api/processes/${processId}`, req)).data.data
    }
};
