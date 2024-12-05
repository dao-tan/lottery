export interface CustomerRes {
    customerId: string;
    logo: string | null;
    customerCode: string;
    customerShortName: string | null;
    customerName: string;
    taxCode: string;
    representative: string | null;
    phoneNumber: string | null;
    email: string | null;
    faxNumber: string | null;
    address: string | null;
    remark: string | null;
    isUsed: boolean | null;
    expectedRevenueId: string | null;
    expectedRevenueName: string | null;
    staffSizeId: string | null;
    staffSizeName: string | null;
    foundingDate: string | null;
}

export interface CustomerUpdateReq {
    customerId: string;
    logo: string | null;
    customerCode: string;
    customerShortName: string | null;
    customerName: string;
    taxCode: string;
    representative: string | null;
    phoneNumber: string | null;
    email: string | null;
    faxNumber: string | null;
    address: string | null;
    remark: string | null;
    isUsed: boolean | null;
    expectedRevenueId: string | null;
    staffSizeId: string | null;
    foundingDate: string | null;
}
export interface CustomerCreateReq {
    logo: string | null;
    customerCode: string;
    customerShortName: string | null;
    customerName: string;
    taxCode: string;
    representative: string | null;
    phoneNumber: string | null;
    email: string | null;
    faxNumber: string | null;
    address: string | null;
    remark: string | null;
    isUsed: boolean | null;
    expectedRevenueId: string | null;
    staffSizeId: string | null;
    foundingDate: string | null;
}
