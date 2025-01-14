import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { VendorService } from "./vendorRepo";
import { SearchParam, VendorReq } from "./types";

const enum VendorQueryKey {
    getLists = "getLists",
    getDetails = "getDetails",
    update = "update",
}

const useGetAllVendor = (params?: SearchParam) => {
    return useQuery({
        queryKey: [VendorQueryKey.getLists, params],
        queryFn: () => VendorService.get(params),
    });
};

const useVendorByIdQuery = (id: string) => {
    return useQuery({
        enabled: !!id,
        queryKey: [VendorQueryKey.getDetails, id],
        queryFn: () => VendorService.getById(id),
    });
};

const useVendorUpdateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: VendorReq }) => 
        VendorService.update(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [VendorQueryKey.getDetails, id],
            });
            client.invalidateQueries({
                queryKey: [VendorQueryKey.getLists],
            });
        },
    });
};

const useVendorCreateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async ({ body }: { body: VendorReq }) => {
            try {
                const response = await VendorService.create(body);
                return response;
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    const errorMessage = error.response.data.errors[0].key;
                    throw errorMessage;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        onError: (error: any) => {

        },
        onSuccess: () => {
            client.invalidateQueries({
                queryKey: [VendorQueryKey.getLists],
            });
        } ,
    });
};

export const useVendor = () => {
    const client = useQueryClient();
    const invalidateQuery = (queryKeys: VendorQueryKey[]) =>
      client.invalidateQueries({
        queryKey: queryKeys,
      });
  
    return {
      invalidateQuery,
      useGetAllVendor,
      useVendorByIdQuery,
      useVendorUpdateMutation,
      useVendorCreateMutation,
    };
  };