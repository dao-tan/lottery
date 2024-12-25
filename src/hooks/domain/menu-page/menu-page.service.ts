import { tap } from "lodash";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { SystemMenuPageDb, MenuTreeRoleRes } from "./types";


export const MenuPageService = {

  async getMenuTree(){
        return await apiClient.get<Response<SystemMenuPageDb[]>>('api/menu-pages/tree');
    },
//    async getMenuDetailUi(menuPageId: string){
//         return await apiClient.get<Response<SystemItemDefineDb[]>>(`api/menu-pages/${encodeURIComponent(menuPageId)}/detail-ui`);
//     },
  async  getMenuByRole(){
        return (await apiClient.get<Response<MenuTreeRoleRes[]>>('api/menu-pages/menu-by-role')).data.data;
    },
//    async editListMenuDetail(id: string,req: SystemItemDefineDb[]){
//         return await apiClient.put<Response<SystemMenuPageDb>>(`api/menu-pages/${encodeURIComponent(id)}/batch`,req).pipe(tap(({success}) => {
//             if(success) showMessageSuccessNoConfirm(this._fuseConfirmationService);
//         }));
//     },
//   async  editMenuTree(req: SystemMenuPageDb[]){
//         return await apiClient.post<Response<SystemMenuPageDb>>('api/menu-pages/update-menu-tree',req).pipe(tap(({success}) => {
//             if(success) showMessageSuccessNoConfirm(this._fuseConfirmationService);
//         }));
//     }

};
