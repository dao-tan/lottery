import { useEffect, useState } from "react";
import { Toast, ToastTitle, useToast } from "@/src/components/ui/toast";
import { HStack } from "@/src/components/ui/hstack";
import { VStack } from "@/src/components/ui/vstack";
import { Heading } from "@/src/components/ui/heading";
import { Text } from "@/src/components/ui/text";
import { LinkText } from "@/src/components/ui/link";
import Link from "@unitools/link";
import {
    FormControl,
    FormControlError,
    FormControlErrorIcon,
    FormControlErrorText,
    FormControlLabel,
    FormControlLabelText,
} from "@/src/components/ui/form-control";
import { Input, InputField, InputIcon, InputSlot } from "@/src/components/ui/input";
import {
    ArrowLeftIcon,
    EyeIcon,
    EyeOffIcon,
    Icon,
} from "@/src/components/ui/icon";
import { Button, ButtonText, ButtonIcon } from "@/src/components/ui/button";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle } from "lucide-react-native";
import { GoogleIcon } from "../../../../assets/icon/google";
import { AuthLayout } from "../layout";
import { StackNavigationProp } from "@react-navigation/stack/lib/typescript/src/types";
import { RouteProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from "../../../navigation/types";
import React from "react";
import { Paths } from "../../../navigation/paths";
import { TouchableOpacity } from "react-native-gesture-handler";
import { Box, ScrollView } from "../../../components/ui";
import { setItem } from "../../../common/local_storage";
import { useI18n } from "../../../hooks";
import { useAuth } from "../../../hooks/domain/authenticate/use_auth";

const loginOTPSchema = z.object({
    phoneNumber: z.string().min(6, "Phone is required",)
});

type LoginOTPSchemaType = z.infer<typeof loginOTPSchema>;

const OtpScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.OtpScreen> }) => {
    const { phoneNumber } = route.params;
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [loading, setLoading] = useState(false);
    const [validated, setValidated] = useState({
        otpValid: true,
    });
    const [otp, setOtp] = useState<string>('');
    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<LoginOTPSchemaType>({
        resolver: zodResolver(loginOTPSchema),
    });
    const { toggleLanguage } = useI18n();
    const { useGetEmailUserQuery, useLoginOtpMutation, useSendOtpUserMutation, } = useAuth();
    const { data: emailData, refetch: refetchEmail } = useGetEmailUserQuery(phoneNumber);
    const loginOtpMutation = useLoginOtpMutation();
    const { mutateAsync: mutateLoginOtpAsync } = useLoginOtpMutation();

    const { mutateAsync, isSuccess, isPending, isError } = useSendOtpUserMutation();

    const toast = useToast();
    const handleLoginOtp = async () => {
        console.log(otp);
        console.log(phoneNumber);

        if (!otp || !phoneNumber) return;
        const req = {
            phoneNumber: phoneNumber,
            otp: otp,
        }
        try {
            setLoading(true)
            const data = await mutateLoginOtpAsync(req);
            await setItem('tokenUser', data.accessToken);
            console.log(data);
            setLoading(false);
            setValidated({ otpValid: true });
            console.log('Navigation to Home');
            navigation.navigate(Paths.Home);
            setLoading(false);
        } catch (e) {
            console.log(e);
            
            setLoading(false);
        }
        // loginOtpMutation.mutate(
        //     req,
        //     {
        //         onSuccess: (data) => {
        //             if (!data.data) {
        //                 setValidated({ otpValid: false })
        //                 return;
        //             };

        //             setValidated({ otpValid: true });
        //             console.log('Navigation to Home');
        //             //  navigation.navigate(Paths.Home);
        //         },
        //         onError: (error) => {
        //             setValidated({ otpValid: false });
        //             console.error('Error during login:', error);
        //         },
        //     }
        // );
    }
    const handleResendOtp = async () => {
        if (!phoneNumber) return;
        const data = await mutateAsync({ phoneNumber });
        console.log('OTP' + data.data);
        console.log(isSuccess);
        if (data.data) {
            toast.show({
                placement: "top right",
                render: ({ id }) => {
                    return (
                        <Toast nativeID={id} action="success">
                            <ToastTitle>{data.data.data}</ToastTitle>
                        </Toast>
                    );
                },
            });
            return;
        }
        if (isError) {
            toast.show({
                placement: "top right",
                render: ({ id }) => {
                    return (
                        <Toast nativeID={id} action="error">
                            <ToastTitle>Error</ToastTitle>
                        </Toast>
                    );
                },
            });
        }

    }
    useEffect(() => {
        refetchEmail();
        handleResendOtp();
    }, [phoneNumber, refetchEmail]);
    return (
        <VStack className="max-w-[440px] w-full" space="md">
            {/* <Box className="md:hidden">
                <MobileHeader title={'Đăng nhập'} />
            </Box> */}
            <ScrollView className="p-4"
            >

                <VStack className="w-full gap-3">
                    <Heading className="md:text-center" size="3xl">
                        Nhập mã xác nhận
                    </Heading>
                    <HStack >
                        <Text>Mã được gửi qua số điện thoại: </Text>
                        <Text className="text-red-500"> {phoneNumber} </Text>
                    </HStack>
                    <HStack >
                        <Text>Hoặc email: </Text>
                        <Text className="text-red-500"> {emailData?.data.data} </Text>
                    </HStack>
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
                                        await loginOTPSchema.parseAsync({ password: value });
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
                                        placeholder="Nhập mã OTP"
                                        value={value}
                                        onChangeText={(text) => {
                                            onChange(text);
                                            setOtp(text!);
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
                                    (!validated.otpValid && "Mã OTP không hợp lệ")}
                            </FormControlErrorText>
                        </FormControlError>
                    </FormControl>

                    <Button className="w-full" onPress={handleLoginOtp}>
                        <ButtonText className="font-medium">Xác nhận</ButtonText>
                    </Button>
                    <HStack>
                        <Text>Không nhận được OTP? </Text>
                        <Text onPress={handleResendOtp} className="text-red-500 ml-2 underline">Gửi lại</Text>
                    </HStack>
                </VStack>

            </ScrollView>

        </VStack>
    );
}
export default OtpScreen;