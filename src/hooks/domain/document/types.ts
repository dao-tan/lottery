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
    fileSize?: number|null ;
    filePath?: string ;
    fileType?: string ;
    pageId?: string ;
    pageKey?: string ;
}
export interface DocumentRes {
    pageFileId?: string;
    pageId?: string;
    createDate?: string;
    createdUserName?: string;
    fileName?: string;
    fileSize?: number;
    fileTypeId?: string;
    fileTypeName?: string;
    remark?: string;
    filePath?: string;
    pageKey?: string;
}
export interface DocumentReq {
    fileName?: string;
    fileSize?: number;
    fileTypeId: string;
    remark?: string;
    filePath?: string;
    pageId?: string;
    pageKey?: string;
}
