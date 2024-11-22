import React, { useEffect } from "react";
import {
    HStack,
    Text,
    Heading,
    Avatar,
    VStack,
    Link,
    Icon,
    Pressable,
    Divider,
    Button,
    ButtonText,
    AvatarFallbackText,
    AvatarImage,
    LinkText,
    ScrollView,
} from "../../components/ui";
import {
    Blinds,
    ChevronRight,
    Settings,
    Tablets,
    User,
    MessageCircleQuestionIcon,
    HeadsetIcon,
} from "lucide-react-native";
import LogoutAlertDialog from "./LogoutAlertDialog";
import { useUser } from "../../hooks/domain/user/useUser";
import { UserDetailRes } from "../../hooks/domain/user/types";
import { RootStackParamList } from "../../navigation/types";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { StackNavigationProp } from "@react-navigation/stack";

const ProfileDetailScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.ProfileDetailScreen> }) => {
    const { userDetailRes } = route.params;

    return (
        <Text>{userDetailRes.fullName}</Text>
    );
};

export default ProfileDetailScreen;
