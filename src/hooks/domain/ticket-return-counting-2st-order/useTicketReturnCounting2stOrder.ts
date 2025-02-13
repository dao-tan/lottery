import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {TicketReturnCounting2stOrderRepo} from "./ticketReturnCounting2stOrderRepo";
import {
    ReturnOrderReportParams,
    TicketReturnCounting2stOrderReq,
    TicketReturnCounting2stOrderStatusReq,
    TicketReturnCounting2stOrderUpdateWorkflowRequestReq
} from "./types";

const enum TicketReturnCounting2stOrderQueryKeys {
    getDetails = "getDetails",
    getReportDetails = "getReportDetails",
    update = "update",
    getByAgencyReport = "getByAgencyReport",
    getAllTicketReturnCounting2stOrder = 'getAllTicketReturnCounting2stOrder',
    getTicketReturnCounting2stById = 'getTicketReturnCounting2stById',
    getNonConsumedResultReport= 'getNonConsumedResultReport',
    getNonConsumedResultByTicketPeriodReport= 'getNonConsumedResultByTicketPeriodReport'
}


const useGetAllTicketReturnCounting2stOrder = (params?: {
    codeNumber?: string, status?: string, ticketPeriodId?: string,
    hasTransferOrder?: boolean, startDate?: string, endDate?: string, exceptTransferOrderId?: string
}) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.getDetails, params],
        queryFn: () => TicketReturnCounting2stOrderRepo.getDetail(params),
    });
};
const useGetNonConsumedResultReport = (params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.getNonConsumedResultReport, params],
        queryFn: () => TicketReturnCounting2stOrderRepo.getNonConsumedResultReport(params),
    });
};

const useGetNonConsumedResultByTicketPeriodReport = (params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.getNonConsumedResultByTicketPeriodReport, params],
        queryFn: () => TicketReturnCounting2stOrderRepo.getNonConsumedResultByTicketPeriodReport(params),
    });
};

// const useGetReportDetails = (params?: { codeNumber?: string }) => {
//     return useQuery({
//         queryKey: [ticketReturnCounting2stOrderQueryKeys.getReportDetails, params],
//         queryFn: () => TicketReturnCounting2stOrderRepo.getReportDetails(params),
//     });
// };

// const usePerform = () => {
//     const client = useQueryClient();
//     return useMutation({
//         mutationFn: ({ ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body }: { ticketReturnCounting2stOrderDetailId: string, returnTicketCountingScreenId: string, body: TicketReturnCounting2stOrderDetailPerformReturnCountingScreenReq }) =>
//             TicketReturnCounting2stOrderRepo.perform(ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body),
//         onSuccess: (_) => {
//             client.invalidateQueries({
//                 queryKey: [ticketReturnCounting2stOrderQueryKeys.getDetails],
//             });
//             client.invalidateQueries({
//                 queryKey: [ticketReturnCounting2stOrderQueryKeys.getReportDetails],
//             });
//         },
//     });
// };

// const useUpdate = () => {
//     const client = useQueryClient();
//     return useMutation({
//         mutationFn: ({ ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body }: { ticketReturnCounting2stOrderDetailId: string, returnTicketCountingScreenId: string, body: TicketReturnCounting2stOrderDetailUpdateReturnCountingScreenReq }) =>
//             TicketReturnCounting2stOrderRepo.update(ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body),
//         onSuccess: (_) => {
//             client.invalidateQueries({
//                 queryKey: [ticketReturnCounting2stOrderQueryKeys.getDetails],
//             });
//             client.invalidateQueries({
//                 queryKey: [ticketReturnCounting2stOrderQueryKeys.getReportDetails],
//             });
//         },
//     });
// };

// const usePatchUpdate = () => {
//     const client = useQueryClient();
//     return useMutation({
//         mutationFn: ({ ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body }: { ticketReturnCounting2stOrderDetailId: string, returnTicketCountingScreenId: string, body: TicketReturnCounting2stOrderDetailUpdateReturnCountingScreenReq }) =>
//             TicketReturnCounting2stOrderRepo.patchUpdate(ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body),
//         onSuccess: (_) => {
//             client.invalidateQueries({
//                 queryKey: [ticketReturnCounting2stOrderQueryKeys.getDetails],
//             });
//             client.invalidateQueries({
//                 queryKey: [ticketReturnCounting2stOrderQueryKeys.getReportDetails],
//             });
//         },
//     });
// };

const useUpdateStatus = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ ticketReturnCounting2stOrderDetailId, body }: { ticketReturnCounting2stOrderDetailId: string, body: TicketReturnCounting2stOrderStatusReq }) =>
            TicketReturnCounting2stOrderRepo.updateStatus(body, ticketReturnCounting2stOrderDetailId),
        onSuccess: (_) => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getTicketReturnCounting2stById],
                exact: false
            });
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getReportDetails],
            });
        },
    });
};
const useUpdateWorkFlow = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ ticketReturnCounting2stOrderDetailId, body }: { ticketReturnCounting2stOrderDetailId: string, body: TicketReturnCounting2stOrderUpdateWorkflowRequestReq }) =>
            TicketReturnCounting2stOrderRepo.updateWorkflowRequest(ticketReturnCounting2stOrderDetailId, body),
        onSuccess: (_) => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getTicketReturnCounting2stById],
                exact: false
            });
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getReportDetails],
            });
        },
    });
};
const useDelete = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ ticketReturnCounting2stOrderDetailId }: { ticketReturnCounting2stOrderDetailId: string }) =>
            TicketReturnCounting2stOrderRepo.updateIsUseFalse(ticketReturnCounting2stOrderDetailId),
        onSuccess: (_) => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getAllTicketReturnCounting2stOrder],
                exact: false
            });
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getReportDetails],
            });
        },
    });
};

const useGetReportDetailQuery = (params?: ReturnOrderReportParams) => {
  return useQuery({
    queryKey: [TicketReturnCounting2stOrderQueryKeys.getReportDetails, params],
      queryFn: () => TicketReturnCounting2stOrderRepo.getReportDetail(params),
  });
};

const useGetAllQuery = (params) => {

    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.getAllTicketReturnCounting2stOrder, params],
        queryFn: () => TicketReturnCounting2stOrderRepo.get(params),
    });
}

const useGetByIdQuery = (id: string) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.getTicketReturnCounting2stById, id],
        queryFn: () => TicketReturnCounting2stOrderRepo.getById(id),
    });
}
const useCreateTicketReturnCounting2StOrderMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ body }: { body: TicketReturnCounting2stOrderReq }) =>
            TicketReturnCounting2stOrderRepo.add(body),
        onSuccess: (_, {  }) => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getAllTicketReturnCounting2stOrder],
            });
        },
    });
}
const useUpdateTicketReturnCounting2StOrderMutation = () => {
        const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: TicketReturnCounting2stOrderReq }) =>
            TicketReturnCounting2stOrderRepo.update(body, id),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getTicketReturnCounting2stById, id],
            });
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getAllTicketReturnCounting2stOrder],
            });
        },
    });
}

export const useTicketReturnCounting2stOrder = () => ({
    useGetAllTicketReturnCounting2stOrder,
    useGetAllQuery,
    useGetByIdQuery,
    useUpdateWorkFlow,
    useUpdateStatus,
    useGetReportDetailQuery,
    useGetNonConsumedResultReport,
    useGetNonConsumedResultByTicketPeriodReport,
    useDelete,
    useCreateTicketReturnCounting2StOrderMutation,
    useUpdateTicketReturnCounting2StOrderMutation,

    // useGetReportDetails,
    // useGetByAgencyReport,
    // usePerform,
    // useUpdate,
    // usePatchUpdate,
    // useClearData,
    // useUpdateStatus,
    // useExportExcel
})