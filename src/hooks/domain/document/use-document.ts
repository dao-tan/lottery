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
        exact: false,
      });
      client.invalidateQueries({
        queryKey: [DocumentKey.getByIdPageFile],
        exact: false,
      });
    },
  });
};
const useDeletePageFileMutation = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: async ({ pageId, pageKey, fileId }: { pageId: string; pageKey: string; fileId: string }) => {
      try {
        // Make the API call to delete the file
        const response = await ActivityService.deleteFile(pageId, pageKey, fileId);
        return response; // Return the response after deleting the file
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
      // After successfully deleting the file, invalidate the query to fetch all files for the page
      client.invalidateQueries({
        queryKey: [DocumentKey.getAllPageFile, pageId, pageKey],
        exact: false,
      });
      client.invalidateQueries({
        queryKey: [DocumentKey.getByIdPageFile],
        exact: false,
      });
    },
  });
}
const useAddLinkMutation = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: async ({ pageId, pageKey, fileReq }: { pageId: string; pageKey: string; fileReq: FileReq }) => {
      try {
        // Make the API call to add the link
        const response = await ActivityService.addLink(pageId, pageKey, fileReq);
        return response; // Return the response after adding the link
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
      // After successfully adding the link, invalidate the query to fetch all files for the page
      client.invalidateQueries({
        queryKey: [DocumentKey.getAllPageFile, pageId, pageKey],
        exact: false,
      });
      client.invalidateQueries({
        queryKey: [DocumentKey.getByIdPageFile],
        exact: false,
      });
    },
  });
}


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
    useCreatePageFileMutation,
    useDeletePageFileMutation,
    useAddLinkMutation
 
  };
};