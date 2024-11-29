export interface UserRes {
    isAuthenticated: boolean;
    user:            UserDetailRes;
}



export interface UserDetailRes {
  id: string;
  passwordHash: string;
  fullName: string;
  birthdayValue: Date;
  activeFlag: string;
  deleteStatusFlag: string;
  defaultLanguage: string;
  imageUrl?: string;
  address?: string;
  departmentId?: string;
  reportToUserId?: string;
  jobTitleId?: string;
  phoneNumber?: string;
  department?: string;
  jobTitle?: string;
  userName: string;
  normalizedUserName: string;
  email?: string;
  normalizedEmail?: string;
  emailConfirmed: boolean;
  securityStamp: string;
  concurrencyStamp: string;
  phoneNumberConfirmed: boolean;
  twoFactorEnabled: boolean;
  lockoutEnabled: boolean;
  accessFailedCount: number;
  roleId?: string;
}
export interface UserReq {
    activeFlag: string;
    address?: string;
    birthdayValue?: Date;
    deleteStatusFlag: string;
    departmentId?: string;
    email?: string;
    fullName: string;
    id: string;
    imageUrl?: string;
    jobTitleId?: string;
    password?: string;
    phoneNumber?: string;
    reportToUserId?: string;
    roleId?: string;
    userName: string;
}
