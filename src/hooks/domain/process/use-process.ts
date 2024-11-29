import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { ProcessService } from './process.service';



const enum ProcessKey {
  getAll = 'getAll',
}
const useGetAllProcessQuery = (param: { processTypeId?: string, processNameQuery?: string, isUsed: boolean }) => {
  return useQuery({
    queryKey: [ProcessKey.getAll,param],
    queryFn: () => ProcessService.getAllProcess(param),
  });
};
const useInitProcessMutation = () => {
  return useMutation({
    mutationFn: ({ processId, title }: { processId: string, title: string }) =>
      ProcessService.initProcess(processId, title),
  });
};

export const useProcess = () => {
  return {
    useGetAllProcessQuery,
    useInitProcessMutation
  };
};