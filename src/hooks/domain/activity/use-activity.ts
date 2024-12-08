import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ActivityService } from './activity.service';
import { AxiosError } from 'axios';
import { LogParam } from './types';



const enum ActivityKey {
  getAll = 'getAll',
  getById = 'getById',
  getCurrentUserAgency = 'getCurrentUserAgency'
}
const useGetAllActivityQuery = (params?: LogParam) => {
  return useQuery({
    queryKey: [ActivityService.getAll,params],
    queryFn: () => ActivityService.getAll(params),
  });
};
const useActivityByIdQuery = (pageId: string, pageKey: string) => {
  return useQuery({
    queryKey: [ActivityKey.getCurrentUserAgency],
    queryFn: () => ActivityService.getById(pageId, pageKey),
  });
};

export const useActivity = () => {
   const client = useQueryClient();
  const invalidateQuery = (queryKeys: ActivityKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useActivityByIdQuery,
  useGetAllActivityQuery,
  };
};