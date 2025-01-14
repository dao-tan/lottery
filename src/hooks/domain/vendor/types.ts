export interface VendorRes {
    businessVendorId: string;
    imageUrl: string | null;
    name: string;
    shortName: string | null;
    taxCode: string | null;
    phoneNumber: string | null;
    email: string | null;
    isUsed: boolean;
    description: string | null;
    provinceCityId: string | null;
    provinceCityName: string | null;
    districtId: string | null;
    districtName: string | null;
    wardsId: string | null;
    wardName: string | null;
    street: string | null;
    address: string;
    // businessVendorContacts: BusinessVendorContactRes[];
}

export interface VendorContactRes {
    businessVendorContactId: string;
    businessVendorId: string;
    vocativeName: string | null;
    vocativeId: string | null;
    departmentName: string | null;
    departmentId: string | null;
    email: string | null;
    phone: string | null;
    fullName: string | null;
    jobTitle: string | null;
    jobTitleId: string | null;
    createDate: string;
}

export interface VendorReq {
    businessVendorId?: string;
    imageUrl: string | null;
    name: string;
    shortName: string | null;
    taxCode: string | null;
    phoneNumber: string | null;
    email: string | null;
    isUsed: boolean;
    description: string | null;
    provinceCityId: string | null;
    districtId: string | null;
    wardsId: string | null;
    street: string | null;
    address: string;
}

export interface VendorContactReq {
    businessVendorContactId?: string;
    businessVendorId: string;
    vocativeId: string | null;
    departmentId: string | null;
    email: string | null;
    phone: string | null;
    fullName: string | null;
    jobTitleId: string | null;
}

export interface SearchParam
{
    textSearch?: string;
    isUsed: boolean
}