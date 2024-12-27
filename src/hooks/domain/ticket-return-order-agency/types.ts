
export interface AgencyTicketReturnOrderRes {
    ticketReturnOrderId: string;
    ticketReturnOrderDate: string;
    ticketPeriodId: string;
    ticketPeriod: TicketPeriodRes;
    statusId: string | null;
    status: string | null;
    quantity: number;
    totalAmount: number;
    businessAgencyId: string;
    agencyName: string;
    businessAgencyMemberId: string;
    agencyMemberName: string;
    description: string | null;
    isUsed: boolean | null;
    requestId: string | null;
    businessAgencyMemberName: string;
}
export interface AgencyTicketReturnOrderCreateReq {
    ticketReturnOrderId: string | null;
    ticketReturnOrderDate: string;
    ticketPeriodId: string;
    quantity: number;
    totalAmount: number | null;
    businessAgencyId: string;
    businessAgencyMemberName: string;
    description: string | null;
    isUsed: boolean | null;
    statusId: string | null;
}
export interface AgencyTicketReturnOrderUpdateReq {
    ticketReturnOrderId: string;
    ticketReturnOrderDate: string;
    ticketPeriodId: string;
    quantity: number;
    totalAmount: number | null;
    businessAgencyId: string;
    businessAgencyMemberName: string;
    description: string | null;
    isUsed: boolean | null;
    statusId: string | null;
}
export interface TicketPeriodRes {
    ticketPeriodId: string;
    rewardDate: string;
    ticketTypeId?: string;
    ticketTypePriceId?: string;
    ticketPeriodStatusId?: string;
    serialNumber: string[];
    requestId?: string;
    createDate?: string;
    createdUserId?: string;
    updateDate?: string;
    updatedUserId?: string;
    ticketPeriodStatusCodeName?: string;
    ticketPeriodStatusColorValue?: string;
    ticketTypeName?: string;
    ticketTypePriceName?: string;
    ticketTypePricePrice: number;
}
export interface ReturnOrderParams
{
    textSearch?: string | null;
    startDate?: string | null;
    endDate?: string | null;
    statusId?: string | null;
    agencyId?: string | null;
    isUsed?: boolean
}
export function convertResToUpdateReq(res: AgencyTicketReturnOrderRes): AgencyTicketReturnOrderUpdateReq {
  return {
    ticketReturnOrderId: res.ticketReturnOrderId,
    ticketReturnOrderDate: res.ticketReturnOrderDate,
    ticketPeriodId: res.ticketPeriodId,
    quantity: res.quantity,
    totalAmount: res.totalAmount ?? null,
    businessAgencyId: res.businessAgencyId,
    businessAgencyMemberName: res.businessAgencyMemberName,
    description: res.description ?? null,
    isUsed: res.isUsed ?? null,
    statusId: res.statusId ?? null,
  };
}
