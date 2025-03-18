import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { TicketPeriodRes } from "../ticket-return-order-agency/types";
import { TicketPeriodDetailRes, TicketPeriodCreateReq, TicketPeriodConfirmReq, TicketPeriodUpdateReq, TicketPeriodRewardUpdateReq } from "./types";


export const TicketPeriodService = {
    async get(params?: { ticketPeriodId?: string, startDate?: string, endDate?: string, ticketPeriodStatusId?: string, hasTicketReturnLiquidatorRequestOrder?:boolean }) {
        var res = (await apiClient.get<Response<TicketPeriodRes[]>>("/api/ticket-periods", { params })).data.data
        return res;
    },

   async getById(ticketPeriodId: string) {
        return (await apiClient.get<Response<TicketPeriodDetailRes>>(`${"/api/ticket-periods"}/${encodeURIComponent(ticketPeriodId)}`)).data.data;
    },

   async create(request: TicketPeriodCreateReq) {
        return (await apiClient.post<Response<TicketPeriodDetailRes>>("/api/ticket-periods", request)).data.data;
    },

  async  confirm(ticketPeriodId: string, codeRequest: TicketPeriodConfirmReq) {
        return (await apiClient.patch<Response<void>>(`${"/api/ticket-periods"}/${encodeURIComponent(ticketPeriodId)}/confirm`, codeRequest)).data.data;
    },

  async  edit(ticketPeriodId: string, request: TicketPeriodUpdateReq) {
        return (await apiClient.put<Response<TicketPeriodDetailRes>>(`${"/api/ticket-periods"}/${encodeURIComponent(ticketPeriodId)}`, request)).data.data;
    },

   async delete(ticketPeriodId: string) {
        return await apiClient.delete<Response<void>>(`${"/api/ticket-periods"}/${encodeURIComponent(ticketPeriodId)}`);
    },

  async  createProcess(ticketPeriodId: string, processId: string) {
        return (await apiClient.post<Response<TicketPeriodDetailRes>>(`api/ticket-periods/${encodeURIComponent(ticketPeriodId)}/processes`, { processId })).data.data
    },
  async  updateTicketReward(ticketPeriodId: string, request: TicketPeriodRewardUpdateReq) {
        return (await apiClient.put<Response<TicketPeriodDetailRes>>(`${"/api/ticket-periods"}/${encodeURIComponent(ticketPeriodId)}/rewards`, request)).data.data;
    },
};
