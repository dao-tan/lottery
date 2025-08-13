import { LucideIcon } from "lucide-react-native";
import { ChildElement } from "../../hooks/domain/menu-page/types";
import { Paths } from "../../navigation/paths";

export function filterOptionsBasedOnPermissions({
    options,
    menuPermissions,
    menu
}: {
    options: {
        icon: LucideIcon;
        label: string;
        path: Paths;
        link: string;
        bgColor?: string;
        iconColor?: string;
        textColor?: string;
    }[];
    menuPermissions: ChildElement[];
    menu: 'nav.hr' | 'nav.agency' | 'nav.rewardControl' | 'nav.releasePlanManagementSubsystem' | 'nav.reports' | 'nav.recoverUnsoldTicketsFromAgents'
}) {
    const checkPermissionsRecursively = (children: ChildElement[], link: string): boolean => {
        if (children.some(child => (child.link && link) && child.link === link)) {
            return true;
        }
        return children.some(child => child.children && checkPermissionsRecursively(child.children, link));
    };
    const rewardControlNode = menuPermissions.find(item => item.title === menu);
    if (rewardControlNode && rewardControlNode.children) {
        return options.filter(option =>
            checkPermissionsRecursively(rewardControlNode.children, option.link)
        );
    }

    return options;
};