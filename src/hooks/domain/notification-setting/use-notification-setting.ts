import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { NotificationSettingService } from './notification-setting.service';
import { NotificationUserSettingReq } from './types';



const enum NotificationSettingKey {
  getNotificationSetting = 'getNotificationSetting',
  updateNotificationSetting = 'updateNotificationSetting',
}
const useGetNotificationSetting = (userId: string) => {
  return useQuery({
    queryKey: [NotificationSettingKey.getNotificationSetting],
    queryFn: () => NotificationSettingService.getNotificationSetting(userId),
    enabled: !!userId
  });
};

const useUpdateNotificationSetting = () => {
  const client = useQueryClient();
  return useMutation({
    retry: true,
    mutationKey: [NotificationSettingKey.updateNotificationSetting],
    mutationFn: async ({ userId,req }: {userId: string, req: NotificationUserSettingReq}) => {
      try {
        const response = await NotificationSettingService.updateNotificationSetting(userId,req);
        return response;
      } catch (error:any) {
        if (error.response?.data?.errors) {
          const errorMessage = error.response.data.errors[0].key;
          throw errorMessage;
        }
        throw new Error("An unexpected error occurred");
      }
    },
    onSuccess: (_, { userId, req }) => {
      client.invalidateQueries({
      queryKey: [NotificationSettingKey.getNotificationSetting, userId, req],
    });
  },
  });
};

export const useNotificationSetting = () => {
  const client = useQueryClient();
  const invalidateQuery = (queryKeys: NotificationSettingKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useGetNotificationSetting,
    useUpdateNotificationSetting,
  };
};