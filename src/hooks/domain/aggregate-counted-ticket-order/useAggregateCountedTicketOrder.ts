import {
    AggregateCountedTicketOrderRepo
} from "@/src/hooks/domain/aggregate-counted-ticket-order/aggregateCountedTicketOrderRepo";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {
    AggregateCountedTicketOrderReq,
    AggregateCountedTicketOrderStatusReq
} from "@/src/hooks/domain/aggregate-counted-ticket-order/types";


const enum AggregateCountedTicketOrderQueryKey {
    getAll = "getAll",
    getById = "getById"
}

const useGetAllAggregateCountedTicketOrderQuery = (params?: { starDate?: string, endDate?: string, status?: string, deliveryBys?: string[], receivedBys?: string[], textSearch?: string }) => {
    return useQuery({
        queryKey: [AggregateCountedTicketOrderQueryKey.getAll],
        queryFn: () => AggregateCountedTicketOrderRepo.get(params),
    });
};

const useAggregateCountedTicketOrderByIdQuery = (id: string) => {
    return useQuery({
        queryKey: [AggregateCountedTicketOrderQueryKey.getById, id],
        queryFn: () => AggregateCountedTicketOrderRepo.getById(id),
    });
};

const useAggregateCountedTicketOrderAddMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async ({ request }: { request: AggregateCountedTicketOrderReq }) => {
            try {
                return await AggregateCountedTicketOrderRepo.add(request);
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    throw error.response.data.errors[0].key;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        onSuccess: (_) => {
            client.invalidateQueries({
                queryKey: [AggregateCountedTicketOrderQueryKey.getAll],
            });
        },
    });
};

const useAggregateCountedTicketOrderUpdateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, request }: { id: string, request: AggregateCountedTicketOrderReq }) => {
            try {
                return await AggregateCountedTicketOrderRepo.update(id, request);
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    throw error.response.data.errors[0].key;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [AggregateCountedTicketOrderQueryKey.getById, id],
            });
            client.invalidateQueries({
                queryKey: [AggregateCountedTicketOrderQueryKey.getAll],
            });
        },
    });
};

const useAggregateCountedTicketOrderUpdateStatusMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, request }: { id: string, request: AggregateCountedTicketOrderStatusReq }) => {
            try {
                return await AggregateCountedTicketOrderRepo.updateStatus(id, request);
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    throw error.response.data.errors[0].key;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [AggregateCountedTicketOrderQueryKey.getById, id],
            });
            client.invalidateQueries({
                queryKey: [AggregateCountedTicketOrderQueryKey.getAll],
            });
        },
    });
};

const useAggregateCountedTicketOrderSoftDeleteMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async ({ id }: { id: string }) => {
            try {
                return await AggregateCountedTicketOrderRepo.softDelete(id);
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    throw error.response.data.errors[0].key;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [AggregateCountedTicketOrderQueryKey.getById, id],
            });
            client.invalidateQueries({
                queryKey: [AggregateCountedTicketOrderQueryKey.getAll],
            });
        },
    });
};


export const useAggregateCountedTicketOrder = () => ({
    useGetAllAggregateCountedTicketOrderQuery,
    useAggregateCountedTicketOrderByIdQuery,
    useAggregateCountedTicketOrderAddMutation,
    useAggregateCountedTicketOrderUpdateMutation,
    useAggregateCountedTicketOrderUpdateStatusMutation,
    useAggregateCountedTicketOrderSoftDeleteMutation
})