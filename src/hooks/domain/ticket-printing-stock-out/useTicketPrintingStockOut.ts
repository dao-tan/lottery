import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {TicketPrintingStockOutRepo} from "@/src/hooks/domain/ticket-printing-stock-out/ticketPrintingStockOutRepo";
import {TicketPrintingPlanUpdateWorkflowRequestReq} from "@/src/hooks/domain/ticket-printing-plan/types";
import {TicketPrintingStockOutCreateReq, TicketPrintingStockOutUpdateReq} from "@/src/hooks/domain/ticket-printing-stock-out/types";

const enum TicketPrintingStockOutQueryKey {
    getAll = "getAll",
    getAllAgency = "getAllAgency",
    getById = "getById",
}

const useGetAllTicketPrintingStockOutQuery = (params?: { textSearch?: string, startDate?: string, endDate?: string, statusId?: string, isUsed?: boolean, agencyId?: string }) => {
    return useQuery({
        queryKey: [TicketPrintingStockOutQueryKey.getAll, params],
        queryFn: () => TicketPrintingStockOutRepo.getAll(params),
    });
};

const useGetAllTicketPrintingStockOutAgencyQuery = (params?: { textSearch?: string, startDate?: string, endDate?: string, statusId?: string, isUsed?: boolean, agencyId?: string }) => {
  return useQuery({
   enabled: !!params.agencyId,
    queryKey: [TicketPrintingStockOutQueryKey.getAllAgency,params],
    queryFn: () => TicketPrintingStockOutRepo.getAllAgency(params),
  });
};

const useGetByIdTicketPrintingStockOutQuery = (id: string) => {
    return useQuery({
        enabled: !!id,
        queryKey: [TicketPrintingStockOutQueryKey.getById, id],
        queryFn: () => TicketPrintingStockOutRepo.getById(id),
    });
};

const useUpdateWorkflowRequestMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, request }: { id: string, request: TicketPrintingPlanUpdateWorkflowRequestReq }) => {
            try {
                return await TicketPrintingStockOutRepo.updateWorkflow(id, request);
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    throw error.response.data.errors[0].key;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [TicketPrintingStockOutQueryKey.getById, id],
            });
            client.invalidateQueries({
                queryKey: [TicketPrintingStockOutQueryKey.getAll],
            });
        },
    });
}

const useTicketPrintingStockOutUpdateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, body }: { id: string, body: TicketPrintingStockOutUpdateReq }) => {
            try {
                return await TicketPrintingStockOutRepo.update(id, body);
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    throw error.response.data.errors[0].key;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [TicketPrintingStockOutQueryKey.getById, id],
            });
            client.invalidateQueries({
                queryKey: [TicketPrintingStockOutQueryKey.getAll],
            });
        },
    });
}

const useTicketPrintingStockOutCreateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async ({ body }: { body: TicketPrintingStockOutCreateReq }) => {
            try {
                const response = await TicketPrintingStockOutRepo.create(body);
                return response;
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    const errorMessage = error.response.data.errors[0].key;
                    throw errorMessage;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        onError: (error: any) => {

        },
        onSuccess: () => {
            client.invalidateQueries({
                queryKey: [TicketPrintingStockOutQueryKey.getAll],
            });
        } ,
    });
};

export const useTicketPrintingStockOut = () => {
    return {
        useGetAllTicketPrintingStockOutAgencyQuery,
        useGetAllTicketPrintingStockOutQuery,
        useGetByIdTicketPrintingStockOutQuery,
        useUpdateWorkflowRequestMutation,
        useTicketPrintingStockOutUpdateMutation,
        useTicketPrintingStockOutCreateMutation
    }
}
