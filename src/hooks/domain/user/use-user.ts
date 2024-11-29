
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { UserServices } from './user.service';
import { UserReq, UserRes } from './types';

const enum UserQueryKey {
  getUser = 'getUser',
}

const useGetCurrentUserQuery = () =>
  useQuery({
    queryKey: [UserQueryKey.getUser],
    queryFn: UserServices.getUserCurrent,
    staleTime: 1000 * 60 * 10,
    cacheTime: 1000 * 60 * 30,
  });

const useUserEditMutation = () => {
  return useMutation({
    mutationFn: ({ id, userReq }: { id: string; userReq: UserReq }) =>
      UserServices.userEdit(id, userReq),
  });
};
export const useUser = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: UserQueryKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });

  return {
    useGetCurrentUserQuery,
    invalidateQuery,
    useUserEditMutation
  };
};
