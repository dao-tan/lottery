
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { UserServices } from './user.service';
import { UserReq, UserRes } from './types';
import { AgencyKey } from '../agency/use-agency';

const enum UserQueryKey {
  getUser = 'getUser',
  getAll = 'getAll',

}

const useGetCurrentUserQuery = () =>
  useQuery({
    queryKey: [UserQueryKey.getUser],
    queryFn: UserServices.getUserCurrent,
    // staleTime: 1000 * 60, // 1 phút
    // refetchInterval: 1000 * 60 * 5, // Cache giữ trong 5 phút
  });

const useUserEditMutation = () => {
  const client = useQueryClient();
  return useMutation({
    // mutationFn: ({ id, userReq }: { id: string; userReq: UserReq }) =>
    //   UserServices.userEdit(id, userReq),
    mutationFn: async ({ id, userReq }: { id: string; userReq: UserReq }) => {
          try {
            const response = await UserServices.userEdit(id, userReq);
            return response;
          } catch (error: any) {
            console.log(error);
            if (error.response?.data?.errors) {
              const errorMessage = error.response.data.errors[0].key;
              throw errorMessage;
            }
            throw new Error("An unexpected error occurred");
          }
        },
    onSuccess: (_) => {
      client.invalidateQueries({
        queryKey: [UserQueryKey.getUser],
      });
      client.invalidateQueries({
        queryKey: [UserQueryKey.getAll],
        exact: false,
      });
    },
  });
};

const useGetAllUserQuery = (filter?: { activeFlag?: string, searchNameOrId?: string }) => {
  return useQuery({
    queryKey: [UserQueryKey.getAll, filter],
    queryFn: () => UserServices.get(filter),
  });
};
const useUserCreateMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (userReq: UserReq) => UserServices.create(userReq),
    onSuccess: (_) => {
      client.invalidateQueries({
        queryKey: [UserQueryKey.getAll],
        exact: false,
      });
    },
  });
}
const useResetPasswordMutation= ()=>{
  const client = useQueryClient();
  return useMutation({
      mutationFn: ({ id, userReq }: { id: string; userReq: UserReq }) => UserServices.resetPassword(id,userReq),
      onSuccess: (_) => {
        client.invalidateQueries({
          queryKey: [UserQueryKey.getAll],
          exact: false,
        });
        client.invalidateQueries({
          queryKey: [AgencyKey.getAgencyById],
          exact: false,
        });
        client.invalidateQueries({
          queryKey: [AgencyKey.getCurrentUserAgency],
        });
      },
  })
}
export const useUser = () => {
  // const client = useQueryClient();
  // const invalidateQuery = (queryKeys: UserQueryKey[]) =>
  //   client.invalidateQueries({
  //     queryKey: queryKeys,
  //   });

  return {
    useGetCurrentUserQuery,
    useGetAllUserQuery,
    // invalidateQuery,
    useUserEditMutation,
    useUserCreateMutation,
    useResetPasswordMutation
  };
};
