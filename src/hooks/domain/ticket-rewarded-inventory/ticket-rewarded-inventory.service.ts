import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { TicketRewardedInventoryRes } from "./type";
export const TicketRewardedInventoryRepo = {
    async getAll(params?: { startDate?: string, endDate?: string, ticketPeriodId?: string, statusId?: string }) {
        return (await apiClient.get<Response<TicketRewardedInventoryRes[]>>('api/ticket-rewarded-inventory', {
            params: { ...params }
        })).data.data;
    },

    async getById(id: string) {
        return (await apiClient.get<Response<TicketRewardedInventoryRes>>(`api/ticket-rewarded-inventory/${encodeURIComponent(id)}`)).data.data
    },

    async importToInventory(req: { ticketTransferStorageOrderId: string }) {
        return (await apiClient.post<Response<boolean>>('api/ticket-rewarded-inventory/import-to-inventory', req)).data.data;
    },

    async completeStockIn(ids: string[]) {
        return (await apiClient.post<Response<boolean>>('api/ticket-rewarded-inventory/complete-stockin', ids)).data.data;
    },

    async exportToPdfQr(ids: string[]) {
        return (await apiClient.post<Response<string>>('api/ticket-rewarded-inventory/export-qrs', ids)).data.data;
    }
}