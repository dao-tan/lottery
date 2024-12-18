import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ActivityService } from './document.service';
import { AxiosError } from 'axios';
import { DocumentReq, FileReq } from './types';



const enum DocumentKey {
  getAllPageFile = 'getAll',
  getByIdPageFile = 'getById',
  addPageFile= 'addPageFile'
}

const useDocumentByIdQuery = (pageId: string, pageFileId: string) => {
  return useQuery({
    queryKey: [DocumentKey.getByIdPageFile],
    queryFn: () => ActivityService.getById(pageId, pageFileId),
  });
};
const useGetAllFileQuery = (pageId: string, pageFileId: string) => {
  return useQuery({
    queryKey: [DocumentKey.getByIdPageFile],
    queryFn: () => ActivityService.getAllFiles(pageId, pageFileId),
  });
};
// const useCreatePageFileMutation = () => {
//     const client = useQueryClient();
//   return useMutation({
//     mutationFn: async ({pageId, pageKey, fileReq}:{pageId: string, pageKey: string, fileReq: FileReq[]}) => {
//       try {
//         const response = await ActivityService.addFile(pageId, pageKey, fileReq);
//         return response;
//       } catch (error:any) {
//         console.log(error);
//         if (error.response?.data?.errors) {
//           const errorMessage = error.response.data.errors[0].key;
//           throw errorMessage;
//         }
//         throw new Error("An unexpected error occurred");
//       }
//     },
//      onSuccess: (pageId, pageKey, req) => {
//        client.invalidateQueries({
//         queryKey: [DocumentKey.getAllPageFile, pageId, pageKey, req],
//       });
//     },
//   });
// };
const useCreatePageFileMutation = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: async ({ pageId, pageKey, fileReq }: { pageId: string; pageKey: string; fileReq: FileReq[] }) => {
      try {
        // Make the API call to create the file
        const response = await ActivityService.addFile(pageId, pageKey, fileReq);
        return response; // Return the response after creating the file
      } catch (error: any) {
        console.log(error);
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
    },
    onSuccess: (data, variables) => {
      const { pageId, pageKey } = variables;
      // After successfully adding the file, invalidate the query to fetch all files for the page
      client.invalidateQueries({
        queryKey: [DocumentKey.getAllPageFile, pageId, pageKey],
      });
    },
  });
};

export const useDocument = () => {
   const client = useQueryClient();
  const invalidateQuery = (queryKeys: DocumentKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useDocumentByIdQuery,
    useGetAllFileQuery,
 useCreatePageFileMutation
  };
};