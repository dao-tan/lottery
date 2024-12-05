import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PrizeStructureService } from './prize-structure.service';
import { AxiosError } from 'axios';
import { PrizeStructureUpdateReq } from './types';



const enum AuthQueryKey {
  getAll = 'getAll',
    getById = 'getById',

}
const useGetAllPrizeStructureQuery = (textSearch?: string,isUsed?: boolean) => {
  return useQuery({
    queryKey: [AuthQueryKey.getAll,textSearch],
    queryFn: () => PrizeStructureService.getAll(textSearch, isUsed),
  });
};
const usePrizeStructureByIdQuery = (ticketTypePriceId: string) => {
  return useQuery({
    queryKey: [AuthQueryKey.getById,ticketTypePriceId],
    queryFn: () => PrizeStructureService.getById(ticketTypePriceId),
  });
};
const getByTicketTypePriceIdQuery = (ticketTypePriceId: string) => {
  return useQuery({
    queryKey: [AuthQueryKey.getById,ticketTypePriceId],
    queryFn: () => PrizeStructureService.getByTicketTypePriceId(ticketTypePriceId),
  });
};
const usePrizeStructureUpdateMutation = () => {
  return useMutation({
    mutationFn: ({ id, body }: { id: string , body:PrizeStructureUpdateReq}) =>
      PrizeStructureService.update(id, body),
  });
};
export const usePrizeStructure = () => {
  return {
    useGetAllPrizeStructureQuery,
    usePrizeStructureUpdateMutation,
    usePrizeStructureByIdQuery,
    getByTicketTypePriceIdQuery
  };
};