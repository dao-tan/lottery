import {useQuery} from '@tanstack/react-query';
import {ErrorTicketTypeRepo} from "@/src/hooks/domain/error-ticket-type/error-ticket-type.repo";


// Custom hook to get all error ticket types
export const useGetErrorTicketTypes = (params: { textSearch?: string; isUsed?: boolean }) => {
    return useQuery({
        queryKey: ['errorTicketTypes', params],
        queryFn: () => ErrorTicketTypeRepo.get(params),
    });
};

// Custom hook to get an error ticket type by ID
export const useGetErrorTicketTypeById = (errorTicketTypeId: string) => {
    return useQuery({
        queryKey: ['errorTicketType', errorTicketTypeId],
        queryFn: () => ErrorTicketTypeRepo.getById(errorTicketTypeId),
    });
};


export const useErrorTicketType = () => ({
    useGetErrorTicketTypes,
    useGetErrorTicketTypeById
})