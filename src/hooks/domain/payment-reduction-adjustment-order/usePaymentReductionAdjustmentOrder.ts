import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PaymentReductionAdjustMentRepository } from "./paymentReductionAdjustmentRepo";

const enum PaymentReductionAdjustMentOrderQueryKey {
    getReportByAgency = 'getReportByAgency'
}

const useGetReportByAgency = (query: {agencyId?: string, startDate?: string, endDate?: string}) => {
    return useQuery({
      queryKey: [PaymentReductionAdjustMentOrderQueryKey.getReportByAgency,query],
      queryFn: () => PaymentReductionAdjustMentRepository.getReportByAgency(query),
      enabled: !!query.agencyId,
    });
};

export const usePaymentReductionAdjustMentOrder = () => {
    const client = useQueryClient();
    const invalidateQuery = (queryKeys: PaymentReductionAdjustMentOrderQueryKey[]) =>
      client.invalidateQueries({
        queryKey: queryKeys,
      });
  
    return {
      invalidateQuery,
      useGetReportByAgency
    };
};