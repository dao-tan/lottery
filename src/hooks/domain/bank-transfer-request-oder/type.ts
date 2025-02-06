import { AgencyMemberRes, AgencyRes } from "../agency/types";
import { PaymentOrderRes } from "../paymen-order/types";

export interface SearchParam
{
    textSearch?: string|null;
    startDate?: string|null;
    endDate?: string|null;
    statusId?: string|null;
    businessAgencyId?: string|null;
}

export interface BankTransferRequestOrderRes {
    bankTransferRequestOrderId: string;
    bankTransferRequestOrderDate: string;
    paymentOrderId?: string;
    paymentOrderDate?: string;
    ticketRewardedOrderId?: string;
    statusId: string;
    statusName: string;
    zoneId: string;
    zoneName: string;
    totalAmount?: number|null;
    requestByTypeId: string;
    requestByTypeName: string;
    businessAgencyId: string;
    businessAgencyName: string;
    businessAgencyMemberId?: string|null;
    businessAgencyMemberName?: string|null;
    bankAccountName: string;
    bankAccountNumber: string;
    bankName: string;
    description?: string|null;
    isUsed?: boolean;
    requestId?: string|null;
}

export interface BankTransferRequestOrderCreateReq {
    bankTransferRequestOrderId?: string;
    bankTransferRequestOrderDate: string;
    paymentOrderId: string;
    statusId: string;
    zoneId: string;
    totalAmount?: number|null;
    requestByTypeId: string;
    businessAgencyId: string;
    businessAgencyMemberId?: string | null;
    businessAgencyMemberName?: string | null;
    bankAccountName: string;
    bankAccountNumber: string;
    bankName: string;
    description?: string|null;
    isUsed?: boolean;
    requestId?: string|null;
}

export interface BankTransferRequestOrderUpdateReq {
    bankTransferRequestOrderId: string;
    bankTransferRequestOrderDate: string;
    paymentOrderId?: string|null;
    statusId: string;
    zoneId: string;
    totalAmount?: number|null;
    requestByTypeId: string;
    businessAgencyId: string;
    businessAgencyMemberId?: string|null;
    bankAccountName: string;
    bankAccountNumber: string;
    bankName: string;
    description?: string|null;
    isUsed?: boolean;
    requestId?: string|null;
}

export interface BankTransferRequestOrderUpdateWorkflowRequestReq {
    requestId: string;
}

