import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { SetOfPrintedNumberCreateReq, SetOfPrintedNumberRes, SetOfPrintedNumberUpdateReq, SetOfPrintedNumberVersionRes } from "./types";

export const SetOfPrintedNumberService = {
    
    async getSetOfNumber(params?: {name?: string}){
        return (await apiClient.get<Response<SetOfPrintedNumberRes[]>>('/api/set-of-printed-numbers', { params })).data.data;
    },

    async addSetOfNumber(req: SetOfPrintedNumberCreateReq) {
        return (await apiClient.post<Response<SetOfPrintedNumberRes>>(`/api/set-of-printed-numbers`, req)).data.data;
    },

    async nextId() {
        return (await apiClient.get<Response<string>>(`/api/set-of-printed-numbers/next-id`)).data.data;
    },

    async getVersionById(setOfPrintedNumberId: string, setOfPrintedNumberVersionId: string) {
        return (await apiClient.get<Response<SetOfPrintedNumberVersionRes>>(
            `/api/set-of-printed-numbers/${encodeURIComponent(setOfPrintedNumberId)}/versions/${encodeURIComponent(setOfPrintedNumberVersionId)}`,{})).data.data;
    },

    async getListVersion(setOfPrintedNumberId: string) {
        return (await apiClient.get<Response<SetOfPrintedNumberVersionRes[]>>(
            `/api/set-of-printed-numbers/${encodeURIComponent(setOfPrintedNumberId)}/versions`,{})).data.data
    },

    async update(setOfPrintedNumberId: string,req: SetOfPrintedNumberUpdateReq) {
        return (await apiClient.put<Response<SetOfPrintedNumberRes>>(`/api/set-of-printed-numbers/${encodeURIComponent(setOfPrintedNumberId)}`, req)).data.data;
    },

    async getById(setOfPrintedNumberId: string) {
        return (await apiClient.get<Response<SetOfPrintedNumberRes>>(
            `/api/set-of-printed-numbers/${encodeURIComponent(setOfPrintedNumberId)}`,{})).data.data
    },

    async updateVersion(setOfPrintedNumberId: string,setOfPrintedNumberVersionId: string) {
        return (await apiClient.patch<Response<SetOfPrintedNumberVersionRes>>(`/api/set-of-printed-numbers/${encodeURIComponent(setOfPrintedNumberId)}/version/${encodeURIComponent(setOfPrintedNumberVersionId)}/default-version`,{})).data.data;
    },
};