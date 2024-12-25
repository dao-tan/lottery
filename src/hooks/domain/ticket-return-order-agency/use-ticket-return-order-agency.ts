import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TicketReturnOrderAgencyService } from './ticket-return-order-agency.service';
import { AxiosError } from 'axios';
import { AgencyTicketReturnOrderCreateReq, AgencyTicketReturnOrderUpdateReq, ReturnOrderParams } from './types';
import { PaymentOrderUpdateWorkflowRequestReq } from '../paymen-order/types';



const enum TicketReturnOrderQueryKey {
  getAllTicketReturnOrder = 'getByIdTicketReturnOrder',
  getByIdTicketReturnOrder = 'getByIdTicketReturnOrder',
    getCustomerTypesTicketReturnOrder = 'TicketReturnOrder',

}

const useGetAllTicketReturnOrderAgencyQuery = (params?: ReturnOrderParams) => {
  return useQuery({
     enabled: !!params?.agencyId,
    queryKey: [TicketReturnOrderQueryKey.getAllTicketReturnOrder,params],
    queryFn: () => TicketReturnOrderAgencyService.getAll(params),
  });
};
const useTicketReturnOrderAgencyByIdQuery = (id: string) => {
  return useQuery({
    enabled: !!id,
    queryKey: [TicketReturnOrderQueryKey.getByIdTicketReturnOrder,id],
    queryFn: () => TicketReturnOrderAgencyService.getById(id),
  });
};
const useTickerReturnOrderAgencyUpdateMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string , body:AgencyTicketReturnOrderUpdateReq}) =>
      TicketReturnOrderAgencyService.update(id, body),
      onSuccess: (_, { id }) => {
      client.invalidateQueries({
        queryKey: [TicketReturnOrderQueryKey.getByIdTicketReturnOrder, id],
      });
      client.invalidateQueries({
        queryKey: [TicketReturnOrderQueryKey.getAllTicketReturnOrder],
      });
    },
  });
};
const useTickerReturnOrderAgencyCreateMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ body }: { body: AgencyTicketReturnOrderCreateReq }) => {
      try {
        const response = await TicketReturnOrderAgencyService.create(body);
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
     // console.error("Error creating ticket reward order:", error.message);
    },
     onSuccess: () => {
      client.invalidateQueries({
        queryKey: [TicketReturnOrderQueryKey.getAllTicketReturnOrder],
      });
    },
  });
};
const useUpdateWorkflowRequestMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, request }: { id: string, request: PaymentOrderUpdateWorkflowRequestReq}) => {
      try {
        const response = await TicketReturnOrderAgencyService.updateWorkflowRequest(id, request);
        return response;
      } catch (error:any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
    },
      onSuccess: (_, { id }) => {
        client.invalidateQueries({
        queryKey: [TicketReturnOrderQueryKey.getByIdTicketReturnOrder, id],
      });
      client.invalidateQueries({
        queryKey: [TicketReturnOrderQueryKey.getAllTicketReturnOrder],
      });
    },
  });
};
export const useTicketReturnOrderAgency = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: TicketReturnOrderQueryKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });

  return {
    invalidateQuery,
    useGetAllTicketReturnOrderAgencyQuery,
    useTicketReturnOrderAgencyByIdQuery,
   useTickerReturnOrderAgencyUpdateMutation,
    useTickerReturnOrderAgencyCreateMutation,
 useUpdateWorkflowRequestMutation
  };
};