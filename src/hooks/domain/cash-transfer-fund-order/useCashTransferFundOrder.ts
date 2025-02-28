import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CashTransferFundOrderRepo } from "./cashTransferFundOrderService";
import { CashDepositOrderCreateReq, CashDepositOrderStatusUpdateReq } from "../cash-deposit-order/types";
import { CashTransferFundOrderCreateReq, CashTransferFundOrderUpdateReq } from "./types";

const enum CashTransferFundOrderQueryKeys {
    getAllCashTransferFundOrder = "getAllCashTransferFundOrder",
    cashTransferFundOrderById = "cashTransferFundOrderById",
    exportToHtmlCashTransferFundOrder = "exportToHtmlCashTransferFundOrder",
    exportToPdf = 'exportToPdf'
}

const useGetAllCashTransferFundOrder = (params: {
    textSearch?: string;
    startDate?: string;
    endDate?: string;
    status?: string;
    zoneId?: string;
    recievedUserIds?: string[],
    isUsed?: boolean,
    hasCashCountingOrder?: boolean
}) => {
    return useQuery({
        queryKey: [CashTransferFundOrderQueryKeys.getAllCashTransferFundOrder, params],
        queryFn: () => CashTransferFundOrderRepo.get(params),
    });
};


const useCashTransferFundOrderById = (id: string) => {
    return useQuery({
        queryKey: [CashTransferFundOrderQueryKeys.cashTransferFundOrderById, id],
        queryFn: () => CashTransferFundOrderRepo.getById(id),
    });
};

const useCreateCashTransferFundOrder = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ body }: { body: CashTransferFundOrderCreateReq }) =>
            CashTransferFundOrderRepo.add(body),
        onSuccess: (_, { }) => {
            client.invalidateQueries({
                queryKey: [CashTransferFundOrderQueryKeys.getAllCashTransferFundOrder],
            });
        },
    });
}

const useUpdateCashTransferFundOrder = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: CashTransferFundOrderUpdateReq }) =>
            CashTransferFundOrderRepo.update(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashTransferFundOrderQueryKeys.cashTransferFundOrderById, id],
            });
            client.invalidateQueries({
                queryKey: [CashTransferFundOrderQueryKeys.getAllCashTransferFundOrder],
            });
        },
    });
}
const useAddDetailCashDepositOrder = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: CashDepositOrderCreateReq }) =>
            CashTransferFundOrderRepo.addDetail(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashTransferFundOrderQueryKeys.cashTransferFundOrderById, id],
            });
            client.invalidateQueries({
                queryKey: [CashTransferFundOrderQueryKeys.getAllCashTransferFundOrder],
            });
        },
    });
}
const useDeleteCashTransferFundOrder = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id }: { id: string }) =>
            CashTransferFundOrderRepo.delete(id),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashTransferFundOrderQueryKeys.cashTransferFundOrderById, id],
            });
            client.invalidateQueries({
                queryKey: [CashTransferFundOrderQueryKeys.getAllCashTransferFundOrder],
            });
        },
    });
}

// const useUpdateWorkflowRequestTicketReturnCounting1StOrderMutation = () => {
//     const client = useQueryClient();
//     return useMutation({
//         mutationFn: ({ id, body }: { id: string, body: TicketReturnCounting1stOrderUpdateWorkflowRequestReq }) =>
//             CashDepositOrderRepo.updateWorkflowRequest(id, body),
//         onSuccess: (_, { id }) => {
//             client.invalidateQueries({
//                 queryKey: [TicketReturnCounting1stOrderQueryKeys.getById, id],
//             });
//             client.invalidateQueries({
//                 queryKey: [TicketReturnCounting1stOrderQueryKeys.getAll],
//             });
//         },
//     });
// }


const useUpdateStatusCashTransferFundOrder = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: CashDepositOrderStatusUpdateReq }) =>
            CashTransferFundOrderRepo.updateStatus(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashTransferFundOrderQueryKeys.cashTransferFundOrderById, id],
            });
            client.invalidateQueries({
                queryKey: [CashTransferFundOrderQueryKeys.getAllCashTransferFundOrder],
            });
        },
    });
}

const useExportToPdfCashTransferFundOrder = (cashTransferFundOrderId: string) => {
    return useQuery({
        enabled: false,
        queryKey: [CashTransferFundOrderQueryKeys.exportToPdf, cashTransferFundOrderId],
        queryFn: async () => {
            try {
                const response = await CashTransferFundOrderRepo.exportToPdf(cashTransferFundOrderId)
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
export const useCashTransferFundOrder = () => {
    return {
        useGetAllCashTransferFundOrder,
        useCashTransferFundOrderById,
        useCreateCashTransferFundOrder,
        useUpdateCashTransferFundOrder,
        useDeleteCashTransferFundOrder,
        useUpdateStatusCashTransferFundOrder,
        useAddDetailCashDepositOrder,
        useExportToPdfCashTransferFundOrder
    }
}
