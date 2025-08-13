import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { EthnicRes } from "./types";


export const EthnicService = {
  async getEthnics() {
        return (await apiClient.get<Response<EthnicRes[]>>(
            `api/ethnics`
        )).data.data;
    }
};
