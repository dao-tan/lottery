import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TicketRewardOrderDeliveryService } from './ticket-reward-order-delivery.service';
import { RewardOrderDeliverParams, TicketRewardedOrderDeliveryCreateReq, TicketRewardedOrderDeliveryUpdateReq, TicketRewardedOrderDeliveryUpdateStatusReq } from './types';

const enum TicketRewardOrderDeliveryQueryKey {
  getAllTicketRewardOrderDelivery = 'getByIdTicketRewardOrderDelivery',
  getByIdTicketRewardOrderDelivery = 'getByIdTicketRewardOrderDelivery',
    getCustomerTypesTicketRewardOrderDelivery = 'TicketRewardOrderDelivery',

}

const useGetAllTicketRewardOrderDeliveryQuery = (params: RewardOrderDeliverParams) => {
  return useQuery({
    queryKey: [TicketRewardOrderDeliveryQueryKey.getAllTicketRewardOrderDelivery,params],
    queryFn: () => TicketRewardOrderDeliveryService.get(params),
  });
};
const useTicketRewardOrderDeliveryByIdQuery = (id: string) => {
  return useQuery({
    enabled: !!id,
    queryKey: [TicketRewardOrderDeliveryQueryKey.getByIdTicketRewardOrderDelivery,id],
    queryFn: () => TicketRewardOrderDeliveryService.getById(id),
  });
};
const useTickerRewardOrderUpdateMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string , body:TicketRewardedOrderDeliveryUpdateReq}) =>
      TicketRewardOrderDeliveryService.update(id, body),
      onSuccess: (_, { id }) => {
      client.invalidateQueries({
        queryKey: [TicketRewardOrderDeliveryQueryKey.getByIdTicketRewardOrderDelivery, id],
      });
      client.invalidateQueries({
        queryKey: [TicketRewardOrderDeliveryQueryKey.getAllTicketRewardOrderDelivery],
      });
    },
  });
};
const useTickerRewardOrderUpdateStatusMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string , body:TicketRewardedOrderDeliveryUpdateStatusReq}) =>
      TicketRewardOrderDeliveryService.updateStatus(id, body),
      onSuccess: (_, { id }) => {
      client.invalidateQueries({
        queryKey: [TicketRewardOrderDeliveryQueryKey.getByIdTicketRewardOrderDelivery, id],
      });
      client.invalidateQueries({
        queryKey: [TicketRewardOrderDeliveryQueryKey.getAllTicketRewardOrderDelivery],
      });
    },
  });
};
const useTickerRewardOrderDeleteMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string }) =>
      TicketRewardOrderDeliveryService.delete(id,),
      onSuccess: (_, { id }) => {
      client.invalidateQueries({
        queryKey: [TicketRewardOrderDeliveryQueryKey.getByIdTicketRewardOrderDelivery, id],
      });
      client.invalidateQueries({
        queryKey: [TicketRewardOrderDeliveryQueryKey.getAllTicketRewardOrderDelivery],
      });
    },
  });
};
const useTickerRewardOrderDeliverCreateMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ body }: { body: TicketRewardedOrderDeliveryCreateReq }) => {

      try {
        const response = await TicketRewardOrderDeliveryService.add(body);
        return response;
      } catch (error:any) {
        console.log(error);
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
    },
    onError: (error: any) => {
     console.error("Error creating ticket reward order:", error.message);
    },
     onSuccess: () => {
      client.invalidateQueries({
        queryKey: [TicketRewardOrderDeliveryQueryKey.getAllTicketRewardOrderDelivery],
      });
    },
  });
};

export const useTicketRewardOrderDeliveryAgency = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: TicketRewardOrderDeliveryQueryKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });

  return {
    invalidateQuery,
    useGetAllTicketRewardOrderDeliveryQuery,
    useTicketRewardOrderDeliveryByIdQuery,
   useTickerRewardOrderUpdateMutation,
    useTickerRewardOrderDeliverCreateMutation,
    useTickerRewardOrderDeleteMutation,
 useTickerRewardOrderUpdateStatusMutation
  };
};