import {useMutation, useQuery} from '@tanstack/react-query';
import {PrizeStructureService} from './prize-structure.service';
import {PrizeStructureUpdateReq} from './types';


const enum PrizeStructureQueryKey {
  getAllPrizeStructure = 'getAllPrizeStructure',
  getByIdPrizeStructure = 'getByIdPrizeStructure',
    getByTicketTypePriceIdQuery = 'getByTicketTypePriceIdQuery'
}
const useGetAllPrizeStructureQuery = (textSearch?: string,isUsed?: boolean, statusId?: string) => {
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
    queryKey: [PrizeStructureQueryKey.getByTicketTypePriceIdQuery,ticketTypePriceId],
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