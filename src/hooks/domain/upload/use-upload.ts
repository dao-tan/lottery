import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UploadService } from "./upload.service";

const useUploadFileCreateMutation = ({ body }: { body: File }) => {
    return useMutation({
        mutationFn: async () => {
            try {
                const response = await UploadService.upLoadFile(body);
                return response;
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    const errorMessage = error.response.data.errors[0].description;
                    throw errorMessage;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        onError: (error: any) => {
            console.error("Error upload file:", error.message);
        },
    });
};
export const useUploadFile = () => {
    const client = useQueryClient();
    const invalidateQuery = (queryKeys: []) =>
        client.invalidateQueries({
            queryKey: queryKeys,
        });

    return {
        invalidateQuery,
        useUploadFileCreateMutation,
    };
};