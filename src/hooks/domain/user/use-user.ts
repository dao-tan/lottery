
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { UserServices } from './user.service';
import { UserReq, UserRes } from './types';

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
  return useMutation({
    mutationFn: ({ id, userReq }: { id: string; userReq: UserReq }) =>
      UserServices.userEdit(id, userReq),
  });
};

const useGetAllUserQuery = (filter?: { activeFlag?: string, searchNameOrId?: string }) => {
  return useQuery({
    queryKey: [UserQueryKey.getAll, filter],
    queryFn: () => UserServices.get(filter),
  });
};
const useUserCreateMutation = () => {
  return useMutation({
    mutationFn: (userReq: UserReq) => UserServices.create(userReq),
  });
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
    useUserCreateMutation
  };
};
