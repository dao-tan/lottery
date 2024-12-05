import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { TicketTypePriceCreateReq, TicketTypePriceRes, TicketTypePriceUpdateReq, TicketTypeRes } from "./types";


export const TicketTypeService = {
   async get() {
        return (await apiClient.get<Response<TicketTypeRes[]>>(`api/ticket-types`)).data.data
    },

    async getById(ticketTypeId: string, filter: { isUsed?: boolean, isApproved?: boolean } = { isUsed: true }) {
        return (await apiClient.get<Response<TicketTypePriceRes[]>>(`api/ticket-types/${encodeURIComponent(ticketTypeId)}/prices`, {
            params: filter,
        })).data.data;
    },

    async add(ticketTypeId: string, req: TicketTypePriceCreateReq) {
        return (await apiClient.post<Response<TicketTypeRes>>(`api/ticket-types/${encodeURIComponent(ticketTypeId)}/prices`, req)).data.data
    },

    async update(ticketTypeId: string, ticketTypePriceId: string, req: TicketTypePriceUpdateReq) {
        return (await apiClient.put<Response<TicketTypeRes>>(`api/ticket-types/${encodeURIComponent(ticketTypeId)}/prices/${ticketTypePriceId}`, req)).data.data
    },
};
