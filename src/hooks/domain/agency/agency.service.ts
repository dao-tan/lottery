import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { UserReq } from "../user/types";
import { AgencyRes, AgencyReq, AgencyDetailRes } from "./types";


export const AgencyService = {
    async getAll(params?: { textSearch?: string, isUsed?: boolean }) {
        var res = (await apiClient.get<Response<AgencyRes[]>>(`/api/agencies`, { params })).data.data;
        return res;
    },

    async add(req: AgencyReq) {
        return (await apiClient.post<Response<AgencyDetailRes>>('/api/agencies', req)).data.data;
    },


    async getById(agencyId: string) {
        return (await apiClient.get<Response<AgencyDetailRes>>(`/api/agencies/${agencyId}`)).data.data
    },

    async update(agencyId: string, req: AgencyReq) {
        return (await apiClient.put<Response<AgencyDetailRes>>(`/api/agencies/${agencyId}`, req)).data.data
    },

    async addMember(agencyId: string, req: UserReq) {
        return (await apiClient.post<Response<AgencyDetailRes>>(`/api/agencies/${agencyId}/members`, req)).data.data
    },

    async deleteMember(agencyId: string, agencyMemberId: string) {
        return (await apiClient.delete<Response<AgencyDetailRes>>(`/api/agencies/${agencyId}/members/${agencyMemberId}`)).data.data;
    },
    async getCurrentUserAgency() {
        return (await apiClient.get<Response<AgencyDetailRes>>(`/api/agencies/current-user`)).data.data;
    },
    async getAllChildAgency(agencyId: string, params?: { textSearch?: string, isUsed?: boolean }) {
        return (await apiClient.get<Response<AgencyRes[]>>(`/api/agencies/${agencyId}/child`, { params })).data.data;
    },
    async getCurrentUserAgencyNone() {
        return (await apiClient.get<Response<AgencyDetailRes>>(`api/agencies/current-user-notifications`)).data.data;
    }
};
