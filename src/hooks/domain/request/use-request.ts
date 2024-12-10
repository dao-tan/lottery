import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { RequestService } from './request.service';
import { RequestButtonReq } from './types';



const enum ProcessKey {
  getActiveButton = 'getActiveButton',
  getCurrentStateOfRequest = 'getCurrentStateOfRequest',
  getLogs = 'getLogs',

}
const useGetActiveButtonQuery = ({requestId}:{ requestId: string}) => {
  return useQuery({
    queryKey: [ProcessKey.getActiveButton,requestId],
    queryFn: () => RequestService.getActiveButton(requestId),
  });
};
const useGetCurrentStateOfRequestQuery = ({requestId}:{ requestId: string}) => {
  return useQuery({
    queryKey: [ProcessKey.getCurrentStateOfRequest,requestId],
    queryFn: () => RequestService.getCurrentStateOfRequest(requestId),
    enabled: !!requestId,
  });
};
const useGetLogsQuery = ({requestId}:{ requestId: string}) => {
  return useQuery({
    queryKey: [ProcessKey.getLogs,requestId],
    queryFn: () => RequestService.getLogs(requestId),
  });
};
const useInvokeActionMutation = () => {
  return useMutation({
    mutationFn: ({ requestId, requestActionId, req }: {requestId: string, requestActionId: string, req: RequestButtonReq }) =>
      RequestService.invokeAction(requestId, requestActionId, req),
//  onSuccess: (_, { requestId }) => {
//       client.invalidateQueries({
//         queryKey: [ProcessKey.getActiveButton, id],
//       });
//       client.invalidateQueries({
//         queryKey: [ProcessKey.getAllTicketRewardCompany],
//       });
//     },
  });
};
const useSendOtpMutation = () => {
  return useMutation({
    mutationFn: () =>
      RequestService.sendOtp(),
  });
};
export const useRequest = () => {
   const client = useQueryClient();
  const invalidateQuery = (queryKeys: ProcessKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });

  return {
    invalidateQuery,
    useGetActiveButtonQuery,
    useGetCurrentStateOfRequestQuery,
    useGetLogsQuery,
    useInvokeActionMutation,
    useSendOtpMutation
  };
};