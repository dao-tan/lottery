import { tap } from "lodash";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { IncomeExpenditureCreateReq, IncomeExpenditureRes, IncomeExpenditureTypeRes, IncomeExpenditureUpdateReq,  } from "./types";


export const IncomeExpenditureService = {

  async  get(params?: {textSearch?: string, typeId?: string}) {
        return (await apiClient.get<Response<IncomeExpenditureRes[]>>(`api/income-expenditures`, { params })).data.data;
    },

  async  getById(incomeExpenditureId: string) {
        return await apiClient.get<Response<IncomeExpenditureRes>>(`api/income-expenditures/${incomeExpenditureId}`);
    },

  async  add(createReq: IncomeExpenditureCreateReq)
    {
        return (await apiClient.post<Response<IncomeExpenditureRes>>(`api/income-expenditures`, createReq)).data.data
    },

   async update(updateReq: IncomeExpenditureUpdateReq, incomeExpenditureId: string) {
        return (await apiClient.put<Response<IncomeExpenditureRes>>(`api/income-expenditures/${incomeExpenditureId}`, updateReq)).data.data
    },

  async  updateIsUseFalse(incomeExpenditureId: string){
        return (await apiClient.patch<Response<IncomeExpenditureRes>>(`api/income-expenditures/${incomeExpenditureId}/unused`, {})).data.data
    },

 async   getType() {
        return (await apiClient.get<Response<IncomeExpenditureTypeRes[]>>(`api/income-expenditures/types`)).data.data;
    },
};
