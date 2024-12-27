import { tap } from "lodash";
import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { SearchParam } from "../paymen-order/types";
import { BankTransferRequestOrderRes, BankTransferRequestOrderCreateReq, BankTransferRequestOrderUpdateReq, BankTransferRequestOrderUpdateWorkflowRequestReq } from "./type";


export const BankTransferRequestOrderService = {
async getAll(param: SearchParam) {
        return( await apiClient.get<Response<BankTransferRequestOrderRes[]>>('api/bank-transfer-request-orders', {
            params: { ...param }
        })).data.data;
    },

   async getById(id: string) {
        return (await apiClient.get<Response<BankTransferRequestOrderRes>>(`api/bank-transfer-request-orders/${encodeURIComponent(id)}`)).data.data
    },

   async create(body: BankTransferRequestOrderCreateReq) {
        return (await apiClient.post<Response<BankTransferRequestOrderRes>>('api/bank-transfer-request-orders', body)).data.data
    },

  async  update(id: string, body: BankTransferRequestOrderUpdateReq) {
      return (await apiClient.put<Response<BankTransferRequestOrderRes>>(`api/bank-transfer-request-orders/${encodeURIComponent(id)}`, body)).data.data

    },

  async  delete(id: string) {
        return (await apiClient.delete<Response<BankTransferRequestOrderRes>>(`api/bank-transfer-request-orders/${encodeURIComponent(id)}`)).data.data
    },

   async updateWorkflowRequest(id: string, request: BankTransferRequestOrderUpdateWorkflowRequestReq) {
        return (await apiClient.put<Response<BankTransferRequestOrderRes>>(`api/bank-transfer-request-orders/${encodeURIComponent(id)}/workflow-request`, request)).data.data;
    }
};
