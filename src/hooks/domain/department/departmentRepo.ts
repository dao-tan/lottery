import {apiClient} from '@/src/services/instance';
import {Response} from '../../response.types'
import {UserSimpleRes} from "@/src/hooks/domain/department/types";
import { DepartmentRes } from '../user/types';

export const DepartmentRepo = {
    async get(params?: { isUsed?: boolean, searchIdOrName?: string}) {
        return (await apiClient.get<Response<DepartmentRes[]>>('api/departments', { params })).data.data
    },

    async getUserOfDepartment(departmentId: string ){
        return (await apiClient.get<Response<UserSimpleRes[]>>(`api/departments/${departmentId}/users`)).data.data;
    }
}