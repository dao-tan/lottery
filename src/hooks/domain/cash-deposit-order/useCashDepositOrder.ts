import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import { CashDepositOrderRepo } from "./cashDepositOrderRepo";
import { CashDepositOrderCreateReq, CashDepositOrderParams, CashDepositOrderStatusUpdateReq, CashDepositOrderUpdateReq } from "./types";

const enum CashDepositOrderQueryKeys {
    getAllCashDepositOrder = "getAllCashDepositOrder",
    cashDepositOrderById = "cashDepositOrderById",
    getByIdAgency = "getByIdAgency",
    exportToHtmlCashDepositOrder = "exportToHtmlCashDepositOrder",
}

const useGetAllCashDepositOrder = (params?: CashDepositOrderParams) => {
    return useQuery({
        queryKey: [CashDepositOrderQueryKeys.getAllCashDepositOrder, params],
        queryFn: () => CashDepositOrderRepo.getAll(params),
    });
};


const useCashDepositOrderById = (id: string) => {
    return useQuery({
        queryKey: [CashDepositOrderQueryKeys.cashDepositOrderById, id],
        queryFn: () => CashDepositOrderRepo.getById(id),
    });
};

const useCreateCashDepositOrder = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ body }: { body: CashDepositOrderCreateReq }) =>
            CashDepositOrderRepo.create(body),
        onSuccess: (_, {  }) => {
            client.invalidateQueries({
                queryKey: [CashDepositOrderQueryKeys.getAllCashDepositOrder],
            });
        },
    });
}

const useUpdateCashDepositOrder = () => {
        const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: CashDepositOrderUpdateReq }) =>
            CashDepositOrderRepo.update(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashDepositOrderQueryKeys.cashDepositOrderById, id],
            });
            client.invalidateQueries({
                queryKey: [CashDepositOrderQueryKeys.getAllCashDepositOrder],
            });
        },
    });
}

const useDeleteCashDepositOrder = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id }: { id: string}) =>
            CashDepositOrderRepo.delete(id),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashDepositOrderQueryKeys.cashDepositOrderById, id],
            });
            client.invalidateQueries({
                queryKey: [CashDepositOrderQueryKeys.getAllCashDepositOrder],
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


const useUpdateStatusCashDepositOrder = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: CashDepositOrderStatusUpdateReq }) =>
            CashDepositOrderRepo.updateStatus(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [CashDepositOrderQueryKeys.cashDepositOrderById, id],
            });
            client.invalidateQueries({
                queryKey: [CashDepositOrderQueryKeys.getAllCashDepositOrder],
            });
        },
    });
}
const useGetByIdAgency = (id: string) => {
    return useQuery({
        queryKey: [CashDepositOrderQueryKeys.getByIdAgency, id],
        queryFn: () => CashDepositOrderRepo.getByIdAgency(id),
    });
};
// báo cáo nhanh vé trả lại thu hồi tại các khu vực
const useExportReportToHtmlCashDepositOrder = (ids:  string[]) => {
    return useQuery({
        queryKey: [CashDepositOrderQueryKeys.exportToHtmlCashDepositOrder, ids],
        queryFn:  () => {
            try {
            const response =   CashDepositOrderRepo.exportToHtml(ids)
            return response;
            } catch (error:any) {
            if (error.response?.data?.errors) {
                const errorMessage = error.response.data.errors[0].key;
                throw errorMessage;
            }
            throw new Error("An unexpected error occurred");
            }
        },
    });
};
export const useCashDepositOrder = () => {
    return {
         useGetAllCashDepositOrder,
        useCashDepositOrderById,
       useCreateCashDepositOrder,
        useUpdateCashDepositOrder,
         useDeleteCashDepositOrder,
        useUpdateStatusCashDepositOrder,
        useGetByIdAgency,
         useExportReportToHtmlCashDepositOrder
    }
}
