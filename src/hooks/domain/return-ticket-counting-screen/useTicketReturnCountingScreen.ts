import {
    ReturnTicketCountingScreenRepo
} from "@/src/hooks/domain/return-ticket-counting-screen/returnTicketCountingScreenRepo";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    TicketReturnCounting2stOrderDetailPerformReturnCountingScreenReq,
    TicketReturnCounting2stOrderDetailUpdateReturnCountingScreenReq,
    TicketReturnCounting2stOrderDetailUpdateStatusReq
} from "@/src/hooks/domain/return-ticket-counting-screen/types";

const enum ReturnTicketCountingScreenQueryKeys {
    getDetails = "getDetails",
    getReportDetails = "getReportDetails",
    update = "update",
    getByAgencyReport = "getByAgencyReport",
    getByCurrentAgencyReport = "getByCurrentAgencyReport",
    getDetailedReportTallyingReturnedTickets = 'getDetailedReportTallyingReturnedTickets',
    exportExcel = 'exportExcel'
}


const useGetDetails = (params?: { codeNumber?: string, statusId?: string, exceptStatusId?: string, performerId?: string, receivedById?: string, isCompleted?: boolean, startDate?:string, endDate?:string }) => {
    console.log('params', params);

    return useQuery({
        queryKey: [ReturnTicketCountingScreenQueryKeys.getDetails, params],
        queryFn: () => ReturnTicketCountingScreenRepo.getDetails(params),
    });
};

const useGetReportDetails = (params?: { codeNumber?: string }) => {
    return useQuery({
        queryKey: [ReturnTicketCountingScreenQueryKeys.getReportDetails, params],
        queryFn: () => ReturnTicketCountingScreenRepo.getReportDetails(params),
    });
};
const useGetDetailedReportTallyingReturnedTickets = (params?: {codeNumber?: string,ticketPeriodId?: string, statusId?: string, performerId?: string}) => {
    return useQuery({
        queryKey: [ReturnTicketCountingScreenQueryKeys.getDetailedReportTallyingReturnedTickets, params],
        queryFn: () => ReturnTicketCountingScreenRepo.getDetailedReportTallyingReturnedTickets(params),
      // enabled: !!params.codeNumber
    });
};
const usePerform = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body }: { ticketReturnCounting2stOrderDetailId: string, returnTicketCountingScreenId: string, body: TicketReturnCounting2stOrderDetailPerformReturnCountingScreenReq }) =>
            ReturnTicketCountingScreenRepo.perform(ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body),
        onSuccess: (_) => {
            client.invalidateQueries({
                queryKey: [ReturnTicketCountingScreenQueryKeys.getDetails],
            });
            client.invalidateQueries({
                queryKey: [ReturnTicketCountingScreenQueryKeys.getReportDetails],
            });
        },
    });
};

const useUpdate = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body }: { ticketReturnCounting2stOrderDetailId: string, returnTicketCountingScreenId: string, body: TicketReturnCounting2stOrderDetailUpdateReturnCountingScreenReq }) =>
            ReturnTicketCountingScreenRepo.update(ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body),
        onSuccess: (_) => {
            client.invalidateQueries({
                queryKey: [ReturnTicketCountingScreenQueryKeys.getDetails],
            });
            client.invalidateQueries({
                queryKey: [ReturnTicketCountingScreenQueryKeys.getReportDetails],
            });
        },
    });
};

const usePatchUpdate = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body }: { ticketReturnCounting2stOrderDetailId: string, returnTicketCountingScreenId: string, body: TicketReturnCounting2stOrderDetailUpdateReturnCountingScreenReq }) =>
            ReturnTicketCountingScreenRepo.patchUpdate(ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body),
        onSuccess: (_) => {
            client.invalidateQueries({
                queryKey: [ReturnTicketCountingScreenQueryKeys.getDetails],
            });
            client.invalidateQueries({
                queryKey: [ReturnTicketCountingScreenQueryKeys.getReportDetails],
            });
        },
    });
};

const useUpdateStatus = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body }: { ticketReturnCounting2stOrderDetailId: string, returnTicketCountingScreenId: string, body: TicketReturnCounting2stOrderDetailUpdateStatusReq }) =>
            ReturnTicketCountingScreenRepo.updateStatus(ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body),
        onSuccess: (_) => {
            client.invalidateQueries({
                queryKey: [ReturnTicketCountingScreenQueryKeys.getDetails],
            });
            client.invalidateQueries({
                queryKey: [ReturnTicketCountingScreenQueryKeys.getReportDetails],
            });
        },
    });
};

const useClearData = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId }: { ticketReturnCounting2stOrderDetailId: string, returnTicketCountingScreenId: string }) =>
            ReturnTicketCountingScreenRepo.clearData(ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId),
        onSuccess: (_) => {
            client.invalidateQueries({
                queryKey: [ReturnTicketCountingScreenQueryKeys.getDetails],
            });
            client.invalidateQueries({
                queryKey: [ReturnTicketCountingScreenQueryKeys.getReportDetails],
            });
        },
    });
};

const useGetByAgencyReport = (params?: { ticketPeriodId?: string, agencyId?: string }) => {
    return useQuery({
        queryKey: [ReturnTicketCountingScreenQueryKeys.getByAgencyReport, params],
        queryFn: () => ReturnTicketCountingScreenRepo.getByAgencyReport(params),
    });
};

const useGetByCurrentAgencyReport = (params?: { ticketPeriodId?: string, agencyId?: string }) => {
    return useQuery({
        queryKey: [ReturnTicketCountingScreenQueryKeys.getByCurrentAgencyReport, params],
        queryFn: () => ReturnTicketCountingScreenRepo.getByCurrentAgencyReport(params),
        enabled: (!!params.ticketPeriodId) && (!!params.agencyId)
    });
};

const useExportExcel = (ids: string[], params?: { ticketPeriodId: string }) => {
    // return useMutation({
    //     mutationFn: ({ ids }: { ids: string[] }) =>
    //         ReturnTicketCountingScreenRepo.exportExcel(ids, params)
    // });
    return useQuery({
        queryKey: [ReturnTicketCountingScreenQueryKeys.exportExcel, params],
        queryFn: () =>  {
             try {
        const response = ReturnTicketCountingScreenRepo.exportExcel(ids, params)
          return response;
        } catch (error:any) {
          if (error.response?.data?.errors) {
            const errorMessage = error.response.data.errors[0].key;
            throw errorMessage;
          }
          throw new Error("An unexpected error occurred");
        }
          },
          enabled: false,
          retry: false, // Không retry nếu lỗi
      });
};


export const useTicketReturnCountingScreen = () => ({
    useGetDetails,
    useGetReportDetails,
    useGetByAgencyReport,
    usePerform,
    useUpdate,
    usePatchUpdate,
    useClearData,
    useUpdateStatus,
    useExportExcel,
    useGetByCurrentAgencyReport,
    useGetDetailedReportTallyingReturnedTickets
})