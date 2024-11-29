import React, { useEffect, useState } from "react";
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
    Input,
    InputField,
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
import { useUser } from "../../hooks/domain/user/use-user";
import { UserDetailRes, UserReq } from "../../hooks/domain/user/types";
import { RootStackParamList } from "../../navigation/types";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { StackNavigationProp } from "@react-navigation/stack";
import MobileHeader from "../../components/ui/header/header";
import { API_URL } from "../../services/instance";
import { t } from "i18next";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";



const ProfileDetailScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.ProfileDetailScreen> }) => {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const { userDetailRes } = route.params;
    const [userReq, setUserReq] = React.useState<UserReq>({
        activeFlag: userDetailRes.activeFlag,
        address: userDetailRes.address,
        birthdayValue: userDetailRes.birthdayValue,
        deleteStatusFlag: userDetailRes.deleteStatusFlag,
        departmentId: userDetailRes.departmentId,
        email: userDetailRes.email,
        fullName: userDetailRes.fullName,
        id: userDetailRes.id,
        imageUrl: userDetailRes.imageUrl,
        jobTitleId: userDetailRes.jobTitleId,
        password: '',
        phoneNumber: userDetailRes.phoneNumber,
        reportToUserId: userDetailRes.reportToUserId,
        roleId: userDetailRes.roleId,
        userName: userDetailRes.userName,
    }); const { useUserEditMutation, useGetCurrentUserQuery } = useUser();
    const [loading, setLoading] = useState(false);
    const { mutateAsync: userEdit } = useUserEditMutation();
    const { data: currentUserData, refetch: refetchCurrentUser } = useGetCurrentUserQuery();
    const handleInputChange = (key: keyof UserReq, value: string | Date) => {
        setUserReq((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            var data = await userEdit(
                { id: userDetailRes.id, userReq: userReq }
            );
            if (data) {
                refetchCurrentUser();
                setLoading(false);
                setIsDialogOpen(true);

            }
            // Thông báo thành công
        } catch (error) {
            setLoading(false);
            setIsDialogOpen(false)
            console.error(error);
        }
    };
    const handleClose = () => setIsDialogOpen(false)
    useEffect(() => {
        console.log(userReq);

    }, []);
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
                <VStack className="py-4 px-6 border rounded-xl border-border-300 mx-2 my-5">
                    <VStack space="lg" className="items-center py-3">
                        <Avatar size="2xl">
                            <AvatarFallbackText>{userDetailRes.fullName}</AvatarFallbackText>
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
                    <VStack className="gap-3">
                        <Text className="text-md text-dark" size="xl">{t('lottery.fullName')}</Text>
                        <Input variant="outline" size="md" isDisabled={false} isInvalid={false} isReadOnly={false} >
                            <InputField
                                value={userReq.fullName}
                                placeholder='Enter Text here...'
                                onChangeText={(text) => handleInputChange('fullName', text)}
                            />
                        </Input>
                        <Text className="text-md text-dark" size="xl">{t('lottery.birthday')}</Text>
                        <Input variant="outline" size="md" isDisabled={false} isInvalid={false} isReadOnly={false} >
                            <InputField
                                value={new Date(userDetailRes.birthdayValue).toLocaleDateString()}
                                placeholder='Enter Text here...'
                                onChangeText={(text) => handleInputChange('birthdayValue', text)}

                            />
                        </Input>
                        <Text className="text-md text-dark" size="xl">{t('lottery.phoneNumber')}</Text>
                        <Input variant="outline" size="md" isDisabled={false} isInvalid={false} isReadOnly={false} >
                            <InputField
                                value={userDetailRes.phoneNumber ?? ''}
                                placeholder='Enter Text here...'
                                onChangeText={(text) => handleInputChange('phoneNumber', text)}

                            />
                        </Input>
                        <Text className="text-md text-dark" size="xl">{t('lottery.email')}</Text>
                        <Input variant="outline" size="md" isDisabled={false} isInvalid={false} isReadOnly={false} >
                            <InputField
                                value={userDetailRes.email ?? ''}
                                placeholder='Enter Text here...'
                                onChangeText={(text) => handleInputChange('email', text)}

                            />
                        </Input>
                        <Text className="text-md text-dark" size="xl">{t('lottery.address')}</Text>
                        <Input variant="outline" size="md" isDisabled={false} isInvalid={false} isReadOnly={false} >
                            <InputField
                                value={userDetailRes.address ?? ''}
                                placeholder='Enter Text here...'
                                onChangeText={(text) => handleInputChange('address', text)}
                            />
                        </Input>
                    </VStack>
                </VStack>
            </ScrollView>
            <Button className="mx-3" size="md" variant="solid" action="primary" onPress={handleSave} disabled={loading}>
                <ButtonText>{t('lottery.save')}</ButtonText>
            </Button>
            <CustomAlertDialog
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
        </VStack>
    );
};
export default ProfileDetailScreen;
