export interface TicketRewardedInventoryRes {
    ticketRewardedInventoryId: string;
    ticketPeriodId: string;
    statusId: string;
    statusName?: string;
    statusColor?: string;
    inventoryDate?: string;
    rewardDate?: string;
    totalQuantity?: number;
    totalAmount?: number;
    ticketRewardedInventoryDetails: TicketRewardedInventoryDetailRes[];
}

export interface TicketRewardedInventoryDetailRes {
    ticketRewardedInventoryDetailId: string;
    ticketRewardedInventoryId: string;
    prizeStructureDetailId?: string;
    prizeName?: string;
    prizePrice?: number;
    quantity?: number;
}
