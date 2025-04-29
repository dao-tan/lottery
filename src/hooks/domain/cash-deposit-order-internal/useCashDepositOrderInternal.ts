import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CashDepositOrderInternalRepo } from "./cashDepositOrderInternalRepo";
import { CashDepositOrderInternalCreateReq, CashDepositOrderInternalStatusUpdateReq, CashDepositOrderInternalUpdateReq } from "../summary-cash-deposit-order-internal/types";

const enum CashDepositOrderInternalQueryKey {
    getAllCashDepositOrderInternalQuery = "getAllCashDepositOrderInternalQuery",
    getCashDepositOrderInternalByIdQuery = "getCashDepositOrderInternalByIdQuery",
    update = "update",
}

const useGetAllCashDepositOrderInternalQuery = (params: {textSearch?: string,
    isUsed?: boolean,
    startDate?: string,
    endDate?: string,
    statusId?: string,
    incomeExpenditureIds?: string[]}) => {
    return useQuery({
        queryKey: [CashDepositOrderInternalQueryKey.getAllCashDepositOrderInternalQuery, params],
        queryFn: () => CashDepositOrderInternalRepo.getAll(params),
    });
};

const useCashDepositOrderInternalByIdQuery = (id: string) => {
    return useQuery({
        enabled: !!id,
        queryKey: [CashDepositOrderInternalQueryKey.getCashDepositOrderInternalByIdQuery, id],
        queryFn: () => CashDepositOrderInternalRepo.getById(id),
    });
};

const useCashDepositOrderInternalUpdateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: CashDepositOrderInternalUpdateReq }) =>
            CashDepositOrderInternalRepo.update(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashDepositOrderInternalQueryKey.getCashDepositOrderInternalByIdQuery, id],
            });
            client.invalidateQueries({
                queryKey: [CashDepositOrderInternalQueryKey.getAllCashDepositOrderInternalQuery],
            });
        },
    });
};

const useCashDepositOrderInternalCreateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async ({ body }: { body: CashDepositOrderInternalCreateReq }) => {
            try {
                const response = await CashDepositOrderInternalRepo.create(body);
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
                queryKey: [CashDepositOrderInternalQueryKey.getAllCashDepositOrderInternalQuery],
            });
        },
    });
};

const useDeleteCashDepositOrderInternal = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id }: { id: string }) =>
            CashDepositOrderInternalRepo.delete(id),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashDepositOrderInternalQueryKey.getCashDepositOrderInternalByIdQuery, id],
            });
            client.invalidateQueries({
                queryKey: [CashDepositOrderInternalQueryKey.getAllCashDepositOrderInternalQuery],
            });
        },
    });
};

const useCashDepositOrderInternalUpdateStatusMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: CashDepositOrderInternalStatusUpdateReq }) =>
            CashDepositOrderInternalRepo.updateStatus(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashDepositOrderInternalQueryKey.getCashDepositOrderInternalByIdQuery, id],
            });
            client.invalidateQueries({
                queryKey: [CashDepositOrderInternalQueryKey.getAllCashDepositOrderInternalQuery],
            });
        },
    });
};

const useExportHtmlForm = () => {
  return useMutation({
    mutationFn: async ({ ids }: { ids: string[] }) => {
      try {
        const response = await CashDepositOrderInternalRepo.exportHtmlForm(ids);
        return response;
      } catch (error: any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
    },
  });
};

export const useCashDepositOrderInternal = () => {
    const client = useQueryClient();
    const invalidateQuery = (queryKeys: CashDepositOrderInternalQueryKey[]) =>
        client.invalidateQueries({
            queryKey: queryKeys,
        });

    return {
        invalidateQuery,
        useGetAllCashDepositOrderInternalQuery,
        useCashDepositOrderInternalByIdQuery,
        useCashDepositOrderInternalUpdateMutation,
        useCashDepositOrderInternalCreateMutation,
        useDeleteCashDepositOrderInternal,
        useCashDepositOrderInternalUpdateStatusMutation,
        useExportHtmlForm
    };
};