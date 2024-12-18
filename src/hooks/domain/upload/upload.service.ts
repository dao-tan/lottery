import { apiClient } from "@/src/services/instance";
import { Response } from "../../response.types";
import { Axios, AxiosError } from "axios";
export const UploadService = {
    async upLoadFile(file: any) {
    const formData = new FormData();
        formData.append('file', file);
       return (await apiClient.post<Response<string>>(`/api/storage/upload`, formData,{
        headers: {
          "Content-Type": "multipart/form-data"
        },
      })).data.data
    }
}




// import { apiClient } from "@/src/services/instance";
// import { Response } from "../../response.types";
// export const UploadService = {
//     async upLoadFile(file: File) {
//         const formData = new FormData();
//         formData.append('file', file);
//         return (await apiClient.post<Response<string>>(`api/storage/upload`, formData)).data.data;
//     }
// }




