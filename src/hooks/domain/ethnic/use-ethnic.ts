import { useQuery } from '@tanstack/react-query';
import { EthnicService } from './ethnic.service';



const enum EthnicKey {
  getEthnics = 'getEthnics',
}

const useGetEthnics = () => {
  return useQuery({
    queryKey: [EthnicKey.getEthnics],
    queryFn: () => EthnicService.getEthnics(),
  });
};
export const useEthnic = () => {
  return {
   useGetEthnics,  };
};