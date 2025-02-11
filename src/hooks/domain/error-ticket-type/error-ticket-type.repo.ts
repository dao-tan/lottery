import {apiClient} from "@/src/services/instance";
import {ErrorTicketTypeReq, ErrorTicketTypeRes} from "@/src/hooks/domain/error-ticket-type/types";
import { Response } from "../../response.types";


export const ErrorTicketTypeRepo = {
    async get(params: {textSearch?: string, isUsed?: boolean}) {
        const response = await apiClient.get<Response<ErrorTicketTypeRes[]>>('/api/error-ticket-types/', { params });
        return response.data.data;
    },

    async getById(errorTicketTypeId: string) {
        const response = await apiClient.get<Response<ErrorTicketTypeRes>>(`/api/error-ticket-types/${encodeURIComponent(errorTicketTypeId)}`);
        return response.data.data;
    },

    async add(req: ErrorTicketTypeReq) {
        const response = await apiClient.post<Response<ErrorTicketTypeRes>>('/api/error-ticket-types', req);
        return response.data.data;
    },

    async update(req: ErrorTicketTypeReq, errorTicketTypeId: string) {
        const response = await apiClient.put<Response<ErrorTicketTypeRes>>(`/api/error-ticket-types/${encodeURIComponent(errorTicketTypeId)}`, req);
        return response.data.data;
    },

    async updateIsUseFalse(errorTicketTypeId: string) {
        const response = await apiClient.patch<Response<ErrorTicketTypeRes>>(`/api/error-ticket-types/${encodeURIComponent(errorTicketTypeId)}/unused`, {});
        return response.data.data;
    }
};