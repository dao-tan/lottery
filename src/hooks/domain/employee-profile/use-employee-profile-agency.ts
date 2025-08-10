import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { UserReq } from '../user/types';
import { EmployeesProfileService } from './employee-profile.service';



export const enum EmployeeProfileKey {
  getEmployeesProfileUserCurrent = 'getEmployeesProfileUserCurrent',
  getEmployeesProfileWorkInfo = 'getEmployeesProfileWorkInfo',
  getEmployeesProfileById = 'getEmployeesProfileById',

}
const useGetEmployeesProfileUserCurrent = () => {
  return useQuery({
    queryKey: [EmployeeProfileKey.getEmployeesProfileUserCurrent],
    queryFn: async () => {
      try {
        const response = await EmployeesProfileService.getEmployeesProfileUserCurrent();
        return response;
      } catch (error: any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw new Error(errorMessage);
        }
      }
    },
  });
}
const useGetEmployeesProfileWorkInfo = (employeeId: string) => {
  return useQuery({
    queryKey: [EmployeeProfileKey.getEmployeesProfileWorkInfo],
    queryFn: async () => {
      try {
        const response = await EmployeesProfileService.getEmployeesProfileWorkInfo(employeeId);
        return response;
      } catch (error: any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw new Error(errorMessage);
        }
      }
    },
  });
}
const useGetEmployeesProfileById = (employeeId: string) => {
  return useQuery({
    queryKey: [EmployeeProfileKey.getEmployeesProfileById],
    queryFn: async () => {
      try {
        const response = await EmployeesProfileService.getEmployeesProfileById(employeeId);
        return response;
      } catch (error: any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw new Error(errorMessage);
        }
      }
    },
  });
}
export const useEmployeesProfile = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: EmployeeProfileKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useGetEmployeesProfileUserCurrent,
    useGetEmployeesProfileWorkInfo,
    useGetEmployeesProfileById
  };
};