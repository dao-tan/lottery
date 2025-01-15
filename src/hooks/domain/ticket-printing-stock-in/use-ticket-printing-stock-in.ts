import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { TicketPrintingStockInReq, TicketPrintingStockInWorkflowReq, TicketStockInParams } from "./types";
import { TicketPrintingStockInService } from "./ticket-printing-stock-in.service";

const enum TicketPrintingStockInQueryKey {
    getLists = "getLists",
    getDetails = "getDetails",
    update = "update",
}

const useGetAllTicketPrintingStockInQuery = (params?: TicketStockInParams) => {
    return useQuery({
        queryKey: [TicketPrintingStockInQueryKey.getLists, params],
        queryFn: () => TicketPrintingStockInService.getAll(params),
    });
};

const useTicketPrintingStockInByIdQuery = (id: string) => {
    return useQuery({
        enabled: !!id,
        queryKey: [TicketPrintingStockInQueryKey.getDetails, id],
        queryFn: () => TicketPrintingStockInService.getById(id),
    });
};

const useTicketPrintingStockInUpdateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: TicketPrintingStockInReq }) => 
        TicketPrintingStockInService.update(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [TicketPrintingStockInQueryKey.getDetails, id],
            });
            client.invalidateQueries({
                queryKey: [TicketPrintingStockInQueryKey.getLists],
            });
        },
    });
};

const useTicketPrintingStockInCreateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async ({ body }: { body: TicketPrintingStockInReq }) => {
            try {
                const response = await TicketPrintingStockInService.create(body);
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
                queryKey: [TicketPrintingStockInQueryKey.getLists],
            });
        } ,
    });
};

const useUpdateWorkflowRequestMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, request }: { id: string, request: TicketPrintingStockInWorkflowReq }) => {
            try {
                const response = await TicketPrintingStockInService.patchWorkflow(id, request);
                return response;
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    const errorMessage = error.response.data.errors[0].key;
                    throw errorMessage;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [TicketPrintingStockInQueryKey.getDetails, id],
            });
            client.invalidateQueries({
                queryKey: [TicketPrintingStockInQueryKey.getLists],
            });
        },
    });
};

export const useTicketPrintingStockIn = () => {
    const client = useQueryClient();
    const invalidateQuery = (queryKeys: TicketPrintingStockInQueryKey[]) =>
        client.invalidateQueries({
            queryKey: queryKeys,
        });

    return {
        invalidateQuery,
        useGetAllTicketPrintingStockInQuery,
        useTicketPrintingStockInByIdQuery,
        useTicketPrintingStockInUpdateMutation,
        useTicketPrintingStockInCreateMutation,
        useUpdateWorkflowRequestMutation
    };
  };