import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { CustomerRes } from "./types";


export const CustomerService = {
    //     async getAll(textSearch?: string, isUsed?: boolean) {
    //         var res = (await apiClient.get<Response<PrizeStructureRes[]>>('/api/prize-structures', {
    //             params: { textSearch: textSearch, isUsed: isUsed }
    //         })).data.data;
    //         return res;
    //   },
    async getAll(textSearch?: string, isUsed?: boolean) {
        return (await apiClient.get<Response<CustomerRes[]>>('/api/customers', {
            params: { textSearch, isUsed: isUsed }
        })).data.data;
    },
    async getById(id: string) {
        return (await apiClient.get<Response<CustomerRes>>(`/api/customers/${id}`)).data.data;
    }
};
