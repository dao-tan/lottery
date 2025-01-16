import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { TicketRewardedOrderDeliveryRes, TicketRewardedOrderDeliveryDetailRes, TicketRewardedOrderDeliveryCreateReq, TicketRewardedOrderDeliveryUpdateReq, RewardOrderDeliverParams, TicketRewardedOrderDeliveryUpdateStatusReq } from "./types";


export const TicketRewardOrderDeliveryService = {
   async  get(params?: RewardOrderDeliverParams) {
        return (await apiClient.get<Response<TicketRewardedOrderDeliveryRes[]>>(`api/ticket-reward-order-deliveries`, { params })).data.data;
    },

    // Get a delivery by ID
    async getById(deliveryId: string) {
        return (await apiClient.get<Response<TicketRewardedOrderDeliveryDetailRes>>(`api/ticket-reward-order-deliveries/${encodeURIComponent(deliveryId)}`)).data.data;
    },

    // Add a new delivery
    async add(request: TicketRewardedOrderDeliveryCreateReq) {
        return (await apiClient.post<Response<TicketRewardedOrderDeliveryDetailRes>>(`api/ticket-reward-order-deliveries`, request)).data.data;
    },

    // Update an existing delivery
    async update(deliveryId: string, request: TicketRewardedOrderDeliveryUpdateReq) {
        return (await apiClient.put<Response<TicketRewardedOrderDeliveryDetailRes>>(`api/ticket-reward-order-deliveries/${encodeURIComponent(deliveryId)}`, request)).data.data;
    },

    // Delete a delivery
    async delete(deliveryId: string) {
        return (await apiClient.delete<Response>(`api/ticket-reward-order-deliveries/${encodeURIComponent(deliveryId)}`)).data.data;
    },

    async updateStatus(ticketTransferStorageOrderId : string,req: TicketRewardedOrderDeliveryUpdateStatusReq) {
        return(await apiClient.put<Response<TicketRewardedOrderDeliveryDetailRes>>(`api/ticket-reward-order-deliveries/${encodeURIComponent(ticketTransferStorageOrderId )}/status`, req)).data.data;
    },
};
