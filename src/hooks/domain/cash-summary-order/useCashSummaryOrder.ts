import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CashFlowStatementRepo } from "./cashSummaryOrderRepo";
import { CashFlowStatementReq, CashFlowStatementWorkflowUpdateReq, CashSummaryOrderParams } from "./types";

const enum CashSummaryOrderQueryKey {
    getAllCashSummaryOrderQuery = "getAllCashSummaryOrderQuery",
    getCashSummaryOrderByIdQuery = "getCashSummaryOrderByIdQuery",
    update = "update",
    getAgencyCashSummaryOrderQuery = "getAgencyCashSummaryOrderQuery",
    getInternalCashSummaryOrderQuery = "getInternalCashSummaryOrderQuery"
}

const useGetAllCashSummaryOrderQuery = (params?: CashSummaryOrderParams) => {
    return useQuery({
        queryKey: [CashSummaryOrderQueryKey.getAllCashSummaryOrderQuery, params],
        queryFn: () => CashFlowStatementRepo.getAll(params),
    });
};

const useCashSummaryOrderByIdQuery = (id: string) => {
    return useQuery({
        enabled: !!id,
        queryKey: [CashSummaryOrderQueryKey.getCashSummaryOrderByIdQuery, id],
        queryFn: () => CashFlowStatementRepo.getById(id),
    });
};
const useGetAgencyCashSummaryOrderQuery = (id: string, startDate: string, endDate: string) => {
    return useQuery({
        enabled: false,//ko tu dong goi
        queryKey: [CashSummaryOrderQueryKey.getAgencyCashSummaryOrderQuery, id, startDate, endDate],
        queryFn: () => CashFlowStatementRepo.getAgencyData(id, startDate, endDate),
    });
};
const useInternalCashSummaryOrderQuery = (id: string, startDate: string, endDate: string) => {
    return useQuery({
        enabled: false,//ko tu dong goi
        queryKey: [CashSummaryOrderQueryKey.getInternalCashSummaryOrderQuery, id, startDate, endDate],
        queryFn: () => CashFlowStatementRepo.getInternalData(id, startDate, endDate),
    });
};

const useCashSummaryOrderUpdateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: CashFlowStatementReq }) =>
            CashFlowStatementRepo.update(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashSummaryOrderQueryKey.getCashSummaryOrderByIdQuery, id],
            });
            client.invalidateQueries({
                queryKey: [CashSummaryOrderQueryKey.getAllCashSummaryOrderQuery],
            });
            client.invalidateQueries({
                queryKey: [CashSummaryOrderQueryKey.getAgencyCashSummaryOrderQuery, id],
            });
              client.invalidateQueries({
                queryKey: [CashSummaryOrderQueryKey.getInternalCashSummaryOrderQuery, id],
            });
        },
    });
};

const useCashSummaryOrderCreateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async ({ body }: { body: CashFlowStatementReq }) => {
            try {
                const response = await CashFlowStatementRepo.create(body);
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
                queryKey: [CashSummaryOrderQueryKey.getAllCashSummaryOrderQuery],
            });
        },
    });
};

const useDeleteCashSummaryOrder = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id }: { id: string }) =>
            CashFlowStatementRepo.delete(id),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashSummaryOrderQueryKey.getCashSummaryOrderByIdQuery, id],
            });
            client.invalidateQueries({
                queryKey: [CashSummaryOrderQueryKey.getAllCashSummaryOrderQuery],
            });
        },
    });
}
const useUpdateWorkflowRequestMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, req }: {id: string, req: CashFlowStatementWorkflowUpdateReq}) => {
      try {
        const response = await CashFlowStatementRepo.updateWorkflowRequest(id, req);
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
        queryKey: [CashSummaryOrderQueryKey.getCashSummaryOrderByIdQuery, id],
      });
      client.invalidateQueries({
        queryKey: [CashSummaryOrderQueryKey.getAllCashSummaryOrderQuery],
      });
    },
  });
};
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
        useDeleteCashSummaryOrder,
        useGetAgencyCashSummaryOrderQuery,
        useInternalCashSummaryOrderQuery,
        useUpdateWorkflowRequestMutation
    };
};