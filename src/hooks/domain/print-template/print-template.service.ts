import { apiClient } from "../../../services/instance";
import { PrintTemplateRes, PrintTemplateReq } from "./types";
import { Response } from "../../response.types";


export class PrintTemplateService {

    async getAllTemplates(params?: { pageId?: string, templateName?: string}) {
        return (await apiClient.get<Response<PrintTemplateRes[]>>(`api/print-templates`, {
            params: {...params}
        })).data.data;
    }
    async getById(templateId: string) {
        return (await apiClient.get<Response<PrintTemplateRes>>(`api/print-templates/${encodeURIComponent(templateId)}`)).data.data;
    }

    async addTemplate(req: PrintTemplateReq) {
        return (await apiClient.post<Response<PrintTemplateRes>>(`api/print-templates`,req)).data.data;
    }

    async updateTemplate(templateId: string, req: PrintTemplateReq) {
        return (await apiClient.put<Response<PrintTemplateRes>>(`api/print-templates/${encodeURIComponent(templateId)}`,req)).data.data;
    }

    async deleteTemplate(templateId: string) {
        return (await apiClient.delete<Response<PrintTemplateRes>>(`api/print-templates/${encodeURIComponent(templateId)}`)).data.data;
    }
}
