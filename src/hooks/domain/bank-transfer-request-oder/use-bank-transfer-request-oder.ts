import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BankTransferRequestOrderService } from './bank-transfer-request-oder.service';
import { BankTransferRequestOrderCreateReq, BankTransferRequestOrderUpdateReq, BankTransferRequestOrderUpdateWorkflowRequestReq, SearchParam } from './type';

const enum BankTransferRequestKey {
  allBankTransferRequest = 'getAllBankTransferRequest',
  bankTransferRequestById = 'getBankTransferRequestById',
}

const useBankTransferRequestByIdQuery = (id: string) => {
  return useQuery({
    queryKey: [BankTransferRequestKey.bankTransferRequestById, id],
    queryFn: () => BankTransferRequestOrderService.getById(id),
  });
};

const useGetAllBankTransferRequestQuery = (param: SearchParam) => {
  return useQuery({
    queryKey: [BankTransferRequestKey.allBankTransferRequest, param],
    queryFn: () => BankTransferRequestOrderService.getAll(param),
  });
};

const useUpdateWorkflowRequestMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, request }: { id: string, request: BankTransferRequestOrderUpdateWorkflowRequestReq }) => {
      try {
        const response = await BankTransferRequestOrderService.updateWorkflowRequest(id, request);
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
        queryKey: [BankTransferRequestKey.bankTransferRequestById, id],
      });
      client.invalidateQueries({
        queryKey: [BankTransferRequestKey.allBankTransferRequest],
      });
    },
  });
};

const useUpdateBankTransferRequestMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    // Mutation function: Updates the bank transfer request
    mutationFn: async ({ id, req }: { id: string, req: BankTransferRequestOrderUpdateReq }) => {
      try {
        const response = await BankTransferRequestOrderService.update(id, req);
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
        queryKey: [BankTransferRequestKey.bankTransferRequestById, id],
      });
      queryClient.invalidateQueries({
        queryKey: [BankTransferRequestKey.allBankTransferRequest],
      });
    },
    onError: (error: any) => {
      console.error("Failed to update bank transfer request:", error.message || error);
    },
  });
};

const useCreateBankTransferRequestMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (req: BankTransferRequestOrderCreateReq) => {
      try {
        const response = await BankTransferRequestOrderService.create(req);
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
        queryKey: [BankTransferRequestKey.allBankTransferRequest],
      });
    },
  });
};

export const useBankTransferRequest = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: BankTransferRequestKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useBankTransferRequestByIdQuery,
    useGetAllBankTransferRequestQuery,
    useUpdateWorkflowRequestMutation,
    useUpdateBankTransferRequestMutation,
    useCreateBankTransferRequestMutation,
  };
};