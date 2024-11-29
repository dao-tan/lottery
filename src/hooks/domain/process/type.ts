export interface ProcessDetailRes {
    createDate: string | null;
    createdUserName: string;
    description: string;
    isAll: boolean | null;
    isUsed: boolean | null;
    processId: string;
    processName: string;
    steps: ProcessDetailStepRes[];
    updateDate: string;
    updatedUserName: string;
    processTypeId:string;
    processTypeName?:string;
}

export interface ProcessDetailStepRes {
    numberOrder: number | null;
    stepId: string;
    stepName: string;
    users: ProcessDetailStepUserRes[];
}

export interface ProcessDetailStepUserRes {
    avatarImage: string;
    fullName: string;
    userId: string;
    numberOrder?:number;
}

export interface ProcessDetailStepUserReq {
    avatarImage?: string;
    fullName?: string;
    userId: string;
    numberOrder?:number;
}

export interface ProcessRes {
    createDate: string | null;
    createdUserName: string;
    description: string;
    isUsed: boolean | null;
    processId: string;
    processName: string;
    updateDate: string;
    updatedUserName: string;
    processTypeId:string;
    processTypeName?:string;

}

export interface ProcessReq {
    description: string;
    isUsed: boolean;
    processName: string;
    processTypeId: string;
    processId: string;
}

export interface ProcessDetailReq {
    steps: ProcessDetailStepReq[];
    description: string;
    isAll: boolean;
    isUsed: boolean;
    processId: string;
    processName: string;
    processTypeId:string
}

export interface ProcessDetailStepReq {
    numberOrder:number;
    stepId: string;
    stepName: string;
    users: ProcessDetailStepUserReq[];
}


