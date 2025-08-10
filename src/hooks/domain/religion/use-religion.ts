import { useQuery } from '@tanstack/react-query';
import { ReligionService } from './religion.service';



const enum ReligionKey {
  getReligions = 'getReligions',
}

const useGetReligions = () => {
  return useQuery({
    queryKey: [ReligionKey.getReligions],
    queryFn: () => ReligionService.getReligions(),
  });
};
export const useReligion = () => {
  return {
   useGetReligions,  };
};