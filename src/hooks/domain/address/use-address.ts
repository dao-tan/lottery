import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AddressService } from './address.service';




const enum AddressKey {
  getProvinceCities = 'getProvinceCities',
  getDistricts = 'getDistricts',
  getWards = 'getWards'
}
const useGetProvinceCitiesQuery = () => {
  return useQuery({
    queryKey: [AddressKey.getProvinceCities],
    queryFn: async () => {
      try {
        const response = await AddressService.getProvinceCities();
        return response;
      } catch (error: any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw new Error(errorMessage);
        }
        throw new Error("An unexpected error occurred");
      }
    },
  });
}
const useGetDistrictsQuery = (provinceCityId: string) => {
  return useQuery({
    queryKey: [AddressKey.getDistricts, provinceCityId],
    queryFn: async () => {
      if (!provinceCityId) return [];
      try {
        const response = await AddressService.getDistricts({ provinceCityId });
        return response;
      }
      catch (error: any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw new Error(errorMessage);
        }
        throw new Error("An unexpected error occurred");
      }
    }
  });
}
const useGetWardsQuery = (districtId: string) => {
  return useQuery({
    queryKey: [AddressKey.getWards, districtId],
    queryFn: async () => {
      if (!districtId) return [];
      try {
        const response = await AddressService.getWards({ districtId });
        return response;
      }
      catch (error: any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw new Error(errorMessage);
        }
        throw new Error("An unexpected error occurred");
      }
    }
  });
}

export const useAddress = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: AddressKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useGetProvinceCitiesQuery,
    useGetDistrictsQuery,
    useGetWardsQuery

  };
};