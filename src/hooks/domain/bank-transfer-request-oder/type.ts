import { AgencyMemberRes, AgencyRes } from "../agency/types";
import { PaymentOrderRes } from "../paymen-order/types";

// export interface SearchParam
// {
//     textSearch?: string;
//     startDate?: string;
//     endDate?: string;
//     statusId?: string;
//     businessAgencyId?: string;
// }

export interface BankTransferRequestOrderRes {
    bankTransferRequestOrderId: string;
    bankTransferRequestOrderDate: string;
    paymentOrderId: string | null;
    paymentOrderDate: string | null;
    ticketRewardedOrderId: string | null;
    statusId: string;
    statusName: string;
    zoneId: string;
    zoneName: string;
    totalAmount: number | null;
    requestByTypeId: string;
    requestByTypeName: string;
    businessAgencyId: string;
    businessAgencyName: string;
    businessAgencyMemberId: string | null;
    businessAgencyMemberName: string | null;
    bankAccountName: string;
    bankAccountNumber: string;
    bankName: string;
    description: string | null;
    isUsed: boolean | null;
    requestId: string | null;
    businessAgency: AgencyRes | null;
    businessAgencyMember: AgencyMemberRes | null;
    paymentOrder: PaymentOrderRes | null;
}

export interface BankTransferRequestOrderCreateReq {
    bankTransferRequestOrderId: string | null;
    bankTransferRequestOrderDate: string;
    paymentOrderId: string | null;
    statusId: string;
    zoneId: string;
    totalAmount: number | null;
    requestByTypeId: string;
    businessAgencyId: string;
    businessAgencyMemberId: string | null;
    bankAccountName: string;
    bankAccountNumber: string;
    bankName: string;
    description: string | null;
    isUsed: boolean | null;
    requestId: string | null;
}

export interface BankTransferRequestOrderUpdateReq {
    bankTransferRequestOrderId: string;
    bankTransferRequestOrderDate: string;
    paymentOrderId: string | null;
    statusId: string;
    zoneId: string;
    totalAmount: number | null;
    requestByTypeId: string;
    businessAgencyId: string;
    businessAgencyMemberId: string | null;
    bankAccountName: string;
    bankAccountNumber: string;
    bankName: string;
    description: string | null;
    isUsed: boolean | null;
    requestId: string | null;
}

