import React, { useEffect, useState } from "react";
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
    View,
    Center,
    Modal,
    ModalBackdrop,
    ModalContent,
    CloseIcon,
    ModalBody,
    ModalCloseButton,
    ModalFooter,
    ModalHeader,
    FormControl,
    FormControlError,
    FormControlErrorIcon,
    FormControlErrorText,
    FormControlLabel,
    FormControlLabelText,
    Select,
    SelectBackdrop,
    SelectContent,
    SelectDragIndicator,
    SelectDragIndicatorWrapper,
    SelectIcon,
    SelectInput,
    SelectItem,
    SelectPortal,
    SelectTrigger,
    Input,
    InputField,
    CopyIcon,
    Box,
    FlatList,
    useToast,
    Toast,
    ToastTitle,
    ToastDescription,
} from "../../../ui";
import {
    Blinds,
    ChevronRight,
    Settings,
    Tablets,
    User,
    MessageCircleQuestionIcon,
    HeadsetIcon,
    AlertCircle,
    ChevronDownIcon,
    AlertTriangle,
} from "lucide-react-native";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { useRequest } from "../../../../hooks/domain/request/use-request";
import { ProcessLogRes, RequestButtonReq, RequestButtonRes } from "../../../../hooks/domain/request/type";
import { useUser } from "../../../../hooks";
import { t } from "i18next";
import { TouchableOpacity } from "react-native";
import useCountdownTimer from "../../../../hooks/domain/timer/timer";
import { useAuth } from "../../../../hooks/domain/authenticate/use-auth";
import SystemApprovalReturnPopup from "../pop-up-approval-return";
interface CustomPopupOtpProps {
    item: RequestButtonRes,
    isOpen: boolean;
    onClose: () => void;
    onSendOtpSuccess?: (isStatus: boolean) => void;//Call back

}
const loginOTPSchema = z.object({
    phoneNumber: z.string().min(6, "Phone is required",)
});

type LoginOTPSchemaType = z.infer<typeof loginOTPSchema>;

const SystemOtpPopup: React.FC<CustomPopupOtpProps> = ({
    isOpen, onClose, item, onSendOtpSuccess
}) => {
    const {
        control,
        formState: { errors },
        reset
    } = useForm<LoginOTPSchemaType>({
        resolver: zodResolver(loginOTPSchema),
    });
    const [loading, setLoading] = useState(false);
    const [validated, setValidated] = useState({
        otpValid: true,
    });
    const [isOtpSent, setIsOtpSent] = useState(false);
    const [isUsed, setIsUsed] = useState(true);
    const {
        useInvokeActionMutation,
        useGetLogsQuery } = useRequest();
    const [logGroups, setLogGroups] = useState<{ name: string; logs: ProcessLogRes[], index: number }[]>([]);
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes } = useGetCurrentUserQuery(); // Sử dụng lại dữ liệu từ cache
    const { useSendOtpUserMutation, } = useAuth();
    const { minutes, seconds, timeLeft, startTimer, resetTimer } = useCountdownTimer(0.5);
    const { mutateAsync, isSuccess, isPending, isError, error } = useSendOtpUserMutation();
    const toast = useToast();
    const [otp, setOtp] = useState<string>('');
    const [description, setDescription] = useState<string>('');
    const { mutateAsync: invokeMutationAsync, } = useInvokeActionMutation();
    const [isOpenPopupApprovalReturn, setOpenPopupApprovalReturn] = useState(false);

    const handleClosePopup = (data?: { description: string }) => {
        setOpenPopupApprovalReturn(false);
        if (data) {
            console.log('Lý do được nhập:', data.description);
        }
    };
    const handleResendOtp = async () => {
        var phoneNumber = userRes?.user.phoneNumber;
        if (!phoneNumber) return;
        try {
            const otpRes = await mutateAsync({ phoneNumber });
            console.log('OTP' + otpRes.data.data);
            if (otpRes.data.data) {
                toast.show({
                    placement: "top right",
                    render: ({ id }) => {
                        return (
                            <Toast nativeID={id} action="success">
                                <ToastTitle>{otpRes.data.data}</ToastTitle>
                            </Toast>
                        );
                    },
                });
                setIsOtpSent(true); // Đánh dấu là OTP chưa được gửi
                resetTimer();
                startTimer();
                return;
            }
        } catch (e) {
            console.log(isError);
            setIsOtpSent(false); // Đánh dấu là OTP chưa được gửi
            resetTimer(); // Đặt lại thời gian
            toast.show({
                placement: "top",
                render: ({ id }: any) => {
                    return (
                        <RenderToastContent
                            description={t('lottery.pleaseTryAgainLater')}
                            title={t('lottery.otpExceedsTheRequestLimit')}
                            nativeId={id}
                        />
                    );
                },
            });
        }
    }
    const handleReturn = async (description: string) => {
        const req: RequestButtonReq = {
            requestId: item.requestId,
            transitionId: item.transitionId,
            actionId: item.actionId,
            processId: item.processId,
            description: description,
            requestActionId: item.requestActionId,
            otp: otp
        }
        try {
            await invokeMutationAsync({
                req,
                requestId: item.requestId,
                requestActionId: item.requestActionId
            })
            if (onSendOtpSuccess) onSendOtpSuccess(true);
        } catch (e) {
            setValidated({ otpValid: false });
            setLoading(false);
        }
        reset();
    }
    const handleConfirmOtp = async () => {
        console.log(otp.length);
        if (otp.length < 6) {
            return;
        }
        const req: RequestButtonReq = {
            requestId: item.requestId,
            transitionId: item.transitionId,
            actionId: item.actionId,
            processId: item.processId,
            description: '',
            requestActionId: item.requestActionId,
            otp: otp
        }
        try {
            setLoading(true)
            // const data = await mutateLoginOtpAsync(req);
            // await setItem('tokenUser', data.accessToken);
            if (item.buttonId === 'RETURN') {
                var res = setOpenPopupApprovalReturn(true);
                console.log(res);

                // this.onShowPopupReturn().subscribe((e) => {
                //     item.description = e;
                //     this._request
                //         .invokeAction(item.requestId, item.requestActionId, item)
                //         .subscribe(() => {
                //             this.dialogRef.close();
                //         },
                //             (response) => {
                //                 this.isValid = true
                //             });
                // });
            } else {
                // this._request
                //     .invokeAction(item.requestId, item.requestActionId, item)
                //     .subscribe(() => {
                //         this.dialogRef.close();
                //     },
                //         (response) => {
                //             this.isValid = true
                //         });
                await invokeMutationAsync({
                    req,
                    requestId: item.requestId,
                    requestActionId: item.requestActionId
                })
                if (onSendOtpSuccess) onSendOtpSuccess(true);
            }
            setLoading(false);
            setValidated({ otpValid: true });
            reset();
            //  navigation.navigate(Paths.Home);
        } catch (e) {
            console.log(e);
            setValidated({ otpValid: false });
            setLoading(false);
            console.log(validated);
        }
    }
    useEffect(() => {
        if (!userRes) handleResendOtp();
    }, []);
    return (
        <>
            <Modal
                isOpen={isOpen}
                onClose={onClose}
                size="full"

            >
                <ModalBackdrop />
                <ModalContent >
                    <ModalHeader className="gap-2 items-start">
                        <VStack className="gap-1">
                            <Heading size="md" className="text-typography-950">
                                {t('lottery.enterTheConfirmationCode')}
                            </Heading>
                            <HStack >
                                <Text>{t('lottery.codeIsSentViaPhoneNumber')}:</Text>
                                <Text className="text-red-500"> {userRes?.user.phoneNumber} </Text>
                            </HStack>
                            <HStack >
                                <Text>{t('lottery.orEmail')}:</Text>
                                <Text className="text-red-500"> {userRes?.user.email} </Text>
                            </HStack>
                        </VStack>
                        <ModalCloseButton onPress={onClose}>
                            <Icon as={CloseIcon} className="stroke-background-500" />
                        </ModalCloseButton>
                    </ModalHeader>
                    <ModalBody
                        className="mb-0"
                        contentContainerClassName="gap-4 space-between flex-row items-center"
                    >
                        <VStack className="w-full gap-3">

                            <FormControl
                                isInvalid={!!errors.phoneNumber || !validated.otpValid}
                            >
                                <Controller
                                    defaultValue=""
                                    name="phoneNumber"
                                    control={control}
                                    rules={{
                                        validate: async (value) => {
                                            try {
                                                await loginOTPSchema.parseAsync({ phoneNumber: value });
                                                return true;
                                            } catch (error: any) {
                                                return error.message;
                                            }
                                        },
                                    }}
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <Input>
                                            <InputField
                                                maxLength={6}
                                                placeholder={t('lottery.inputOtpCode')}
                                                value={value}
                                                onChangeText={(text) => {
                                                    onChange(text);
                                                    setOtp(text);
                                                }} onBlur={onBlur}
                                                returnKeyType="done"
                                            />
                                        </Input>
                                    )}
                                />
                                <FormControlError>
                                    <FormControlErrorIcon as={AlertTriangle} />
                                    <FormControlErrorText>
                                        {
                                            ((!validated.otpValid) && t('lottery.otpCodeNotValid'))
                                        }
                                    </FormControlErrorText>
                                </FormControlError>
                            </FormControl>

                            <Button className="w-full" onPress={handleConfirmOtp} isDisabled={loading}>
                                <ButtonText className="font-medium">{t('lottery.confirm')}</ButtonText>
                            </Button>
                            <HStack>
                                <Text>{t('lottery.didNotReceiveOTP')}? </Text>
                                {timeLeft > 0 && isSuccess && <Text className="text-red-500 ml-2">
                                    {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                                </Text>}
                                {(timeLeft === 0 || !isOtpSent) && (
                                    <TouchableOpacity onPress={handleResendOtp} disabled={isPending}>
                                        <Text className="text-red-500 ml-2 underline" disabled={isPending}>
                                            {t('lottery.resend')}
                                        </Text>
                                    </TouchableOpacity>
                                )}
                            </HStack>
                        </VStack>
                    </ModalBody>
                </ModalContent>
            </Modal>
            <SystemApprovalReturnPopup isOpen={isOpenPopupApprovalReturn} onClose={() => handleClosePopup} onSave={function (data?: { description: string; }): void {
                if (data?.description) {
                    setDescription(data.description);
                    handleClosePopup();
                    handleReturn(data.description);
                }

            }} />
        </>
    );
};
const RenderToastContent = ({ description, title, id }: any) => {
    return (
        <Toast action="error" id={id} className="top-[150px] flex flex-row">
            <Icon as={CloseIcon} className="stroke-typography-0 mt-0.5" />
            <VStack>
                {title && <ToastTitle>{title}</ToastTitle>}
                <ToastDescription>{description}</ToastDescription>
            </VStack>
        </Toast>
    );
};
export default SystemOtpPopup;