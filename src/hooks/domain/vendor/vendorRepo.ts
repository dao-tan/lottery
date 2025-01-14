import { apiClient } from "@/src/services/instance";
import {Response} from "@/src/hooks/response.types";
import { SearchParam, VendorReq, VendorRes } from "./types";

export const VendorService = {
    async get(params?: SearchParam) {
        return (await apiClient.get<Response<VendorRes[]>>('api/vendors', { params })).data.data;
    },

    async getById(id: string) {
        return (await apiClient.get<Response<VendorRes>>(`api/vendors/${encodeURIComponent(id)}`)).data.data;
    },

    async create(body: VendorReq) {
        return (await apiClient.post<Response<VendorRes>>('api/vendors', body)).data.data;
    },

    async update(id: string, body: VendorReq) {
        return (await apiClient.put<Response<VendorRes>>(`api/vendors/${encodeURIComponent(id)}`, body)).data.data;
    },

};