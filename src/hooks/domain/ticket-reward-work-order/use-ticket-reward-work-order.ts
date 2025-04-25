import { getAllItems } from '../../../common/local_storage';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TicketRewardWorkOrderService } from './ticket-reward-work-order.service';
import { SearchTicketRewardWordOrderParam, TicketRewardedWorkOrderCreateReq, TicketRewardedWorkOrderUpdateReq, TicketRewardedWorkOrderUpdateStatusReq, TicketRewardedWorkOrderUpdateWorkflowRequestReq } from './types';



const enum TicketRewardWorkOrderKey {
  getAllTicketRewardWordOrder = 'getAllTicketRewardWordOrder',
  getTicketRewardWordOrderById = 'getTicketRewardWordOrderById',
  getTotalRewardReport = 'getTotalRewardReport',
  getTotalRewardReportAgency = 'getTotalRewardReportAgency',
  getTotalRewardReportAgencyByWeek = 'getTotalRewardReportAgencyByWeek',
  getTotalRewardReportAgencyByMonth = 'getTotalRewardReportAgencyByMonth',
  getTotalRewardReportAgencyByQuarter = 'getTotalRewardReportAgencyByQuarter',
  getTotalRewardReportAgencyByYear = 'getTotalRewardReportAgencyByYear'

}

const useTicketRewardWordOrderByIdQuery = (id: string,) => {
  return useQuery({
    queryKey: [TicketRewardWorkOrderKey.getTicketRewardWordOrderById, id],
    queryFn: () => TicketRewardWorkOrderService.getById(id),
  });
};
const useGetAllTicketRewardWorkOrderQuery = (param: SearchTicketRewardWordOrderParam) => {
  return useQuery({
    queryKey: [TicketRewardWorkOrderKey.getAllTicketRewardWordOrder, param],
    queryFn: () => TicketRewardWorkOrderService.getAll(param),
  });
};
const useUpdateWorkflowRequestMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, request }: { id: string, request: TicketRewardedWorkOrderUpdateWorkflowRequestReq }) => {
      try {
        const response = await TicketRewardWorkOrderService.updateWorkflowRequest(id, request);
        return response;
      } catch (error: any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
    },
    onSuccess: (_, { id }) => {
      client.invalidateQueries({
        queryKey: [TicketRewardWorkOrderKey.getTicketRewardWordOrderById, id],
      });
      client.invalidateQueries({
        queryKey: [TicketRewardWorkOrderKey.getAllTicketRewardWordOrder],
      });
    },
  });
};
const useUpdateStatusMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, req }: { id: string, req: TicketRewardedWorkOrderUpdateStatusReq }) => {
      try {
        const response = await TicketRewardWorkOrderService.updateStatus(id, req);
        return response;
      } catch (error: any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
    },
    onSuccess: (_, { id }) => {
      console.log('id', id);

      client.invalidateQueries({
        queryKey: [TicketRewardWorkOrderKey.getTicketRewardWordOrderById, id],
      });
      client.invalidateQueries({
        queryKey: [TicketRewardWorkOrderKey.getAllTicketRewardWordOrder],
      });
    },
  });
};
const useUpdateTicketRewardWorkOrderMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, req }: { id: string, req: TicketRewardedWorkOrderUpdateReq }) => {
      try {
        const response = await TicketRewardWorkOrderService.update(id, req);
        return response;
      } catch (error: any) {
        console.log(error);
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
    },

    onSuccess: (_, { id }) => {
      client.invalidateQueries({
        queryKey: [TicketRewardWorkOrderKey.getTicketRewardWordOrderById, id],
      });
      client.invalidateQueries({
        queryKey: [TicketRewardWorkOrderKey.getAllTicketRewardWordOrder],
      });
    },
  });
};
const useCreateTicketRewardWorkOrderMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (req: TicketRewardedWorkOrderCreateReq) => {
      try {
        const response = await TicketRewardWorkOrderService.add(req);
        return response;
      } catch (error: any) {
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
        queryKey: [TicketRewardWorkOrderKey.getAllTicketRewardWordOrder],
      });
    },
  });
};
const useGetTotalRewardReport = (params?: { ticketTypePriceId?: string, startDate?: string, endDate?: string, agencyId?: string, isAgency?: boolean, }) => {
  return useQuery({
    queryKey: [TicketRewardWorkOrderKey.getTotalRewardReport, params],
    queryFn: () => TicketRewardWorkOrderService.getTotalRewardReport(params),
    enabled: !!params.ticketTypePriceId && !!params.startDate && !!params.endDate,
  });
};
const useGetTotalRewardReportAgency = (params?: { ticketTypePriceId?: string, startDate?: string, endDate?: string, agencyId?: string, isAgency?: boolean }) => {
  return useQuery({
    queryKey: [TicketRewardWorkOrderKey.getTotalRewardReportAgency, params],
    queryFn: () => TicketRewardWorkOrderService.getTotalRewardReport(params),
    enabled: !!params.ticketTypePriceId && !!params.startDate && !!params.endDate && !!params.agencyId,
  });
};
const useGetTotalRewardReportByWeekAgency = (params?: { ticketTypePriceId?: string, startDate?: string, endDate?: string, agencyId?: string, isAgency?: boolean }) => {
  return useQuery({
    queryKey: [TicketRewardWorkOrderKey.getTotalRewardReportAgencyByWeek, params],
    queryFn: () => TicketRewardWorkOrderService.getTotalRewardReport(params),
    enabled:  !!params.startDate && !!params.endDate && !!params.agencyId,
  });
};
const useGetTotalRewardReportByMonthAgency = (params?: { ticketTypePriceId?: string, startDate?: string, endDate?: string, agencyId?: string, isAgency?: boolean }) => {
  return useQuery({
    queryKey: [TicketRewardWorkOrderKey.getTotalRewardReportAgencyByMonth, params],
    queryFn: () => TicketRewardWorkOrderService.getTotalRewardReport(params),
    enabled:  !!params.startDate && !!params.endDate && !!params.agencyId,
  });
};
const useGetTotalRewardReportByQuarterAgency = (params?: { ticketTypePriceId?: string, startDate?: string, endDate?: string, agencyId?: string, isAgency?: boolean }) => {
  return useQuery({
    queryKey: [TicketRewardWorkOrderKey.getTotalRewardReportAgencyByQuarter, params],
    queryFn: () => TicketRewardWorkOrderService.getTotalRewardReport(params),
    enabled:  !!params.startDate && !!params.endDate && !!params.agencyId,
  });
};
const useGetTotalRewardReportByYearAgency = (params?: { ticketTypePriceId?: string, startDate?: string, endDate?: string, agencyId?: string, isAgency?: boolean }) => {
  return useQuery({
    queryKey: [TicketRewardWorkOrderKey.getTotalRewardReportAgencyByQuarter, params],
    queryFn: () => TicketRewardWorkOrderService.getTotalRewardReport(params),
    enabled:  !!params.startDate && !!params.endDate && !!params.agencyId,
  });
};
export const useTicketRewardWorkOrder = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: TicketRewardWorkOrderKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useTicketRewardWordOrderByIdQuery,
    useGetAllTicketRewardWorkOrderQuery,
    useUpdateWorkflowRequestMutation,
    useUpdateTicketRewardWorkOrderMutation,
    useCreateTicketRewardWorkOrderMutation,
    useUpdateStatusMutation,
    useGetTotalRewardReport,
    useGetTotalRewardReportAgency,
    useGetTotalRewardReportByWeekAgency,
    useGetTotalRewardReportByMonthAgency,
    useGetTotalRewardReportByQuarterAgency,
    useGetTotalRewardReportByYearAgency
  };
};