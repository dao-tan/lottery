import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TicketPeriodService } from './ticket-period.service';
import { AxiosError } from 'axios';



const enum TicketPeriodKey {
  getAllTicketPeriod = 'getAllTicketPeriod',
  getTicketPeriodById = 'getTicketPeriodById',
}
const userGetAllTicketPeriod = (params?: { ticketPeriodId?: string, startDate?: string, endDate?: string, ticketPeriodStatusId?: string, hasPrintingStockIn?: boolean,  ticketTypePriceId?: string, hasTicketReturnLiquidatorRequestOrder?:boolean }) => {
  return useQuery({
    queryKey: [TicketPeriodKey.getAllTicketPeriod,params],
    queryFn: () => TicketPeriodService.get(params),
  });
};
const useGetAllTicketRewardByTicketPeriod= (params?: { ticketPeriodId: string}) => {
  return useQuery({
    queryKey: [TicketPeriodKey.getTicketPeriodById,params],
    queryFn: () => TicketPeriodService.get(params),
    enabled: !!params?.ticketPeriodId,
  });
};


export const useTicketPeriod = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: TicketPeriodKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    userGetAllTicketPeriod,
    useGetAllTicketRewardByTicketPeriod
  };
}