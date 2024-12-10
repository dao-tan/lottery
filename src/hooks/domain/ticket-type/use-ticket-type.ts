import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TicketTypeService } from './ticket-type.service';
import { AxiosError } from 'axios';



const enum TicketTypeQueryKey {
  getAllTicketType = 'TicketType',
  getByIdTicketType = 'TicketType',
}
const useGetAllTicketTypeQuery = () => {
  return useQuery({
    queryKey: [TicketTypeQueryKey.getAllTicketType],
    queryFn: () => TicketTypeService.get(),
    staleTime: 1000 * 60 * 10,
  });
};
const useTicketTypeByIdQuery = (id: string) => {
  return useQuery({
    queryKey: [TicketTypeQueryKey.getByIdTicketType,id],
    queryFn: () => TicketTypeService.getById(id),
    staleTime: 1000 * 60 * 10,
  });
};
export const useTicketType = () => {
  return {
    useGetAllTicketTypeQuery,
    useTicketTypeByIdQuery,
  };
};