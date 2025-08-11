import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { RelationshipRes } from "./types";


export const RelationshipService = {
  async getRelationship() {
        return (await apiClient.get<Response<RelationshipRes[]>>(
            `api/relationships?isUsed=true`
        )).data.data;
    }
};
