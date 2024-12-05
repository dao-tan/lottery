import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TicketRewardOrderService } from './ticket-reward-order.service';
import { AxiosError } from 'axios';
import { RewardOrderParams, TicketRewardedOrderReq } from './types';



const enum TicketRewardOrderQueryKey {
  getAll = 'getAll',
  getById = 'getById',
}
const useGetAllTicketRewardOrderQuery = (params?: RewardOrderParams) => {
  return useQuery({
    queryKey: [TicketRewardOrderQueryKey.getAll,params],
    queryFn: () => TicketRewardOrderService.getAll(params),
  });
};
const useTicketRewardOrderByIdQuery = (id: string) => {
  return useQuery({
    queryKey: [TicketRewardOrderQueryKey.getById,id],
    queryFn: () => TicketRewardOrderService.getById(id),
  });
};
const useTickerRewardOrderUpdateMutation = () => {
  return useMutation({
    mutationFn: ({ id, body }: { id: string , body:TicketRewardedOrderReq}) =>
      TicketRewardOrderService.update(id, body),
  });
};
export const useTicketRewardOrder = () => {
  return {
    useGetAllTicketRewardOrderQuery,
    useTicketRewardOrderByIdQuery,
   useTickerRewardOrderUpdateMutation
  };
};