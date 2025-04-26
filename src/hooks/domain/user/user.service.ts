
import { apiClient } from '../../../services/instance';
import { UserReq, UserRes } from './types';
import {Response} from '../../response.types'
export const UserServices = {
async getUserCurrent ()  {
    const response = await apiClient.get<Response<{ isAuthenticated: boolean; user: UserRes, agencyName?:string }>>(`/api/auth/GetCurrentUser`);
    return {user: response.data.data.user, isAuthenticated: response.data.data.isAuthenticated, agencyName: response.data.data.agencyName};
},

    async userEdit(id: string, req: UserReq) {
        return (await apiClient.put<Response>(`api/users/${encodeURIComponent(id)}`, req)).data.data;
    },
    async  get(filter: { activeFlag?: string, searchNameOrId?: string} = {}) {
        return (await apiClient.get<Response<UserRes[]>>('/api/users', {
            params: filter
        })).data.data;
    },
    async create(req: UserReq) {
        return (await apiClient.post<Response>('api/users', req)).data;
    },
    async resetPassword(id:string, req:UserReq){
        return (await apiClient.put<Response>(`api/users/${encodeURIComponent(id)}/reset-password`, req)).data;
    }
};