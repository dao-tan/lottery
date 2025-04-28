import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UploadService } from "./upload.service";


const useUploadFileCreateMutation = () => {
    return useMutation({
        mutationFn: async ({ body }: { body: any }) => {
            console.log("body", body);

        return  await UploadService.upLoadFile(body).then((data) => {
                    return data
        }).catch((error) => {
                    console.log(error);

                throw error;

      })
        },
        onError: (error: any) => {
            console.error("Error upload file:", error);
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
