export interface PrintTemplateRes {
    printTemplateId: string;
    printTemplateName: string;
    pageId: string;
    pageName?: string;
    fileUrl: string;
    fileName?: string;
    oldFiles: string[];
    fileSize: number;
    createdUserName?: string;
    createDate?: string;
    isHtmlRender?: boolean;
    htmlContent?: string;
    htmlOptions?: HtmlOptions
}

export interface PrintTemplateReq {
    printTemplateId?: string;
    printTemplateName: string;
    pageId: string;
    fileUrl: string;
    fileSize: number;
    fileName?: string;
    oldFiles?: string[];
    isHtmlRender?: boolean;
    htmlContent?: string;
    htmlOptions?: HtmlOptions
}

export interface HtmlOptions
{
   css?: string;
   cssType?: 'text/css' | string;
}
