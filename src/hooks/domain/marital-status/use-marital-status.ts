import { useQuery } from '@tanstack/react-query';
import { MaritalStatusService } from './marital-status.service';



const enum MaritalStatusKey {
  getReligions = 'getReligions',
}

const useGetMaritalStatuses = () => {
  return useQuery({
    queryKey: [MaritalStatusKey.getReligions],
    queryFn: () => MaritalStatusService.getMaritalStatuses(),
  });
};
export const useMaritalStatus = () => {
  return {
   useGetMaritalStatuses,  };
};