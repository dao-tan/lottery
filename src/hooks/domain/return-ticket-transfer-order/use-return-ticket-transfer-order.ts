import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ReturnTicketTransferOrderService } from './return-ticket-transfer-order.service';
import { ReturnTicketTransferStorageOrderReq, ReturnTicketTransferStorageOrderWorkflowUpdateReq } from './type';

const enum ReturnTicketTransferOrderKey {
  getAllReturnTicketTransferOrder = 'getAllReturnTicketTransferOrder',
  getByIdreturnTicketTransferOrder = 'getByIdreturnTicketTransferOrder',
  // detailsFromTicketRewardedWorkOrderDetailTickets = 'getDetailsFromTicketRewardedWorkOrderDetailTickets',

}

const useGetByIdReturnTicketTransferOrderQuery = (id: string) => {
  return useQuery({
    queryKey: [ReturnTicketTransferOrderKey.getByIdreturnTicketTransferOrder, id],
    queryFn: () => ReturnTicketTransferOrderService.getById(id),
  });
};

const useGetAllReturnTicketTransferOrderQuery = (param: { textSearch?: string, statusId?: string, startDate?: string, endDate?: string, isUse?: boolean }) => {
  return useQuery({
    queryKey: [ReturnTicketTransferOrderKey.getAllReturnTicketTransferOrder, param],
    queryFn: () => ReturnTicketTransferOrderService.getAll(param),
  });
};
const useReturnTicketTransferOrderUpdateMutation = () => {
  const client = useQueryClient();
return useMutation({
 mutationFn: ({ id, body }: { id: string , body:ReturnTicketTransferStorageOrderReq}) =>
  ReturnTicketTransferOrderService.update(id, body),
  onSuccess: (_, { id }) => {
   client.invalidateQueries({
     queryKey: [ReturnTicketTransferOrderKey.getByIdreturnTicketTransferOrder, id],
   });
   client.invalidateQueries({
     queryKey: [ReturnTicketTransferOrderKey.getAllReturnTicketTransferOrder],
   });

 },
});
};
const useReturnTicketTransferOrderCreateMutation = () => {
 const client = useQueryClient();
return useMutation({
 mutationFn: async (req: ReturnTicketTransferStorageOrderReq) => {
   try {
     const response = await ReturnTicketTransferOrderService.create(req);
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
     queryKey: [ReturnTicketTransferOrderKey.getAllReturnTicketTransferOrder],
   });
 },
});
};

const useReturnTicketTransferOrderUpdateWorkFlowMutation = () => {
     const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string , body:ReturnTicketTransferStorageOrderWorkflowUpdateReq}) =>
      ReturnTicketTransferOrderService.updateWorkflow(id, body),
     onSuccess: (_, { id }) => {
      client.invalidateQueries({
        queryKey: [ReturnTicketTransferOrderKey.getByIdreturnTicketTransferOrder, id],
      });
      client.invalidateQueries({
        queryKey: [ReturnTicketTransferOrderKey.getAllReturnTicketTransferOrder],
      });

    },
  });
};
export const useReturnTicketTransferOrder = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: ReturnTicketTransferOrderKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useGetByIdReturnTicketTransferOrderQuery,
    useGetAllReturnTicketTransferOrderQuery,
    useReturnTicketTransferOrderUpdateMutation,
    useReturnTicketTransferOrderCreateMutation,
    useReturnTicketTransferOrderUpdateWorkFlowMutation
    // useUpdateWorkflowRequestMutation,
    // useUpdateReturnTicketTransferOrderMutation,
    // useCreateReturnTicketTransferOrderMutation,
    // useGetDetailsFromTicketRewardedWorkOrderDetailTickets
  };
};