import { useQuery, useQueryClient } from "@tanstack/react-query";
import { TicketReturnCounting2ndOrderService } from "./ticket-return-counting-2nd-order.service";
import { ReturnOrderReportParams } from "./types";

const enum TicketReturnCounting2ndOrderQueryKey {
    getReportDetail = 'getReportDetail',
}
  
const useGetReportDetailQuery = (params?: ReturnOrderReportParams) => {
return useQuery({
    enabled: !!params?.ticketPeriodId,
    queryKey: [TicketReturnCounting2ndOrderQueryKey.getReportDetail, params],
    queryFn: () => TicketReturnCounting2ndOrderService.getReportDetail(params),
});
};

export const useTicketReturnCounting2ndOrderAgency = () => {
    const client = useQueryClient();
    const invalidateQuery = (queryKeys: TicketReturnCounting2ndOrderQueryKey[]) =>
      client.invalidateQueries({
        queryKey: queryKeys,
      });
  
    return {
      invalidateQuery,
      useGetReportDetailQuery
    };
};
