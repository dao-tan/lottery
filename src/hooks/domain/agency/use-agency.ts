import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AgencyService } from './agency.service';
import { AxiosError } from 'axios';



const enum AgencyKey {
  getAll = 'getAll',
  getById = 'getById',
  getCurrentUserAgency = 'getCurrentUserAgency'
}
const useGetAllAgencyQuery = (params?: { textSearch?: string, isUsed?: boolean }) => {
  return useQuery({
    queryKey: [AgencyService.getAll,params],
    queryFn: () => AgencyService.getAll(params),
  });
};
// const useGetCurrentUserAgencyQuery = () => {
//   return useQuery({
//     queryKey: [AgencyKey.getCurrentUserAgency],
//     queryFn: () => AgencyService.getCurrentUserAgency(),
//   });
// };
const useGetCurrentUserAgencyQuery = () => {
  return useQuery({
    queryKey: [AgencyKey.getCurrentUserAgency],
    queryFn: async () => {
      try {
        const response = await AgencyService.getCurrentUserAgency();
        return response;
      } catch (error: any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw new Error(errorMessage);
        }
        throw new Error("An unexpected error occurred");
      }
    },
  });
};

export const useAgency = () => {
   const client = useQueryClient();
  const invalidateQuery = (queryKeys: AgencyKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useGetCurrentUserAgencyQuery,
    useGetAllAgencyQuery,
  };
};