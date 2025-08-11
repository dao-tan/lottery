import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { NationalityRes } from "./types";


export const NationalityService = {
  async getNationalities() {
        return (await apiClient.get<Response<NationalityRes[]>>(
            `api/nationalities`
        )).data.data;
    }
};
