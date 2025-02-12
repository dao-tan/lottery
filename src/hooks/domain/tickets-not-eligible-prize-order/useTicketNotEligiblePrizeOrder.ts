import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TicketNotEligiblePrizeOrderRepository } from './ticketNotEligiblePrizeOrderRepository';
import { TicketsNotEligiblePrizeOrderCreateReq, TicketsNotEligiblePrizeOrderDetailUpdateReq, TicketsNotEligiblePrizeOrderSearchParam, TicketsNotEligiblePrizeOrderUpdateReq, TicketsNotEligiblePrizeOrderUpdateStatusReq } from './type';
import { TicketTransferExpertiseOrderUpdateReq } from '../ticket-transfer-expertise-order/type';

const enum TicketNotEligiblePrizeOrderKey {
  allTicketNotEligiblePrizeOrder = 'getAllTicketTransferExpertise',
  ticketNotEligiblePrizeOrderById = 'ticketNotEligiblePrizeOrderById',
}

const useTicketsNotEligiblePrizeOrderByIdQuery = (id: string) => {
  return useQuery({
    queryKey: [TicketNotEligiblePrizeOrderKey.ticketNotEligiblePrizeOrderById, id],
    queryFn: () => TicketNotEligiblePrizeOrderRepository.getById(id),
  });
};

const useGetAllTicketsNotEligiblePrizeOrderQuery = (param: TicketsNotEligiblePrizeOrderSearchParam) => {
  return useQuery({
    queryKey: [TicketNotEligiblePrizeOrderKey.allTicketNotEligiblePrizeOrder, param],
    queryFn: () => TicketNotEligiblePrizeOrderRepository.getAll(param),
  });
};

const useTicketsNotEligiblePrizeOrderUpdateWorkflowRequestMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, request }: { id: string, request: TicketsNotEligiblePrizeOrderUpdateReq }) => {
      try {
        const response = await TicketNotEligiblePrizeOrderRepository.update(id, request);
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
        queryKey: [TicketNotEligiblePrizeOrderKey.ticketNotEligiblePrizeOrderById, id],
      });
      client.invalidateQueries({
        queryKey: [TicketNotEligiblePrizeOrderKey.allTicketNotEligiblePrizeOrder],
      });
    },
  });
}
const useTicketsNotEligiblePrizeOrderUpdateStatusMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, request }: { id: string, request: TicketsNotEligiblePrizeOrderUpdateStatusReq }) => {
      try {
        const response = await TicketNotEligiblePrizeOrderRepository.updateStatus(id, request);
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
        queryKey: [TicketNotEligiblePrizeOrderKey.ticketNotEligiblePrizeOrderById, id],
      });
      client.invalidateQueries({
        queryKey: [TicketNotEligiblePrizeOrderKey.allTicketNotEligiblePrizeOrder],
      });
    },
  });
}

const useTicketsNotEligiblePrizeOrderUpdateMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    // Mutation function: Updates the bank transfer request
    mutationFn: async ({ id, req }: { id: string, req: TicketsNotEligiblePrizeOrderUpdateReq }) => {
      try {
        const response = await TicketNotEligiblePrizeOrderRepository.update(id, req);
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
        queryKey: [TicketNotEligiblePrizeOrderKey.ticketNotEligiblePrizeOrderById, id],
      });
      queryClient.invalidateQueries({
        queryKey: [TicketNotEligiblePrizeOrderKey.allTicketNotEligiblePrizeOrder],
      });
    },
    onError: (error: any) => {
      console.error("Failed to update bank transfer request:", error.message || error);
    },
  });
};

const useCreateTicketsNotEligiblePrizeOrderMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (req: TicketsNotEligiblePrizeOrderCreateReq) => {
      try {
        const response = await TicketNotEligiblePrizeOrderRepository.create(req);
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
        queryKey: [TicketNotEligiblePrizeOrderKey.allTicketNotEligiblePrizeOrder],
      });
    },
  });
};

export const useTicketNotEligiblePrizeOrder = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: TicketNotEligiblePrizeOrderKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useTicketsNotEligiblePrizeOrderByIdQuery,
    useGetAllTicketsNotEligiblePrizeOrderQuery,
    useTicketsNotEligiblePrizeOrderUpdateWorkflowRequestMutation,
    useTicketsNotEligiblePrizeOrderUpdateStatusMutation,
    useTicketsNotEligiblePrizeOrderUpdateMutation,
    useCreateTicketsNotEligiblePrizeOrderMutation,

  };
};