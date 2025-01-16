import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { TicketsNotEligiblePrizeOrderCreateReq, TicketsNotEligiblePrizeOrderRes, TicketsNotEligiblePrizeOrderSearchParam, TicketsNotEligiblePrizeOrderUpdateReq, TicketsNotEligiblePrizeOrderUpdateStatusReq } from "./type";


export const TicketNotEligiblePrizeOrderRepository = {
   async getAll(params:TicketsNotEligiblePrizeOrderSearchParam) {
        return (await apiClient.get<Response<TicketsNotEligiblePrizeOrderRes[]>>('api/tickets-not-eligible-prize-orders', {
            params
        })).data.data;
    },
    async getById(id: string) {
        return (await apiClient.get<Response<TicketsNotEligiblePrizeOrderRes>>(`api/tickets-not-eligible-prize-orders/${id}`)).data.data
    },
    async create(body: TicketsNotEligiblePrizeOrderCreateReq) {
        return (await apiClient.post<Response<TicketsNotEligiblePrizeOrderRes>>('api/tickets-not-eligible-prize-orders', body)).data.data
    },
    async update(id: string, body: TicketsNotEligiblePrizeOrderUpdateReq) {
        return (await apiClient.put<Response<TicketsNotEligiblePrizeOrderRes>>(`api/tickets-not-eligible-prize-orders/${id}`, body)).data.data
    },
    async delete(id: string) {
        return (await apiClient.patch<Response<boolean>>(`api/tickets-not-eligible-prize-orders/${id}/unused`,{}
        )).data.data;
    },
    async updateStatus(id: string, req: TicketsNotEligiblePrizeOrderUpdateStatusReq) {
        return (await apiClient.put<Response<TicketsNotEligiblePrizeOrderRes>>(`api/tickets-not-eligible-prize-orders/${encodeURIComponent(id)}/status`, req)).data.data
    }
};
