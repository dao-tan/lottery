import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { PaymentOrderCreateReq, PaymentOrderRes, PaymentOrderUpdateReq, PaymentOrderUpdateWorkflowRequestReq, SearchParam,  } from "./types";


export const PaymentOrderService = {
    // async getAllFiles(pageId: string, pageKey?: string) {
    //     return (await apiClient.get<Response<FileRes[]>>(`/api/files/${pageId}`, { params: {  pageKey: pageKey, },
    //     })).data.data;
    // },
  async  getAll(param: SearchParam) {
        return (await apiClient.get<Response<PaymentOrderRes[]>>('/api/payment-orders', {
            params: { ...param }
        })).data.data;
    },

 async   getById(id: string) {
        return (await apiClient.get<Response<PaymentOrderRes>>(`/api/payment-orders/${encodeURIComponent(id)}`)).data.data
    },

   async create(body: PaymentOrderCreateReq) {
        return (await apiClient.post<Response<PaymentOrderRes>>('/api/payment-orders', body)).data.data
    },

  async  update(id: string, body: PaymentOrderUpdateReq) {
        return (await apiClient.put<Response<PaymentOrderRes>>(`/api/payment-orders/${encodeURIComponent(id)}`, body)).data.data
    },

  async  delete(id: string) {
        return (await apiClient.delete<Response<PaymentOrderRes>>(`/api/payment-orders/${encodeURIComponent(id)}`)).data.data
    },

    // Patch update work flow request an existing ticket work order
  async  updateWorkflowRequest(id: string, request: PaymentOrderUpdateWorkflowRequestReq) {
        return (await apiClient.put<Response<PaymentOrderRes>>(`/api/payment-orders/${encodeURIComponent(id)}/workflow-request`, request)).data.data;
    }
};
