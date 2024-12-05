export interface TicketTypeRes {
    ticketTypeId: string;
    ticketTypeName?: string;
    ticketTypePrices: TicketTypePriceRes[];
}

export interface TicketTypeReq {
    ticketTypeId: string;
    ticketTypePrices: TicketTypePriceUpdateReq[];
}

export interface TicketTypePriceCreateReq {
    ticketTypeId: string;
    name: string;
    price: number;
    isUsed: boolean;
}

export interface TicketTypePriceRes {
    ticketTypePriceId: string;
    ticketTypeId: string;
    ticketTypeName?: string;
    name: string;
    price: number;
    isUsed: boolean;
    updateDate?: Date;
    createdUserId?: string;
    updatedUserName?: string;
}

export interface TicketTypePriceUpdateReq {
    ticketTypePriceId: string;
    ticketTypeId: string;
    name: string;
    price: number;
    isUsed: boolean;
}
