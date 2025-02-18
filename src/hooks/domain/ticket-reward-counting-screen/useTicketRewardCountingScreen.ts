import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {
    TicketCountingScreenReq,
    TicketRewardedWorkOrderDetailItemPerformReq
} from "@/src/hooks/domain/ticket-reward-counting-screen/types";
import {TicketCountingScreenRepo} from "@/src/hooks/domain/ticket-reward-counting-screen/ticketCountingScreenRepo";


const enum TicketRewardCountingScreenQueryKey {
    getTicketCountingScreenByCurrentUser = "getTicketCountingScreenByCurrentUser",
    getTicketRewardWorkOrderDetailFromCountingScreen = "getTicketRewardWorkOrderDetailFromCountingScreen",
    getTicketBigScreens = "getTicketBigScreens",
    getTicketSmallScreens = "getTicketSmallScreens",
    getBigScreenStatistics = "getBigScreenStatistics",
    getSmallScreenStatistics = "getSmallScreenStatistics"

}


const useGetTicketCountingScreenByCurrentUserQuery = (params?: { rewardOrderId?: string | null; hasPerformed?: boolean; isDone?:boolean }) => {
    return useQuery({
        queryKey: [TicketRewardCountingScreenQueryKey.getTicketCountingScreenByCurrentUser, params],
        queryFn: () => TicketCountingScreenRepo.getByCurrentUser(params),
    });
};

const useGetRewardedOrderDetailFromCountingScreen = (ticketRewardWorkOrderDetailId: string) => {
    return useQuery({
        queryKey: [TicketRewardCountingScreenQueryKey.getTicketRewardWorkOrderDetailFromCountingScreen, ticketRewardWorkOrderDetailId],
        queryFn: () => TicketCountingScreenRepo.getRewardedOrderDetailFromCountingScreen(ticketRewardWorkOrderDetailId)
    })
}

const useGetSmallScreens = (ticketRewardWorkOrderDetailId: string, ticketCountingScreenId: string, params?: { ticketRewardedWorkOrderId?: string; ticketTypePriceId?: string }) => {
    return useQuery({
        queryKey: [TicketRewardCountingScreenQueryKey.getTicketSmallScreens, ticketRewardWorkOrderDetailId, ticketCountingScreenId],
        queryFn: () => TicketCountingScreenRepo.getSmallScreenData(ticketRewardWorkOrderDetailId, ticketCountingScreenId, params)
    })
}

const useGetBigScreens = (ticketRewardWorkOrderDetailId: string, ticketCountingScreenId: string, params?: { ticketRewardedWorkOrderId?: string; ticketPeriodId?: string; winningNumbers?: string }) => {
    return useQuery({
        queryKey: [TicketRewardCountingScreenQueryKey.getTicketBigScreens, ticketRewardWorkOrderDetailId, ticketCountingScreenId],
        queryFn: () => TicketCountingScreenRepo.getBigScreenData(ticketRewardWorkOrderDetailId, ticketCountingScreenId, params)
    })
}

const useGetBigScreenStatistics = (params?: { startDate?: string,
    endDate?: string,
    ticketPeriodId?: string,
    performerId?: string}) => {
    return useQuery({
        queryKey: [TicketRewardCountingScreenQueryKey.getBigScreenStatistics, params],
        queryFn: () => TicketCountingScreenRepo.getBigScreenStatistics(params)
    })
}

const useGetSmallScreenStatistics = (params?: { startDate?: string,
    endDate?: string,
    performerId?: string}) => {
    return useQuery({
        queryKey: [TicketRewardCountingScreenQueryKey.getSmallScreenStatistics, params],
        queryFn: () => TicketCountingScreenRepo.getSmallScreenStatistics(params)
    })
}


const usePerformCountingMutation = () => {
    const client = useQueryClient();

    return useMutation({
        mutationFn: ({ id, body }: { id: string , body: TicketRewardedWorkOrderDetailItemPerformReq}) =>
            TicketCountingScreenRepo.performCounting(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [TicketRewardCountingScreenQueryKey.getTicketRewardWorkOrderDetailFromCountingScreen, id],
            });
        },
    })
}

const useUpdateCountingScreenMutation = () => {
    const client = useQueryClient();

    return useMutation({
        mutationFn: ({ ticketRewardedWorkOrderDetailId, ticketCountingScreenId, body }: { ticketRewardedWorkOrderDetailId: string, ticketCountingScreenId: string, body: TicketCountingScreenReq}) =>
            TicketCountingScreenRepo.updateCountingScreen(ticketRewardedWorkOrderDetailId, ticketCountingScreenId, body),
        onSuccess: (_, { ticketRewardedWorkOrderDetailId, ticketCountingScreenId }) => {
            client.invalidateQueries({
                queryKey: [TicketRewardCountingScreenQueryKey.getTicketRewardWorkOrderDetailFromCountingScreen, ticketRewardedWorkOrderDetailId],
            });

            client.invalidateQueries({
                queryKey: [TicketRewardCountingScreenQueryKey.getTicketSmallScreens, ticketRewardedWorkOrderDetailId, ticketCountingScreenId],
            });

            client.invalidateQueries({
                queryKey: [TicketRewardCountingScreenQueryKey.getTicketBigScreens, ticketRewardedWorkOrderDetailId, ticketCountingScreenId],
            });
        },
    })
}

const useMarkCompleteMutation = () => {
    const client = useQueryClient();

    return useMutation({
        mutationFn: ({ ticketRewardedWorkOrderDetailId }: { ticketRewardedWorkOrderDetailId: string}) =>
            TicketCountingScreenRepo.markComplete(ticketRewardedWorkOrderDetailId),
        onSuccess: (_, { ticketRewardedWorkOrderDetailId }) => {
            client.invalidateQueries({
                queryKey: [TicketRewardCountingScreenQueryKey.getTicketRewardWorkOrderDetailFromCountingScreen, ticketRewardedWorkOrderDetailId],
            });
        },
    })
}


export const useTicketRewardCountingScreen = () => {
    return {
        useGetTicketCountingScreenByCurrentUserQuery,
        useGetRewardedOrderDetailFromCountingScreen,
        useMarkCompleteMutation,
        useGetSmallScreens,
        useGetBigScreens,
        usePerformCountingMutation,
        useUpdateCountingScreenMutation,
        useGetBigScreenStatistics,
        useGetSmallScreenStatistics
    }
}