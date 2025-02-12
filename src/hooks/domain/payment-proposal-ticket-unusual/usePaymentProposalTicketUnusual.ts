import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { RewardOrderParams } from '../ticket-reward-order/types';
import { PaymentProposalTicketUnusualCreateReq, PaymentProposalTicketUnusualParams, PaymentProposalTicketUnusualUpdateReq, PaymentProposalTicketUnusualWorkflowUpdateReq } from './types';
import { PaymentProposalTicketUnusualRepository } from './paymentProposalTicketUnusualRepo';



const enum PaymentProposalTicketUnusualQueryKey {
  getAllPaymentProposalTicketUnusual = 'getAllPaymentProposalTicketUnusual',
  getByIdPaymentProposalTicketUnusual = 'getByIdPaymentProposalTicketUnusual',
  getDetail = 'getDetail',
  isTicketInAnotherDetail = 'isTicketInAnotherDetail',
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
const usePaymentProposalTicketUnusualCreateMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: async (req: PaymentProposalTicketUnusualCreateReq) => {
      try {
        const response = await PaymentProposalTicketUnusualRepository.create(req);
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
        queryKey: [PaymentProposalTicketUnusualQueryKey.getAllPaymentProposalTicketUnusual],
      });
    },
  });
};
const useGetDetails = (startDate?: string| null, endDate?:string| null )=>{
  return useQuery({
    enabled:!!startDate && !!endDate, 
    queryKey: [PaymentProposalTicketUnusualQueryKey.getDetail, startDate,endDate],
    queryFn: () => PaymentProposalTicketUnusualRepository.getDetail(startDate, endDate),
  });
}
const useIsTicketInAnotherDetail = (id: string, ticketId: string) => {
  return useQuery({
    queryKey: [PaymentProposalTicketUnusualQueryKey.isTicketInAnotherDetail, id, ticketId],
    queryFn: () => PaymentProposalTicketUnusualRepository.isTicketInAnotherDetail(id, ticketId),
    enabled: !!ticketId,
  });
}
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
    usePaymentProposalTicketUnusualUpdateWorkFlowMutation,
    usePaymentProposalTicketUnusualCreateMutation,
    useGetDetails,
    useIsTicketInAnotherDetail
  };
};