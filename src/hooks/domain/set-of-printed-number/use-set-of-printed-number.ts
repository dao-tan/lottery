import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SetOfPrintedNumberService } from './set-of-printed-number.service';

const enum SetOfPrintedNumberKey {
    getAll = 'getAll',
    getById = 'getById',
  }
  const userGetAllSetOfPrintedNumber = (params?: {name?: string}) => {
    return useQuery({
      queryKey: [SetOfPrintedNumberKey.getAll, params],
      queryFn: () => SetOfPrintedNumberService.getSetOfNumber(params),
    });
  };
  
  
  export const useSetOfPrintedNumber = () => {
    const client = useQueryClient();
    const invalidateQuery = (queryKeys: SetOfPrintedNumberKey[]) =>
      client.invalidateQueries({
        queryKey: queryKeys,
      });
    return {
      invalidateQuery,
      userGetAllSetOfPrintedNumber,
    };
  }