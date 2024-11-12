
import { apiClient } from '../../../services/instance';
import { UserRes } from './types';
import {Response} from '../../response.types'
export const UserServices = {
  fetchOne: async (): Promise<UserRes> => {
    const response = await apiClient.get<Response<UserRes>>(`/api/auth/GetCurrentUser`);
    console.log(response.data.data);
    return response.data.data; // Return full user data here
  },
};