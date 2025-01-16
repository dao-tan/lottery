import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { PaymentProposalTicketUnusualCreateReq, PaymentProposalTicketUnusualDetailRes, PaymentProposalTicketUnusualParams, PaymentProposalTicketUnusualRes, PaymentProposalTicketUnusualStatusUpdateReq, PaymentProposalTicketUnusualUpdateReq, PaymentProposalTicketUnusualWorkflowUpdateReq } from "./types";


export const PaymentProposalTicketUnusualRepository = {
    async getAll(filter: PaymentProposalTicketUnusualParams) {
        var res = (await apiClient.get<Response<PaymentProposalTicketUnusualRes[]>>('api/payment-proposal-ticket-unusual', {
            params: filter
        })).data.data;
        console.log(res, filter);

        return res;
    },
    async getById(id: string) {
        return (await apiClient.get<Response<PaymentProposalTicketUnusualRes>>(`api/payment-proposal-ticket-unusual/${encodeURIComponent(id)}`)).data.data
    },
    async create(body: PaymentProposalTicketUnusualCreateReq) {
        return (await apiClient.post<Response<PaymentProposalTicketUnusualRes>>('api/payment-proposal-ticket-unusual', body)).data.data
    },
    async update(id: string, body: PaymentProposalTicketUnusualUpdateReq) {
        return (await apiClient.put<Response<PaymentProposalTicketUnusualRes>>(`api/payment-proposal-ticket-unusual/${encodeURIComponent(id)}`, body)).data.data

    },
    async delete(id: string) {
        return (await apiClient.delete<Response<PaymentProposalTicketUnusualRes>>(`api/payment-proposal-ticket-unusual/${encodeURIComponent(id)}`)).data.data
    },
    async isTicketInAnotherDetail(id: string, ticketId: string) {
        return (await apiClient.get<Response<boolean>>(`api/payment-proposal-ticket-unusual/${encodeURIComponent(id)}/is-exist-in-another-detail/${encodeURIComponent(ticketId)}`)).data.data
    },
    async updateStatus(id: string, req: PaymentProposalTicketUnusualStatusUpdateReq) {
        return (await apiClient.put<Response<PaymentProposalTicketUnusualRes>>(`api/payment-proposal-ticket-unusual/${encodeURIComponent(id)}/status`, req)).data.data
    },
    async updateWorkflow(id: string, req: PaymentProposalTicketUnusualWorkflowUpdateReq) {
        return (await apiClient.put<Response<PaymentProposalTicketUnusualRes>>(`api/payment-proposal-ticket-unusual/${encodeURIComponent(id)}/workflow`, req)).data.data
    },
    async getDetail(startDate: string, endDate: string) {
        return (await apiClient.get<Response<PaymentProposalTicketUnusualDetailRes[]>>(`api/payment-proposal-ticket-unusual/detail`, {
            params: { startDate, endDate }
        })).data.data
    },

};
