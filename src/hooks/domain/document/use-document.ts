import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ActivityService } from './document.service';
import { AxiosError } from 'axios';



const enum DocumentKey {
  getAll = 'getAll',
  getById = 'getById',
}

const useDocumentByIdQuery = (pageId: string, pageFileId: string) => {
  return useQuery({
    queryKey: [DocumentKey.getById],
    queryFn: () => ActivityService.getById(pageId, pageFileId),
  });
};
const useGetAllFileQuery = (pageId: string, pageFileId: string) => {
  return useQuery({
    queryKey: [DocumentKey.getById],
    queryFn: () => ActivityService.getAllFiles(pageId, pageFileId),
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
 useGetAllFileQuery
  };
};