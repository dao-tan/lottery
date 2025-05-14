import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { NotificationService } from './notification.service';
import { AxiosError } from 'axios';
import { NotificationTokenReq } from './types';



const enum NotificationKey {
  getAllNotification = 'getAllNotification',
  getNotificationCountUnread = 'getNotificationCountUnread',
  getCurrentUserAgency = 'getCurrentUserAgency'
}
const useGetAllNotificationQuery = () => {
  return useQuery({
    queryKey: [NotificationKey.getAllNotification],
    queryFn: () => NotificationService.getAll(),
  });
};
const useGetNotificationCountUnread = () => {
  return useQuery({
    queryKey: [NotificationKey.getNotificationCountUnread],
    queryFn: () => NotificationService.getAllCountUnread(),
  });
};
const useCreateTokenNotification = () => {
  return useMutation({
    retry: true,
    mutationKey: [NotificationKey.getAllNotification],
    mutationFn: async ({ req }: {req: NotificationTokenReq}) => {
      try {
        const response = await NotificationService.tokenNotifications(req);
        return response;
      } catch (error:any) {
        console.log(error);
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
    },
  });
};

export const useNotification = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: NotificationKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useGetAllNotificationQuery,
    useCreateTokenNotification,
    useGetNotificationCountUnread
  };
};