import { apiClient } from "@/src/services/instance";
import { Response } from "@/src/hooks/response.types";
import {
    TicketReturnCounting2stOrderDetailReturnCountingScreenRes} from "@/src/hooks/domain/return-ticket-counting-screen/types";
import { NonConsumedResultReportRes, TicketReturnCounting2stOrderDetailRes, TicketReturnCounting2stOrderReportRes, TicketReturnCounting2stOrderReq, TicketReturnCounting2stOrderRes, TicketReturnCounting2stOrderStatusReq, TicketReturnCounting2stOrderUpdateWorkflowRequestReq } from "./types";
import { TicketReturnAtZoneAfterCountingReportRes, TicketReturnReportByZoneRes } from "../ticket-return-counting-1st-order/types";

export const TicketReturnCounting2stOrderRepo = {
    async get(params?: { starDate?: string, endDate?: string, status?: string, textSearch?: string, zone?: string, isUsed?: boolean }) {
        console.log('params', params);

        return (await apiClient.get<Response<TicketReturnCounting2stOrderRes[]>>(`api/ticket-return-counting-2st-orders`, { params })).data.data;
    },

    async getById(ticketReturnCounting2stOrderId: string) {
        return (await apiClient.get<Response<TicketReturnCounting2stOrderRes>>(`api/ticket-return-counting-2st-orders/${encodeURIComponent(ticketReturnCounting2stOrderId)}`)).data.data;
    },

    async getDetail(params?: {
        codeNumber?: string, status?: string, ticketPeriodId?: string,
        hasTransferOrder?: boolean, startDate?: string, endDate?: string, exceptTransferOrderId?: string
    }) {
        var res = (await apiClient.get<Response<TicketReturnCounting2stOrderDetailRes[]>>(`api/ticket-return-counting-2nd-order-details`, { params })).data.data
        console.log(res.length, params);

        return res ;
    },

    async add(req: TicketReturnCounting2stOrderReq) {
        return (await apiClient.post<Response<TicketReturnCounting2stOrderRes>>(`api/ticket-return-counting-2st-orders`, req)).data.data
    },

    async update(req: TicketReturnCounting2stOrderReq, ticketReturnCounting2stOrderId: string) {
        return (await apiClient.put<Response<TicketReturnCounting2stOrderRes>>(`api/ticket-return-counting-2st-orders/${encodeURIComponent(ticketReturnCounting2stOrderId)}`, req)).data.data
    },
    async updateDetail(req: TicketReturnCounting2stOrderReq, ticketReturnCounting2stOrderId: string) {
        return (await apiClient.put<Response<TicketReturnCounting2stOrderRes>>(`api/ticket-return-counting-2st-orders/${encodeURIComponent(ticketReturnCounting2stOrderId)}/detail`, req)).data.data
    },

    async updateStatus(req: TicketReturnCounting2stOrderStatusReq, ticketReturnCounting2stOrderId: string) {
        var res = (await apiClient.put<Response<TicketReturnCounting2stOrderRes>>(`api/ticket-return-counting-2st-orders/${encodeURIComponent(ticketReturnCounting2stOrderId)}/status`, req)).data.data;
        console.log(res);
        return res;
    },

    async updateWorkflowRequest(ticketReturnCounting2stOrderId: string, req: TicketReturnCounting2stOrderUpdateWorkflowRequestReq) {
        return (await apiClient.put<Response<TicketReturnCounting2stOrderRes>>(`api/ticket-return-counting-2st-orders/${encodeURIComponent(ticketReturnCounting2stOrderId)}/workflow-request`, req)).data.data
    },

    async updateIsUseFalse(ticketReturnCounting2stOrderId: string) {
        return (await apiClient.patch<Response<TicketReturnCounting2stOrderRes>>(`api/ticket-return-counting-2st-orders/${encodeURIComponent(ticketReturnCounting2stOrderId)}/unused`, {})).data.data
    },

    async nextId() {
        return (await apiClient.get<Response<{ id: string }>>(`api/ticket-return-counting-2st-orders/next-id`)).data.data;
    },

    async getReportDetail(params?: { ticketPeriodId?: string, starDate?: string, endDate?: string }) {
        console.log('CALL API', params);
        return (await apiClient.get<Response<TicketReturnCounting2stOrderReportRes[]>>(`api/ticket-return-counting-2st-orders/report`, { params })).data.data;
    },

    async exportExcel(params?: { ticketPeriodId?: string, starDate?: string, endDate?: string }) {
        return (await apiClient.get<Response<string>>(`api/ticket-return-counting-2st-orders/export`, { params })).data.data
    },

    async exportReportExcel(params?: { ticketPeriodId?: string, starDate?: string, endDate?: string }) {
        return (await apiClient.get<Response<string>>(`api/ticket-return-counting-2st-orders/export-report-excel`, { params })).data.data
    },

    async exportReportPdf(params?: { ticketPeriodId?: string, starDate?: string, endDate?: string }) {
        return (await apiClient.get<Response<string>>(`api/ticket-return-counting-2st-orders/export-report-pdf`, { params })).data.data
    },

    async exportPdf(ticketReturnCounting2stOrderId: string) {
        return (await apiClient.get<Response<string>>(`api/ticket-return-counting-2st-orders/${encodeURIComponent(ticketReturnCounting2stOrderId)}/export-pdf`)).data.data;
    },
    async getNonConsumedResultReport(params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) {
       console.log('aaaa',params);
        return (await apiClient.get<Response<NonConsumedResultReportRes[]>>(`api/ticket-return-counting-2st-orders/non-consumpted-result-report`, {params})).data.data;
    },

    async getNonConsumedResultByTicketPeriodReport(params?: { startDate?: string, endDate?: string }) {
        return (await apiClient.get<Response<NonConsumedResultReportRes[]>>(`api/ticket-return-counting-2st-orders/non-consumpted-result-report-by-ticket-period`, {params})).data.data;
    },
    async exportReportByZoneExcel(params?: { zoneId: string, agencyId: string, startDate: string, endDate: string }) {
        return (await apiClient.get<Response<string>>(`api/ticket-return-counting-2st-orders/export-excel-report-by-zone`, { params })).data.data;
    },
    async exportReportByTicketPeriodPdf(params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) {
        return (await apiClient.get<Response<string>>(`api/ticket-return-counting-2st-orders/export-report-by-ticket-period-pdf`, { params })).data.data;
    },
    async exportReportByTicketPeriodExcel(params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) {
        console.log(params);
        return (await apiClient.get<Response<string>>(`api/ticket-return-counting-2st-orders/export-report-by-ticket-period-excel`, { params })).data.data;
    },
    async exportReportByMonthPdf(params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) {
        return (await apiClient.get<Response<string>>(`api/ticket-return-counting-2st-orders/export-report-by-month-pdf`, { params })).data.data;
    },
    async exportReportByMonthExcel(params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) {
        return (await apiClient.get<Response<string>>(`api/ticket-return-counting-2st-orders/export-report-by-month-excel`, { params })).data.data;
    },
    async exportReportByQuarterPdf(params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) {
        return (await apiClient.get<Response<string>>(`api/ticket-return-counting-2st-orders/export-report-by-quarter-pdf`, { params })).data.data;
    },
    async exportReportByQuarterExcel(params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) {
        return (await apiClient.get<Response<string>>(`api/ticket-return-counting-2st-orders/export-report-by-quarter-excel`, { params })).data.data;
    },
    async exportReportByYearPdf(params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) {
        return (await apiClient.get<Response<string>>(`api/ticket-return-counting-2st-orders/export-report-by-year-pdf`, { params })).data.data;
    },
    async exportReportByYearExcel(params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) {
        return (await apiClient.get<Response<string>>(`api/ticket-return-counting-2st-orders/export-report-by-year-excel`, { params })).data.data;
    },
    async getDetailByZone(params?: { zoneId: string, agencyId: string, startDate: string, endDate: string }) {
        return (await apiClient.get<Response<TicketReturnReportByZoneRes[]>>(`api/ticket-return-counting-2st-orders/details-by-zone`, { params })).data.data;
    },
        async getDataQuickReportZoneCurrentAgency(params?: { zoneId: string, ticketPeriodId?: string }) {
        return (await apiClient.get<Response<TicketReturnAtZoneAfterCountingReportRes[]>>(`api/ticket-return-counting-2st-orders/ticket-return-report-at-zone/current-agency`,
            {
                params: { ...params }
            }
        )).data.data
    }

};
