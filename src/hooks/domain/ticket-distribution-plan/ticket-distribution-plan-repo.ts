import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { SearchParam, TicketDistributionPlanCreateReq, TicketDistributionPlanReportAgencyRes, TicketDistributionPlanReportRes, TicketDistributionPlanRes, TicketDistributionPlanUpdateReq, TicketDistributionPlanUpdateWorkflowRequestReq } from "./types";
export const TicketDistributionPlanService = {

    async getAll(params?: SearchParam) {
        return (await apiClient.get<Response<TicketDistributionPlanRes[]>>('api/ticket-distribution-plans', { params })).data.data;
    },

    async getById(id: string) {
        return (await apiClient.get<Response<TicketDistributionPlanRes>>(`api/ticket-distribution-plans/${encodeURIComponent(id)}`)).data.data;
    },

    async create(body: TicketDistributionPlanCreateReq) {
        return (await apiClient.post<Response<TicketDistributionPlanRes>>('api/ticket-distribution-plans', body)).data.data;
    },

    async update(id: string, body: TicketDistributionPlanUpdateReq) {
        return (await apiClient.put<Response<TicketDistributionPlanRes>>(`api/ticket-distribution-plans/${encodeURIComponent(id)}`, body)).data.data;
    },

    async delete(id: string) {
        return (await apiClient.delete<Response<TicketDistributionPlanRes>>(`api/ticket-distribution-plans/${encodeURIComponent(id)}`)).data.data;
    },

    async updateWorkflowRequest(id: string, request: TicketDistributionPlanUpdateWorkflowRequestReq) {
        return (await apiClient.put<Response<TicketDistributionPlanRes>>(`api/ticket-distribution-plans/${encodeURIComponent(id)}/workflow-request`, request)).data.data;
    },

    async exportExcel(id: string) {
        return (await apiClient.get<Response<string>>(`api/ticket-distribution-plans/${encodeURIComponent(id)}/export`)).data.data;
    },
    async getReport(param?: { ticketPeriodId?: string, zoneId?: string, agencyId?: string }) {
        console.log(param);

        return (await apiClient.get<Response<TicketDistributionPlanReportRes[]>>(`api/ticket-distribution-plans/report`,
            {
                params: { ...param }
            })).data.data;
    },
    async exportReportExcel(params?: { ticketPeriodId?: string, zoneId?: string, agencyId?: string }) {
        return (await apiClient.get<Response<string>>(`api/ticket-distribution-plans/export-report`, { params })).data.data;
    },
     async getReportByCurrentAgency(params?: {agencyId?: string})
    {
        return (await apiClient.get<Response<TicketDistributionPlanReportAgencyRes[]>>(`api/ticket-distribution-plans/report-current-agency`, {params})).data.data
    }

};