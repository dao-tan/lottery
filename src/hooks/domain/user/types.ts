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
  imageUrl?: string | null;
  address?: string | null;
  departmentId?: string | null;
  reportToUserId?: string | null;
  jobTitleId?: string | null;
  phoneNumber?: string | null;
  department?: string | null;
  jobTitle?: string | null;
  userName: string;
  normalizedUserName: string;
  email?: string | null;
  normalizedEmail?: string | null;
  emailConfirmed: boolean;
  securityStamp: string;
  concurrencyStamp: string;
  phoneNumberConfirmed: boolean;
  twoFactorEnabled: boolean;
  lockoutEnabled: boolean;
  accessFailedCount: number;
}