import { TicketDistributionPlanService } from "./ticket-distribution-plan-repo";
import { SearchParam, TicketDistributionPlanCreateReq, TicketDistributionPlanUpdateReq, TicketDistributionPlanUpdateWorkflowRequestReq } from "./types";
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const enum TicketDistributionPlanQueryKey {
    getLists = "getLists",
    getDetails = "getDetails",
    update = "update",
    getReport = "getReport",
    exportReportExcelTicketDistributionPlan = "exportReportExcelTicketDistributionPlan",
    getReportByCurrentAgency = 'getReportByCurrentAgency'
}

const useGetAllTicketDistributionPlanQuery = (params?: SearchParam) => {
    return useQuery({
        queryKey: [TicketDistributionPlanQueryKey.getLists, params],
        queryFn: () => TicketDistributionPlanService.getAll(params),
    });
};

const useTicketDistributionPlanByIdQuery = (id: string) => {
    return useQuery({
        enabled: !!id,
        queryKey: [TicketDistributionPlanQueryKey.getDetails, id],
        queryFn: () => TicketDistributionPlanService.getById(id),
    });
};

const useTicketDistributionPlanUpdateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: TicketDistributionPlanUpdateReq }) =>
        TicketDistributionPlanService.update(id, body),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [TicketDistributionPlanQueryKey.getDetails, id],
            });
            client.invalidateQueries({
                queryKey: [TicketDistributionPlanQueryKey.getLists],
            });
        },
    });
};

const useTicketDistributionPlanCreateMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async ({ body }: { body: TicketDistributionPlanCreateReq }) => {
            try {
                const response = await TicketDistributionPlanService.create(body);
                return response;
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    const errorMessage = error.response.data.errors[0].key;
                    throw errorMessage;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        onError: (error: any) => {

        },
        onSuccess: () => {
            client.invalidateQueries({
                queryKey: [TicketDistributionPlanQueryKey.getLists],
            });
        } ,
    });
};

const useUpdateWorkflowRequestMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, request }: { id: string, request: TicketDistributionPlanUpdateWorkflowRequestReq }) => {
            try {
                const response = await TicketDistributionPlanService.updateWorkflowRequest(id, request);
                return response;
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    const errorMessage = error.response.data.errors[0].key;
                    throw errorMessage;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [TicketDistributionPlanQueryKey.getDetails, id],
            });
            client.invalidateQueries({
                queryKey: [TicketDistributionPlanQueryKey.getLists],
            });
        },
    });
};
const useGetReportTicketDistributionPlanQuery = (params) => {
    return useQuery({
        queryKey: [TicketDistributionPlanQueryKey.getReport, params],
        queryFn: () => TicketDistributionPlanService.getReport(params),
    });
}
// Báo cáo kế hoạch phân phối vé xổ số truyền thống
const useExportReportExcelTicketDistributionPlanQuery = (params?: { zoneId?: string }) => {
    return useQuery({
        queryKey: [TicketDistributionPlanQueryKey.exportReportExcelTicketDistributionPlan, params],
        queryFn: () =>{
            try {
            const response =   TicketDistributionPlanService.exportReportExcel(params)
            return response;
            } catch (error:any) {
            if (error.response?.data?.errors) {
                const errorMessage = error.response.data.errors[0].key;
                throw errorMessage;
            }
            throw new Error("An unexpected error occurred");
            }
        },
    });
};
const useGetReportByCurrentAgency = (agencyId?: string) => {
    return useQuery({
        enabled: !!agencyId,
        queryKey: [TicketDistributionPlanQueryKey.getReportByCurrentAgency, agencyId],
        queryFn: () => TicketDistributionPlanService.getReportByCurrentAgency({agencyId}),
    });
};

export const useTicketDistributionPlan = () => {
    const client = useQueryClient();
    const invalidateQuery = (queryKeys: TicketDistributionPlanQueryKey[]) =>
        client.invalidateQueries({
            queryKey: queryKeys,
        });

    return {
        invalidateQuery,
        useGetAllTicketDistributionPlanQuery,
        useTicketDistributionPlanByIdQuery,
        useTicketDistributionPlanUpdateMutation,
        useTicketDistributionPlanCreateMutation,
        useUpdateWorkflowRequestMutation,
        useGetReportTicketDistributionPlanQuery,
        useExportReportExcelTicketDistributionPlanQuery,
        useGetReportByCurrentAgency
    };
  };