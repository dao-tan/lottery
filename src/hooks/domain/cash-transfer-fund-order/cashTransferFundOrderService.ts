import {apiClient} from "@/src/services/instance";
import {Response} from "@/src/hooks/response.types";
import { CashDepositOrderCreateReq } from "../cash-deposit-order/types";
import { CashTransferFundOrderRes, CashTransferFundOrderCreateReq, CashTransferFundOrderUpdateReq, CashTransferFundOrderUpdateStatusReq } from "./types";

export const CashTransferFundOrderRepo = {
   async get(params: {
        textSearch?: string;
        startDate?: string;
        endDate?: string;
        status?: string;
        zoneId?: string;
        recievedUserIds?: string[],
        isUsed?: boolean,
        hasCashCountingOrder?: boolean
    }) {
        return (await apiClient.get<Response<CashTransferFundOrderRes[]>>(`api/cash-transfer-fund-orders`, { params })).data.data;
    },


    // Get a ticket work order by ID
    async getById(cashTransferFundOrderId: string) {
        return (await apiClient.get<Response<CashTransferFundOrderRes>>(`api/cash-transfer-fund-orders/${encodeURIComponent(cashTransferFundOrderId)}`)).data.data;
    },

    // Add a new ticket work order
    async add(request: CashTransferFundOrderCreateReq) {
        return (await apiClient.post<Response<CashTransferFundOrderRes>>(`api/cash-transfer-fund-orders`, request)).data.data;
    },

    // Update an existing ticket work order
    async update(cashTransferFundOrderId: string, request: CashTransferFundOrderUpdateReq) {
        return (await apiClient.put<Response<CashTransferFundOrderRes>>(`api/cash-transfer-fund-orders/${encodeURIComponent(cashTransferFundOrderId)}`, request)).data.data;
    },

    // Patch update status an existing ticket work order
    async updateStatus(cashTransferFundOrderId: string, request: CashTransferFundOrderUpdateStatusReq) {
        return (await apiClient.put<Response<CashTransferFundOrderRes>>(`api/cash-transfer-fund-orders/${encodeURIComponent(cashTransferFundOrderId)}/status`, request)).data.data;
    },

    // Delete a ticket work order
    async delete(cashTransferFundOrderId: string) {
        return (await apiClient.delete<Response>(`api/cash-transfer-fund-orders/${encodeURIComponent(cashTransferFundOrderId)}`)).data.data;
    },

    async addDetail(cashTransferFundOrderId:string,  request: CashDepositOrderCreateReq) {
        return (await apiClient.post<Response<null>>(`api/cash-transfer-fund-orders/${encodeURIComponent(cashTransferFundOrderId)}/add-detail`, request)).data.data;
    },
    async exportToPdf(cashTransferFundOrderId: string) {
        console.log('EXPORT TO PDF');
        return (await apiClient.get<Response<string>>(`api/cash-transfer-fund-orders/${encodeURIComponent(cashTransferFundOrderId)}/export-to-pdf`)).data.data;
    }

};