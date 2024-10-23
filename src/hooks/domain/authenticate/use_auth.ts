import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AuthService } from './auth_service';


const enum AuthQueryKey {
  login = 'loginUser',
}
const useLoginQuery = (userName: string, password: string) => {
  return useQuery({
    queryKey: [AuthQueryKey.login, userName, password],
    queryFn: () => AuthService.login(userName, password),
    enabled: !!userName && !!password,
    retry: false, // Disable automatic retries
  });
};

export const useAuth = () => {
  return {
    useLoginQuery,
  };
};