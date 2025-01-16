import {
    Text,
    Avatar,
    VStack,
    Box,
    Button,
    ButtonText,
    AvatarFallbackText,
    AvatarImage,
    ScrollView,
    AvatarBadge,
    Input,
    InputField,
} from "../../components/ui";
import { useUser } from "../../hooks/domain/user/use-user";
import { UserReq } from "../../hooks/domain/user/types";
import { RootStackParamList } from "../../navigation/types";
import { RouteProp } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import MobileHeader from "../../components/ui/header/header";
import { API_URL } from "../../services/instance";
import { t } from "i18next";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import React, { useEffect, useState } from "react";
import CmInput from "../../components/ui/cm-input/cm-input";
import moment from "moment";
import { ActivityIndicator } from "react-native";



const ProfileDetailScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.ProfileDetailScreen> }) => {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const { userDetailRes } = route.params;
    const [userReq, setUserReq] = React.useState<UserReq>({
        activeFlag: userDetailRes.activeFlag,
        address: userDetailRes.address,
        birthdayValue: userDetailRes.birthdayValue,
        deleteStatusFlag: userDetailRes.deleteStatusFlag,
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
    const [isLoading, setIsLoading] = useState(false);
    const { mutateAsync: userEdit } = useUserEditMutation();
    const { data: currentUserData, refetch: refetchCurrentUser } = useGetCurrentUserQuery();
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);
    const handleSave = async () => {
        setIsLoading(true);
        try {
            console.log(userReq);

            await userEdit(
                { id: userDetailRes.id, userReq: userReq }
            );

            // Thông báo thành công
        } catch (error) {
            console.log(error);

            setIsLoading(false);
            setIsDialogOpen(false)
            console.error(error);
            if (error == "error.emailExisted") {
                console.log(error);
                setIsDialogOpenError(true);

            }
        }
    };
    const handleClose = () => setIsDialogOpen(false)

    return (
        <VStack className="h-full w-full bg-background-0">
            <Box className="md:hidden">
                <MobileHeader title={t('lottery.personalInformation')} />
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
                        <CmInput
                            className="flex-1"
                            label={t("lottery.fullName")}
                            inputText={userReq.fullName ?? ''}
                            onInputChange={function (value: string): void {
                                userReq.fullName = value;
                            }}
                        />
                        {/* <Text className="text-md text-dark" size="xl">{t('lottery.birthday')}</Text>
                        <Input variant="outline" size="md" isDisabled={false} isInvalid={false} isReadOnly={false} >
                            <InputField
                                value={new Date(userDetailRes.birthdayValue).toLocaleDateString('vi-VN')}
                                placeholder='Enter Text here...'
                                onChangeText={(text: string) => handleInputChange('birthdayValue', text)}

                            />
                        </Input> */}
                        <CmInput
                            className="flex-1"
                            label={t("lottery.birthday")}
                            type="datepicker"
                            inputText={userReq.birthdayValue}
                            onInputChange={function (value: string): void {
                                userReq.birthdayValue = value;
                            }}
                        />
                        {/* <Text className="text-md text-dark" size="xl">{t('lottery.phoneNumber')}</Text>
                        <Input variant="outline" size="md" isDisabled={false} isInvalid={false} isReadOnly={false} >
                            <InputField
                                value={userDetailRes.phoneNumber ?? ''}
                                placeholder='Enter Text here...'
                                onChangeText={(text: string) => handleInputChange('phoneNumber', text)}

                            />
                        </Input> */}
                        <CmInput
                            className="flex-1"
                            label={t("lottery.phoneNumber")}
                            inputText={userReq.phoneNumber ?? ''}
                            onInputChange={function (value: string): void {
                                userReq.phoneNumber = value;
                            }}
                            keyboardType="numeric"
                        />
                        {/* <Text className="text-md text-dark" size="xl">{t('lottery.email')}</Text>
                        <Input variant="outline" size="md" isDisabled={false} isInvalid={false} isReadOnly={false} >
                            <InputField
                                value={userDetailRes.email ?? ''}
                                placeholder='Enter Text here...'
                                onChangeText={(text: string) => handleInputChange('email', text)}

                            />
                        </Input> */}
                        <CmInput
                            className="flex-1"
                            label={t("lottery.email")}
                            inputText={userReq.email ?? ''}
                            onInputChange={function (value: string): void {
                                userReq.email = value;
                            }}
                        />

                        {/* <Text className="text-md text-dark" size="xl">{t('lottery.address')}</Text>
                        <Input variant="outline" size="md" isDisabled={false} isInvalid={false} isReadOnly={false} >
                            <InputField
                                value={userDetailRes.address ?? ''}
                                placeholder='Enter Text here...'
                                onChangeText={(text: string) => handleInputChange('address', text)}
                            />
                        </Input> */}
                        <CmInput
                            className="flex-1"
                            label={t("lottery.address")}
                            inputText={userReq.address ?? ''}
                            onInputChange={function (value: string): void {
                                userReq.address = value;
                            }}
                        />
                    </VStack>
                </VStack>
            </ScrollView>
            <Button className="m-3" size="md" variant="solid" action="primary" onPress={handleSave} disabled={isLoading}>
                {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
            </Button>
            <CustomAlertDialog
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
            <CustomAlertDialog
                isOpen={isDialogOpenError}
                onClose={() => setIsDialogOpenError(false)}
                title={t('lottery.emailExisted')}
                description={t('lottery.emailExisted')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
        </VStack>
    );
};
export default ProfileDetailScreen;