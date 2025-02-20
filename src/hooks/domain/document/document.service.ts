import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import {  FileReq, FileRes,  } from "./types";


export const ActivityService = {
    async getAllFiles(pageId: string, pageKey?: string) {
        return (await apiClient.get<Response<FileRes[]>>(`/api/files/${pageId}`, { params: {  pageKey: pageKey, },
        })).data.data;
    },
  async  getById(pageId: string, pageFileId?: string) {
        return (await apiClient.get<Response<FileRes>>(
            `/api/files/${pageId}/detail/${pageFileId}`,
            {}
        )).data.data;
    },
    async addFile(pageId: string, pageKey: string, req: FileReq[]) {
        console.log(req);
        
        return (await apiClient.post<Response<FileRes[]>>(
            `/api/files/${pageId}/${pageKey}`,req
        )).data.data;
    },
 async   addLink(pageId: string, pageKey: string, req: FileReq) {
        console.log(req)
        return( await apiClient.post<Response<FileRes>>(
            `/api/files/link/${pageId}/${pageKey}`,req
        )).data.data;
    },
   async deleteFile(pageId: string, pageKey: string, pageFileId: string) {
        return (await apiClient.delete<Response<FileRes[]>>(
            `/api/files/${pageId}/${pageKey}/file/${pageFileId}`
        )).data.data;
    }
};
