import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TicketReturnOrderCompanyService } from './ticket-return-order-company.service';
import { AxiosError } from 'axios';
import { CompanyTicketReturnOrderUpdateReq, CompanyTicketReturnOrderCreateReq } from './types';
import { ReturnOrderParams } from '../ticket-return-order-agency/types';
import { PaymentOrderUpdateWorkflowRequestReq } from '../paymen-order/types';



const enum TicketReturnOrderQueryKey {
  getAllTicketRewardCompany = 'getAllTicketRewardCompany',
  getByIdTicketRewardCompany = 'getByIdTicketRewardCompany',
  getReturnAtZoneReport = 'getReturnAtZoneReport',
  getTicketConsumptionResultSummaryReport = 'getTicketConsumptionResultSummaryReport',
  getTicketPeriodConsumedReport = 'getTicketPeriodConsumedReport',
  getMonthlyConsumedReport = 'getMonthlyConsumedReport',
  getConsumedReportByTimeFilter = 'getConsumedReportByTimeFilter',
  useGetReturnedTicketZonePeriodReport = 'useGetReturnedTicketZonePeriodReport',
    useGetReturnedTicketZonePeriodAgencyReport = 'useGetReturnedTicketZonePeriodAgencyReport',
  exportExcelReturnedTicketZonePeriodReport ='exportExcelReturnedTicketZonePeriodReport',
  exportExcelReturnAtZoneReport = 'exportExcelReturnAtZoneReport',
  exportPdfReturnedTicketZonePeriodReport = 'exportPdfReturnedTicketZonePeriodReport',
  exportExcelTicketPeriodConsumedReport = 'exportExcelTicketPeriodConsumedReport',
  exportExcelTicketConsumptionResultSummaryReport = 'exportExcelTicketConsumptionResultSummaryReport',
  exportPdfTicketConsumptionResultSummaryReport = 'exportPdfTicketConsumptionResultSummaryReport',
}

const useGetAllTicketReturnOrderCompanyQuery = (params?: ReturnOrderParams) => {
  return useQuery({
    // enabled: !!params?.CompanyId,
    queryKey: [TicketReturnOrderQueryKey.getAllTicketRewardCompany,params],
    queryFn: () => TicketReturnOrderCompanyService.getAll(params),
  });
};
const useTicketReturnOrderCompanyByIdQuery = (id: string) => {
  return useQuery({
    enabled: !!id,
    queryKey: [TicketReturnOrderQueryKey.getByIdTicketRewardCompany,id],
    queryFn: () => TicketReturnOrderCompanyService.getById(id),
  });
};
const useTickerReturnOrderCompanyUpdateMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string , body:CompanyTicketReturnOrderUpdateReq}) =>
      TicketReturnOrderCompanyService.update(id, body),
      onSuccess: (_, { id }) => {
      client.invalidateQueries({
        queryKey: [TicketReturnOrderQueryKey.getByIdTicketRewardCompany, id],
      });
      client.invalidateQueries({
        queryKey: [TicketReturnOrderQueryKey.getAllTicketRewardCompany],
      });
    },
  });
};
const useTickerReturnOrderCompanyCreateMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ body }: { body: CompanyTicketReturnOrderCreateReq }) => {

      try {
        const response = await TicketReturnOrderCompanyService.create(body);
        return response;
      } catch (error:any) {
        console.log(error);

        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
    },
    onError: (error: any) => {
     // console.error("Error creating ticket reward order:", error.message);
    },
     onSuccess: () => {
      client.invalidateQueries({
        queryKey: [TicketReturnOrderQueryKey.getAllTicketRewardCompany],
      });
    },
  });
};
const useUpdateWorkflowRequestCompanyMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, request }: { id: string, request: PaymentOrderUpdateWorkflowRequestReq}) => {
      try {
        const response = await TicketReturnOrderCompanyService.updateWorkflowRequest(id, request);
        return response;
      } catch (error:any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
    },
      onSuccess: (_, { id }) => {
        client.invalidateQueries({
        queryKey: [TicketReturnOrderQueryKey.getByIdTicketRewardCompany, id],
      });
      client.invalidateQueries({
        queryKey: [TicketReturnOrderQueryKey.getAllTicketRewardCompany],
      });
    },
  });
};
const useGetReturnAtZoneReportReturnAtZoneReport = (params: { ticketPeriodId?: string, agencyId?: string, provinceId?: string }) => {
  return useQuery({
    queryKey: [TicketReturnOrderQueryKey.getReturnAtZoneReport, params],
    queryFn: () => TicketReturnOrderCompanyService.getReturnAtZoneReportReturnAtZoneReport(params),
  });
}
const useGetTicketConsumptionResultSummaryReport = (query: {
        ticketPeriodId?: string,
        startDate?: string,
        endDate?: string
    }) => {
  return useQuery({
    queryKey: [TicketReturnOrderQueryKey.getTicketConsumptionResultSummaryReport,query.ticketPeriodId, query.startDate, query.endDate],
    queryFn: () => TicketReturnOrderCompanyService.getTicketConsumptionResultSummaryReport(query),
   // enabled: !!query.ticketPeriodId,
  });
};
const useGetTicketPeriodConsumedReport = (query: {
        ticketPeriodId?: string, agencyId?: string, provinceId?: string, isAgency?: boolean
    }) => {
  return useQuery({
    queryKey: [TicketReturnOrderQueryKey.getTicketPeriodConsumedReport,query],
    queryFn: () => TicketReturnOrderCompanyService.getTicketPeriodConsumedReport(query),
    enabled: !!query.ticketPeriodId ,
  });
};
const useGetMonthlyConsumedReport = (query: {
    startDate?: string,
    endDate?: string,
    provinceId?: string,
    agencyId?: string,
    ticketTypePriceId?: string,
    isAgency?: boolean
  }) => {
  return useQuery({
    queryKey: [TicketReturnOrderQueryKey.getMonthlyConsumedReport,query],
    queryFn: () => TicketReturnOrderCompanyService.getMonthlyConsumedReport(query)
  });
};
const useGetConsumedReportByTimeFilter = (query: {
      startDate?: string,
      endDate?: string,
      provinceId?: string,
      agencyId?: string,
      ticketTypePriceId?: string,
      isAgency?: boolean
    }) => {
  return useQuery({
    queryKey: [TicketReturnOrderQueryKey.getConsumedReportByTimeFilter,query],
    queryFn: () => TicketReturnOrderCompanyService.getConsumedReportByTimeFilter(query)
  });
};
const useGetReturnedTicketZonePeriodReport = (query: {
        ticketPeriodId?: string, agencyId?: string, provinceId?: string
    }) => {
  return useQuery({
    queryKey: [TicketReturnOrderQueryKey.useGetReturnedTicketZonePeriodReport,query],
    queryFn: () => TicketReturnOrderCompanyService.getReturnedTicketZonePeriodReport(query),
    enabled: !!query.ticketPeriodId,
  });
};
const useGetReturnedTicketZonePeriodAgencyReport = (query: {
        ticketPeriodId?: string, agencyId?: string, provinceId?: string
    }) => {
  return useQuery({
    queryKey: [TicketReturnOrderQueryKey.useGetReturnedTicketZonePeriodAgencyReport,query],
    queryFn: () => TicketReturnOrderCompanyService.getReturnedTicketZonePeriodReport(query),
    enabled:  !!query.agencyId,
  });
};
const useExportExcelReturnedTicketZonePeriodReport = (query: {
    ticketPeriodId?: string, agencyId?: string, provinceId?: string
}) => {
    return useQuery({
        queryKey: [TicketReturnOrderQueryKey.exportExcelReturnedTicketZonePeriodReport, query],
        queryFn: async () => {
           try {
      const response = await TicketReturnOrderCompanyService.exportExcelReturnedTicketZonePeriodReport(query);
        return response;
      } catch (error:any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
        },
        enabled: false,
        retry: false, // Không retry nếu lỗi
    });
};
// Báo cáo theo dõi vé trả lại các khu vực theo kỳ vé
const useExportExcelReturnAtZoneReportQuery = (params : { ticketPeriodId?: string, agencyId?: string, provinceId?: string}) => {
    return useQuery({
        queryKey: [TicketReturnOrderQueryKey.exportExcelReturnAtZoneReport, params],
        queryFn: () =>  {
           try {
      const response = TicketReturnOrderCompanyService.exportExcelReturnAtZoneReport(params)
        return response;
      } catch (error:any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
        },
        enabled: false,
        retry: false, // Không retry nếu lỗi
    });
};
// Báo cáo nhanh kỳ vé xuất excel
const useExportExcelReturnedTicketZonePeriodReportQuery = (params : {ticketPeriodId?: string, agencyId?: string, provinceId?: string}) => {
  return useQuery({
      queryKey: [TicketReturnOrderQueryKey.exportExcelReturnedTicketZonePeriodReport, params],
      queryFn: () =>  {
           try {
      const response = TicketReturnOrderCompanyService.exportExcelReturnedTicketZonePeriodReport(params)
        return response;
      } catch (error:any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
        },
        enabled: false,
        retry: false, // Không retry nếu lỗi
    });
};
// Báo cáo nhanh kỳ vé in pdf
const useExportPdfReturnedTicketZonePeriodReportQuery = (params : {ticketPeriodId?: string, agencyId?: string, provinceId?: string}) => {
  return useQuery({
      queryKey: [TicketReturnOrderQueryKey.exportPdfReturnedTicketZonePeriodReport, params],
      queryFn: () =>  {
           try {
      const response = TicketReturnOrderCompanyService.exportPdfReturnedTicketZonePeriodReport(params)
        return response;
      } catch (error:any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
        },
        enabled: false,
        retry: false, // Không retry nếu lỗi
    });
};
// Báo cáo tiêu thụ kỳ vé xuất excel
const useExportExcelTicketPeriodConsumedReportQuery = (params : {ticketPeriodId?: string, agencyId?: string, provinceId?: string}) => {
  return useQuery({
      queryKey: [TicketReturnOrderQueryKey.exportExcelTicketPeriodConsumedReport, params],
      queryFn: () =>  {
           try {
      const response = TicketReturnOrderCompanyService.exportExcelTicketPeriodConsumedReport(params)
        return response;
      } catch (error:any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
        },
        enabled: false,
        retry: false, // Không retry nếu lỗi
    });
};
// Báo cáo tổng hợp kết quả tiêu thụ vé excel
const useExportExcelTicketConsumptionResultSummaryReportQuery = (params : {ticketPeriodId?: string, agencyId?: string, provinceId?: string}) => {
  return useQuery({
      queryKey: [TicketReturnOrderQueryKey.exportExcelTicketConsumptionResultSummaryReport, params],
      queryFn: () =>  {
           try {
      const response = TicketReturnOrderCompanyService.exportExcelTicketConsumptionResultSummaryReport(params)
        return response;
      } catch (error:any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
        },
        enabled: false,
        retry: false, // Không retry nếu lỗi
    });
};
// Báo cáo tổng hợp kết quả tiêu thụ vé in pdf
const useExportPdfTicketConsumptionResultSummaryReportQuery = (params : {ticketPeriodId?: string, agencyId?: string, provinceId?: string}) => {
  return useQuery({
      queryKey: [TicketReturnOrderQueryKey.exportPdfTicketConsumptionResultSummaryReport, params],
      queryFn: () =>  {
           try {
      const response = TicketReturnOrderCompanyService.exportPdfTicketConsumptionResultSummaryReport(params)
        return response;
      } catch (error:any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
        },
        enabled: false,
        retry: false, // Không retry nếu lỗi
    });
};

export const useTicketReturnOrderCompany = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: TicketReturnOrderQueryKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });

  return {
    invalidateQuery,
    useGetAllTicketReturnOrderCompanyQuery,
    useTicketReturnOrderCompanyByIdQuery,
    useTickerReturnOrderCompanyUpdateMutation,
    useTickerReturnOrderCompanyCreateMutation,
    useUpdateWorkflowRequestCompanyMutation,
    useGetReturnAtZoneReportReturnAtZoneReport,
    useGetTicketConsumptionResultSummaryReport,
    useGetTicketPeriodConsumedReport,
    useGetMonthlyConsumedReport,
    useGetConsumedReportByTimeFilter,
    useGetReturnedTicketZonePeriodReport,
    useExportExcelReturnedTicketZonePeriodReport,
    useExportExcelReturnAtZoneReportQuery,
    useExportExcelReturnedTicketZonePeriodReportQuery,
    useExportPdfReturnedTicketZonePeriodReportQuery,
    useExportExcelTicketPeriodConsumedReportQuery,
    useExportExcelTicketConsumptionResultSummaryReportQuery,
    useExportPdfTicketConsumptionResultSummaryReportQuery,
    useGetReturnedTicketZonePeriodAgencyReport
  };
};