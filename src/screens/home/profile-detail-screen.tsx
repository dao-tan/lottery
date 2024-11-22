import React, { useEffect } from "react";
import {
    HStack,
    Text,
    Heading,
    Avatar,
    VStack,
    Box,
    Icon,
    Pressable,
    Divider,
    Button,
    ButtonText,
    AvatarFallbackText,
    AvatarImage,
    LinkText,
    ScrollView,
    Center,
    AvatarBadge,
} from "../../components/ui";
import {
    Blinds,
    ChevronRight,
    Settings,
    Tablets,
    User,
    MessageCircleQuestionIcon,
    HeadsetIcon,
    ChevronLeftIcon,
} from "lucide-react-native";
import LogoutAlertDialog from "./LogoutAlertDialog";
import { useUser } from "../../hooks/domain/user/useUser";
import { UserDetailRes } from "../../hooks/domain/user/types";
import { RootStackParamList } from "../../navigation/types";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { StackNavigationProp } from "@react-navigation/stack";
import MobileHeader from "../../components/ui/header/header";
import { API_URL } from "../../services/instance";



const ProfileDetailScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.ProfileDetailScreen> }) => {
    const { userDetailRes } = route.params;

    return (
        <VStack className="h-full w-full bg-background-0">
            <Box className="md:hidden">
                <MobileHeader title="Profile" />
            </Box>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingBottom: 160,
                    flexGrow: 1,
                }}
            >
                {/* Profile Header */}


                {/* Profile Details */}
                    <VStack className="py-4 px-6 border rounded-xl border-border-300 mx-5 my-5">
                        <VStack space="lg" className="items-center py-3">
                            <Avatar size="2xl">
                                <AvatarFallbackText>Jane Doe</AvatarFallbackText>
                                <AvatarImage
                                    source={{
                                        uri: API_URL! + userDetailRes.imageUrl,
                                    }}
                                />
                                <AvatarBadge />
                            </Avatar>
                            <VStack className="gap-1 w-full items-center">
                                <Text size="2xl" className="font-roboto text-dark">
                                    {userDetailRes.fullName}
                                </Text>
                                <Text className="font-roboto text-sm text-typography-700">
                                    {userDetailRes.email}
                                </Text>
                            </VStack>
                        </VStack>
                        <DetailItem label="Phone Number" value={userDetailRes.phoneNumber ?? ''} />
                        <Divider />

                        <DetailItem label="Address" value={userDetailRes.address ?? ''} />
                        <Divider />

                        <DetailItem
                            label="Date of Birth"
                            value={new Date(userDetailRes.birthdayValue).toLocaleDateString()}
                        />
                        <Divider />

                        <DetailItem label="Job Title" value={userDetailRes.jobTitle || 'N/A'} />
                        <Divider />

                        <DetailItem label="Department" value={userDetailRes.department || 'N/A'} />
                    </VStack>
            </ScrollView>
        </VStack>
    );
};
const DetailItem = ({ label, value }: { label: string; value: string }) => (
    <HStack className="py-2  justify-between">
        <Text className="text-md text-dark">{label}</Text>
        <Text className="text-md text-typography-700">{value}</Text>
    </HStack>
);

export default ProfileDetailScreen;
