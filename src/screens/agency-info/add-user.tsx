import { isUndefinedOrWhiteSpace } from "@/src/common/util/util";
import CalendarPicker from "@/src/components/system/calendar/calendar";
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Box, Button, ButtonText, ChevronLeftIcon, HStack, Icon, Pressable, Text, VStack, ScrollView } from "@/src/components/ui";
import CmFormInput from "@/src/components/ui/cm-input/cm-form-input";
import CustomAlertDialog from "@/src/components/ui/custom_dialog/custom_dialog";
import { useUser } from "@/src/hooks";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import { UserReq, UserRes } from "@/src/hooks/domain/user/types";
import { Actions } from "@/src/navigation/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ActivityIndicator, Keyboard } from "react-native";
import { z } from "zod";
interface AgencyAddMemberPopupProps {
    isShowActionSheet: boolean;
    agencyId: string;
    action: Actions;
    userId?: string;
    onClose: () => void;
}

const AgencyCreateEditMemberPopup = ({ isShowActionSheet, agencyId, action, userId, onClose }: AgencyAddMemberPopupProps) => {
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);
    const [isUpdateDialogOpenError, setIsUpdateDialogOpenError] = useState(false);
    const [isActionSheetOpen, setIsActionSheetOpen] = useState(isShowActionSheet);
    const [isCalendarVisible, setCalendarVisible] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isResetPasswordErrorDiaLogOpen, setIsResetPasswordErrorDiaLogOpen] = useState(false);
    const [isResetPasswordDiaLogOpen, setIsResetPasswordDiaLogOpen] = useState(false);
    const [messageResetPassword, setMessageResetPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { useAddMemberToAgencyMutation } = useAgency();
    const { useGetAllUserQuery, useUserEditMutation, useUserCreateMutation, useResetPasswordMutation } = useUser();
    const { data: userDetail, isSuccess: isGetUserSuccess } = useGetAllUserQuery({ activeFlag: "Y", searchNameOrId: userId });

    const { mutateAsync: addMemberToAgency, isSuccess: isAddMemberToAgencySuccess } = useAddMemberToAgencyMutation();
    const { mutateAsync: editUser, isSuccess: isEditUserSuccess } = useUserEditMutation();
    const { mutateAsync: resetUserPassword, isSuccess: isResetPasswordSuccess, isError: isResetPasswordError } = useResetPasswordMutation()
    const [userReq, setUserReq] = useState<UserReq>({
        id: '',
        userName: '',
        activeFlag: "Y",
        deleteStatusFlag: "N",
        password: '',
        address: undefined,
        birthdayValue: undefined,
        email: undefined,
        fullName: undefined,
        imageUrl: null,
        phoneNumber: undefined,
        roleId: "AGENCY",
    });
    const userReqSchema = z.object({
        id: z.string(),
        userName: z.string().min(1, t("lottery.required"),),
        activeFlag: z.enum(["Y", "N"]),
        deleteStatusFlag: z.enum(["Y", "N"]),
        password: z.string().min(1, t("lottery.required"),),
        address: z.string(),
        birthdayValue: z.string(),
        email: z.string(),
        fullName: z.string(),
        imageUrl: z.string(),
        phoneNumber: z.string(),
        roleId: z.string(),

    }) as z.ZodType<UserReq>;
    type AgencyReqSchema = z.infer<typeof userReqSchema>;
    const { control, handleSubmit, setValue, formState: { errors }, reset } = useForm<AgencyReqSchema>({
        resolver: zodResolver(userReqSchema),
        defaultValues: {
            activeFlag: "Y",
            deleteStatusFlag: "N",
        },
    });
    const handleKeyPress = () => {
        Keyboard.dismiss();
        handleSubmit(onSubmit)();
    };
    const onSubmit = async () => {
        if (action == Actions.New) {
            if (isUndefinedOrWhiteSpace(userReq.fullName ?? '') ||
                isUndefinedOrWhiteSpace(userReq?.phoneNumber ?? '') ||
                isUndefinedOrWhiteSpace(userReq?.email ?? '')) {

                alert(t('lottery.pleaseEnterFullRequired'));
                return;
            }
            try {
                await addMemberToAgency({ agencyId: agencyId, body: userReq });
                setIsDialogOpen(true)
                // setIsActionSheetOpen(false);
            } catch (error) {
                setIsDialogOpenError(true);

            }
        }
        if (action == Actions.Edit) {
            if (isUndefinedOrWhiteSpace(userReq.fullName ?? '') ||
                isUndefinedOrWhiteSpace(userReq?.phoneNumber ?? '') ||
                isUndefinedOrWhiteSpace(userReq?.email ?? '')) {
                alert(t('lottery.pleaseEnterFullRequired'));
                return;
            }
            try {

                await editUser({ id: userReq.id, userReq: userReq });
                setIsDialogOpen(true)

            } catch (error: any) {

                setIsUpdateDialogOpenError(true);
            }
        }

    };
    const handleClose = () => {
        onClose();
        setIsDialogOpenError(false);
        setIsUpdateDialogOpenError(false);
        setIsDialogOpen(false)

    }
    const showCalendar = () => {
        setCalendarVisible(true);
    };
    useEffect(() => {
        let user: UserRes | undefined = userDetail?.find((item) => item.id === userId);
        if (user) {
            setUserReq({
                id: user.id,
                userName: user.userName,
                activeFlag: user.activeFlag,
                deleteStatusFlag: user.deleteStatusFlag,
                password: '',
                address: user.address,
                birthdayValue: user.birthdayValue,
                email: user.email,
                fullName: user.fullName,
                imageUrl: user.imageUrl,
                phoneNumber: user.phoneNumber,
                roleId: user.roleId,
            });
            setValue('fullName', user.fullName);
            setValue('phoneNumber', user.phoneNumber);
            setValue('email', user.email);
            setValue('address', user.address);
            setValue('birthdayValue', user.birthdayValue);
            setValue('roleId', 'AGENCY');
            setValue('activeFlag', user.activeFlag);
            setValue('deleteStatusFlag', user.deleteStatusFlag);
        }


    }, [isGetUserSuccess])

    const resetPassword = () => {
        let payload = userReq;
        let msgTxt = `${t('com.passwordWillResetAndSendToEmail')} ${payload?.email ?? '_'}`;
        setIsResetPasswordDiaLogOpen(true);
        setMessageResetPassword(msgTxt);
    }
    const onConfirmResetPassword = async () => {
        try {
            await resetUserPassword({ id: userReq.id, userReq: userReq })
            setIsDialogOpen(true)
        } catch (error) {
            setIsResetPasswordErrorDiaLogOpen(true)
        }
    }
    return (
        <Actionsheet isOpen={isActionSheetOpen} onClose={() => (setIsActionSheetOpen(false), handleClose())}>
            <ActionsheetBackdrop />
            <ActionsheetContent className="h-screen-80 ios:pb-20 android:pb-10 " style={{ maxHeight: '80%', borderRadius: 12 }}>
                <ActionsheetDragIndicatorWrapper>
                    <ActionsheetDragIndicator />
                </ActionsheetDragIndicatorWrapper>
                <Box className="w-full">
                    <HStack
                        className="py-2 px-4 border-b border-border-100 bg-background-0 items-center justify-between"
                        space="md"
                    >
                        <Pressable
                            onPress={() => (setIsActionSheetOpen(false), handleClose())}
                            className="p-2"
                        >
                            <Icon as={ChevronLeftIcon} className="text-slate-900" />
                        </Pressable>
                        <Text className="text-slate-900 font-bold text-lg">
                            {t('lottery.addUser')}
                        </Text>
                        <Box className="p-2" />
                    </HStack>
                </Box>
                <VStack
                    className="flex w-full gap-5 pt-5"
                >
                    <ScrollView>
                        <CmFormInput
                            className=""
                            name="fullName"
                            control={control}
                            isRequired={true}
                            label="lottery.fullName"
                            handleKeyPress={handleKeyPress}
                            errors={errors}
                            isReadOnly={isLoading}
                            validationSchema={userReqSchema}
                            onInputChange={function (value: string): void {
                                userReq.fullName = value.trim()
                            }}
                        />
                        <CmFormInput
                            className=""
                            name="birthdayValue"
                            control={control}
                            label="lottery.birthday"
                            type="datepicker"
                            handleKeyPress={handleKeyPress}
                            errors={errors}
                            isReadOnly={isLoading}
                            validationSchema={userReqSchema}
                            handleInPutPress={() => showCalendar()}
                            onInputChange={function (value: string): void {
                                userReq.birthdayValue = value.trim()
                            }}
                        />
                        <CmFormInput
                            className=""
                            name="phoneNumber"
                            control={control}
                            isRequired={true}
                            label="lottery.phoneNumber"
                            handleKeyPress={handleKeyPress}
                            errors={errors}
                            isReadOnly={isLoading}
                            validationSchema={userReqSchema}
                            onInputChange={function (value: string): void {
                                userReq.phoneNumber = value.trim()
                            }}
                        />
                        <CmFormInput
                            className=""
                            name="email"
                            control={control}
                            isRequired={true}
                            label="lottery.email"
                            handleKeyPress={handleKeyPress}
                            errors={errors}
                            isReadOnly={isLoading}
                            validationSchema={userReqSchema}
                            onInputChange={function (value: string): void {
                                userReq.email = value.trim()
                            }}
                        />
                        <CmFormInput
                            className=""
                            name="roleName"
                            control={control}
                            label="com.role"
                            handleKeyPress={handleKeyPress}
                            errors={errors}
                            isReadOnly={true}
                            validationSchema={userReqSchema}
                            defaultValue={t('lottery.agency')}
                        />
                        <CmFormInput
                            className=""
                            name="address"
                            control={control}
                            label="lottery.address"
                            handleKeyPress={handleKeyPress}
                            errors={errors}
                            isReadOnly={isLoading}
                            validationSchema={userReqSchema}
                            onInputChange={function (value: string): void {
                                userReq.address = value.trim()
                            }}
                        />
                    </ScrollView>
                </VStack>
                {
                    !isLoading ?
                        <HStack className="py-3 flex gap-3 justify-between">
                            {action != Actions.New &&
                                <Button className="flex-1"
                                    disabled={isLoading}
                                    onPress={resetPassword}
                                >
                                    <ButtonText>{t('lottery.resetPassword')}</ButtonText>
                                </Button>
                            }
                            <Button
                                className="flex-1 "
                                size="md"
                                variant="solid"
                                onPress={onSubmit}
                                disabled={isLoading}
                            >
                                {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                            </Button>
                        </HStack> : null
                }
            </ActionsheetContent>

            <CustomAlertDialog
                isOpen={isDialogOpenError}
                onClose={handleClose}
                title={t('lottery.error')}
                description={t('lottery.errorCreateUser')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
            <CustomAlertDialog
                isOpen={isUpdateDialogOpenError}
                onClose={handleClose}
                title={t('lottery.error')}
                description={t('lottery.errorUpdateUser')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
            <CustomAlertDialog
                isOpen={isResetPasswordErrorDiaLogOpen}
                onClose={handleClose}
                title={t('lottery.error')}
                description={t('lottery.errorResetPassword')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
            <CustomAlertDialog
                isOpen={isDialogOpen}
                onClose={handleClose}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
            <CustomAlertDialog
                isOpen={isResetPasswordDiaLogOpen}
                onClose={handleClose}
                title={t('com.areYouSureYouWantToResetPassword')}
                description={messageResetPassword}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
                onConfirm={() => onConfirmResetPassword}
            />
            <CalendarPicker visible={isCalendarVisible} onClose={function (): void {
                setCalendarVisible(false)
            }} onDateSelect={function (date: string): void {
                setValue('birthdayValue', date)
                userReq.birthdayValue = date
                setCalendarVisible(false)
            }} />
        </Actionsheet >
    );
};

export default AgencyCreateEditMemberPopup;
