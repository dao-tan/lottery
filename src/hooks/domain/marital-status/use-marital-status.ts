import { useQuery } from '@tanstack/react-query';
import { MaritalStatusService } from './marital-status.service';



const enum MaritalStatusKey {
  getMaritalStatuses = 'getMaritalStatuses',
}

const useGetMaritalStatuses = () => {
  return useQuery({
    queryKey: [MaritalStatusKey.getMaritalStatuses],
    queryFn: () => MaritalStatusService.getMaritalStatuses(),
  });
};
export const useMaritalStatus = () => {
  return {
   useGetMaritalStatuses,  };
};