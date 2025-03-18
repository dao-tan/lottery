export interface TicketReturnLiquidatorRequestOrderCreateReq {
    ticketReturnLiquidatorRequestOrderId?: string;
    ticketReturnLiquidatorRequestOrderDate: string;
    statusId: string;
    userId?: string;
    statusName?: string;
    statusColor?: string;
    userName?: string;
    userJobTitle?: string;
    liquidationMethod?: string;
    remark?: string;
    isUsed: boolean;
    detail1s: TicketReturnLiquidatorRequestOrderDetail1Req[];
    detail2s: TicketReturnLiquidatorRequestOrderDetail2Req[];
    detail3s: TicketReturnLiquidatorRequestOrderDetail3Req[];
}

export interface TicketReturnLiquidatorRequestOrderUpdateReq {
    ticketReturnLiquidatorRequestOrderId: string;
    ticketReturnLiquidatorRequestOrderDate: string;
    statusId: string;
    userId?: string;
    liquidationMethod?: string;
    remark?: string;
    isUsed: boolean;
    detail1s: TicketReturnLiquidatorRequestOrderDetail1Req[];
    detail2s: TicketReturnLiquidatorRequestOrderDetail2Req[];
    detail3s: TicketReturnLiquidatorRequestOrderDetail3Req[];
}

export interface TicketReturnLiquidatorRequestOrderRes {
    ticketReturnLiquidatorRequestOrderId: string;
    ticketReturnLiquidatorRequestOrderDate: string;
    statusId: string;
    statusName?: string;
    statusColor?: string;
    userId?: string;
    userName?: string;
    userJobTitle?: string;
    liquidationMethod?: string;
    remark?: string;
    isUsed: boolean;
    updateDate?: string;
    createDate?: string;
    detail1s: TicketReturnLiquidatorRequestOrderDetail1Res[];
    detail2s: TicketReturnLiquidatorRequestOrderDetail2Res[];
    detail3s: TicketReturnLiquidatorRequestOrderDetail3Res[];
}

export interface TicketReturnLiquidatorRequestOrderDetail1Req {
    ticketReturnLiquidatorRequestOrderDetail1Id?: string;
    ticketReturnLiquidatorRequestOrderId?: string;
    ticketPeriodId: string;
    returnDate?: string;
    storageExpirationDate?: string;
    numberOfDaysStorage?: number;
    ticketReturnQuantity?: number;
    liquidationQuantity?: number;
    liquidationAmount?: number;
}

export interface TicketReturnLiquidatorRequestOrderDetail1Res {
    ticketReturnLiquidatorRequestOrderDetail1Id: string;
    ticketReturnLiquidatorRequestOrderId: string;
    ticketPeriodId: string;
    rewardDate?: string;
    returnDate?: string;
    storageExpirationDate?: string;
    numberOfDaysStorage?: number;
    ticketReturnQuantity?: number;
    liquidationQuantity?: number;
    liquidationAmount?: number;
}

export interface TicketReturnLiquidatorRequestOrderDetail2Req {
    ticketReturnLiquidatorRequestOrderDetail2Id?: string;
    ticketReturnLiquidatorRequestOrderId?: string;
    ticketPeriodId: string;
    storageDate?: string;
    storageExpirationDate?: string;
    numberOfDaysStorage?: number;
    liquidationQuantity?: number;
}

export interface TicketReturnLiquidatorRequestOrderDetail2Res {
    ticketReturnLiquidatorRequestOrderDetail2Id: string;
    ticketReturnLiquidatorRequestOrderId: string;
    ticketPeriodId: string;
    rewardDate?: string;
    storageDate?: string;
    storageExpirationDate?: string;
    numberOfDaysStorage?: number;
    liquidationQuantity?: number;
}

export interface TicketReturnLiquidatorRequestOrderDetail3Req {
    ticketReturnLiquidatorRequestOrderDetail3Id?: string;
    ticketReturnLiquidatorRequestOrderId?: string;
    ticketPeriodId: string;
    storageDate?: string;
    storageExpirationDate?: string;
    numberOfDaysStorage?: number;
    liquidationQuantity?: number;
}

export interface TicketReturnLiquidatorRequestOrderDetail3Res {
    ticketReturnLiquidatorRequestOrderDetail3Id: string;
    ticketReturnLiquidatorRequestOrderId: string;
    ticketPeriodId: string;
    rewardDate?: string;
    storageDate?: string;
    storageExpirationDate?: string;
    numberOfDaysStorage?: number;
    liquidationQuantity?: number;
}

export interface TicketReturnLiquidatorRequestOrderStatusReq {
    statusId: string;
}
