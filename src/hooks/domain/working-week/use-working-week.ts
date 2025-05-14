import { useQuery, useQueryClient } from '@tanstack/react-query';
import { WorkingWeekService } from './working-week.service';



const enum WorkingWeekKey {
  getAllWorkingWeek = 'getAllWorkingWeek',
  getWorkingWeekById = 'getWorkingWeekById',
}
const useGetAllWorkingWeekQuery = (params?: { startDate?: string, endDate?: string, isUsed?: boolean }) => {
  return useQuery({
    queryKey: [WorkingWeekKey.getAllWorkingWeek, params],
    queryFn: () => WorkingWeekService.get(params),
  });
};
const useWorkingWeekByIdQuery = (workingWeekId: string) => {
  return useQuery({
    queryKey: [WorkingWeekKey.getWorkingWeekById],
    queryFn: () => WorkingWeekService.getById(workingWeekId,),
  });
};

export const useWorkingWeek = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: WorkingWeekKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useWorkingWeekByIdQuery,
    useGetAllWorkingWeekQuery,
  };
};