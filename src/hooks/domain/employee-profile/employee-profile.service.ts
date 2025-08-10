import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { UserReq } from "../user/types";
import { EmployeesProfileRes, EmployeesProfileWorkInfoRes } from "./types";


export const EmployeesProfileService = {
    async getEmployeesProfileUserCurrent() {
        var res = (await apiClient.get<Response<EmployeesProfileRes>>(`/api/employees-profiles/current-user`)).data.data;
        return res;
    },
async getEmployeesProfileWorkInfo(employeeId: string) {
        var res = (await apiClient.get<Response<EmployeesProfileWorkInfoRes>>(`/api/employees-profiles/${encodeURIComponent(employeeId)}/contact-info`)).data.data;
        return res;
    },
async getEmployeesProfileById(employeeId: string) {
        var res = (await apiClient.get<Response<EmployeesProfileRes>>(`/api/employees-profiles/${encodeURIComponent(employeeId)}`)).data.data;
        return res;
    },
};
