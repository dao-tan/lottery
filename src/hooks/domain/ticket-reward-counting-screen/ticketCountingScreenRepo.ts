import {apiClient} from "@/src/services/instance";
import {
    TicketCountingBigPrizeScreenRes,
    TicketCountingScreenReq,
    TicketCountingScreenRes,
    TicketCountingSmallPrizeScreenRes,
    TicketCountingStatisticBigPrizeScreenRes,
    TicketCountingStatisticSmallPrizeScreenRes,
    TicketRewardedWorkOrderDetailCountingScreenRes,
    TicketRewardedWorkOrderDetailItemPerformReq
} from "@/src/hooks/domain/ticket-reward-counting-screen/types";

import {Response} from "../../response.types";
import {TicketRewardedWorkOrderDetailItemRes} from "@/src/hooks/domain/ticket-reward-work-order/types";


export const TicketCountingScreenRepo = {
    async getByCurrentUser(params?: { rewardOrderId?: string | null; hasPerformed?: boolean, isDone?: boolean }) {
        const response = await apiClient.get<Response<TicketRewardedWorkOrderDetailItemRes[]>>(
            'api/ticket-counting-screens/current-user',
            { params }
        );
        return response.data.data;
    },

    async getRewardedOrderDetailFromCountingScreen(ticketRewardedWorkOrderDetailId: string) {
        const response = await apiClient.get<Response<TicketRewardedWorkOrderDetailCountingScreenRes>>(
            `api/ticket-counting-screens/${encodeURIComponent(ticketRewardedWorkOrderDetailId)}`
        );
        return response.data.data;
    },

    async performCounting(ticketRewardedWorkOrderDetailId: string, req: TicketRewardedWorkOrderDetailItemPerformReq) {
        const response = await apiClient.post<Response<TicketCountingScreenRes[]>>(
            `api/ticket-counting-screens/${encodeURIComponent(ticketRewardedWorkOrderDetailId)}/perform`,
            req
        );
        return response.data.data;
    },

    async getCountingScreens(
        ticketRewardedWorkOrderDetailId: string,
        params: { ticketTypePriceId?: string; ticketRewardedWorkOrderId?: string }
    ) {
        const response = await apiClient.get<Response<TicketCountingScreenRes[]>>(
            `api/ticket-counting-screens/${encodeURIComponent(ticketRewardedWorkOrderDetailId)}/counting-screens`,
            { params }
        );
        return response.data.data;
    },

    async getBigScreenData(
        ticketRewardedWorkOrderDetailId: string,
        ticketCountingScreenId: string,
        params: { ticketRewardedWorkOrderId?: string; ticketPeriodId?: string; winningNumbers?: string }
    ) {
        const response = await apiClient.get<Response<TicketCountingBigPrizeScreenRes[]>>(
            `api/ticket-counting-screens/${encodeURIComponent(ticketRewardedWorkOrderDetailId)}/counting-screens/${encodeURIComponent(ticketCountingScreenId)}/big-screens`,
            { params }
        );
        return response.data.data;
    },

    async getSmallScreenData(
        ticketRewardedWorkOrderDetailId: string,
        ticketCountingScreenId: string,
        params?: { ticketRewardedWorkOrderId?: string; ticketTypePriceId?: string }
    ) {
        const response = await apiClient.get<Response<TicketCountingSmallPrizeScreenRes[]>>(
            `api/ticket-counting-screens/${encodeURIComponent(ticketRewardedWorkOrderDetailId)}/counting-screens/${encodeURIComponent(ticketCountingScreenId)}/small-screens`,
            { params }
        );
        return response.data.data;
    },

    async updateCountingScreen(
        ticketRewardedWorkOrderDetailId: string,
        ticketCountingScreenId: string,
        req: TicketCountingScreenReq
    ) {
        const response = await apiClient.put<Response<TicketCountingScreenRes>>(
            `api/ticket-counting-screens/${encodeURIComponent(ticketRewardedWorkOrderDetailId)}/counting-screens/${encodeURIComponent(ticketCountingScreenId)}`,
            req
        );
        return response.data.data;
    },
    async markComplete(
        ticketRewardedWorkOrderDetailId: string
    ) {
        const response = await apiClient.patch<Response<TicketCountingScreenRes>>(
            `api/ticket-counting-screens/${encodeURIComponent(ticketRewardedWorkOrderDetailId)}/completed`,
            {}
        );
        return response.data.data;
    },
    async getBigScreenStatistics(params?: { startDate?: string,
        endDate?: string,
        ticketPeriodId?: string,
        performerId?: string}){

        return (await apiClient.get<Response<TicketCountingStatisticBigPrizeScreenRes[]>>(`api/ticket-counting-screens/statistics/big-screens`, { params })).data.data;
    },

    async getSmallScreenStatistics(params?: { startDate?: string,
        endDate?: string,
        performerId?: string}){

        return (await apiClient.get<Response<TicketCountingStatisticSmallPrizeScreenRes[]>>(`api/ticket-counting-screens/statistics/small-screens`, { params })).data.data;
    }
}