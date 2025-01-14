import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TicketRewardOrderService } from './ticket-reward-order.service';
import { AxiosError } from 'axios';
import { RewardOrderParams, TicketRewardedOrderReq } from './types';



const enum TicketRewardOrderQueryKey {
  getAllTicketRewardOrder = 'getAllTicketRewardOrder',
    getAllTicketRewardOrderAgency = 'getAllTicketRewardOrderAgency',
  getByIdTicketRewardOrder = 'getByIdTicketRewardOrder',
    getCustomerTypesTicketRewardOrder = 'getCustomerTypesTicketRewardOrder',
}
export { TicketRewardOrderQueryKey };

const useGetAllTicketRewardOrderQuery = (params?: RewardOrderParams) => {
  return useQuery({
   // enabled: !!params.agencyId,
    queryKey: [TicketRewardOrderQueryKey.getAllTicketRewardOrder,params],
    queryFn: () => TicketRewardOrderService.getAll(params),
    staleTime:0
  });
};

const useGetAllTicketRewardOrderAgencyQuery = (params?: RewardOrderParams) => {
  return useQuery({
   enabled: !!params.agencyId,
    queryKey: [TicketRewardOrderQueryKey.getAllTicketRewardOrderAgency,params],
    queryFn: () => TicketRewardOrderService.getAllByUserAgency(params),
  });
};
const useGetAllCustomerTypeQuery = () => {
  return useQuery({
    queryKey: [TicketRewardOrderQueryKey.getCustomerTypesTicketRewardOrder,],
    queryFn: () => TicketRewardOrderService.getCustomerTypes(),
  });
};
const useTicketRewardOrderByIdQuery = (id: string) => {
  return useQuery({
    queryKey: [TicketRewardOrderQueryKey.getByIdTicketRewardOrder,id],
    queryFn: () => TicketRewardOrderService.getById(id),
  });
};
const useTickerRewardOrderUpdateMutation = () => {
     const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string , body:TicketRewardedOrderReq}) =>
      TicketRewardOrderService.update(id, body),
     onSuccess: (_, { id }) => {
      client.invalidateQueries({
        queryKey: [TicketRewardOrderQueryKey.getByIdTicketRewardOrder, id],
      });
      client.invalidateQueries({
        queryKey: [TicketRewardOrderQueryKey.getAllTicketRewardOrder],
      });
         client.invalidateQueries({
        queryKey: [TicketRewardOrderQueryKey.getAllTicketRewardOrderAgency],
      });
    },
  });
};
const useTickerRewardOrderCreateMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ body }: { body: TicketRewardedOrderReq }) => {
      try {
        const response = await TicketRewardOrderService.create(body);
        return response;
      } catch (error: any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
    },
     onSuccess: () => {
      client.invalidateQueries({
        queryKey: [TicketRewardOrderQueryKey.getAllTicketRewardOrder],
      });
        client.invalidateQueries({
        queryKey: [TicketRewardOrderQueryKey.getAllTicketRewardOrder],
        });
          client.invalidateQueries({
        queryKey: [TicketRewardOrderQueryKey.getAllTicketRewardOrderAgency],
      });
    },
    onError: (error: any) => {
      console.error("Error creating ticket reward order:", error.message);
    },
  });
};
const useExportHtmlForm = () => {
  return useMutation({
    mutationFn: async ({ ids }: { ids: string[] }) => {
      try {
        const response = await TicketRewardOrderService.exportHtmlForm(ids);
        return response;
      } catch (error: any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
    },
  });
};
export const useTicketRewardOrder = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: TicketRewardOrderQueryKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });

  return {
    invalidateQuery,
    useGetAllTicketRewardOrderAgencyQuery,
    useGetAllTicketRewardOrderQuery,
    useTicketRewardOrderByIdQuery,
    useTickerRewardOrderUpdateMutation,
    useTickerRewardOrderCreateMutation,
    useGetAllCustomerTypeQuery,
   useExportHtmlForm
  };
};