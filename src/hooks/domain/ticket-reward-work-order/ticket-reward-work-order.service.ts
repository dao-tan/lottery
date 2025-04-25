import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { PrizeStructureTotalRewardReportRes } from "../prize-structure/types";
import { SearchTicketRewardWordOrderParam, TicketRewardedWorkOrderCreateReq, TicketRewardedWorkOrderDetailRes, TicketRewardedWorkOrderRes, TicketRewardedWorkOrderUpdateReq, TicketRewardedWorkOrderUpdateStatusReq, TicketRewardedWorkOrderUpdateWorkflowRequestReq } from "./types";


export const TicketRewardWorkOrderService = {
    // async getAllFiles(pageId: string, pageKey?: string) {
    //     return (await apiClient.get<Response<FileRes[]>>(`/api/files/${pageId}`, { params: {  pageKey: pageKey, },
    //     })).data.data;
    // },
  async  getAll(param: SearchTicketRewardWordOrderParam) {
        return (await apiClient.get<Response<TicketRewardedWorkOrderRes[]>>('api/ticket-rewarded-work-orders', {
            params: { ...param }
        })).data.data;
    },

    // Get a ticket work order by ID
  async  getById(ticketRewardedWorkOrderId: string) {
        return (await apiClient.get<Response<TicketRewardedWorkOrderDetailRes>>(`api/ticket-rewarded-work-orders/${encodeURIComponent(ticketRewardedWorkOrderId)}`)).data.data;
    },

    // Add a new ticket work order
   async add(request: TicketRewardedWorkOrderCreateReq) {
        return await apiClient.post<Response<TicketRewardedWorkOrderDetailRes>>(`api/ticket-rewarded-work-orders`, request);
    },

    // Update an existing ticket work order
   async update(ticketRewardedWorkOrderId: string, request: TicketRewardedWorkOrderUpdateReq) {
        return (await apiClient.put<Response<TicketRewardedWorkOrderDetailRes>>(`api/ticket-rewarded-work-orders/${encodeURIComponent(ticketRewardedWorkOrderId)}`, request)).data.data;
    },

    // Patch update status an existing ticket work order
    async updateStatus(ticketRewardedWorkOrderId: string, request: TicketRewardedWorkOrderUpdateStatusReq) {
      console.log(ticketRewardedWorkOrderId, request);

        return (await apiClient.put<Response<TicketRewardedWorkOrderDetailRes>>(`api/ticket-rewarded-work-orders/${encodeURIComponent(ticketRewardedWorkOrderId)}/status`, request)).data.data;
    },

    // Patch update work flow request an existing ticket work order
  async  updateWorkflowRequest(ticketRewardedWorkOrderId: string, request: TicketRewardedWorkOrderUpdateWorkflowRequestReq) {
        return (await apiClient.put<Response<TicketRewardedWorkOrderDetailRes>>(`api/ticket-rewarded-work-orders/${encodeURIComponent(ticketRewardedWorkOrderId)}/workflow-request`, request)).data.data;
    },

    // Delete a ticket work order
   async delete(ticketRewardedWorkOrderId: string) {
        return (await apiClient.delete<Response>(`api/ticket-rewarded-work-orders/${encodeURIComponent(ticketRewardedWorkOrderId)}`)).data.data;
   },
     async getTotalRewardReport(params?: {ticketTypePriceId?: string, startDate?: string, endDate?: string, agencyId?: string, isAgency?: boolean })
     {
       console.log(params.startDate, 'aaa');

       var res = (await apiClient.get<Response<PrizeStructureTotalRewardReportRes[]>>(`api/ticket-rewarded-work-orders/total-reward-report`, { params })).data.data;
       return res;
    }
};
