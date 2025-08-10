import { useQuery } from '@tanstack/react-query';
import { EthnicService } from './ethnic.service';



const enum EthnicKey {
  getCollection = 'getCollection',
}

const useGetEthnics = () => {
  return useQuery({
    queryKey: [EthnicKey.getCollection],
    queryFn: () => EthnicService.getEthnics(),
  });
};
export const useEthnic = () => {
  return {
   useGetEthnics,  };
};