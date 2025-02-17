export interface AgencyDetailRes {
    address?: string;
    businessAgencyId: string;
    description?: string;
    districtId: string;
    districtName?: string;
    email?: string;
    imageUrl?: string;
    idCardNumber: string;
    criminalRecords?: string;
    members: AgencyMemberRes[];
    name: string;
    phoneNumber?: string;
    provinceCityId: string;
    provinceCityName?: string;
    shortName?: string;
    street?: string;
    taxCode?: string;
    isUsed?: boolean;
    wardsId?: string;
    wardsName?: string;
    parentId?: string;
}

export interface AgencyMemberRes {
    fullName?: string;
    businessAgencyId: string;
    businessAgencyMemberId: string;
    departmentName?: string;
    email?: string;
    phone?: string;
    roleName?: string;
    userId: string;
    userName?: string;
}

export interface AgencyReq {
    address?: string;
    businessAgencyId: string;
    name: string;
    idCardNumber: string;
    description?: string;
    districtId?: string;
    email?: string;
    imageUrl?: string;
    phoneNumber?: string;
    provinceCityId: string;
    shortName?: string;
    street?: string;
    taxCode?: string;
    isUsed?: boolean;
    wardsId?: string;
    criminalRecords?: string;
    parentId?: string;
    agencyLevel?: number;
}

export interface AgencyRes {
    address?: string;
    businessAgencyId: string;
    description?: string;
    districtId: string;
    email?: string;
    imageUrl?: string;
    idCardNumber: string;
    criminalRecords?: string;
    members: AgencyMemberRes[];
    name: string;
    phoneNumber?: string;
    provinceCityId: string;
    provinceCityName?: string;
    shortName?: string;
    street?: string;
    taxCode?: string;
    isUsed: boolean;
    wardsId?: string;
    agencyLevel?: string;
    parentId?: string;
}
