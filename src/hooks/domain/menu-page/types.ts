// export interface SystemMenuPageDb {
//     createDate?: string;
//     createdUserId?: string;
//     deleteStatusFlag?: string;
//     iconName?: null | string;
//     menuFlag?: string;
//     menuPageDescription?: null | string;
//     menuPageId?: string;
//     menuPageName?: string;
//     menuPageOrderByNumber?: number;
//     menuPageUrl?: null | string;
//     menuUsedFlag?: string;
//     parentMenuId?: string;
//     popupFlag?: string;
//     systemPageItems?: string[];
//     systemRolePageAuthorities?: string[];
//     systemRolePageItemAuthorities?: string[];
//     updateDate?: string;
//     updatedUserId?: string;
// }

export interface SystemMenuPageDb  {
    menuPageId?: string;
    parentMenuId: string | null;
    menuPageName: string | null;
    menuPageDescription: string | null;
    menuPageUrl: string | null;
    menuPageOrderByNumber: number;
    menuFlag: 'Y' | 'N' ;
    popupFlag?: 'Y' | 'N' ;
    menuUsedFlag: 'Y' | 'N' ;
    deleteStatusFlag: 'Y' | 'N';
    iconName?:string | null;
}
/**
 * MenuTreeRoleRes
 */
export interface MenuTreeRoleRes {
    children?: ChildElement[];
    icon?: string;
    id?: string;
    link?: string;
    title?: string;
    type?: string;
}

/**
 * MenuTreeRoleRes
 */
export interface ChildElement {
    children?: ChildElement[];
    icon?: string;
    id?: string;
    link?: string;
    title?: string;
    type?: string;
}


export interface TreeNode {
    name: string;
    parent: string;
    desc: string;
    url?: string;
    orderNum: number;
    type:'folder' | 'page';
    disabled: boolean;
    children?: TreeNode[];
    key: string;
    iconName: string;

}
export interface FlatNode {
    expandable: boolean;
    name: string;
    key: string;
    level: number;
    disabled: boolean;
    type: 'folder' | 'page';
    parent: string;
    desc: string;
    url: string;
    orderNum: number;
    iconName: string;
};

export class FilteredTreeResult {
    constructor(public treeData: TreeNode[], public needsToExpanded: TreeNode[] = []) {}
}
