import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { RewardOrderParams } from '../ticket-reward-order/types';
import { PaymentProposalTicketUnusualParams, PaymentProposalTicketUnusualUpdateReq, PaymentProposalTicketUnusualWorkflowUpdateReq } from './types';
import { PaymentProposalTicketUnusualRepository } from './paymentProposalTicketUnusualRepo';



const enum PaymentProposalTicketUnusualQueryKey {
  getAllPaymentProposalTicketUnusual = 'getAllPaymentProposalTicketUnusual',
  getByIdPaymentProposalTicketUnusual = 'getByIdPaymentProposalTicketUnusual',
}
export { PaymentProposalTicketUnusualQueryKey as TicketRewardOrderQueryKey };

const useGetAllPaymentProposalTicketUnusualQuery = (params?: PaymentProposalTicketUnusualParams) => {
  return useQuery({
    queryKey: [PaymentProposalTicketUnusualQueryKey.getAllPaymentProposalTicketUnusual,params],
    queryFn: () => PaymentProposalTicketUnusualRepository.getAll(params),
  });
};

const usePaymentProposalTicketUnusualByIdQuery = (id: string) => {
  return useQuery({
    queryKey: [PaymentProposalTicketUnusualQueryKey.getByIdPaymentProposalTicketUnusual,id],
    queryFn: () => PaymentProposalTicketUnusualRepository.getById(id),
  });
};
const usePaymentProposalTicketUnusualUpdateMutation = () => {
     const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string , body:PaymentProposalTicketUnusualUpdateReq}) =>
      PaymentProposalTicketUnusualRepository.update(id, body),
     onSuccess: (_, { id }) => {
      client.invalidateQueries({
        queryKey: [PaymentProposalTicketUnusualQueryKey.getByIdPaymentProposalTicketUnusual, id],
      });
      client.invalidateQueries({
        queryKey: [PaymentProposalTicketUnusualQueryKey.getAllPaymentProposalTicketUnusual],
      });

    },
  });
};
const usePaymentProposalTicketUnusualUpdateWorkFlowMutation = () => {
     const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string , body:PaymentProposalTicketUnusualWorkflowUpdateReq}) =>
      PaymentProposalTicketUnusualRepository.updateWorkflow(id, body),
     onSuccess: (_, { id }) => {
      client.invalidateQueries({
        queryKey: [PaymentProposalTicketUnusualQueryKey.getByIdPaymentProposalTicketUnusual, id],
      });
      client.invalidateQueries({
        queryKey: [PaymentProposalTicketUnusualQueryKey.getAllPaymentProposalTicketUnusual],
      });

    },
  });
};
export const usePaymentProposalTicketUnusual = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: PaymentProposalTicketUnusualQueryKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });

  return {
    invalidateQuery,
    useGetAllPaymentProposalTicketUnusualQuery,
    usePaymentProposalTicketUnusualByIdQuery,
    usePaymentProposalTicketUnusualUpdateMutation,
    usePaymentProposalTicketUnusualUpdateWorkFlowMutation
  };
};