import { AgencyMemberRes, AgencyRes } from "../agency/types";
import { BankTransferRequestOrderRes } from "../bank-transfer-request-oder/type";
import { IncomeExpenditureCreateReq, IncomeExpenditureRes, IncomeExpenditureUpdateReq } from "../income-expenditure/types";
import { TicketRewardedOrderReq, TicketRewardedOrderRes } from "../ticket-reward-order/types";

export interface SearchParam
{
    textSearch?: string| null;
    startDate?: string| null;
    endDate?: string| null;
    statusId?: string| null;
    customerTypeId?: string| null;
}

export interface PaymentOrderRes {
    paymentOrderId: string;
    paymentOrderDate: string;
    ticketRewardedOrderId: string | null;
    statusId: string;
    statusName: string | null;
    customerTypeId: string;
    customerTypeName: string | null;
    businessAgencyId: string | null;
    businessAgencyName: string | null;
    businessAgencyMemberId: string | null;
    businessAgencyMemberName: string | null;
    customerName: string | null;
    citizenIdNumber: string | null;
    customerAddress: string | null;
    description: string | null;
    isUsed: boolean | null;
    requestId: string | null;
    paymentOrderDetails: PaymentOrderDetailRes[];
    ticketRewardedOrder: TicketRewardedOrderRes | null;
    bankTransferRequestOrders: BankTransferRequestOrderRes[];
    agency: AgencyRes | null;
    agencyMember: AgencyMemberRes | null;
    bankTransferRequestOrderId?: string;
    businessAgencyAddress?: string;
}

export interface PaymentOrderCreateReq {
    paymentOrderId: string | null;
    paymentOrderDate: string;
    ticketRewardedOrderId: string | null;
    statusId: string;
    customerTypeId: string;
    businessAgencyId: string | null;
    businessAgencyMemberId: string | null;
    customerName: string | null;
    citizenIdNumber: string | null;
    customerAddress: string | null;
    description: string | null;
    isUsed: boolean | null;
    requestId: string | null;
    paymentOrderDetails: PaymentOrderDetailCreateReq[];
}

export interface PaymentOrderUpdateReq {
    paymentOrderId: string;
    paymentOrderDate: string;
    ticketRewardedOrderId: string | null;
    statusId: string;
    customerTypeId: string;
    businessAgencyId: string | null;
    businessAgencyMemberId: string | null;
    customerName: string | null;
    citizenIdNumber: string | null;
    customerAddress: string | null;
    description: string | null;
    isUsed: boolean | null;
    requestId?: string | null;
    paymentOrderDetails: PaymentOrderDetailUpdateReq[];
    ticketRewardedOrder: TicketRewardedOrderReq | null;
}

export interface PaymentOrderDetailRes {
    paymentOrderDetailId: string;
    paymentOrderId: string;
    incomeExpenditureId: string | null;
    amount: number | null;
    totalIncomeExpenditureId: string | null;
    incomeExpenditure: IncomeExpenditureRes;
}

export interface PaymentOrderDetailCreateReq {
    paymentOrderId: string | null;
    incomeExpenditureId: string | null;
    amount: number | null;
    totalIncomeExpenditureId: string | null;
}

export interface PaymentOrderDetailUpdateReq {
    paymentOrderDetailId: string;
    paymentOrderId: string;
    incomeExpenditureId: string | null;
    amount: number | null;
    totalIncomeExpenditureId: string | null;
}

export interface PaymentOrderUpdateWorkflowRequestReq {
    requestId: string;
}
