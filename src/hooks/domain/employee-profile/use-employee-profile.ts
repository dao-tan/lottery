import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { UserReq } from '../user/types';
import { EmployeesProfileService } from './employee-profile.service';
import { EmployeesProfileUpdateReq } from './types';



export const enum EmployeeProfileKey {
  getEmployeesProfileUserCurrent = 'getEmployeesProfileUserCurrent',
  getEmployeesProfileWorkInfo = 'getEmployeesProfileWorkInfo',
  getEmployeesProfileById = 'getEmployeesProfileById',
  updateEmployeeProfile = 'updateEmployeeProfile',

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
    queryKey: [EmployeeProfileKey.getEmployeesProfileById,employeeId],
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
const useUpdateEmployeeProfile = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ employeeId, req }: { req: EmployeesProfileUpdateReq, employeeId: string }) =>
      EmployeesProfileService.update(req, employeeId),

    onSuccess: (_, { employeeId }) => {
  [
    [EmployeeProfileKey.getEmployeesProfileUserCurrent],
    [EmployeeProfileKey.getEmployeesProfileById, employeeId]
  ].forEach(key => client.invalidateQueries({ queryKey: key }));
},

  });
};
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
    useGetEmployeesProfileById,
    useUpdateEmployeeProfile
  };
};