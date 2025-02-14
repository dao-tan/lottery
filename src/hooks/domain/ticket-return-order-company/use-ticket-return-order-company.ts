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
  useGetReturnedTicketZonePeriodReport = 'useGetReturnedTicketZonePeriodReport',
  exportExcelReturnedTicketZonePeriodReport ='exportExcelReturnedTicketZonePeriodReport'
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
const useGetTicketConsumptionResultSummaryReport = (query: {ticketPeriodId: string}) => {
  return useQuery({
    queryKey: [TicketReturnOrderQueryKey.getTicketConsumptionResultSummaryReport,query],
    queryFn: () => TicketReturnOrderCompanyService.getTicketConsumptionResultSummaryReport(query),
    enabled: !!query.ticketPeriodId,
  });
};
const useGetTicketPeriodConsumedReport = (query: {
        ticketPeriodId?: string, agencyId?: string, provinceId?: string
    }) => {
  return useQuery({
    queryKey: [TicketReturnOrderQueryKey.getTicketPeriodConsumedReport,query],
    queryFn: () => TicketReturnOrderCompanyService.getTicketPeriodConsumedReport(query),
    enabled: !!query.ticketPeriodId,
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
    useGetReturnedTicketZonePeriodReport,
    useExportExcelReturnedTicketZonePeriodReport
  };
};