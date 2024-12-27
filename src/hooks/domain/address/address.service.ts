import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { UserReq } from "../user/types";
import { DistrictRes, ProvinceCityRes, WardRes } from "./types";



export const AddressService = {

    async getProvinceCities() {
        return (await apiClient.get<Response<ProvinceCityRes[]>>(`/api/province-cities`)).data.data;
    },
    async getDistricts({ provinceCityId }: { provinceCityId: string }) {
        return (await apiClient.get<Response<DistrictRes[]>>(`/api/province-cities/${provinceCityId}/districts`)).data.data;
    },
    async getWards({ districtId }: { districtId: string }) {
        return (await apiClient.get<Response<WardRes[]>>(`/api/province-cities/${districtId}/wards`)).data.data;
    },


};
