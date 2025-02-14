import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {
    TicketReturnCounting1stOrderRepo
} from "@/src/hooks/domain/ticket-return-counting-1st-order/ticketReturnCounting1stOrderRepo";
import {
    TicketReturnCounting1stOrderCreateReq,
    TicketReturnCounting1stOrderUpdateReq,
    TicketReturnCounting1stOrderUpdateWorkflowRequestReq
} from "@/src/hooks/domain/ticket-return-counting-1st-order/types";

const enum TicketReturnCounting1stOrderQueryKeys {
    getAll = "getAll",
    getById = "getById",
    getDetailByZone = "getDetailByZone",
    getByIdOrQuantity = "getByIdOrQuantity",
    getReportByZone = "getReportByZone",
    exportReportExcelTicketReturnCounting1StOrder = "exportReportExcelTicketReturnCounting1StOrder",
}

const useGetAllTicketReturnCounting1StOrderQuery = (params?: {
        textSearch?: string;
        startDate?: string;
        endDate?: string;
        statusId?: string;
        zoneId?: string;
        ticketPeriodId?: string;
        agencyId?: string;
        hasTicketReturnCounting2ndOrderDetail?: boolean;
    }) => {
    return useQuery({
        queryKey: [TicketReturnCounting1stOrderQueryKeys.getAll, params],
        queryFn: () => TicketReturnCounting1stOrderRepo.getAll(params),
    });
};


const useGetByIdTicketReturnCounting1StOrderQuery = (id: string) => {
    return useQuery({
        queryKey: [TicketReturnCounting1stOrderQueryKeys.getById, id],
        queryFn: () => TicketReturnCounting1stOrderRepo.getById(id),
    });
};

const useCreateTicketReturnCounting1StOrderMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ body }: { body: TicketReturnCounting1stOrderCreateReq }) =>
            TicketReturnCounting1stOrderRepo.create(body),
        onSuccess: (_, {  }) => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting1stOrderQueryKeys.getAll],
            });
        },
    });
}

const useUpdateTicketReturnCounting1StOrderMutation = () => {
        const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: TicketReturnCounting1stOrderUpdateReq }) =>
            TicketReturnCounting1stOrderRepo.update(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting1stOrderQueryKeys.getById, id],
            });
            client.invalidateQueries({
                queryKey: [TicketReturnCounting1stOrderQueryKeys.getAll],
            });
        },
    });
}

const useDeleteTicketReturnCounting1StOrderMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id }: { id: string}) =>
            TicketReturnCounting1stOrderRepo.delete(id),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting1stOrderQueryKeys.getById, id],
            });
            client.invalidateQueries({
                queryKey: [TicketReturnCounting1stOrderQueryKeys.getAll],
            });
        },
    });
}

const useUpdateWorkflowRequestTicketReturnCounting1StOrderMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: TicketReturnCounting1stOrderUpdateWorkflowRequestReq }) =>
            TicketReturnCounting1stOrderRepo.updateWorkflowRequest(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting1stOrderQueryKeys.getById, id],
            });
            client.invalidateQueries({
                queryKey: [TicketReturnCounting1stOrderQueryKeys.getAll],
            });
        },
    });
}


const useConfirmTicketReturnCounting1StOrderMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: { ticketReturnCounting1stOrderMemberId: string } }) =>
            TicketReturnCounting1stOrderRepo.confirm(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting1stOrderQueryKeys.getById, id],
            });
            client.invalidateQueries({
                queryKey: [TicketReturnCounting1stOrderQueryKeys.getAll],
            });
        },
    });
}
const useGetDetailByZoneQuery = (params?: { zoneId: string, agencyId: string }) => {
    return useQuery({
        queryKey: [TicketReturnCounting1stOrderQueryKeys.getDetailByZone, params],
        queryFn: () => TicketReturnCounting1stOrderRepo.getDetailByZone(params),
    });
};
const useGetDataQuickReportByZone = () => {
    return useQuery({
        queryKey: [TicketReturnCounting1stOrderQueryKeys.getReportByZone],
        queryFn: () => TicketReturnCounting1stOrderRepo.getDataQuickReportByZone(),
    });
}
// báo cáo nhanh vé trả lại thu hồi tại các khu vực
const useExportReportExcelTicketReturnCounting1StOrderQuery = (params?: { zoneId?: string }) => {
    return useQuery({
        queryKey: [TicketReturnCounting1stOrderQueryKeys.exportReportExcelTicketReturnCounting1StOrder, params],
        queryFn:  () => {
            try {
            const response =   TicketReturnCounting1stOrderRepo.exportReportExcel(params)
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
export const useTicketReturnCounting1StOrder = () => {
    return {
        useGetAllTicketReturnCounting1StOrderQuery,
        useGetByIdTicketReturnCounting1StOrderQuery,
        useCreateTicketReturnCounting1StOrderMutation,
        useUpdateTicketReturnCounting1StOrderMutation,
        useDeleteTicketReturnCounting1StOrderMutation,
        useUpdateWorkflowRequestTicketReturnCounting1StOrderMutation,
        useConfirmTicketReturnCounting1StOrderMutation,
        useGetDetailByZoneQuery,
        useGetDataQuickReportByZone,
        useExportReportExcelTicketReturnCounting1StOrderQuery
    }
}
