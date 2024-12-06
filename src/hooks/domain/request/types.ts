export interface RequestButtonReq {
    requestId: string;
    transitionId: string;
    actionId: string;
    processId: string;
    description: string;
    requestActionId: string;
    otp?: string;

}



export interface RequestButtonRes {
    actionId: string;
    buttonColor: string;
    buttonId: string;
    buttonName: string;
    processId: string;
    requestActionId: string;
    requestId: string;
    transitionId: string;
}


export interface ProcessLogRes {
    userName: string;
    userImageUrl: string;
    createDate: string | null;
    title: string;
    stateId: string | null;
    stateColor: string | null;
    stateName: string | null;
    stepName:string | null;
}
