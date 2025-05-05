import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CashPaymentOrderInternalRepo } from "./cash-payment-order-internal.service";
import { CashPaymentOrderInternalCreateReq, CashPaymentOrderInternalStatusUpdateReq, CashPaymentOrderInternalUpdateReq } from "./types";

const enum CashPaymentOrderInternalQueryKey {
    getAllCashPaymentOrderInternalQuery = "getAllCashPaymentOrderInternalQuery",
    getCashPaymentOrderInternalByIdQuery = "getCashPaymentOrderInternalByIdQuery",
    update = "update",
}

const useGetAllCashPaymentOrderInternalQuery = (params: {textSearch?: string,
    isUsed?: boolean,
    startDate?: string,
    endDate?: string,
    statusId?: string,
    incomeExpenditureIds?: string[]}) => {
    return useQuery({
        queryKey: [CashPaymentOrderInternalQueryKey.getAllCashPaymentOrderInternalQuery, params],
        queryFn: () => CashPaymentOrderInternalRepo.getAll(params),
    });
};

const useCashPaymentOrderInternalByIdQuery = (id: string) => {
    return useQuery({
        enabled: !!id,
        queryKey: [CashPaymentOrderInternalQueryKey.getCashPaymentOrderInternalByIdQuery, id],
        queryFn: () => CashPaymentOrderInternalRepo.getById(id),
    });
};

const useCashPaymentOrderInternalUpdateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: CashPaymentOrderInternalUpdateReq }) =>
            CashPaymentOrderInternalRepo.update(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashPaymentOrderInternalQueryKey.getCashPaymentOrderInternalByIdQuery, id],
            });
            client.invalidateQueries({
                queryKey: [CashPaymentOrderInternalQueryKey.getAllCashPaymentOrderInternalQuery],
            });
        },
    });
};

const useCashPaymentOrderInternalCreateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async ({ body }: { body: CashPaymentOrderInternalCreateReq }) => {
            try {
                const response = await CashPaymentOrderInternalRepo.create(body);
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
                queryKey: [CashPaymentOrderInternalQueryKey.getAllCashPaymentOrderInternalQuery],
            });
        },
    });
};

const useDeleteCashPaymentOrderInternal = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id }: { id: string }) =>
            CashPaymentOrderInternalRepo.delete(id),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashPaymentOrderInternalQueryKey.getCashPaymentOrderInternalByIdQuery, id],
            });
            client.invalidateQueries({
                queryKey: [CashPaymentOrderInternalQueryKey.getAllCashPaymentOrderInternalQuery],
            });
        },
    });
};

const useCashPaymentOrderInternalUpdateStatusMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: CashPaymentOrderInternalStatusUpdateReq }) =>
            CashPaymentOrderInternalRepo.updateStatus(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashPaymentOrderInternalQueryKey.getCashPaymentOrderInternalByIdQuery, id],
            });
            client.invalidateQueries({
                queryKey: [CashPaymentOrderInternalQueryKey.getAllCashPaymentOrderInternalQuery],
            });
        },
    });
};

const useExportHtmlForm = () => {
  return useMutation({
    mutationFn: async ({ ids }: { ids: string[] }) => {
      try {
        const response = await CashPaymentOrderInternalRepo.exportHtmlForm(ids);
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

export const useCashPaymentOrderInternal = () => {
    const client = useQueryClient();
    const invalidateQuery = (queryKeys: CashPaymentOrderInternalQueryKey[]) =>
        client.invalidateQueries({
            queryKey: queryKeys,
        });

    return {
        invalidateQuery,
        useGetAllCashPaymentOrderInternalQuery,
        useCashPaymentOrderInternalByIdQuery,
        useCashPaymentOrderInternalUpdateMutation,
        useCashPaymentOrderInternalCreateMutation,
        useDeleteCashPaymentOrderInternal,
        useCashPaymentOrderInternalUpdateStatusMutation,
        useExportHtmlForm
    };
};