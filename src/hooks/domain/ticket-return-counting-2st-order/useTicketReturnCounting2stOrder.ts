
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {
    TicketReturnCounting2stOrderDetailPerformReturnCountingScreenReq,
    TicketReturnCounting2stOrderDetailUpdateReturnCountingScreenReq,
    TicketReturnCounting2stOrderDetailUpdateStatusReq
} from "@/src/hooks/domain/return-ticket-counting-screen/types";
import { TicketReturnCounting2stOrderRepo } from "./ticketReturnCounting2stOrderRepo";

const enum ticketReturnCounting2stOrderQueryKeys {
    getDetails = "getDetails",
    getReportDetails = "getReportDetails",
    update = "update",
    getByAgencyReport = "getByAgencyReport"
}


const useGetAllTicketReturnCounting2stOrder = (params?: {
        codeNumber?: string, status?: string, ticketPeriodId?: string,
        hasTransferOrder?: boolean, startDate?: string, endDate?: string, exceptTransferOrderId?:string
    }) => {
    return useQuery({
        queryKey: [ticketReturnCounting2stOrderQueryKeys.getDetails, params],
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

// const useUpdateStatus = () => {
//     const client = useQueryClient();
//     return useMutation({
//         mutationFn: ({ ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body }: { ticketReturnCounting2stOrderDetailId: string, returnTicketCountingScreenId: string, body: TicketReturnCounting2stOrderDetailUpdateStatusReq }) =>
//             TicketReturnCounting2stOrderRepo.updateStatus(ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body),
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


export const useTicketReturnCounting2stOrder = () => ({
   useGetAllTicketReturnCounting2stOrder,
    // useGetReportDetails,
    // useGetByAgencyReport,
    // usePerform,
    // useUpdate,
    // usePatchUpdate,
    // useClearData,
    // useUpdateStatus,
    // useExportExcel
})