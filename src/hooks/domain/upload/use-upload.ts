import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UploadService } from "./upload.service";
import { AxiosError } from "axios";

const useUploadFileCreateMutation = () => {
    return useMutation({
        mutationFn: async ({ body }: { body: File }) => {
        return  await UploadService.upLoadFile(body).then((data) => {
                    return data
                }).catch((error: AxiosError) => {
                throw error.response;

      })
        },
        onError: (error: any) => {
            console.error("Error upload file:", error);
        },
    });
};
// const useUploadFileCreateMutation = () => {
//     return useMutation({
//         mutationFn: async ({ body }: { body: File }) => {
//             try {
//                 const response = await UploadService.upLoadFile(body);
//                 return response;
//             } catch (error: any) {
//                 if (error.response?.data?.errors) {
//                     const errorMessage = error.response.data.errors[0].description;
//                     throw errorMessage;
//                 }
//                 throw new Error("An unexpected error occurred");
//             }
//         },
//         onError: (error: any) => {
//             console.error("Error upload file:", error.message);
//         },
//     });
// };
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
