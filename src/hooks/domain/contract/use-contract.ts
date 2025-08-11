import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { UserReq } from '../user/types';
import { ContractService } from './contract.service';



export const enum ContractKey {
  getContractByUser = 'getContractByUser',
  getContractById = 'getContractById',
}
const useGetContracts = (userId: string) => {
  return useQuery({
    queryKey: [ContractKey.getContractByUser],
    queryFn: async () => {
      try {
        const response = await ContractService.getContracts(userId);
        return response;
      } catch (error: any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw new Error(errorMessage);
        }
      }
    },
    enabled: !!userId,
  });
}
const useGetContractById = (contractId: string) => {
  return useQuery({
    queryKey: [ContractKey.getContractById, contractId],
    queryFn: async () => {
      try {
        const response = await ContractService.getById(contractId);
        return response;
      } catch (error: any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw new Error(errorMessage);
        }
      }
    },
    enabled: !!contractId,
  });
}
export const useContract = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: ContractKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useGetContracts,
    useGetContractById,
  };
};