import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { RequestDestroyTicketOrderRes, RequestDestroyTicketOrderCreateReq, RequestDestroyTicketOrderUpdateReq, RequestDestroyTicketOrderGeneralRes, RequestDestroyTicketOrderStatusUpdateReq, RequestDestroyTicketOrderWorkflowUpdateReq } from "./type";
export const RequestDestroyTicketOrderRepo = {
   async getAll(filter: { textSearch?: string, statusId?: string, startDate?: string, endDate?: string, yearId?: string, isUsed: boolean }) {
        return (await apiClient.get<Response<RequestDestroyTicketOrderRes[]>>(`api/request-destroy-ticket-order`, { params: filter })).data.data;
    },
    async getById(requestDestroyTicketOrderId: string) {
        return (await apiClient.get<Response<RequestDestroyTicketOrderRes>>(`api/request-destroy-ticket-order/${encodeURIComponent(requestDestroyTicketOrderId)}`)).data.data;
    },
    async create(data: RequestDestroyTicketOrderCreateReq) {
        console.log('request', data);

        return (await apiClient.post<Response<RequestDestroyTicketOrderRes>>(`api/request-destroy-ticket-order`, data)).data.data;
    },
    async update(requestDestroyTicketOrderId: string, data: RequestDestroyTicketOrderUpdateReq) {
        return (await apiClient.put<Response<RequestDestroyTicketOrderRes>>(`api/request-destroy-ticket-order/${encodeURIComponent(requestDestroyTicketOrderId)}`, data)).data.data;
    },
    async delete(requestDestroyTicketOrderId: string) {
        return (await apiClient.delete<Response<boolean>>(`api/request-destroy-ticket-order/${encodeURIComponent(requestDestroyTicketOrderId)}`)).data.data;
    },
    async getDetails(requestDestroyTicketOrderId: string, yearId: string) {
        return (await apiClient.get<Response<RequestDestroyTicketOrderGeneralRes[]>>(`api/request-destroy-ticket-order/${encodeURIComponent(requestDestroyTicketOrderId)}/detail`, {
            params: {
                yearId: yearId
            }
        })).data.data;
    },
    async updateStatus(requestDestroyTicketOrderId: string, req: RequestDestroyTicketOrderStatusUpdateReq) {
        return (await apiClient.put<Response<boolean>>(`api/request-destroy-ticket-order/${encodeURIComponent(requestDestroyTicketOrderId)}/status`, req)).data.data;
    },
    async updateWorkflow(requestDestroyTicketOrderId: string, req: RequestDestroyTicketOrderWorkflowUpdateReq) {
        return (await apiClient.put<Response<boolean>>(`api/request-destroy-ticket-order/${encodeURIComponent(requestDestroyTicketOrderId)}/workflow`, req)).data.data;
    },

    async exportPDF(requestDestroyTicketOrderId: string) {
        return (await apiClient.get<Response<string>>(`api/request-destroy-ticket-order/${encodeURIComponent(requestDestroyTicketOrderId)}/pdf`)).data.data;
    },

    async exportExcel(requestDestroyTicketOrderId: string) {
        return (await apiClient.get<Response<string>>(`api/request-destroy-ticket-order/${encodeURIComponent(requestDestroyTicketOrderId)}/excel`)).data.data;
    }
}