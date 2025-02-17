import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { MoneyTypeReq, MoneyTypeRes } from "./types";


export const MoneyTypeRepo = {
    async getAllMoneyTypes(params?: { moneyTypeId?: string, moneyTypeName?: string }) {
        console.log(params);

        return (await apiClient.get<Response<MoneyTypeRes[]>>(`api/money-types`, {
            params: {...params}
        })).data.data;
    },
     async getById( moneyTypeId: string) {
        return (await apiClient.get<Response<MoneyTypeRes>>(`api/money-types/${encodeURIComponent(moneyTypeId)}`)).data.data;
    },

    async addMoneyType(req: MoneyTypeReq) {
        return (await apiClient.post<Response<MoneyTypeRes>>(`api/money-types`,req)).data.data;
    },

    async updateMoneyType(moneyTypeId: string, req: MoneyTypeReq) {
        return (await apiClient.put<Response<MoneyTypeRes>>(`api/money-types/${encodeURIComponent(moneyTypeId)}`,req)).data.data;
    },

    async deleteMoneyType(moneyTypeId: string) {
        return (await apiClient.delete<Response<MoneyTypeRes>>(`api/money-types/${encodeURIComponent(moneyTypeId)}`)).data.data;
    }
};
