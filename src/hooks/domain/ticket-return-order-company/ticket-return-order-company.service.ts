import { tap } from "lodash";
import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { CompanyTicketReturnOrderRes, CompanyTicketReturnOrderCreateReq, CompanyTicketReturnOrderUpdateReq, TicketReturnAtZoneByPeriodReportRes, TicketConsumptionResultSummaryReportRes, TicketPeriodConsumedReportRes, ReturnedTicketZonePeriodReportRes, ConsumedReportByTimeFilterRes, MonthlyConsumedReportRes } from "./types";
import { ReturnOrderParams } from "../ticket-return-order-agency/types";
import { PaymentOrderUpdateWorkflowRequestReq } from "../paymen-order/types";


export const TicketReturnOrderCompanyService = {
    async getAll(params?: ReturnOrderParams) {
        return (await apiClient.get<Response<CompanyTicketReturnOrderRes[]>>('api/company-ticket-return-orders', {
            params: {...params }
        })).data.data;
    },
    async getById(id: string) {
        return (await apiClient.get<Response<CompanyTicketReturnOrderRes>>(`api/company-ticket-return-orders/${id}`)).data.data
    },
    async create(body: CompanyTicketReturnOrderCreateReq) {
        console.log(body);
        return (await apiClient.post<Response<CompanyTicketReturnOrderRes>>('api/company-ticket-return-orders', body)).data.data
    },
    async  update(id: string, body: CompanyTicketReturnOrderUpdateReq) {
        return (await apiClient.put<Response<CompanyTicketReturnOrderRes>>(`api/company-ticket-return-orders/${id}`, body)).data.data
    },
    async delete(id: string) {
        return (await apiClient.delete<Response<boolean>>(`api/company-ticket-return-orders/${id}`)).data.data;
    },
    async updateWorkflowRequest(id: string, request: PaymentOrderUpdateWorkflowRequestReq) {
        return (await apiClient.put<Response<CompanyTicketReturnOrderRes>>(`/api/company-ticket-return-orders/${encodeURIComponent(id)}/workflow-request`, request)).data.data;
    },
    async getReturnAtZoneReportReturnAtZoneReport(params: { ticketPeriodId?: string, agencyId?: string, provinceId?: string }) {
        return (await (apiClient.get<Response<TicketReturnAtZoneByPeriodReportRes[]>>(`api/company-ticket-return-orders/return-at-zone-by-ticket-period-report`, {
            params: params
        }))).data.data;
    },
  async getReturnedTicketZonePeriodReport(query : {
        ticketPeriodId?: string, agencyId?: string, provinceId?: string, isAgency?: boolean
  }) {
        console.log('aaaaaa');
        return (await (apiClient.get<Response<ReturnedTicketZonePeriodReportRes[]>>(`api/company-ticket-return-orders/returned-ticket-zone-period-report`, {
            params: query
        }))).data.data;
    },
    async getTicketConsumptionResultSummaryReport(query : {
        ticketPeriodId?: string,
        startDate?: string,
        endDate?: string
    }) {
        console.log(query);

        return (await apiClient.get<Response<TicketConsumptionResultSummaryReportRes>>(`/api/company-ticket-return-orders/ticket-consumption-result-summary-report`, {params: {...query}})).data.data;
    },
      async getTicketPeriodConsumedReport(query : {
        ticketPeriodId?: string, agencyId?: string, provinceId?: string, isAgency?: boolean
      }) {
          console.log(query.ticketPeriodId, query.agencyId);

        return (await apiClient.get<Response<TicketPeriodConsumedReportRes[]>>(`api/company-ticket-return-orders/ticket-period-consumed-report`, {
            params: query
        })).data.data;
      },
      async getMonthlyConsumedReport(query : {
        startDate?: string,
        endDate?: string,
        provinceId?: string,
        agencyId?: string,
        ticketTypePriceId?: string,
        isAgency?: boolean
    }) {
        return (await apiClient.get<Response<MonthlyConsumedReportRes[]>>(`api/company-ticket-return-orders/monthly-consumed-report`, {
            params: query
        })).data.data;
      },
      async getConsumedReportByTimeFilter(query : {
        startDate?: string,
        endDate?: string,
        provinceId?: string,
        agencyId?: string,
        ticketTypePriceId?: string,
        isAgency?: boolean
      }) {
          console.log(query.startDate, query.endDate);

        return (await apiClient.get<Response<ConsumedReportByTimeFilterRes[]>>(`api/company-ticket-return-orders/consumed-report-by-time-filter`, {
            params: query
        })).data.data;
      },
  async  exportExcelReturnedTicketZonePeriodReport(query : {
        ticketPeriodId?: string, agencyId?: string, provinceId?: string
    }) {
        return (await apiClient.get<Response<string>>(`api/company-ticket-return-orders/export-returned-ticket-zone-period-report`, {
            params: query
        })).data.data;
    },

    async exportExcelReturnAtZoneReport(params : { ticketPeriodId?: string, agencyId?: string, provinceId?: string}) {
        return (await apiClient.get<Response<string>>(`api/company-ticket-return-orders/export-return-at-zone-by-ticket-period-report`, { params })).data.data;
    },
    // async exportExcelReturnedTicketZonePeriodReport(params : {ticketPeriodId?: string, agencyId?: string, provinceId?: string}) {
    //     return (await apiClient.get<Response<string>>(`api/company-ticket-return-orders/export-returned-ticket-zone-period-report`, { params })).data.data;
    // },
    async exportPdfReturnedTicketZonePeriodReport(params : {ticketPeriodId?: string, agencyId?: string, provinceId?: string}) {
        return (await apiClient.get<Response<string>>(`api/company-ticket-return-orders/export-returned-ticket-zone-period-report-pdf`, { params })).data.data;
    },
    async exportExcelTicketPeriodConsumedReport(params : {ticketPeriodId?: string, agencyId?: string, provinceId?: string}) {
        return (await apiClient.get<Response<string>>(`api/company-ticket-return-orders/export-ticket-period-consumed-report-excel`, { params })).data.data;
    },
    async exportExcelTicketConsumptionResultSummaryReport(params : {ticketPeriodId?: string, startDate?: string, endDate?: string, type?: string}) {
        return (await apiClient.get<Response<string>>(`api/company-ticket-return-orders/export-ticket-consumption-result-summary-report/excel`, { params })).data.data;
    },
    async exportPdfTicketConsumptionResultSummaryReport(params : {ticketPeriodId?: string, startDate?: string, endDate?: string, type?: string}) {
        return (await apiClient.get<Response<string>>(`api/company-ticket-return-orders/export-ticket-consumption-result-summary-report/pdf`, { params })).data.data;
    },
};
