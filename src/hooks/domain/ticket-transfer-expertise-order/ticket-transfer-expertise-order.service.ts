import { tap } from "lodash";
import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { SearchParam } from "../paymen-order/types";
import { TicketTransferExpertiseOrderCreateReq, TicketTransferExpertiseOrderRes, TicketTransferExpertiseOrderUpdateReq, TicketTransferExpertiseOrderUpdateWorkflowRequestReq } from "./type";


export const TicketTransferExpertiseOrderService = {
    async getAll(param: SearchParam) {
        return( await apiClient.get<Response<TicketTransferExpertiseOrderRes[]>>('api/ticket-transfer-expertise-orders', {
            params: { ...param }
        })).data.data;
    },

    async getById(id: string) {
        return (await apiClient.get<Response<TicketTransferExpertiseOrderRes>>(`api/ticket-transfer-expertise-orders/${encodeURIComponent(id)}`)).data.data
    },

    async create(body: TicketTransferExpertiseOrderCreateReq) {
        return (await apiClient.post<Response<TicketTransferExpertiseOrderRes>>('api/ticket-transfer-expertise-orders', body)).data.data
    },

    async  update(id: string, body: TicketTransferExpertiseOrderUpdateReq) {
      return (await apiClient.put<Response<TicketTransferExpertiseOrderRes>>(`api/ticket-transfer-expertise-orders/${encodeURIComponent(id)}`, body)).data.data

    },

    async  delete(id: string) {
        return (await apiClient.patch<Response<TicketTransferExpertiseOrderRes>>(`api/ticket-transfer-expertise-orders/${encodeURIComponent(id)}/unused`)).data.data
    },

   async updateWorkflowRequest(id: string, request: TicketTransferExpertiseOrderUpdateWorkflowRequestReq) {
        return (await apiClient.put<Response<TicketTransferExpertiseOrderRes>>(`api/ticket-transfer-expertise-orders/${encodeURIComponent(id)}/workflow-request`, request)).data.data;
    }
};
