import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { CmSelectType } from "./types";


export const CommonCodeService = {
  async getCollection(collectionKey: string) {
        return (await apiClient.get<Response<CmSelectType[]>>(
            `api/common-codes/${collectionKey}`
        )).data.data;
    }
};
