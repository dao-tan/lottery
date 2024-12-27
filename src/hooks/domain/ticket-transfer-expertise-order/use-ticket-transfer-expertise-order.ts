import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TicketTransferExpertiseOrderService } from './ticket-transfer-expertise-order.service';
import { SearchParam, TicketTransferExpertiseOrderCreateReq, TicketTransferExpertiseOrderUpdateReq, TicketTransferExpertiseOrderUpdateWorkflowRequestReq } from './type';

const enum TicketTransferExpertiseKey {
  allTicketTransferExpertise = 'getAllTicketTransferExpertise',
  ticketTransferExpertiseById = 'getTicketTransferExpertiseById',
}

const useTicketTransferExpertiseByIdQuery = (id: string) => {
  return useQuery({
    queryKey: [TicketTransferExpertiseKey.ticketTransferExpertiseById, id],
    queryFn: () => TicketTransferExpertiseOrderService.getById(id),
  });
};

const useGetAllTicketTransferExpertiseQuery = (param: SearchParam) => {
  return useQuery({
    queryKey: [TicketTransferExpertiseKey.allTicketTransferExpertise, param],
    queryFn: () => TicketTransferExpertiseOrderService.getAll(param),
  });
};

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
  };
};