import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PrintingPlanParams, TicketPrintingPlanCreateReq, TicketPrintingPlanUpdateReq, TicketPrintingPlanUpdateWorkflowRequestReq } from "./types";
import { TicketPrintingPlanService } from "./ticketPrintingPlanRepo";

const enum TicketPrintingPlanQueryKey {
    getLists = "getLists",
    getDetails = "getDetails",
    update = "update",
}

const useGetAllTicketPrintingPlanQuery = (params?: PrintingPlanParams) => {
    return useQuery({
        queryKey: [TicketPrintingPlanQueryKey.getLists, params],
        queryFn: () => TicketPrintingPlanService.get(params),
    });
};

const useTicketPrintingPlanByIdQuery = (id: string) => {
    return useQuery({
        enabled: !!id,
        queryKey: [TicketPrintingPlanQueryKey.getDetails, id],
        queryFn: () => TicketPrintingPlanService.getById(id),
    });
};

const useTicketPrintingPlanUpdateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: TicketPrintingPlanUpdateReq }) => 
            TicketPrintingPlanService.update(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [TicketPrintingPlanQueryKey.getDetails, id],
            });
            client.invalidateQueries({
                queryKey: [TicketPrintingPlanQueryKey.getLists],
            });
        },
    });
};

const useTicketPrintingPlanCreateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async ({ body }: { body: TicketPrintingPlanCreateReq }) => {
            try {
                const response = await TicketPrintingPlanService.create(body);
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
                queryKey: [TicketPrintingPlanQueryKey.getLists],
            });
        } ,
    });
};

const useUpdateWorkflowRequestMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, request }: { id: string, request: TicketPrintingPlanUpdateWorkflowRequestReq }) => {
            try {
                const response = await TicketPrintingPlanService.updateWorkflowRequest(id, request);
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
                queryKey: [TicketPrintingPlanQueryKey.getDetails, id],
            });
            client.invalidateQueries({
                queryKey: [TicketPrintingPlanQueryKey.getLists],
            });
        },
    });
};

export const useTicketPrintingPlan = () => {
    const client = useQueryClient();
    const invalidateQuery = (queryKeys: TicketPrintingPlanQueryKey[]) =>
      client.invalidateQueries({
        queryKey: queryKeys,
      });
  
    return {
      invalidateQuery,
      useGetAllTicketPrintingPlanQuery,
      useTicketPrintingPlanByIdQuery,
      useTicketPrintingPlanUpdateMutation,
      useTicketPrintingPlanCreateMutation,
      useUpdateWorkflowRequestMutation
    };
  };