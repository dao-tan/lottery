import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ReturnCountingTicketResultRepo } from "./returnCountingTicketResultRepo";
import { ReturnTicketCountingResultApproveReq, ReturnTicketCountingResultCreateReq, ReturnTicketCountingResultUpdateReq } from "./types";

const enum TicketReturnCounting2stOrderQueryKeys {
    getAll = "getAllReturnCountingTicket",
    getById = "getByIdReturnCountingTicket",
    add = "addReturnCountingTicket",
    update = "updateReturnCountingTicket",
    delete = "deleteReturnCountingTicket",
    approve = "approveReturnCountingTicket",
    getDetails = "getDetailsReturnCountingTicket",
    exportFileExcel = "exportFileExcelReturnCountingTicket"
}

const useGetAllReturnCountingTicket = (params?: { textSearch?: string, startDate?: string, endDate?: string, statusId?: string, ticketPeriodId?: string, isUsed?: boolean }) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.getAll, params],
        queryFn: () => ReturnCountingTicketResultRepo.getAll(params),
    });
};

const useGetByIdReturnCountingTicket = (returnTicketCountedResultId: string) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.getById, returnTicketCountedResultId],
        queryFn: () => ReturnCountingTicketResultRepo.getById(returnTicketCountedResultId),
        enabled: !!returnTicketCountedResultId
    });
};

const useAddReturnCountingTicket = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ body }: { body: ReturnTicketCountingResultCreateReq }) =>
            ReturnCountingTicketResultRepo.add(body),
        onSuccess: (_) => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getById],
            });
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getDetails],
            });
        },
    });
};

const useUpdateReturnCountingTicket = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: ReturnTicketCountingResultUpdateReq }) =>
            ReturnCountingTicketResultRepo.update(id, body),
        onSuccess: (_) => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getById],
            });
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getDetails],
            });
        },
    });
};

const useDeleteReturnCountingTicket = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id }: { id: string }) => ReturnCountingTicketResultRepo.delete(id),
        onSuccess: () => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getAll],
            });
        },
    });
};

const useApproveReturnCountingTicket = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ body }: { body: ReturnTicketCountingResultApproveReq }) => {
            console.log(body.approvedDate);

            return ReturnCountingTicketResultRepo.approve(body)
        },
        onSuccess: (_) => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getById],
            });
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getDetails],
            });
        },
    });
};

const useGetDetailsReturnCountingTicket = (returnTicketCountedResultId: string, countingStartDate: string, countingEndDate: string, ticketPeriodId: string) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.getDetails, returnTicketCountedResultId, countingStartDate, countingEndDate, ticketPeriodId],
        queryFn: () => ReturnCountingTicketResultRepo.getDetails(returnTicketCountedResultId, countingStartDate, countingEndDate, ticketPeriodId),
        enabled: false
    });
};

const useExportFileExcelReturnCountingTicket = (id: string) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.exportFileExcel, id],
        queryFn: () => ReturnCountingTicketResultRepo.exportFileExcel(id),
    });
};
export const useReturnCountingTicket = () => ({
    useGetAllReturnCountingTicket,
    useGetByIdReturnCountingTicket,
    useAddReturnCountingTicket,
    useUpdateReturnCountingTicket,
    useDeleteReturnCountingTicket,
    useApproveReturnCountingTicket,
    useGetDetailsReturnCountingTicket,
    useExportFileExcelReturnCountingTicket

})