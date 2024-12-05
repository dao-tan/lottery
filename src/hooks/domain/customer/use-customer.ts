import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CustomerService } from './customer.service';
import { AxiosError } from 'axios';



const enum CustomerQueryKey {
  getAll = 'getAll',
  getById = 'getById',
}
const useGetAllCustomerQuery = (textSearch?: string,isUsed?: boolean) => {
  return useQuery({
    queryKey: [CustomerQueryKey.getAll,textSearch],
    queryFn: () => CustomerService.getAll(textSearch, isUsed),
  });
};
const useCustomerByIdQuery = (id: string) => {
  return useQuery({
    queryKey: [CustomerQueryKey.getById,id],
    queryFn: () => CustomerService.getById(id),
  });
};
// const usePrizeStructureUpdateMutation = () => {
//   return useMutation({
//     mutationFn: ({ id, body }: { id: string , body:PrizeStructureUpdateReq}) =>
//       CustomerService.update(id, body),
//   });
// };
export const useCustomer = () => {
  return {
    useGetAllCustomerQuery,
    useCustomerByIdQuery
  };
};