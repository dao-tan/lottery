import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { TicketReturnCounting2stOrderRepo } from "./ticketReturnCounting2stOrderRepo";
import {
    ReturnOrderReportParams,
    TicketReturnCounting2stOrderReq,
    TicketReturnCounting2stOrderStatusReq,
    TicketReturnCounting2stOrderUpdateWorkflowRequestReq
} from "./types";

const enum TicketReturnCounting2stOrderQueryKeys {
    getDetails = "getDetails",
    getReportDetails = "getReportDetails",
    update = "update",
    getByAgencyReport = "getByAgencyReport",
    getAllTicketReturnCounting2stOrder = 'getAllTicketReturnCounting2stOrder',
    getTicketReturnCounting2stById = 'getTicketReturnCounting2stById',
    getNonConsumedResultReport = 'getNonConsumedResultReport',
    getNonConsumedResultByTicketPeriodReport = 'getNonConsumedResultByTicketPeriodReport',
    exportReportByZoneExcelTicketReturnCounting2StOrder = 'exportReportByZoneExcelTicketReturnCounting2StOrder',
    exportExcelTicketReturnCounting2StOrder = 'exportExcelTicketReturnCounting2StOrder',
    exportReportByTicketPeriodPdf = 'exportReportByTicketPeriodPdf',
    exportReportByTicketPeriodExcel = 'exportReportByTicketPeriodExcel',
    exportReportByMonthPdf = 'exportReportByMonthPdf',
    exportReportByMonthExcel = 'exportReportByMonthExcel',
    exportReportByQuarterPdf = 'exportReportByQuarterPdf',
    exportReportByQuarterExcel = 'exportReportByQuarterExcel',
    exportReportByYearPdf = 'exportReportByYearPdf',
    exportReportByYearExcel = 'exportReportByYearExcel',
    getDetailByZone = "getDetailByZone",
    getDataQuickReportZoneCurrentAgency = "getDataQuickReportZoneCurrentAgency",
}


const useGetAllTicketReturnCounting2stOrder = (params?: {
    codeNumber?: string, status?: string, ticketPeriodId?: string,
    hasTransferOrder?: boolean, startDate?: string, endDate?: string, exceptTransferOrderId?: string
}) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.getDetails, params],
        queryFn: () => TicketReturnCounting2stOrderRepo.getDetail(params),
    });
};
const useGetNonConsumedResultReport = (params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.getNonConsumedResultReport, params],
        queryFn: () => TicketReturnCounting2stOrderRepo.getNonConsumedResultReport(params),
    });
};

const useGetNonConsumedResultByTicketPeriodReport = (params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.getNonConsumedResultByTicketPeriodReport, params],
        queryFn: () => TicketReturnCounting2stOrderRepo.getNonConsumedResultByTicketPeriodReport(params),
    });
};
const useGetQuickReportZoneCurrentAgency = (params?: { zoneId: string, ticketPeriodId?: string }) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.getDataQuickReportZoneCurrentAgency, params],
        queryFn: () => TicketReturnCounting2stOrderRepo.getDataQuickReportZoneCurrentAgency(params),
    });
};
// const useGetReportDetails = (params?: { codeNumber?: string }) => {
//     return useQuery({
//         queryKey: [ticketReturnCounting2stOrderQueryKeys.getReportDetails, params],
//         queryFn: () => TicketReturnCounting2stOrderRepo.getReportDetails(params),
//     });
// };

// const usePerform = () => {
//     const client = useQueryClient();
//     return useMutation({
//         mutationFn: ({ ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body }: { ticketReturnCounting2stOrderDetailId: string, returnTicketCountingScreenId: string, body: TicketReturnCounting2stOrderDetailPerformReturnCountingScreenReq }) =>
//             TicketReturnCounting2stOrderRepo.perform(ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body),
//         onSuccess: (_) => {
//             client.invalidateQueries({
//                 queryKey: [ticketReturnCounting2stOrderQueryKeys.getDetails],
//             });
//             client.invalidateQueries({
//                 queryKey: [ticketReturnCounting2stOrderQueryKeys.getReportDetails],
//             });
//         },
//     });
// };

// const useUpdate = () => {
//     const client = useQueryClient();
//     return useMutation({
//         mutationFn: ({ ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body }: { ticketReturnCounting2stOrderDetailId: string, returnTicketCountingScreenId: string, body: TicketReturnCounting2stOrderDetailUpdateReturnCountingScreenReq }) =>
//             TicketReturnCounting2stOrderRepo.update(ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body),
//         onSuccess: (_) => {
//             client.invalidateQueries({
//                 queryKey: [ticketReturnCounting2stOrderQueryKeys.getDetails],
//             });
//             client.invalidateQueries({
//                 queryKey: [ticketReturnCounting2stOrderQueryKeys.getReportDetails],
//             });
//         },
//     });
// };

// const usePatchUpdate = () => {
//     const client = useQueryClient();
//     return useMutation({
//         mutationFn: ({ ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body }: { ticketReturnCounting2stOrderDetailId: string, returnTicketCountingScreenId: string, body: TicketReturnCounting2stOrderDetailUpdateReturnCountingScreenReq }) =>
//             TicketReturnCounting2stOrderRepo.patchUpdate(ticketReturnCounting2stOrderDetailId, returnTicketCountingScreenId, body),
//         onSuccess: (_) => {
//             client.invalidateQueries({
//                 queryKey: [ticketReturnCounting2stOrderQueryKeys.getDetails],
//             });
//             client.invalidateQueries({
//                 queryKey: [ticketReturnCounting2stOrderQueryKeys.getReportDetails],
//             });
//         },
//     });
// };

const useUpdateStatus = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ ticketReturnCounting2stOrderDetailId, body }: { ticketReturnCounting2stOrderDetailId: string, body: TicketReturnCounting2stOrderStatusReq }) =>
            TicketReturnCounting2stOrderRepo.updateStatus(body, ticketReturnCounting2stOrderDetailId),
        onSuccess: (_) => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getTicketReturnCounting2stById],
                exact: false
            });
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getReportDetails],
            });
        },
    });
};
const useUpdateWorkFlow = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ ticketReturnCounting2stOrderDetailId, body }: { ticketReturnCounting2stOrderDetailId: string, body: TicketReturnCounting2stOrderUpdateWorkflowRequestReq }) =>
            TicketReturnCounting2stOrderRepo.updateWorkflowRequest(ticketReturnCounting2stOrderDetailId, body),
        onSuccess: (_) => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getTicketReturnCounting2stById],
                exact: false
            });
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getReportDetails],
            });
        },
    });
};
const useDelete = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ ticketReturnCounting2stOrderDetailId }: { ticketReturnCounting2stOrderDetailId: string }) =>
            TicketReturnCounting2stOrderRepo.updateIsUseFalse(ticketReturnCounting2stOrderDetailId),
        onSuccess: (_) => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getAllTicketReturnCounting2stOrder],
                exact: false
            });
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getReportDetails],
            });
        },
    });
};

const useGetReportDetailQuery = (params?: ReturnOrderReportParams) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.getReportDetails, params],
        queryFn: () => TicketReturnCounting2stOrderRepo.getReportDetail(params),
    });
};

const useGetAllQuery = (params) => {

    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.getAllTicketReturnCounting2stOrder, params],
        queryFn: () => TicketReturnCounting2stOrderRepo.get(params),
    });
}

const useGetByIdQuery = (id: string) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.getTicketReturnCounting2stById, id],
        queryFn: () => TicketReturnCounting2stOrderRepo.getById(id),
    });
}
const useCreateTicketReturnCounting2StOrderMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ body }: { body: TicketReturnCounting2stOrderReq }) =>
            TicketReturnCounting2stOrderRepo.add(body),
        onSuccess: (_, { }) => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getAllTicketReturnCounting2stOrder],
            });
        },
    });
}
const useUpdateTicketReturnCounting2StOrderMutation = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string, body: TicketReturnCounting2stOrderReq }) =>
            TicketReturnCounting2stOrderRepo.update(body, id),
        onSuccess: (_, { id }) => {
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getTicketReturnCounting2stById, id],
            });
            client.invalidateQueries({
                queryKey: [TicketReturnCounting2stOrderQueryKeys.getAllTicketReturnCounting2stOrder],
            });
        },
    });
}
const useGetDetailByZoneQuery = (params?: { zoneId: string, agencyId: string, startDate: string, endDate: string }) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.getDetailByZone, params],
        queryFn: () => TicketReturnCounting2stOrderRepo.getDetailByZone(params),
    });
};
// Báo cáo số liệu vé trả lại theo khu vực
const useExportReportByZoneExcelTicketReturnCounting2StOrderQuery = (params?: { zoneId: string, agencyId: string, startDate: string, endDate: string }) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.exportReportByZoneExcelTicketReturnCounting2StOrder, params],
        queryFn: () => {
            try {
                const response = TicketReturnCounting2stOrderRepo.exportReportByZoneExcel(params)
                return response;
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    const errorMessage = error.response.data.errors[0].key;
                    throw errorMessage;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        enabled: false,
        retry: false, // Không retry nếu lỗi
    });
};

// Báo cáo tổng hợp kiểm đếm vé không tiêu thụ hết in excel & Báo cáo Bảng kê chi tiết vé trả lại
const useExportExcelTicketReturnCounting2StOrderQuery = (params?: { zoneId?: string, agencyId?: string, ticketPeriodId?: string, startDate?: string, endDate?: string }) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.exportExcelTicketReturnCounting2StOrder, params],
        queryFn: () => {
            try {
                const response = TicketReturnCounting2stOrderRepo.exportExcel(params)
                return response;
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    const errorMessage = error.response.data.errors[0].key;
                    throw errorMessage;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        enabled: false,
        retry: false, // Không retry nếu lỗi
    });
}
//Báo cáo kết quả kiểm đếm vé xổ số truyền thống không tiêu thụ hết
//Theo kỳ vé
const useExportReportByTicketPeriodPdfQuery = (params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.exportReportByTicketPeriodPdf, params],
        queryFn: async () => {
            try {
                const response = await TicketReturnCounting2stOrderRepo.exportReportByTicketPeriodPdf(params)
                return response;
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    const errorMessage = error.response.data.errors[0].key;
                    throw errorMessage;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        enabled: false,
    });
}
const useExportReportByTicketPeriodExcelQuery = (params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.exportReportByTicketPeriodExcel, params],
        queryFn: async () => {
            try {
                const response = await TicketReturnCounting2stOrderRepo.exportReportByTicketPeriodExcel(params)
                return response;
            } catch (error: any) {
                console.log(error);
                if (error.response?.data?.errors) {
                    const errorMessage = error.response.data.errors[0].key;
                    throw errorMessage;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        enabled: false,
    });
}
//Theo Tháng
const useExportReportByMonthPdfQuery = (params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.exportReportByMonthPdf, params],
        queryFn: () => {
            try {
                const response = TicketReturnCounting2stOrderRepo.exportReportByMonthPdf(params)
                return response;
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    const errorMessage = error.response.data.errors[0].key;
                    throw errorMessage;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        enabled: false,
        retry: false, // Không retry nếu lỗi
    });
}
const useExportReportByMonthExcelQuery = (params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.exportReportByMonthExcel, params],
        queryFn: () => {
            try {
                const response = TicketReturnCounting2stOrderRepo.exportReportByMonthExcel(params)
                return response;
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    const errorMessage = error.response.data.errors[0].key;
                    throw errorMessage;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        enabled: false,
        retry: false, // Không retry nếu lỗi
    });
}
//Theo quý
const useExportReportByQuarterPdfPdfQuery = (params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.exportReportByQuarterPdf, params],
        queryFn: () => {
            try {
                const response = TicketReturnCounting2stOrderRepo.exportReportByQuarterPdf(params)
                return response;
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    const errorMessage = error.response.data.errors[0].key;
                    throw errorMessage;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        enabled: false,
        retry: false, // Không retry nếu lỗi
    });
}
const useExportReportByQuarterExcelExcelQuery = (params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.exportReportByQuarterExcel, params],
        queryFn: () => {
            try {
                const response = TicketReturnCounting2stOrderRepo.exportReportByQuarterExcel(params)
                return response;
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    const errorMessage = error.response.data.errors[0].key;
                    throw errorMessage;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        enabled: false,
        retry: false, // Không retry nếu lỗi
    });
}
//Theo năm
const useExportReportByYearPdfPdfQuery = (params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.exportReportByYearPdf, params],
        queryFn: () => {
            try {
                const response = TicketReturnCounting2stOrderRepo.exportReportByYearPdf(params)
                return response;
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    const errorMessage = error.response.data.errors[0].key;
                    throw errorMessage;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        enabled: false,
        retry: false, // Không retry nếu lỗi
    });
}
const useExportReportByYearExcelExcelQuery = (params?: { ticketPeriodId?: string, startDate?: string, endDate?: string }) => {
    return useQuery({
        queryKey: [TicketReturnCounting2stOrderQueryKeys.exportReportByYearExcel, params],
        queryFn: () => {
            try {
                const response = TicketReturnCounting2stOrderRepo.exportReportByYearExcel(params)
                return response;
            } catch (error: any) {
                if (error.response?.data?.errors) {
                    const errorMessage = error.response.data.errors[0].key;
                    throw errorMessage;
                }
                throw new Error("An unexpected error occurred");
            }
        },
        enabled: false,
        retry: false, // Không retry nếu lỗi
    });
}
export const useTicketReturnCounting2stOrder = () => ({
    useGetAllTicketReturnCounting2stOrder,
    useGetAllQuery,
    useGetByIdQuery,
    useUpdateWorkFlow,
    useUpdateStatus,
    useGetReportDetailQuery,
    useGetNonConsumedResultReport,
    useGetNonConsumedResultByTicketPeriodReport,
    useDelete,
    useCreateTicketReturnCounting2StOrderMutation,
    useUpdateTicketReturnCounting2StOrderMutation,
    useExportReportByZoneExcelTicketReturnCounting2StOrderQuery,
    useExportExcelTicketReturnCounting2StOrderQuery,
    useExportReportByTicketPeriodPdfQuery,
    useExportReportByTicketPeriodExcelQuery,
    useExportReportByMonthPdfQuery,
    useExportReportByMonthExcelQuery,
    useExportReportByQuarterPdfPdfQuery,
    useExportReportByQuarterExcelExcelQuery,
    useExportReportByYearPdfPdfQuery,
    useExportReportByYearExcelExcelQuery,
    useGetDetailByZoneQuery,
    useGetQuickReportZoneCurrentAgency
    // useGetReportDetails,
    // useGetByAgencyReport,
    // usePerform,
    // useUpdate,
    // usePatchUpdate,
    // useClearData,
    // useUpdateStatus,
    // useExportExcel
})