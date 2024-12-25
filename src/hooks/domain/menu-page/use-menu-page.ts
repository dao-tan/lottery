import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { MenuPageService } from './menu-page.service';



const enum MenuPageKey {
  getMenuPage = 'getMenuPage',

}

const useGetMenuPage = () => {
  return useQuery({
    queryKey: [MenuPageKey.getMenuPage],
    queryFn: () => MenuPageService.getMenuByRole(),
  });
};
export const useMenuPage = () => {
   const client = useQueryClient();
  const invalidateQuery = (queryKeys: MenuPageKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useGetMenuPage,
  };
};