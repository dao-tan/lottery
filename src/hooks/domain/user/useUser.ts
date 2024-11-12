
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { UserServices } from './userService';
import { UserRes } from './types';

const enum UserQueryKey {
  fetchOne = 'fetchOneUser',
}

const useFetchOneQuery = () =>
  useQuery<UserRes, Error>({
    queryKey: [UserQueryKey.fetchOne, ],
    queryFn: () => UserServices.fetchOne(),
  });

export const useUser = () => {
  const client = useQueryClient();

  const invalidateQuery = (queryKeys: UserQueryKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });

  return {
    useFetchOneQuery,
    invalidateQuery,
  };
};
