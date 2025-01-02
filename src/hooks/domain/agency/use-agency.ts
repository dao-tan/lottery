import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AgencyService } from './agency.service';
import { AgencyReq } from './types';
import { UserReq } from '../user/types';



const enum AgencyKey {
  getAllAgency = 'getAllAgency',
  getCurrentUserAgency = 'getCurrentUserAgency',
  getAgencyChildren = 'getAgencyChildren',
  getAgencyById = 'getAgencyById'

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
    queryKey: [AgencyKey.getAgencyById, id],
    queryFn: () => {
      try {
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
    mutationFn: ({ body }: { body: AgencyReq }) => {

      try {
        console.log(body)
        return AgencyService.add(body)
      }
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
        queryKey: [AgencyKey.getAgencyById, _.businessAgencyId],
      });
    },
  });
}
const useUpdateAgencyMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id: string, body: AgencyReq }) => {
      console.log(id);
      return await AgencyService.update(id, body);
    },

    onSuccess: (_, { id }) => {
      console.log(id);
      client.invalidateQueries({
        queryKey: [AgencyKey.getAgencyById, id],
      });
      client.invalidateQueries({
        queryKey: [AgencyKey.getCurrentUserAgency],
      });
    },
  });
}
const useAddMemberToAgencyMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ agencyId: id, body }: { agencyId: string, body: UserReq }) => {
      return await AgencyService.addMember(id, body);
    },

    onSuccess: (_, { agencyId: id }) => {
      client.invalidateQueries({
        queryKey: [AgencyKey.getAgencyById, id],
      });
    }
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
    useGetAgencyByIdQuery,
    useAddMemberToAgencyMutation
  };
};