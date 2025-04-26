// export interface UserRes {
//     isAuthenticated: boolean;
//     user:            UserDetailRes;
// }



// export interface UserDetailRes {
//   id: string;
//   passwordHash: string;
//   fullName: string;
//   birthdayValue: Date;
//   activeFlag: string;
//   deleteStatusFlag: string;
//   defaultLanguage: string;
//   imageUrl?: string;
//   address?: string;
//   departmentId?: string;
//   reportToUserId?: string;
//   jobTitleId?: string;
//   phoneNumber?: string;
//   department?: string;
//   jobTitle?: string;
//   userName: string;
//   normalizedUserName: string;
//   email?: string;
//   normalizedEmail?: string;
//   emailConfirmed: boolean;
//   securityStamp: string;
//   concurrencyStamp: string;
//   phoneNumberConfirmed: boolean;
//   twoFactorEnabled: boolean;
//   lockoutEnabled: boolean;
//   accessFailedCount: number;
//   roleId?: string;
// }
// export interface UserReq {
//     activeFlag: string;
//     address?: string;
//     birthdayValue?: Date;
//     deleteStatusFlag: string;
//     departmentId?: string;
//     email?: string;
//     fullName: string;
//     id: string;
//     imageUrl?: string;
//     jobTitleId?: string;
//     password?: string;
//     phoneNumber?: string;
//     reportToUserId?: string;
//     roleId?: string;
//     userName: string;
// }
export interface UserRes {
    id: string;
    userName: string;
    birthdayValue?: string | null;
    phoneNumber?: string | null;
    email?: string | null;
    departmentName?: string | null;
    departmentId?: string | null;
    twoFactorEnabled?: boolean | null;
    address?: string | null;
    roleId?: string | null;
    roleName?: string | null;
    fullName?: string | null;
    activeFlag: 'Y' | 'N';
    deleteStatusFlag: 'Y' | 'N';
    imageUrl?: string | null;
    jobTitleId?: string ;
    reportToUserId?: string ;
    jobTitleName?: string ;
    isSale?: boolean;
    department?: DepartmentRes;
    systemDepartments?: DepartmentRes[];
    systemJobTitles?: JobTitleRes[];
    jobTitle?: JobTitleRes;
}
export interface DepartmentRes {
    departmentName?: string | null;
    departmentId?: string | null;

}
export interface JobTitleRes {
    jobTitleName?: string | null;
    jobTitleId?: string | null;
}
export interface UserReq {
    id: string;
    userName: string;
    birthdayValue?: string | null;
    phoneNumber?: string | null;
    email?: string | null;
    address?: string | null;
    roleId?: string | null;
    fullName?: string | null;
    activeFlag: 'Y' | 'N';
    deleteStatusFlag: 'Y' | 'N';
    imageUrl?: string | null;
    password: string;
    jobTitleId?: string ;
    jobTitleName?: string ;
    reportToUserId?: string ;
    isSale?: boolean

}
export interface ChangePasswordReq {
    confirmPassword: string;
    newPassword: string;
    oldPassword: string;
}
