import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { NationalityService } from './nationality.service';
import { AxiosError } from 'axios';



const enum NationalityKeyKey {
  getCollection = 'getCollection',
}

const useGetNationalities = () => {
  return useQuery({
    queryKey: [NationalityKeyKey.getCollection],
    queryFn: () => NationalityService.getNationalities(),
  });
};
export const useNationality = () => {
  return {
   useGetNationalities,  };
};