import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { RequestDestroyTicketOrderRepo } from './requestDestroyTicketOrderRepo';
import { RequestDestroyTicketOrderCreateReq, RequestDestroyTicketOrderStatusUpdateReq, RequestDestroyTicketOrderUpdateReq, RequestDestroyTicketOrderWorkflowUpdateReq } from './type';

const enum RequestDestroyTicketOrderKey {
  getAllRequestDestroyTicketOrder = 'getAllRequestDestroyTicketOrder',
  getRequestDestroyTicketOrderById = 'getRequestDestroyTicketOrderById',
  getDetailInformation  = 'getDetailInformation',

}

const useGetAllRequestDestroyTicketOrder = (filter: { textSearch?: string, statusId?: string, startDate?: string, endDate?: string, yearId?: string, isUsed: boolean }) => {
  return useQuery({
    queryKey: [RequestDestroyTicketOrderKey.getAllRequestDestroyTicketOrder, filter],
    queryFn: () => RequestDestroyTicketOrderRepo.getAll(filter),
  });
};

const useGetRequestDestroyTicketOrderById = (requestDestroyTicketOrderId: string) => {
  return useQuery({
    queryKey: [RequestDestroyTicketOrderKey.getRequestDestroyTicketOrderById, requestDestroyTicketOrderId],
    queryFn: () => RequestDestroyTicketOrderRepo.getById(requestDestroyTicketOrderId),
    enabled: !!requestDestroyTicketOrderId
  });
};
const useGetDetailInformation = (requestDestroyTicketOrderId: string, yearId: string) => {
  return useQuery({
    queryKey: [RequestDestroyTicketOrderKey.getDetailInformation, requestDestroyTicketOrderId, yearId],
    queryFn: () => RequestDestroyTicketOrderRepo.getDetails(requestDestroyTicketOrderId, yearId),
    enabled: !!yearId
  });
};
const useUpdateStatusRequestDestroyTicketOrder = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ requestDestroyTicketOrderId, req }: { req: RequestDestroyTicketOrderStatusUpdateReq, requestDestroyTicketOrderId: string }) =>
      RequestDestroyTicketOrderRepo.updateStatus( requestDestroyTicketOrderId, req),
    onSuccess: (_, { requestDestroyTicketOrderId }) => {
      client.invalidateQueries({
        queryKey: [RequestDestroyTicketOrderKey.getRequestDestroyTicketOrderById, requestDestroyTicketOrderId],
      });
    },
  });
}

const useUpdateRequestDestroyTicketOrder = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ requestDestroyTicketOrderId, req }: { req: RequestDestroyTicketOrderUpdateReq, requestDestroyTicketOrderId: string }) =>
      RequestDestroyTicketOrderRepo.update( requestDestroyTicketOrderId, req),

    onSuccess: (_, { requestDestroyTicketOrderId }) => {
      console.log("Invalidate query for ID:", requestDestroyTicketOrderId);

      client.invalidateQueries({
        queryKey: [RequestDestroyTicketOrderKey.getAllRequestDestroyTicketOrder],
      });

      client.invalidateQueries({
        queryKey: [RequestDestroyTicketOrderKey.getRequestDestroyTicketOrderById, requestDestroyTicketOrderId],
      });
    },
  });
};
const useCreateRequestDestroyTicketOrder = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ req }: { req: RequestDestroyTicketOrderCreateReq }) =>
      RequestDestroyTicketOrderRepo.create(req),

    onSuccess: (_, { }) => {
      client.invalidateQueries({
        queryKey: [RequestDestroyTicketOrderKey.getAllRequestDestroyTicketOrder],
      });
    },
  });
};
const useDeleteRequestDestroyTicketOrder = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ requestDestroyTicketOrderId }: { requestDestroyTicketOrderId: string }) =>
      RequestDestroyTicketOrderRepo.delete(requestDestroyTicketOrderId),
    onSuccess: (_, { requestDestroyTicketOrderId }) => {
      console.log("Invalidate query for ID:", requestDestroyTicketOrderId);
      client.invalidateQueries({
        queryKey: [RequestDestroyTicketOrderKey.getRequestDestroyTicketOrderById, requestDestroyTicketOrderId],
      });
      client.invalidateQueries({
        queryKey: [RequestDestroyTicketOrderKey.getAllRequestDestroyTicketOrder],
      });
    },
  });
};
const useUpdateWorkflowRequestMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ requestDestroyTicketOrderId, req }: {requestDestroyTicketOrderId: string, req: RequestDestroyTicketOrderWorkflowUpdateReq}) => {
      try {
        const response = await RequestDestroyTicketOrderRepo.updateWorkflow(requestDestroyTicketOrderId, req);
        return response;
      } catch (error:any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
    },
      onSuccess: (_, { requestDestroyTicketOrderId }) => {
        client.invalidateQueries({
        queryKey: [RequestDestroyTicketOrderKey.getRequestDestroyTicketOrderById, requestDestroyTicketOrderId],
      });
      client.invalidateQueries({
        queryKey: [RequestDestroyTicketOrderKey.getAllRequestDestroyTicketOrder],
      });
    },
  });
};
export const useRequestDestroyTicketOrder = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: RequestDestroyTicketOrderKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useGetAllRequestDestroyTicketOrder,
    useGetRequestDestroyTicketOrderById,
    useUpdateStatusRequestDestroyTicketOrder, useDeleteRequestDestroyTicketOrder, useUpdateRequestDestroyTicketOrder
    , useCreateRequestDestroyTicketOrder,
    useUpdateWorkflowRequestMutation,
    useGetDetailInformation
  };
};