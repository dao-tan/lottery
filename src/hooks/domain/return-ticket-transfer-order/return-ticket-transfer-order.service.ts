import { tap } from "lodash";
import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { SearchParam } from "../paymen-order/types";
import { ReturnTicketTransferStorageOrderDetailRes, ReturnTicketTransferStorageOrderReq, ReturnTicketTransferStorageOrderRes, ReturnTicketTransferStorageOrderWorkflowUpdateReq } from "./type";
import { TicketTransferExpertiseOrderCreateReq, TicketTransferExpertiseOrderRes, TicketTransferExpertiseOrderUpdateReq } from "../ticket-transfer-expertise-order/type";


export const ReturnTicketTransferOrderService = {
    async getAll(param: { textSearch?: string, statusId?: string, startDate?: string, endDate?: string, isUse?: boolean }) {
        return( await apiClient.get<Response<ReturnTicketTransferStorageOrderRes[]>>(`api/return-ticket-transfer-storage-orders`, {
            params: { ...param }
        })).data.data;
    },

    async getById(id: string) {
        return (await apiClient.get<Response<ReturnTicketTransferStorageOrderDetailRes>>(`api/return-ticket-transfer-storage-orders/${encodeURIComponent(id)}`)).data.data
    },

    async create(body: ReturnTicketTransferStorageOrderReq) {
        return (await apiClient.post<Response<ReturnTicketTransferStorageOrderDetailRes>>('api/return-ticket-transfer-storage-orders', body)).data.data
    },

    async  update(id: string, body: ReturnTicketTransferStorageOrderReq) {
      return (await apiClient.put<Response<ReturnTicketTransferStorageOrderDetailRes>>(`api/return-ticket-transfer-storage-orders/${encodeURIComponent(id)}`, body)).data.data

    },

    async  delete(id: string) {
        return (await apiClient.patch<Response<boolean>>(`api/return-ticket-transfer-storage-orders/${encodeURIComponent(id)}/unused`)).data.data
    },

    async updateWorkflow(requestDestroyTicketOrderId: string, req: ReturnTicketTransferStorageOrderWorkflowUpdateReq) {
        return (await apiClient.put<Response<ReturnTicketTransferStorageOrderDetailRes>>(`api/return-ticket-transfer-storage-orders/${encodeURIComponent(requestDestroyTicketOrderId)}/workflow-request`, req)).data.data;
    },
    // async getDetailsFromTicketRewardedWorkOrderDetailTickets(params: {ticketTypePriceId?: string| null, startDate?: string|null, endDate?:string|null}){
    //     var res =(await apiClient.get<Response<TicketRewardedWorkOrderDetailTicketRes[]>>(`api/ticket-transfer-expertise-orders/details`, {params: { ...params }})).data.data;
    //     return res;
    // }
};
