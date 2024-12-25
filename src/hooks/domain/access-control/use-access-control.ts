import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { ButtonAuthorityService } from './access-control.service';



const enum AccessControlKey {
  getUiAuthority = 'getUiAuthority',

}
const getUiAuthorityQuery = (url:string) => {
  return useQuery({
    queryKey: [AccessControlKey.getUiAuthority],
    queryFn: () => ButtonAuthorityService.getUiAuthority(url),
    enabled:!!url
  });
};
export const useAccessControl = () => {
   const client = useQueryClient();
  const invalidateQuery = (queryKeys: AccessControlKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    getUiAuthorityQuery,
  };
};