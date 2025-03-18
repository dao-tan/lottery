import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TicketReturnLiquidatorRequestOrderRepo } from './ticket-return-liquidator-request-order.service';
import { TicketReturnLiquidatorRequestOrderCreateReq, TicketReturnLiquidatorRequestOrderStatusReq } from './type';

const enum TicketReturnLiquidatorRequestOrderKey {
  getAllTicketReturnLiquidatorRequestOrder = 'getAllTicketReturnLiquidatorRequestOrder',
  getTicketReturnLiquidatorRequestOrderById = 'getTicketReturnLiquidatorRequestOrderById'

}

const useGetAllTicketReturnLiquidatorRequestOrder = (params?: { startDate?: string, endDate?: string, status?: string, textSearch?: string, isUsed?: boolean, hasTicketReturnLiquidatorOrder?: boolean }) => {
  return useQuery({
    queryKey: [TicketReturnLiquidatorRequestOrderKey.getAllTicketReturnLiquidatorRequestOrder, params],
    queryFn: () => TicketReturnLiquidatorRequestOrderRepo.get(params),
  });
};

const useGetTicketReturnLiquidatorRequestOrderById = (ticketReturnLiquidatorRequestOrderId: string) => {
  return useQuery({
    queryKey: [TicketReturnLiquidatorRequestOrderKey.getTicketReturnLiquidatorRequestOrderById, ticketReturnLiquidatorRequestOrderId],
    queryFn: () => TicketReturnLiquidatorRequestOrderRepo.getById(ticketReturnLiquidatorRequestOrderId),
  });
};

const useUpdateStatusTicketReturnLiquidatorRequestOrder = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ ticketReturnLiquidatorRequestOrderId, req }: { req: TicketReturnLiquidatorRequestOrderStatusReq, ticketReturnLiquidatorRequestOrderId: string }) =>
      TicketReturnLiquidatorRequestOrderRepo.updateStatus(req, ticketReturnLiquidatorRequestOrderId),
    onSuccess: (_, { ticketReturnLiquidatorRequestOrderId }) => {
      client.invalidateQueries({
        queryKey: [TicketReturnLiquidatorRequestOrderKey.getTicketReturnLiquidatorRequestOrderById, ticketReturnLiquidatorRequestOrderId],
      });
       client.invalidateQueries({
        queryKey: [TicketReturnLiquidatorRequestOrderKey.getAllTicketReturnLiquidatorRequestOrder],
      });
    },
  });
}

const useUpdateTicketReturnLiquidatorRequestOrder = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ ticketReturnLiquidatorRequestOrderId, req }: { req: TicketReturnLiquidatorRequestOrderCreateReq, ticketReturnLiquidatorRequestOrderId: string }) =>
      TicketReturnLiquidatorRequestOrderRepo.update(req, ticketReturnLiquidatorRequestOrderId),

    onSuccess: (_, { ticketReturnLiquidatorRequestOrderId }) => {
      console.log("Invalidate query for ID:", ticketReturnLiquidatorRequestOrderId);

      client.invalidateQueries({
        queryKey: [TicketReturnLiquidatorRequestOrderKey.getAllTicketReturnLiquidatorRequestOrder],
      });

      client.invalidateQueries({
        queryKey: [TicketReturnLiquidatorRequestOrderKey.getTicketReturnLiquidatorRequestOrderById, ticketReturnLiquidatorRequestOrderId],
      });
    },
  });
};
const useCreateTicketReturnLiquidatorRequestOrder = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ req }: { req: TicketReturnLiquidatorRequestOrderCreateReq }) =>
      TicketReturnLiquidatorRequestOrderRepo.add(req),

    onSuccess: (_, { }) => {
      client.invalidateQueries({
        queryKey: [TicketReturnLiquidatorRequestOrderKey.getAllTicketReturnLiquidatorRequestOrder],
      });
    },
  });
};
const useDeleteTicketReturnLiquidatorRequestOrder = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ ticketReturnLiquidatorRequestOrderId }: { ticketReturnLiquidatorRequestOrderId: string }) =>
      TicketReturnLiquidatorRequestOrderRepo.updateIsUseFalse(ticketReturnLiquidatorRequestOrderId),
    onSuccess: (_, { ticketReturnLiquidatorRequestOrderId }) => {
      console.log("Invalidate query for ID:", ticketReturnLiquidatorRequestOrderId);
      client.invalidateQueries({
        queryKey: [TicketReturnLiquidatorRequestOrderKey.getTicketReturnLiquidatorRequestOrderById, ticketReturnLiquidatorRequestOrderId],
      });
      client.invalidateQueries({
        queryKey: [TicketReturnLiquidatorRequestOrderKey.getAllTicketReturnLiquidatorRequestOrder],
      });
    },
  });
};
export const useTicketReturnLiquidatorRequestOrder = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: TicketReturnLiquidatorRequestOrderKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useGetAllTicketReturnLiquidatorRequestOrder,
    useGetTicketReturnLiquidatorRequestOrderById,
    useUpdateStatusTicketReturnLiquidatorRequestOrder, useDeleteTicketReturnLiquidatorRequestOrder, useUpdateTicketReturnLiquidatorRequestOrder
    , useCreateTicketReturnLiquidatorRequestOrder
  };
};