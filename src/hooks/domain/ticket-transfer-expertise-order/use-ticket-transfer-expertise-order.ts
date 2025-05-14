import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TicketTransferExpertiseOrderService } from './ticket-transfer-expertise-order.service';
import { SearchParam, TicketTransferExpertiseOrderCreateReq, TicketTransferExpertiseOrderUpdateReq, TicketTransferExpertiseOrderUpdateWorkflowRequestReq } from './type';

const enum TicketTransferExpertiseKey {
  allTicketTransferExpertise = 'getAllTicketTransferExpertise',
  ticketTransferExpertiseById = 'getTicketTransferExpertiseById',
  detailsFromTicketRewardedWorkOrderDetailTickets = 'getDetailsFromTicketRewardedWorkOrderDetailTickets',
  getTransferExpertiseReports = 'getTransferExpertiseReports',

}

const useTicketTransferExpertiseByIdQuery = (id: string) => {
  return useQuery({
    queryKey: [TicketTransferExpertiseKey.ticketTransferExpertiseById, id],
    queryFn: () => TicketTransferExpertiseOrderService.getById(id),
  });
};

const useGetAllTicketTransferExpertiseQuery = (param: {textSearch?: string,stubsComparedDateStartDate?: string,stubsComparedDateEndDate?: string,statusId?: string,receiverIds?: string[],deliverIds?: string[], orderStartDate?: string,
        orderEndDate?: string, isUsed?: boolean, hasTicketTransferStorageOrder?: boolean, typePrice?: string}) => {
  return useQuery({
    queryKey: [TicketTransferExpertiseKey.allTicketTransferExpertise, param],
    queryFn: () => TicketTransferExpertiseOrderService.getAll(param),
  });
};
const useGetDetailsFromTicketRewardedWorkOrderDetailTickets = (params:{ticketTypePriceId?: string| null, startDate?: string| null, endDate?:string| null} )=>{
  return useQuery({
    enabled:!!params.ticketTypePriceId && !!params.startDate && !!params.endDate,
    queryKey: [TicketTransferExpertiseKey.detailsFromTicketRewardedWorkOrderDetailTickets, params],
    queryFn: () => TicketTransferExpertiseOrderService.getDetailsFromTicketRewardedWorkOrderDetailTickets(params),
  });
}
const useUpdateWorkflowRequestMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, request }: { id: string, request: TicketTransferExpertiseOrderUpdateWorkflowRequestReq }) => {
      try {
        const response = await TicketTransferExpertiseOrderService.updateWorkflowRequest(id, request);
        return response;
      } catch (error: any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
    },
    onSuccess: (_, { id }) => {
      client.invalidateQueries({
        queryKey: [TicketTransferExpertiseKey.ticketTransferExpertiseById, id],
      });
      client.invalidateQueries({
        queryKey: [TicketTransferExpertiseKey.allTicketTransferExpertise],
      });
    },
  });
};

const useUpdateTicketTransferExpertiseMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    // Mutation function: Updates the bank transfer request
    mutationFn: async ({ id, req }: { id: string, req: TicketTransferExpertiseOrderUpdateReq }) => {
      try {
        const response = await TicketTransferExpertiseOrderService.update(id, req);
        return response;
      } catch (error: any) {
        console.error("Error during update:", error);
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred while updating the request");
      }
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({
        queryKey: [TicketTransferExpertiseKey.ticketTransferExpertiseById, id],
      });
      queryClient.invalidateQueries({
        queryKey: [TicketTransferExpertiseKey.allTicketTransferExpertise],
      });
    },
    onError: (error: any) => {
      console.error("Failed to update bank transfer request:", error.message || error);
    },
  });
};

const useCreateTicketTransferExpertiseMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (req: TicketTransferExpertiseOrderCreateReq) => {
      try {
        const response = await TicketTransferExpertiseOrderService.create(req);
        return response;
      } catch (error: any) {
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
        queryKey: [TicketTransferExpertiseKey.allTicketTransferExpertise],
      });
    },
  });
};
const useGetTransferExpertiseReports = (params?: {start?: string, end?: string, ticketTypePriceId?: string}) => {
  return useQuery({
    queryKey: [TicketTransferExpertiseKey.getTransferExpertiseReports,params.start, params.end, params.ticketTypePriceId],
    queryFn: () => TicketTransferExpertiseOrderService.getTransferExpertiseReports(params),
    enabled: !!params.ticketTypePriceId && !!params.start && !!params.end,
  });
};
export const useTicketTransferExpertise = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: TicketTransferExpertiseKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useTicketTransferExpertiseByIdQuery,
    useGetAllTicketTransferExpertiseQuery,
    useUpdateWorkflowRequestMutation,
    useUpdateTicketTransferExpertiseMutation,
    useCreateTicketTransferExpertiseMutation,
    useGetDetailsFromTicketRewardedWorkOrderDetailTickets,
    useGetTransferExpertiseReports
  };
};