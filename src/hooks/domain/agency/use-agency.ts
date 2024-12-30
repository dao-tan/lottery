import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AgencyService } from './agency.service';
import { AgencyReq } from './types';



const enum AgencyKey {
  getAllAgency = 'getAllAgency',
  getCurrentUserAgency = 'getCurrentUserAgency',
  getAgencyChildren = 'getAgencyChildren'
}
const useGetAllAgencyQuery = (params?: { textSearch?: string, isUsed?: boolean }) => {
  return useQuery({
    queryKey: [AgencyService.getAll, params],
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
const useGetAgencyChildrenQuery = (agencyId: string, textSearch?: string, isUse?: boolean) => {
  return useQuery({
    queryKey: [AgencyKey.getAgencyChildren, agencyId],
    queryFn: async () => {
      if (!agencyId) {
        return []
      }
      try {
        const response = await AgencyService.getAllChildAgency(agencyId, { textSearch, isUsed: isUse });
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
}
const useGetAgencyByIdQuery = (id: string) => {
  return useQuery({
    queryKey: [AgencyService.getById, id],
    queryFn: () => {
      try{
        return AgencyService.getById(id)
      }
      catch (error: any) {
        console.log(error);
        
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw new Error(errorMessage);
        }
        throw new Error("An unexpected error occurred");
    }
  }
  });
}
const useCreateAgencyMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ body }: { body: AgencyReq }) =>{

      try{
        console.log(body)
        return  AgencyService.add(body)}
      catch (error: any) {
        console.log(error);
        
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw new Error(errorMessage);
        }
        throw new Error("An unexpected error occurred");
      }
    },

    onSuccess: (_) => {
      client.invalidateQueries({
        queryKey: [AgencyService.getCurrentUserAgency],
      });
    },
  });
}
const useUpdateAgencyMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string, body: AgencyReq }) =>
      AgencyService.update(id, body),
    onSuccess: (_) => {
      client.invalidateQueries({
        queryKey: [AgencyService.getCurrentUserAgency],
      });
    },
  });
}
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
    useGetAgencyChildrenQuery,

    useCreateAgencyMutation,
    useUpdateAgencyMutation,
    useGetAgencyByIdQuery
  };
};