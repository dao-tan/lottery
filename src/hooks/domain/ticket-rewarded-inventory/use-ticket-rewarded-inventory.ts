import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TicketRewardedInventoryRepo } from './ticket-rewarded-inventory.service';

const enum TicketRewardedInventoryKey {
  getAllTicketRewardedInventory = 'getAllTicketRewardedInventory',
getTicketRewardedInventoryById = 'getTicketRewardedInventoryById'
}

const useGetAllTicketRewardedInventory = (params?: { startDate?: string, endDate?: string, ticketPeriodId?: string, statusId?: string }) => {
  return useQuery({
    queryKey: [TicketRewardedInventoryKey.getAllTicketRewardedInventory, params],
    queryFn: () => TicketRewardedInventoryRepo.getAll(params),
  });
};
const useGetTicketRewardedInventoryById = (id: string) => {
  return useQuery({
    queryKey: [TicketRewardedInventoryKey.getTicketRewardedInventoryById, id],
    queryFn: async () => await TicketRewardedInventoryRepo.getById(id),
    enabled: !!id
  });
};
export const useTicketRewardedInventory = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: TicketRewardedInventoryKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useGetAllTicketRewardedInventory,
    useGetTicketRewardedInventoryById
  };
};