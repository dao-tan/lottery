
import {AuthorizedOfficerReportRes, RewardDetailReportRes, TicketPeriodRewardRes, TicketRewardCheckManualRewardReq, TicketRewardRes} from './types';
import {Response} from "../../response.types"; // Import your models
import { apiClient } from '../../../services/instance';

export const TicketRewardService ={

    async getRewards(params?:{limit?: number}) {
        return (await apiClient.get<Response<TicketPeriodRewardRes[]>>(`api/ticket-rewards`, { params })).data.data;
    },

    // Placeholder for not implemented endpoints
    async checkRewardByTicketId(ticketId: string) {
        return (await apiClient.get<Response<TicketRewardRes>>(`/api/ticket-rewards/${encodeURIComponent(ticketId)}/prizes`)).data.data;
    },

    async checkAdvancedRewardByTicketId(ticketId: string) {
        console.log('kjkjj',ticketId);

        return (await apiClient.get<Response<TicketRewardRes>>(`/api/ticket-rewards/${encodeURIComponent(ticketId)}/prizes/advanced`)).data.data;
    },

    async getRewardByManual(req: TicketRewardCheckManualRewardReq) {
        return (await apiClient.post<Response<TicketRewardRes>>(`/api/ticket-rewards/prizes/manual`, req)).data.data;
    },
//BC CHI TIET TRA THUONG
    async getRewardDetailReport(query: {start: string, end: string, ticketTypePriceId: string}){
        return (await apiClient.get<Response<RewardDetailReportRes[]>>(`api/ticket-rewards/reward-detail-reports`, { params: {...query} })).data.data;
    },
//Báo cáo ủy quyền trả thưởng

   async getAuthorizedOfficerReport(req: { start: string, end: string, ticketTypePriceId: string }) {
        return (await apiClient.get<Response<AuthorizedOfficerReportRes[]>>(`/api/ticket-rewards/authorized-officer-reports`,{ params: { ...req } })).data.data;
    }
}
