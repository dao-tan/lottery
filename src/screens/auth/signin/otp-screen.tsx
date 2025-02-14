import { useEffect, useState } from "react";
import { Toast, ToastTitle, useToast } from "@/src/components/ui/toast";
import { HStack } from "@/src/components/ui/hstack";
import { VStack } from "@/src/components/ui/vstack";
import { Heading } from "@/src/components/ui/heading";
import { Text } from "@/src/components/ui/text";
import {
    FormControl,
    FormControlError,
    FormControlErrorIcon,
    FormControlErrorText,
} from "@/src/components/ui/form-control";
import { Input, InputField } from "@/src/components/ui/input";
import { Button, ButtonText } from "@/src/components/ui/button";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle } from "lucide-react-native";
import { StackNavigationProp } from "@react-navigation/stack/lib/typescript/src/types";
import { CommonActions, RouteProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from "../../../navigation/types";
import React from "react";
import { Paths } from "../../../navigation/paths";
import { TouchableOpacity } from "react-native-gesture-handler";
import { Box, ScrollView } from "../../../components/ui";
import { useI18n } from "../../../hooks";
import { useAuth } from "../../../hooks/domain/authenticate/use-auth";
import useCountdownTimer from "../../../hooks/domain/timer/timer";
import MobileHeader from "../../../components/ui/header/header";
import CustomAlertDialog from "../../../components/ui/custom_dialog/custom_dialog";
import { t } from "i18next";
import { setItem } from "../../../common/local_storage";
import { OtpInput } from "../../../common/otp-input";
import { styles } from "../../../common/otp-input/OtpInput.styles";

const loginOTPSchema = z.object({
    phoneNumber: z.string().min(6, "Phone is required",)
});

type LoginOTPSchemaType = z.infer<typeof loginOTPSchema>;

const OtpScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.OtpScreen> }) => {
    const { phoneNumber } = route.params;
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [loading, setLoading] = useState(false);
    const [isInvalid, setIsInvalid] = React.useState(false)
    const [validated, setValidated] = useState({
        otpValid: true,
    });
    const [otp, setOtp] = useState<string>('');
    const {
        control,
        formState: { errors },
    } = useForm<LoginOTPSchemaType>({
        resolver: zodResolver(loginOTPSchema),
    });
    const { useGetEmailUserQuery, useLoginOtpMutation, useSendOtpUserLoginMutation, } = useAuth();
    const { data: emailData, refetch: refetchEmail } = useGetEmailUserQuery(phoneNumber);
    const { mutateAsync: mutateLoginOtpAsync } = useLoginOtpMutation();
    const [isOtpSent, setIsOtpSent] = useState(false);
    const { minutes, seconds, timeLeft, startTimer, resetTimer } = useCountdownTimer(0.5);
    const { mutateAsync, isSuccess, isPending, isError, error } = useSendOtpUserLoginMutation();
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const toast = useToast();
    const handleLoginOtp = async () => {
        if (otp.length < 6) {
            setIsInvalid(true)
            return;
        } else {
            setIsInvalid(false)
        }
        const req = {
            phoneNumber: phoneNumber,
            otp: otp,
        }
        try {
            setLoading(true)
            console.log(req);
            const data = await mutateLoginOtpAsync(req);
            await setItem('tokenUser', data.accessToken);
            setLoading(false);
            setValidated({ otpValid: true });
            //  navigation.navigate(Paths.Home);
            navigation.dispatch(
                CommonActions.reset({
                    index: 0,
                    routes: [{ name: Paths.Home }],
                })
            );
        } catch (e) {
            console.log(e);
            setValidated({ otpValid: false });
            setLoading(false);
            setIsInvalid(false);
            console.log(validated);
        }
    }
    const handleResendOtp = async () => {
        if (!phoneNumber) return;
        try {
            const otpRes = await mutateAsync({ phoneNumber });
            console.log('OTP' + otpRes);
            if (otpRes) {
                toast.show({
                    placement: "top right",
                    render: ({ id }) => {
                        return (
                            <Toast nativeID={id} action="success">
                                <ToastTitle>{otpRes}</ToastTitle>
                            </Toast>
                        );
                    },
                });
            }
            setIsOtpSent(true); // Đánh dấu là OTP chưa được gửi
            resetTimer();
            startTimer();
            return;

        } catch (e) {
            setIsDialogOpen(true)
            console.log(isError);
            setIsOtpSent(false); // Đánh dấu là OTP chưa được gửi
            resetTimer(); // Đặt lại thời gian

        }
    }
    // if (isSuccess) {
    //     console.log("OTP sent successfully");
    // }

    // if (isError) {
    //     console.log(error.status);
    // }

    // if (isPending) {
    //     console.log("Sending OTP...");
    //}
    const handleClose = () => setIsDialogOpen(false)

    useEffect(() => {
        refetchEmail();
        handleResendOtp();
    }, []);
    return (
        <VStack className="w-full" space="md">
            <Box>
                <MobileHeader title={t('lottery.login')} />
            </Box>
            <ScrollView className="p-4"
            >

                <VStack className="w-full gap-3">
                    <Heading className="md:text-center" size="3xl">
                        {t('lottery.enterTheConfirmationCode')}
                    </Heading>
                    <HStack >
                        <Text>{t('lottery.codeIsSentViaPhoneNumber')}:</Text>
                        <Text className="text-red-500"> {phoneNumber} </Text>
                    </HStack>
                    <HStack >
                        <Text>{t('lottery.orEmail')}:</Text>
                        <Text className="text-red-500"> {emailData?.data.data} </Text>
                    </HStack>
                    {/* <OtpInput
                        numberOfDigits={6}
                        focusColor="dodgerblue"
                        autoFocus={false}
                        hideStick={true}
                        placeholder="******"
                        blurOnFilled={true}
                        disabled={false}
                        type="numeric"
                        secureTextEntry={false}
                        focusStickBlinkingDuration={500}
                        onFocus={() => console.log("Focused")}
                        onBlur={() => console.log("Blurred")}
                        onTextChange={(text) => {
                            setOtp(text);
                        }}
                        onFilled={(text) => console.log(`OTP is ${text}`)}
                        textInputProps={{
                            accessibilityLabel: "One-Time Password",
                        }}
                    /> */}
                    <FormControl
                        isInvalid={!!errors.phoneNumber || !validated.otpValid || isInvalid}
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
                                            setOtp(text!);
                                        }} onBlur={onBlur}
                                        returnKeyType="done"
                                        keyboardType="numeric"
                                    />
                                </Input>
                            )}
                        />
                        <FormControlError>
                            <FormControlErrorIcon as={AlertTriangle} />
                            <FormControlErrorText>
                                {
                                    isInvalid ? t('lottery.required') : ((!validated.otpValid) ? t('lottery.otpCodeNotValid') : '')
                                }
                            </FormControlErrorText>
                        </FormControlError>
                    </FormControl>
                    <Text className="text-red-600">
                        {
                            isInvalid ? t('lottery.required') : ((!validated.otpValid) ? t('lottery.otpCodeNotValid') : '')
                        }
                    </Text>
                    <Button
                        className={`w-full
                             ${loading || otp.length < 6 ? "bg-gray-400" :
                                "bg-primary"}`}
                        onPress={handleLoginOtp}
                        isDisabled={loading}
                    >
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
                <CustomAlertDialog
                    isOpen={isDialogOpen}
                    onClose={() => setIsDialogOpen(false)}
                    title={t('lottery.resend')}
                    description={t('lottery.pleaseTryAgainLater')}
                    cancelText={t('lottery.close')}
                    onCancel={() => handleClose}
                />
            </ScrollView>

        </VStack>
    );
}
export default OtpScreen;