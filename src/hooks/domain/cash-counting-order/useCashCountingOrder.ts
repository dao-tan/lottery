import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CashCountingOrderRepo } from "./cashCountingOrderRepo";
import { CashCountingOrderCreateReq, CashCountingOrderDetailPerformReq, CashCountingOrderDetailReq, CashCountingOrderParam, CashCountingOrderReportParam, CashCountingOrderUpdateReq } from "./types";

const enum CashCountingOrderQueryKeys {
    getAllCashCountingOrder = "getAllCashTransferFundOrder",
    cashCountingOrderById = "cashTransferFundOrderById",
    exportToHtmlCashTransferFundOrder = "exportToHtmlCashTransferFundOrder",
    cashCountingOrderDetail = 'cashCountingOrderDetail',
    cashCountingOrderDetailByIdAgency = 'cashCountingOrderDetailByIdAgency',
    CashCountConfirmationReport = 'CashCountConfirmationReport',
}

const useGetAllCashCountingOrder = (param: CashCountingOrderParam) => {
    return useQuery({
        queryKey: [CashCountingOrderQueryKeys.getAllCashCountingOrder, param],
        queryFn: () => CashCountingOrderRepo.getAll(param),
    });
};


const useCashCountingOrderById = (id: string) => {
    return useQuery({
        queryKey: [CashCountingOrderQueryKeys.cashCountingOrderById, id],
        queryFn: () => CashCountingOrderRepo.getById(id),
        enabled: !!id
    });
};

const useCreateCashCountingOrder = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ body }: { body: CashCountingOrderCreateReq }) =>
            CashCountingOrderRepo.add(body),
        onSuccess: (_, { }) => {
            client.invalidateQueries({
                queryKey: [CashCountingOrderQueryKeys.getAllCashCountingOrder],
            });

        },
    });
}

const useUpdateCashCountingOrder = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: CashCountingOrderUpdateReq }) =>
            CashCountingOrderRepo.update(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashCountingOrderQueryKeys.cashCountingOrderById, id],
            });
            client.invalidateQueries({
                queryKey: [CashCountingOrderQueryKeys.cashCountingOrderDetail, id],
            });
            client.invalidateQueries({
                queryKey: [CashCountingOrderQueryKeys.getAllCashCountingOrder],
            });
        },
    });
}

const useUpdateDetailStatusCashCountingOrder = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ cashCountingOrderDetailId, req }: { cashCountingOrderDetailId: string, req: CashCountingOrderDetailPerformReq }) =>
            CashCountingOrderRepo.updateDetailStatus(cashCountingOrderDetailId, req),
        onSuccess: (_, { cashCountingOrderDetailId }) => {
            client.invalidateQueries({
                queryKey: [CashCountingOrderQueryKeys.cashCountingOrderDetailByIdAgency, cashCountingOrderDetailId],
            });
        },
    });
}
const useUpdatePerformCounting = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ cashCountingOrderDetailId, req }: { cashCountingOrderDetailId: string, req: CashCountingOrderDetailPerformReq }) =>
            CashCountingOrderRepo.performCounting(cashCountingOrderDetailId, req),
        onSuccess: (_, { cashCountingOrderDetailId }) => {
            client.invalidateQueries({
                queryKey: [CashCountingOrderQueryKeys.cashCountingOrderDetailByIdAgency, cashCountingOrderDetailId],
            });
        },
    });
}
const useUpdateCashCountingOrderDetail = () => {
    const client = useQueryClient();

    return useMutation({
        mutationFn: ({ cashCountingOrderDetailId, req }: { cashCountingOrderDetailId: string, req: CashCountingOrderDetailReq }) =>
            CashCountingOrderRepo.updateDetail(cashCountingOrderDetailId, req),

        onSuccess: (_, { cashCountingOrderDetailId }) => {
            console.log("Invalidate query for ID:", cashCountingOrderDetailId);

            client.invalidateQueries({
                queryKey: [CashCountingOrderQueryKeys.cashCountingOrderDetailByIdAgency, cashCountingOrderDetailId],
            });

            client.invalidateQueries({
                queryKey: [CashCountingOrderQueryKeys.CashCountConfirmationReport, cashCountingOrderDetailId],
            });
        },
    });
};
const useDeleteCashCountingOrderDetail = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn:  ({ cashCountingOrderDetailId }: { cashCountingOrderDetailId: string}) =>
          CashCountingOrderRepo.remove(cashCountingOrderDetailId),
        onSuccess: (_, { cashCountingOrderDetailId }) => {
            console.log("Invalidate query for ID:", cashCountingOrderDetailId);
            client.invalidateQueries({
                queryKey: [CashCountingOrderQueryKeys.cashCountingOrderDetail, cashCountingOrderDetailId],
            });
            client.invalidateQueries({
                queryKey: [CashCountingOrderQueryKeys.getAllCashCountingOrder, cashCountingOrderDetailId],
            });
        },
    });
};
const useCashCountingOrderDetail = (id: string, enabled = true) => {
    return useQuery({
        queryKey: [CashCountingOrderQueryKeys.cashCountingOrderDetail, id],
        queryFn: () => CashCountingOrderRepo.getDetail(id),
        enabled: !!id && enabled, // Chỉ gọi API nếu id có giá trị và tabIndex === 1
    });
};
const useCashCountingOrderDetailByIdAgency = (id: string) => {
    return useQuery({
        queryKey: [CashCountingOrderQueryKeys.cashCountingOrderDetailByIdAgency, id],
        queryFn: () => CashCountingOrderRepo.getDetailById(id),
        enabled: !!id,
    });
};
const useCashCountConfirmationReport = (params: CashCountingOrderReportParam) => {
    return useQuery({
        queryKey: [CashCountingOrderQueryKeys.CashCountConfirmationReport, params],
        queryFn: () => CashCountingOrderRepo.getCashCountConfirmationReport(params),
    });
};
export const useCashCountingOrder = () => {
    return {
        useGetAllCashCountingOrder,
        useCashCountingOrderById,
        useCreateCashCountingOrder,
        useUpdateCashCountingOrder,
        useCashCountingOrderDetail,
        useCashCountingOrderDetailByIdAgency,
        useUpdateDetailStatusCashCountingOrder,
        useUpdatePerformCounting,
        useUpdateCashCountingOrderDetail,
        useCashCountConfirmationReport,
        useDeleteCashCountingOrderDetail
    }
}
