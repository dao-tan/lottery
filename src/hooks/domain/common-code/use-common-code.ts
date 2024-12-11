import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CommonCodeService } from './common-code.service';
import { AxiosError } from 'axios';



const enum CustomerQueryKey {
  getCollection = 'getCollection',
}

const useCommonCodeById = (id: string) => {
  return useQuery({
    queryKey: [CustomerQueryKey.getCollection,id],
    queryFn: () => CommonCodeService.getCollection(id),
  });
};
export const useCommonCode = () => {
  return {
    useCommonCodeById,
    useCommonCode
  };
};