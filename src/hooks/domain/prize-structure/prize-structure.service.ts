import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { PrizeStructureRes, PrizeStructureTotalRewardReportRes, PrizeStructureUpdateReq } from "./types";


export const PrizeStructureService = {
    async getAll(textSearch?: string, isUsed?: boolean) {
        var res = (await apiClient.get<Response<PrizeStructureRes[]>>('/api/prize-structures', {
            params: { textSearch: textSearch, isUsed: isUsed }
        })).data.data;
        return res;
  },
    async getById(id: string) {
        console.log('hhh', id);
        return (await apiClient.get<Response<PrizeStructureRes>>(`/api/prize-structures/${id}`)).data.data
    },
      async update(id: string, body: PrizeStructureUpdateReq) {
        return (await apiClient.put<Response<PrizeStructureRes>>(`/api/prize-structures/${id}`, body)).data.data
    },
       async delete(id: string) {
        return (await apiClient.delete<Response<PrizeStructureRes>>(`/api/prize-structures/${id}`)).data.data
       },
    async    getByTicketTypePriceId(ticketTypePriceId: string) {
        return (await apiClient.get<Response<PrizeStructureRes>>(`/api/prize-structures/ticket-type/${ticketTypePriceId}`)).data.data
    },
};
