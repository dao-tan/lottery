import { tap } from "lodash";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";


export const ButtonAuthorityService = {
  async getUiAuthority(urlReal: string) {
    console.log('Button Authority');

        return (await apiClient.get<Response<AccessControlRes>>(`api/button-authoritys/${urlReal}/ui-authority`)).data.data;
    },
};
