import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MoneyTypeReq } from './types';
import { MoneyTypeRepo } from './moneyTypeRepository';



const enum MoneyTypeKey {
  getAllMoneyTypes = 'getAllMoneyTypes',
  getMoneyTypeById = 'getMoneyTypeById',
}
const useGetAllMoneyType = (params?: { moneyTypeId?: string, moneyTypeName?: string}) => {
  return useQuery({
    queryKey: [MoneyTypeKey.getAllMoneyTypes, params],
    queryFn: () => MoneyTypeRepo.getAllMoneyTypes(params),
  });
};
const useGetMoneyTypeById = (moneyTypeId: string) => {
  return useQuery({
    queryKey: [MoneyTypeKey.getMoneyTypeById],
    queryFn: () => MoneyTypeRepo.getById(moneyTypeId),
  });
};
const useCreateMoneyTypeMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: async (req: MoneyTypeReq) => {
      try {
        const response = await MoneyTypeRepo.addMoneyType(req);
        return response;
      } catch (error:any) {
        console.log(error);
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
    },
     onSuccess: () => {
       client.invalidateQueries({
        queryKey: [MoneyTypeKey.getAllMoneyTypes],
      });
    },
  });
};
const useUpdateMoneyTypeMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: async ({req,moneyTypeId }:{req: MoneyTypeReq, moneyTypeId:string}) => {
      try {
        const response = await MoneyTypeRepo.updateMoneyType(moneyTypeId,req);
        return response;
      } catch (error:any) {
        console.log(error);
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
    },
     onSuccess: () => {
       client.invalidateQueries({
        queryKey: [MoneyTypeKey.getAllMoneyTypes],
      });
    },
  });
};
const useDeleteMoneyTypeMutation = () => {
    const client = useQueryClient();
  return useMutation({
    mutationFn: async (moneyTypeId:string) => {
      try {
        const response = await MoneyTypeRepo.deleteMoneyType(moneyTypeId);
        return response;
      } catch (error:any) {
        console.log(error);
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
    },
     onSuccess: () => {
       client.invalidateQueries({
        queryKey: [MoneyTypeKey.getAllMoneyTypes],
      });
    },
  });
};
export const useMoneyType = () => {
   const client = useQueryClient();
  const invalidateQuery = (queryKeys: MoneyTypeKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useGetMoneyTypeById,
    useGetAllMoneyType,
    useCreateMoneyTypeMutation,
    useUpdateMoneyTypeMutation,
  useDeleteMoneyTypeMutation
  };
};