import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { IncomeExpenditureService } from './income-expenditure.service';
import { AxiosError } from 'axios';



const enum IncomeExpenditureKey {
  getIncome = 'getIncome',
    getExpenditure = 'getExpenditure',

}

const useIncomeByTypeQuery = (params?: {textSearch?: string, typeId?: string}) => {
  return useQuery({
    queryKey: [IncomeExpenditureKey.getIncome,params],
    queryFn: () => IncomeExpenditureService.get(params),
  });
};
const useExpenditureByTypeQuery = (params?: {textSearch?: string, typeId?: string}) => {
  return useQuery({
    queryKey: [IncomeExpenditureKey.getExpenditure,params],
    queryFn: () => IncomeExpenditureService.get(params),
  });
};
export const useIncomeExpenditure = () => {
   const client = useQueryClient();
  const invalidateQuery = (queryKeys: IncomeExpenditureKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useIncomeByTypeQuery,
    useExpenditureByTypeQuery
  };
};