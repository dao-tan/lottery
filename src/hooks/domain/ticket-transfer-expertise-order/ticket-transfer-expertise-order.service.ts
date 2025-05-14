import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { TicketRewardedWorkOrderDetailTicketRes, TicketTransferExpertiseOrderCreateReq, TicketTransferExpertiseOrderRes, TicketTransferExpertiseOrderUpdateReq, TicketTransferExpertiseOrderUpdateWorkflowRequestReq } from "./type";
import { StubsCompareReportRes } from "../ticket-comparison/types";


export const TicketTransferExpertiseOrderService = {
    async getAll(param: {textSearch?: string,stubsComparedDateStartDate?: string,stubsComparedDateEndDate?: string,statusId?: string,receiverIds?: string[],deliverIds?: string[], orderStartDate?: string,
        orderEndDate?: string, isUsed?: boolean, hasTicketTransferStorageOrder?: boolean, typePrice?: string}) {
        var res = (await apiClient.get<Response<TicketTransferExpertiseOrderRes[]>>('api/ticket-transfer-expertise-orders', {
            params: { ...param }
        })).data.data;
        console.log(res, param);

        return res ;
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
    },
    async getDetailsFromTicketRewardedWorkOrderDetailTickets(params: {ticketTypePriceId?: string| null, startDate?: string|null, endDate?:string|null}){
        var res =(await apiClient.get<Response<TicketRewardedWorkOrderDetailTicketRes[]>>(`api/ticket-transfer-expertise-orders/details`, {params: { ...params }})).data.data;
        return res;
    },
    async getTransferExpertiseReports(params: { start?: string, end?: string, ticketTypePriceId?: string }) {
        console.log(params);

        var res = (await apiClient.get<Response<StubsCompareReportRes[]>>(`api/ticket-transfer-expertise-orders/transfer-experise-reports`, {
            params: { ...params }
        })).data.data;
        return res;
    }
};
