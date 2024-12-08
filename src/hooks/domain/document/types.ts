export interface FileRes {
    fileId: string;
    fileName?: string;
    fileSize?: number;
    filePath?: string;
    fileType?: string;
    pageId?: string;
    pageKey?: string;
    createDate?: string;
    createdUserName?: string;
}

export interface FileReq {
    fileName?: string ;
    fileSize?: number ;
    filePath?: string ;
    fileType?: string ;
    pageId?: string ;
    pageKey?: string ;
}
