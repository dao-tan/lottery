import { exitPrinterBuffer } from '../../../index';
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SummaryCashDepositOrderInternalRepo } from "./summaryCashDepositOrderInternalRepo";
import { CashDepositOrderInternalCreateReq, SummaryCashDepositOrderInternalCreateReq, SummaryCashDepositOrderInternalPatchStatusReq, SummaryCashDepositOrderInternalUpdateReq } from "./types";

const enum CashDepositOrderInternalQueryKeys {
    getAllCashDepositOrderInternal = "getAllCashDepositOrderInternal",
    CashDepositOrderInternalById = "CashDepositOrderInternalById",
    exportToHtmlCashDepositOrderInternal = "exportToHtmlCashDepositOrderInternal",
    exportToPdfCashDepositOrderInternal = 'exportToPdfCashDepositOrderInternal',
    useCashDepositOrderInternalGetOrder = "useCashDepositOrderInternalGetOrder",
    useCashDepositOrderInternalGetOrders = "useCashDepositOrderInternalGetOrders"

}

const useGetAllCashDepositOrderInternal = (params: {textSearch?: string,
            startDate?: string,
            endDate?: string,
            statusId?: string,
            isUsed?: boolean,
            hasCashCountingOrder?: boolean}) => {
    return useQuery({
        queryKey: [CashDepositOrderInternalQueryKeys.getAllCashDepositOrderInternal, params],
        queryFn: () => SummaryCashDepositOrderInternalRepo.get(params),
    });
};


const useCashDepositOrderInternalById = (id: string) => {
    return useQuery({
        queryKey: [CashDepositOrderInternalQueryKeys.CashDepositOrderInternalById, id],
        queryFn: () => SummaryCashDepositOrderInternalRepo.getById(id),
    });
};

const useCreateCashDepositOrderInternal = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ body }: { body: SummaryCashDepositOrderInternalCreateReq }) =>
            SummaryCashDepositOrderInternalRepo.add(body),
        onSuccess: (_, { }) => {
            client.invalidateQueries({
                queryKey: [CashDepositOrderInternalQueryKeys.getAllCashDepositOrderInternal],
            });
        },
    });
}

const useUpdateCashDepositOrderInternal = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, req }: { id: string, req: SummaryCashDepositOrderInternalUpdateReq }) =>
            SummaryCashDepositOrderInternalRepo.update(id, req),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashDepositOrderInternalQueryKeys.CashDepositOrderInternalById, id],
            });
            client.invalidateQueries({
                queryKey: [CashDepositOrderInternalQueryKeys.getAllCashDepositOrderInternal],
            });
        },
    });
}
const useUpdateStatusCashDepositOrderInternal = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ summaryCashDepositOrderInternalId, req }: { summaryCashDepositOrderInternalId: string, req: SummaryCashDepositOrderInternalPatchStatusReq}) =>
            SummaryCashDepositOrderInternalRepo.updateStatus(summaryCashDepositOrderInternalId, req),
        onSuccess: (_, { summaryCashDepositOrderInternalId }) => {
            client.invalidateQueries({
                queryKey: [CashDepositOrderInternalQueryKeys.CashDepositOrderInternalById, summaryCashDepositOrderInternalId],
            });
            client.invalidateQueries({
                queryKey: [CashDepositOrderInternalQueryKeys.getAllCashDepositOrderInternal],
            });
        },
    });
}
const useDeleteCashDepositOrderInternal = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id }: { id: string}) =>
            SummaryCashDepositOrderInternalRepo.softDelete(id),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashDepositOrderInternalQueryKeys.CashDepositOrderInternalById, id],
            });
            client.invalidateQueries({
                queryKey: [CashDepositOrderInternalQueryKeys.getAllCashDepositOrderInternal],
            });
        },
    });
}
const useCashDepositOrderInternalGetOrders = (id: string, enabled = true) => {
    return useQuery({
        queryKey: [CashDepositOrderInternalQueryKeys.useCashDepositOrderInternalGetOrders, id],
        queryFn: () => SummaryCashDepositOrderInternalRepo.getOrders(id, {isUsed: true}),
        enabled: !!id && enabled, // Chỉ gọi API nếu id có giá trị và tabIndex === 1
    });
};
const useCashDepositOrderInternalGetOrder = (summaryCashDepositOrderInternalId: string, cashDepositOrderInternalId: string) => {
    return useQuery({
        queryKey: [CashDepositOrderInternalQueryKeys.useCashDepositOrderInternalGetOrder, summaryCashDepositOrderInternalId,cashDepositOrderInternalId ],
        queryFn: () => SummaryCashDepositOrderInternalRepo.getOrder(summaryCashDepositOrderInternalId, cashDepositOrderInternalId),
        enabled: !!summaryCashDepositOrderInternalId && !!cashDepositOrderInternalId, // Chỉ gọi API nếu id có giá trị và tabIndex === 1
    });
};
const useCreateCashDepositOrderInternalOrder = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ summaryCashDepositOrderInternalId,req }: { summaryCashDepositOrderInternalId: string, req: CashDepositOrderInternalCreateReq }) =>
            SummaryCashDepositOrderInternalRepo.addOrder(summaryCashDepositOrderInternalId, req),
        onSuccess: (_, { }) => {
            client.invalidateQueries({
                queryKey: [CashDepositOrderInternalQueryKeys.useCashDepositOrderInternalGetOrders],
            });
        },
    });
}

const useUpdateCashDepositOrderInternalOrder = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ summaryCashDepositOrderInternalId, cashDepositOrderInternalId, req }: { summaryCashDepositOrderInternalId: string, cashDepositOrderInternalId: string, req: CashDepositOrderInternalCreateReq }) =>
            SummaryCashDepositOrderInternalRepo.updateOrder(summaryCashDepositOrderInternalId, cashDepositOrderInternalId, req),
        onSuccess: (_, { summaryCashDepositOrderInternalId, cashDepositOrderInternalId }) => {
            console.log('invalid');
            client.invalidateQueries({
                queryKey: [CashDepositOrderInternalQueryKeys.useCashDepositOrderInternalGetOrders],
            });
             client.invalidateQueries({
                queryKey: [CashDepositOrderInternalQueryKeys.useCashDepositOrderInternalGetOrder,summaryCashDepositOrderInternalId, cashDepositOrderInternalId  ],
            });
        },
    });
}
// const useExportCashTransferFundOrder = (cashTransferFundOrderId: string) => {
//     return useQuery({
//         enabled: false,
//         queryKey: [CashDepositOrderInternalQueryKeys.exportToPdf, cashTransferFundOrderId],
//         queryFn: async () => {
//             try {
//                 const response = await SummaryCashDepositOrderInternalRepo.exitPrinterBuffer(cashTransferFundOrderId)
//                 return response;
//             } catch (error: any) {
//                 if (error.response?.data?.errors) {
//                     const errorMessage = error.response.data.errors[0].key;
//                     throw errorMessage;
//                 }
//                 throw new Error("An unexpected error occurred");
//             }
//         },
//     });
// };
export const useCashDepositOrderInternal = () => {
    return {
        useGetAllCashDepositOrderInternal,
        useCashDepositOrderInternalById,
        useCreateCashDepositOrderInternal,
        useUpdateCashDepositOrderInternal,
        useUpdateStatusCashDepositOrderInternal,
        useDeleteCashDepositOrderInternal,
        useCashDepositOrderInternalGetOrder,
        useCashDepositOrderInternalGetOrders,
        useCreateCashDepositOrderInternalOrder,
        useUpdateCashDepositOrderInternalOrder
    }
}
