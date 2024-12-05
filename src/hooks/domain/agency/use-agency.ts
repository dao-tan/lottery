import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AgencyService } from './agency.service';
import { AxiosError } from 'axios';



const enum AgencyKey {
  getAll = 'getAll',
  getById = 'getById',
}
const useGetCurrentUserAgencyQuery = () => {
  return useQuery({
    queryKey: [AgencyKey.getAll],
    queryFn: () => AgencyService.getCurrentUserAgency(),
    staleTime: 1000 * 60 * 10,
  });
};

export const useAgency = () => {
  return {
 useGetCurrentUserAgencyQuery,
  };
};