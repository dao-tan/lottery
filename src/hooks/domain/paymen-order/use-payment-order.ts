import { getAllItems } from './../../../common/local_storage';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PaymentOrderService } from './paymen-order.service';
import { AxiosError } from 'axios';
import { PaymentOrderCreateReq, PaymentOrderUpdateReq, PaymentOrderUpdateWorkflowRequestReq, SearchParam } from './types';



const enum paymentOrderKey {
  getAllPaymentOrder = 'getAllPaymentOrder',
  getPaymentOrderById = 'getPaymentOrderById',
}

const usePaymentOrderByIdQuery = (id: string,) => {
  return useQuery({
    queryKey: [paymentOrderKey.getPaymentOrderById],
    queryFn: () => PaymentOrderService.getById(id),
  });
};
const useGetAllPaymentOrderQuery = (param: SearchParam) => {
  return useQuery({
    queryKey: [paymentOrderKey.getPaymentOrderById,param],
    queryFn: () => PaymentOrderService.getAll(param),
  });
};
const useUpdateWorkflowRequestMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, request }: { id: string, request: PaymentOrderUpdateWorkflowRequestReq}) => {
      try {
        const response = await PaymentOrderService.updateWorkflowRequest(id, request);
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
        queryKey: [paymentOrderKey.getAllPaymentOrder],
      });
    },
  });
};
const useUpdatePaymentMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, req }: { id: string, req: PaymentOrderUpdateReq}) => {
      try {
        const response = await PaymentOrderService.update(id, req);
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
        queryKey: [paymentOrderKey.getAllPaymentOrder],
      });
    },
  });
};
const useCreatePaymentMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: async (req: PaymentOrderCreateReq) => {
      try {
        const response = await PaymentOrderService.create(req);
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
        queryKey: [paymentOrderKey.getAllPaymentOrder],
      });
    },
  });
};
export const usePaymentOrder = () => {
   const client = useQueryClient();
  const invalidateQuery = (queryKeys: paymentOrderKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    usePaymentOrderByIdQuery,
    useGetAllPaymentOrderQuery,
    useUpdateWorkflowRequestMutation,
    useUpdatePaymentMutation,
 useCreatePaymentMutation
  };
};