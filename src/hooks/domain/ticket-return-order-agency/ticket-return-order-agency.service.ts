import { tap } from "lodash";
import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { AgencyTicketReturnOrderCreateReq, AgencyTicketReturnOrderRes, AgencyTicketReturnOrderUpdateReq, ReturnOrderParams } from "./types";


export const TicketReturnOrderAgencyService = {
    async getAll(params?: ReturnOrderParams) {
        console.log(params);

        return (await apiClient.get<Response<AgencyTicketReturnOrderRes[]>>('/api/agency-ticket-return-orders', {
            params: { ...params }
        })).data.data;
    },
  async  getById(id: string) {
        return (await apiClient.get<Response<AgencyTicketReturnOrderRes>>(`/api/agency-ticket-return-orders/${id}`)).data.data
    },
    async create(body: AgencyTicketReturnOrderCreateReq) {
       console.log(body);

        return (await apiClient.post<Response<AgencyTicketReturnOrderRes>>('/api/agency-ticket-return-orders', body)).data.data
    },
    async update(id: string, body: AgencyTicketReturnOrderUpdateReq) {
       console.log(body);

        return (await apiClient.put<Response<AgencyTicketReturnOrderRes>>(`/api/agency-ticket-return-orders/${id}`, body)).data.data
    },
 async   delete(id: string) {
        return (await apiClient.delete<Response<boolean>>(`/api/agency-ticket-return-orders/${id}`)).data.data
    }
};
