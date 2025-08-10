import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { ReligionRes } from "./types";


export const ReligionService = {
  async getReligions() {
        return (await apiClient.get<Response<ReligionRes[]>>(
            `api/religions?isUsed=true`
        )).data.data;
    }
};
