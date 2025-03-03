export interface SearchParam
{
    textSearch?: string;
    startDate?: string;
    endDate?: string;
    statusId?: string;
    ticketPeriodId?: string;
}

export interface TicketDistributionPlanRes {
    ticketDistributionPlanId: string;
    ticketPrintingPlanDate: string;
    statusId: string;
    statusName: string;
    statusColor: string;
    ticketPeriodId: string;
    ticketPeriodIdPrevious?: string;
    rewardDate: string;
    ticketTypeId?: string;
    ticketTypeName?: string;
    ticketTypePriceId?: string;
    ticketTypePriceName?: string;
    remark?: string;
    isUsed: boolean;
    requestId?: string;
    createdUserName: string;
    createdDate: string;
    totalTicketTree?: number;
    totalTicket?: number;
    ticketDistributionPlanDetails: TicketDistributionPlanDetailRes[];
}

export interface TicketDistributionPlanCreateReq {
    ticketDistributionPlanId?: string;
    ticketPrintingPlanDate: string;
    statusId: string;
    ticketPeriodId: string;
    remark?: string;
    isUsed: boolean;
    requestId?: string;
    ticketDistributionPlanDetails: TicketDistributionPlanDetailCreateReq[];
}

export interface TicketDistributionPlanUpdateReq {
    ticketDistributionPlanId: string;
    ticketPrintingPlanDate: string;
    statusId: string;
    ticketPeriodId: string;
    remark?: string;
    isUsed: boolean;
    requestId?: string;
    ticketDistributionPlanDetails: TicketDistributionPlanDetailUpdateReq[];
}

export interface TicketDistributionPlanDetailRes {
    ticketDistributionPlanDetailId: string;
    ticketDistributionPlanId?: string;
    statusId: string;
    statusName: string;
    statusColor: string;
    businessAgencyId: string;
    businessAgencyName: string;
    businessAgencyProvince?: string;
    ticketPeriodId?: string;
    ticketPeriodIdPrevious?: string;
    ticketTreeQuantity?: number;
    ticketQuantity?: number;
    ticketTreeQuantityPrevious?: number;
    ticketQuantityPrevious?: number;
    differenceQuantity?: number;
    remark?: string;
}

export interface TicketDistributionPlanDetailCreateReq {
    ticketDistributionPlanDetailId?: string;
    ticketDistributionPlanId?: string;
    statusId: string;
    businessAgencyId: string;
    ticketTreeQuantity?: number;
    ticketQuantity?: number;
    differenceQuantity?: number;
    remark?: string;
}

export interface TicketDistributionPlanDetailUpdateReq {
    ticketDistributionPlanDetailId?: string;
    ticketDistributionPlanId?: string;
    statusId: string;
    businessAgencyId: string;
    ticketTreeQuantity?: number;
    ticketQuantity?: number;
    differenceQuantity?: number;
    remark?: string;
}

export interface TicketDistributionPlanUpdateWorkflowRequestReq {
    requestId?: string;
}

export interface TicketDistributionPlanReportRes {
    businessAgencyId?: string;
    businessAgencyName?: string;
    businessAgencyProvinceId?: string;
    businessAgencyProvince?: string;
    ticketPeriodId?: string;
    ticketPeriodIdPrevious?: string;
    ticketTreeQuantity?: number;
    ticketTreeQuantityPrevious?: number;
    totalTicketTreeQuantity?: number;
    totalTicketTreeQuantityPrevious?: number;
    ticketQuantity?: number;
    ticketQuantityPrevious?: number;
    totalTicketQuantity?: number;
    totalTicketQuantityPrevious?: number;
    differenceQuantity?: number;
    totalDifferenceQuantity?: number;
    ticketTypePrice?: number;
    details: TicketDistributionPlanReportRes[];
}
export interface TicketDistributionPlanReportAgencyRes {
    ticketPeriodId?: string;
    ticketPeriodIdPrevious?: string;
    ticketTreeQuantity?: number;
    ticketTreeQuantityPrevious?: number;
    ticketQuantity?: number;
    ticketQuantityPrevious?: number;
    differenceQuantity?: number;
    rewardDate?: string;
}
