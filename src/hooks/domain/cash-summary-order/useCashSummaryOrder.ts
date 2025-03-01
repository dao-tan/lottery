import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CashSummaryOrderService } from "./cashSummaryOrderRepo";
import { CashFlowStatementReq, CashSummaryOrderParams } from "./types";

const enum CashSummaryOrderQueryKey {
    getLists = "getLists",
    getDetails = "getDetails",
    update = "update",
}

const useGetAllCashSummaryOrderQuery = (params?: CashSummaryOrderParams) => {
    return useQuery({
        queryKey: [CashSummaryOrderQueryKey.getLists, params],
        queryFn: () => CashSummaryOrderService.getAll(params),
    });
};

const useCashSummaryOrderByIdQuery = (id: string) => {
    return useQuery({
        enabled: !!id,
        queryKey: [CashSummaryOrderQueryKey.getDetails, id],
        queryFn: () => CashSummaryOrderService.getById(id),
    });
};

const useCashSummaryOrderUpdateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: CashFlowStatementReq }) => 
            CashSummaryOrderService.update(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashSummaryOrderQueryKey.getDetails, id],
            });
            client.invalidateQueries({
                queryKey: [CashSummaryOrderQueryKey.getLists],
            });
        },
    });
};

const useCashSummaryOrderCreateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async ({ body }: { body: CashFlowStatementReq }) => {
            try {
                const response = await CashSummaryOrderService.create(body);
                return response;
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    const errorMessage = error.response.data.errors[0].key;
                    throw errorMessage;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        onError: (error: any) => {

        },
        onSuccess: () => {
            client.invalidateQueries({
                queryKey: [CashSummaryOrderQueryKey.getLists],
            });
        } ,
    });
};

const useDeleteCashSummaryOrder = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id }: { id: string}) =>
            CashSummaryOrderService.delete(id),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashSummaryOrderQueryKey.getDetails, id],
            });
            client.invalidateQueries({
                queryKey: [CashSummaryOrderQueryKey.getLists],
            });
        },
    });
}

export const useCashSummaryOrder = () => {
    const client = useQueryClient();
    const invalidateQuery = (queryKeys: CashSummaryOrderQueryKey[]) =>
      client.invalidateQueries({
        queryKey: queryKeys,
      });
  
    return {
      invalidateQuery,
      useGetAllCashSummaryOrderQuery,
      useCashSummaryOrderByIdQuery,
      useCashSummaryOrderUpdateMutation,
      useCashSummaryOrderCreateMutation,
      useDeleteCashSummaryOrder
    };
};