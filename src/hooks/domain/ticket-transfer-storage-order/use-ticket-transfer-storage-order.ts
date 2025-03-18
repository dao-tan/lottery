import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TicketTransferStorageOrderService } from './ticket-transfer-storage-order.service';
import { SearchParam, TicketTransferStorageOrderReq, TicketTransferStorageOrderUpdateWorkflowRequestReq } from './types';

const enum ticketTransferStorageOrderKey {
  getAllTicketTransferStorageOrder = 'getAllTicketTransferStorageOrder',
  getTicketTransferStorageOrderById = 'getTicketTransferStorageOrderById',
  getTicketRewardStockInReport = 'getTicketRewardStockInReport',

}

const useTicketTransferStorageOrderByIdQuery = (id: string,) => {
  return useQuery({
    queryKey: [ticketTransferStorageOrderKey.getTicketTransferStorageOrderById, id],
    queryFn: () => TicketTransferStorageOrderService.getById(id),
  });
};

const useGetTicketRewardStockInReport = (params: { ticketTypePriceId?: string, startDate?: string, endDate?: string }) => {
  return useQuery({
    queryKey: [ticketTransferStorageOrderKey.getTicketTransferStorageOrderById, params],
    queryFn: () => TicketTransferStorageOrderService.getTicketRewardStockInReport(params),
  });
};
const useGetAllTicketTransferStorageOrderQuery = (param:  { startDate?: string, endDate?: string, status?: string, textSearch?: string, isUsed?: boolean, isUseByTicketRewardedStockIn?: boolean, isStorageDepartmentReturnStatusDone?: boolean}) => {
  return useQuery({
    queryKey: [ticketTransferStorageOrderKey.getAllTicketTransferStorageOrder, param],
    queryFn: () => TicketTransferStorageOrderService.getAll(param),
  });
};

const useUpdateWorkflowRequestMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, request }: { id: string, request: TicketTransferStorageOrderUpdateWorkflowRequestReq }) => {
      try {
        const response = await TicketTransferStorageOrderService.updateWorkflowRequest(id, request);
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
        queryKey: [ticketTransferStorageOrderKey.getTicketTransferStorageOrderById, id],
      });
      client.invalidateQueries({
        queryKey: [ticketTransferStorageOrderKey.getAllTicketTransferStorageOrder],
      });
    },
  });
};

const useUpdateTicketTransferStorageOrderMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, req }: { id: string, req: TicketTransferStorageOrderReq }) => {
      try {
        const response = await TicketTransferStorageOrderService.update(req, id);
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

    onSuccess: (_, { id }) => {
      client.invalidateQueries({
        queryKey: [ticketTransferStorageOrderKey.getTicketTransferStorageOrderById, id],
      });
      client.invalidateQueries({
        queryKey: [ticketTransferStorageOrderKey.getAllTicketTransferStorageOrder],
      });
    },
  });
};

const useCreateTicketTransferStorageOrderMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (req: TicketTransferStorageOrderReq) => {
      try {
        const response = await TicketTransferStorageOrderService.add(req);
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
        queryKey: [ticketTransferStorageOrderKey.getAllTicketTransferStorageOrder],
      });
    },
  });
};

export const useTicketTransferStorageOrder = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: ticketTransferStorageOrderKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useTicketTransferStorageOrderByIdQuery,
    useGetAllTicketTransferStorageOrderQuery,
    useUpdateWorkflowRequestMutation,
    useUpdateTicketTransferStorageOrderMutation,
    useCreateTicketTransferStorageOrderMutation,
    useGetTicketRewardStockInReport
  };
};