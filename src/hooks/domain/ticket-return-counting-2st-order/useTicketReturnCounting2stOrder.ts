
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    TicketReturnCounting2stOrderDetailPerformReturnCountingScreenReq,
    TicketReturnCounting2stOrderDetailUpdateReturnCountingScreenReq,
    TicketReturnCounting2stOrderDetailUpdateStatusReq
} from "@/src/hooks/domain/return-ticket-counting-screen/types";
import { TicketReturnCounting2stOrderRepo } from "./ticketReturnCounting2stOrderRepo";
import { TicketReturnCounting2ndOrderService } from "../ticket-return-counting-2nd-order/ticket-return-counting-2nd-order.service";
import { TicketReturnCounting2stOrderStatusReq, TicketReturnCounting2stOrderUpdateWorkflowRequestReq } from "./types";

const enum TicketReturnCounting2stOrderQueryKeys {
    getDetails = "getDetails",
    getReportDetails = "getReportDetails",
    update = "update",
    getByAgencyReport = "getByAgencyReport",
    getAllTicketReturnCounting2stOrder = 'getAllTicketReturnCounting2stOrder',
    getTicketReturnCounting2stById = 'getTicketReturnCounting2stById',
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
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getDetails],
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
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getDetails],
            });
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getReportDetails],
            });
        },
    });
};


// const useClearData = () => {
//     const client = useQueryClient();
//     return useMutation({
//         mutationFn: ({ ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId }: { ticketReturnCounting2stOrderDetailId: string, returnTicketCountingScreenId: string }) =>
//             TicketReturnCounting2stOrderRepo.clearData(ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId),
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

// const useGetByAgencyReport = (params?: { ticketPeriodId?: string, agencyId?: string }) => {
//     return useQuery({
//         queryKey: [ticketReturnCounting2stOrderQueryKeys.getByAgencyReport, params],
//         queryFn: () => TicketReturnCounting2stOrderRepo.getByAgencyReport(params),
//     });
// };

// const useExportExcel = (ids: string[]) => {
//     return useMutation({
//         mutationFn: ({ ids }: { ids: string[] }) =>
//             TicketReturnCounting2stOrderRepo.exportExcel(ids)
//     });
// };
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

export const useTicketReturnCounting2stOrder = () => ({
    useGetAllTicketReturnCounting2stOrder,
    useGetAllQuery,
    useGetByIdQuery,
    useUpdateWorkFlow,
    useUpdateStatus,
    // useGetReportDetails,
    // useGetByAgencyReport,
    // usePerform,
    // useUpdate,
    // usePatchUpdate,
    // useClearData,
    // useUpdateStatus,
    // useExportExcel
})