import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { CustomerTypeRes, RewardOrderParams, TicketRewardedOrderReq, TicketRewardedOrderRes } from "./types";


export const TicketRewardOrderService = {
    async getAll(params?: RewardOrderParams) {
        console.log('GET ALL');

        return (await apiClient.get<Response<TicketRewardedOrderRes[]>>('/api/ticket-reward-orders', {
            params: { ...params }
        })).data.data;
    },

   async getAllByUserAgency(params?: RewardOrderParams) {
        return (await apiClient.get<Response<TicketRewardedOrderRes[]>>('api/ticket-reward-orders/user-agency', {
            params: { ...params }
        })).data.data;
    },
    async getById(id: string) {
        return (await apiClient.get<Response<TicketRewardedOrderRes>>(`/api/ticket-reward-orders/${id}`)).data.data
    },

    async create(req: TicketRewardedOrderReq) {
        return (await apiClient.post<Response<TicketRewardedOrderRes>>('/api/ticket-reward-orders', req)).data.data
    },

    async update(id: string, body: TicketRewardedOrderReq) {
        return (await apiClient.put<Response<TicketRewardedOrderRes>>(`/api/ticket-reward-orders/${id}`, body)).data.data;
    },

    async delete(id: string) {
        return (await apiClient.delete<Response<TicketRewardedOrderRes>>(`/api/ticket-reward-orders/${id}`)).data.data
    },

    async getCustomerTypes() {
        return (await apiClient.get<Response<CustomerTypeRes[]>>(`/api/ticket-reward-orders/customer-types`)).data.data
    },
    async exportHtmlForm(ids: string[]) {
         console.log({...ids});

        return (await apiClient.post<Response<string[]>>('api/ticket-reward-orders/export-html-forms', ids)).data.data
    },

};
