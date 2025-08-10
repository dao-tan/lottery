import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { MaritalStatus } from "./types";


export const MaritalStatusService = {
  async getMaritalStatuses() {
        return (await apiClient.get<Response<MaritalStatus[]>>(
            `api/marital-statuses?isUsed=true`
        )).data.data;
    }
};
