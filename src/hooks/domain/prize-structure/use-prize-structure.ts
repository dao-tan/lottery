import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PrizeStructureService } from './prize-structure.service';
import { AxiosError } from 'axios';
import { PrizeStructureUpdateReq } from './types';



const enum PrizeStructureQueryKey {
  getAllPrizeStructure = 'getAllPrizeStructure',
    getByIdPrizeStructure = 'getByIdPrizeStructure',
}
const useGetAllPrizeStructureQuery = (textSearch?: string,isUsed?: boolean) => {
  return useQuery({
    queryKey: [PrizeStructureQueryKey.getAllPrizeStructure,textSearch],
    queryFn: () => PrizeStructureService.getAll(textSearch, isUsed),
  });
};
const usePrizeStructureByIdQuery = (ticketTypePriceId: string) => {
  return useQuery({
    queryKey: [PrizeStructureQueryKey.getByIdPrizeStructure,ticketTypePriceId],
    queryFn: () => PrizeStructureService.getById(ticketTypePriceId),
  });
};
const getByTicketTypePriceIdQuery = (ticketTypePriceId: string) => {
  return useQuery({
    queryKey: [PrizeStructureQueryKey.getByIdPrizeStructure,ticketTypePriceId],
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