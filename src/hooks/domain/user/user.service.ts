
import { apiClient } from '../../../services/instance';
import { UserReq, UserRes } from './types';
import {Response} from '../../response.types'
export const UserServices = {
 getUserCurrent: async (): Promise<UserRes> => {
    const response = await apiClient.get<Response<{ isAuthenticated: boolean; user: UserRes }>>(`/api/auth/GetCurrentUser`);
console.log(response.data.data);

    return response.data.data.user;
},

  async userEdit(id: string, req: UserReq) {
        return (await apiClient.put<Response>(`/api/users/${encodeURIComponent(id)}`, req)).data;
  },
 async  get(filter: { activeFlag?: string, searchNameOrId?: string} = {}) {
        return (await apiClient.get<Response<UserRes[]>>('/api/users', {
            params: filter
        })).data.data;
    }
};