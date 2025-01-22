import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TicketRewardService } from './ticket-reward.service';



const enum TicketRewardKey {
  checkAdvancedRewardByTicketId = 'checkAdvancedRewardByTicketId',
  getRewardDetailReport = 'getRewardDetailReport'
}

const useCheckAdvancedRewardByTicketIdQuery = ({id}:{id:string}) => {
  return useQuery({
     enabled: !!id,
    queryKey: [TicketRewardKey.checkAdvancedRewardByTicketId, id],
    queryFn: () => TicketRewardService.checkAdvancedRewardByTicketId(id),
  });
};
// const useGetAllTicketRewardQuery = (param: SearchTicketRewardWordOrderParam) => {
//   return useQuery({
//     queryKey: [TicketRewardKey.getAllTicketRewardWordOrder,param],
//     queryFn: () => TicketRewardService.getAll(param),
//   });
// };
// const useUpdateWorkflowRequestMutation = () => {
//     const client = useQueryClient();
//   return useMutation({
//     mutationFn: async ({ id, request }: { id: string, request: TicketRewardedWorkOrderUpdateWorkflowRequestReq}) => {
//       try {
//         const response = await TicketRewardService.updateWorkflowRequest(id, request);
//         return response;
//       } catch (error:any) {
//         if (error.response?.data?.errors) {
//           const errorMessage = error.response.data.errors[0].key;
//           throw errorMessage;
//         }
//         throw new Error("An unexpected error occurred");
//       }
//     },
//       onSuccess: (_, { id }) => {
//         client.invalidateQueries({
//         queryKey: [TicketRewardKey.getTicketRewardWordOrderById, id],
//       });
//       client.invalidateQueries({
//         queryKey: [TicketRewardKey.getAllTicketRewardWordOrder],
//       });
//     },
//   });
// };
// const useUpdateTicketRewardWordOrderMutation = () => {
//     const client = useQueryClient();
//   return useMutation({
//     mutationFn: async ({ id, req }: { id: string, req: TicketRewardedWorkOrderUpdateReq}) => {
//       try {
//         const response = await TicketRewardService.update(id, req);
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

//       onSuccess: (_, { id }) => {
//         client.invalidateQueries({
//         queryKey: [TicketRewardKey.getTicketRewardWordOrderById, id],
//       });
//       client.invalidateQueries({
//         queryKey: [TicketRewardKey.getAllTicketRewardWordOrder],
//       });
//     },
//   });
// };
// const useCreateTicketRewardWordOrderMutation = () => {
//     const client = useQueryClient();
//   return useMutation({
//     mutationFn: async (req: TicketRewardedWorkOrderCreateReq) => {
//       try {
//         const response = await TicketRewardService.add(req);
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
//     onError: (error: any) => {
//      // console.error("Error creating ticket reward order:", error.message);
//     },
//      onSuccess: () => {
//        client.invalidateQueries({
//         queryKey: [TicketRewardKey.getAllTicketRewardWordOrder],
//       });
//     },
//   });
// };
const useGetRewarDetailReport= (query: {start: string, end: string, ticketTypePriceId: string}) => {
  return useQuery({
    queryKey: [TicketRewardKey.getRewardDetailReport,query],
    queryFn: () => TicketRewardService.getRewardDetailReport(query),
  });
};

export const useTicketReward = () => {
   const client = useQueryClient();
  const invalidateQuery = (queryKeys: TicketRewardKey[]) =>
    client.invalidateQueries({
      queryKey: queryKeys,
    });
  return {
    invalidateQuery,
    useCheckAdvancedRewardByTicketIdQuery,
//     useTicketRewardWordOrderByIdQuery: useTicketRewardWByIdQuery,
//     useGetAllTicketRewardWordOrderQuery,
//     useUpdateWorkflowRequestMutation,
//     useUpdateTicketRewardWordOrderMutation,
//     useCreateTicketRewardWordOrderMutation,
//  useUpdateStatusMutation
    useGetRewarDetailReport
  };
};