import { exitPrinterBuffer } from '../../../index';
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SummaryCashPaymentOrderInternalRepo } from "./summaryCashPaymentOrderInternalRepo";
import { CashPaymentOrderInternalCreateReq, SummaryCashPaymentOrderInternalCreateReq, SummaryCashPaymentOrderInternalPatchStatusReq, SummaryCashPaymentOrderInternalUpdateReq } from './types';

const enum SummaryCashPaymentInternalQueryKeys {
    getAllSummaryCashPaymentInternal = "getAllSummaryCashPaymentInternal",
    SummaryCashPaymentInternalById = "SummaryCashPaymentInternalById",
    exportToHtmlSummaryCashPaymentInternal = "exportToHtmlSummaryCashPaymentInternal",
    exportToPdfSummaryCashPaymentInternal = 'exportToPdfSummaryCashPaymentInternal',
    useSummaryCashPaymentInternalGetOrder = "useSummaryCashPaymentInternalGetOrder",
    useSummaryCashPaymentInternalGetOrders = "useSummaryCashPaymentInternalGetOrders"

}

const useGetAllSummaryCashPaymentOrderInternal = (params: {textSearch?: string,
            startDate?: string,
            endDate?: string,
            statusId?: string,
            isUsed?: boolean,
            hasCashCountingOrder?: boolean}) => {
    return useQuery({
        queryKey: [SummaryCashPaymentInternalQueryKeys.getAllSummaryCashPaymentInternal, params],
        queryFn: () => SummaryCashPaymentOrderInternalRepo.get(params),
    });
};


const useSummaryCashPaymentOrderInternalById = (id: string) => {
    return useQuery({
        queryKey: [SummaryCashPaymentInternalQueryKeys.SummaryCashPaymentInternalById, id],
        queryFn: () => SummaryCashPaymentOrderInternalRepo.getById(id),
    });
};

const useCreateSummaryCashPaymentOrderInternal = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ body }: { body: SummaryCashPaymentOrderInternalCreateReq }) =>
            SummaryCashPaymentOrderInternalRepo.add(body),
        onSuccess: (_, { }) => {
            client.invalidateQueries({
                queryKey: [SummaryCashPaymentInternalQueryKeys.getAllSummaryCashPaymentInternal],
            });
        },
    });
}

const useUpdateSummaryCashPaymentOrderInternal = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, req }: { id: string, req: SummaryCashPaymentOrderInternalUpdateReq }) =>
            SummaryCashPaymentOrderInternalRepo.update(id, req),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [SummaryCashPaymentInternalQueryKeys.SummaryCashPaymentInternalById, id],
            });
            client.invalidateQueries({
                queryKey: [SummaryCashPaymentInternalQueryKeys.getAllSummaryCashPaymentInternal],
            });
        },
    });
}
const useUpdateStatusSummaryCashPaymentOrderInternal = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ summaryCashPaymentOrderInternalId, req }: { summaryCashPaymentOrderInternalId: string, req: SummaryCashPaymentOrderInternalPatchStatusReq }) =>
            SummaryCashPaymentOrderInternalRepo.updateStatus(summaryCashPaymentOrderInternalId, req),
        onSuccess: (_, { summaryCashPaymentOrderInternalId }) => {
            client.invalidateQueries({
                queryKey: [SummaryCashPaymentInternalQueryKeys.SummaryCashPaymentInternalById, summaryCashPaymentOrderInternalId],
            });
            client.invalidateQueries({
                queryKey: [SummaryCashPaymentInternalQueryKeys.getAllSummaryCashPaymentInternal],
            });
        },
    });
}
const useDeleteSummaryCashPaymentOrderInternal = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id }: { id: string}) =>
            SummaryCashPaymentOrderInternalRepo.softDelete(id),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [SummaryCashPaymentInternalQueryKeys.SummaryCashPaymentInternalById, id],
            });
            client.invalidateQueries({
                queryKey: [SummaryCashPaymentInternalQueryKeys.getAllSummaryCashPaymentInternal],
            });
        },
    });
}
const useSummaryCashPaymentOrderInternalGetOrders = (id: string, enabled = true) => {
    return useQuery({
        queryKey: [SummaryCashPaymentInternalQueryKeys.useSummaryCashPaymentInternalGetOrders, id],
        queryFn: () => SummaryCashPaymentOrderInternalRepo.getOrders(id, {isUsed: true}),
        enabled: !!id && enabled, // Chỉ gọi API nếu id có giá trị và tabIndex === 1
    });
};
const useSummaryCashPaymentOrderInternalGetOrder = (summaryCashPaymentOrderInternalId: string, cashPaymentOrderInternalId: string) => {
    return useQuery({
        queryKey: [SummaryCashPaymentInternalQueryKeys.useSummaryCashPaymentInternalGetOrder, summaryCashPaymentOrderInternalId,cashPaymentOrderInternalId ],
        queryFn: () => SummaryCashPaymentOrderInternalRepo.getOrder(summaryCashPaymentOrderInternalId, cashPaymentOrderInternalId),
        enabled: !!summaryCashPaymentOrderInternalId && !!cashPaymentOrderInternalId, // Chỉ gọi API nếu id có giá trị và tabIndex === 1
    });
};
const useCreateSummaryCashPaymentOrderInternalOrder = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ summaryCashPaymentOrderInternalId,req }: { summaryCashPaymentOrderInternalId: string, req: CashPaymentOrderInternalCreateReq }) =>
            SummaryCashPaymentOrderInternalRepo.addOrder(summaryCashPaymentOrderInternalId, req),
        onSuccess: (_, { }) => {
            client.invalidateQueries({
                queryKey: [SummaryCashPaymentInternalQueryKeys.useSummaryCashPaymentInternalGetOrders],
            });
        },
    });
}

const useUpdateSummaryCashPaymentOrderInternalOrder = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ summaryCashPaymentOrderInternalId, cashPaymentOrderInternalId, req }: { summaryCashPaymentOrderInternalId: string, cashPaymentOrderInternalId: string, req: CashPaymentOrderInternalCreateReq }) =>
            SummaryCashPaymentOrderInternalRepo.updateOrder(summaryCashPaymentOrderInternalId, cashPaymentOrderInternalId, req),
        onSuccess: (_, { summaryCashPaymentOrderInternalId, cashPaymentOrderInternalId }) => {
            console.log('invalid');
            client.invalidateQueries({
                queryKey: [SummaryCashPaymentInternalQueryKeys.useSummaryCashPaymentInternalGetOrders],
            });
             client.invalidateQueries({
                queryKey: [SummaryCashPaymentInternalQueryKeys.useSummaryCashPaymentInternalGetOrder,summaryCashPaymentOrderInternalId, cashPaymentOrderInternalId  ],
            });
        },
    });
}
// const useExportCashTransferFundOrder = (cashTransferFundOrderId: string) => {
//     return useQuery({
//         enabled: false,
//         queryKey: [SummaryCashPaymentInternalQueryKeys.exportToPdf, cashTransferFundOrderId],
//         queryFn: async () => {
//             try {
//                 const response = await SummaryCashPaymentInternalRepo.exitPrinterBuffer(cashTransferFundOrderId)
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
export const useSummaryCashPaymentOrderInternal = () => {
    return {
        useGetAllSummaryCashPaymentOrderInternal,
        useSummaryCashPaymentOrderInternalById,
        useCreateSummaryCashPaymentOrderInternal,
        useUpdateSummaryCashPaymentOrderInternal,
        useUpdateStatusSummaryCashPaymentOrderInternal,
        useDeleteSummaryCashPaymentOrderInternal,
        useSummaryCashPaymentOrderInternalGetOrder,
        useSummaryCashPaymentOrderInternalGetOrders,
        useCreateSummaryCashPaymentOrderInternalOrder,
        useUpdateSummaryCashPaymentOrderInternalOrder
    }
}
