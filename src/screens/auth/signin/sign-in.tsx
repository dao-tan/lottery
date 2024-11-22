
import { useEffect, useState } from "react";
import { useToast } from "@/src/components/ui/toast";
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
import { useNavigation } from '@react-navigation/native';
import { RootStackParamList } from "../../../navigation/types";
import React from "react";
import { Paths } from "../../../navigation/paths";
import { useAuth } from "../../../hooks/domain/authenticate/use_auth";
import { getItem } from "../../../common/local_storage";


const USERS = [
  {
    email: "gabrial@gmail.com",
    password: "Gabrial@123",
  },
  {
    email: "tom@gmail.com",
    password: "Tom@123",
  },
  {
    email: "thomas@gmail.com",
    password: "Thomas@1234",
  },
];
const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email(),
  password: z.string().min(1, "Password is required"),
  rememberme: z.boolean().optional(),
});

type LoginSchemaType = z.infer<typeof loginSchema>;
const loginOTPSchema = z.object({
  phoneNumber: z.string().min(5, "Phone is required")
});

type LoginOTPSchemaType = z.infer<typeof loginOTPSchema>;

function LoginWithLeftBackground() {
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
  });
  const toast = useToast();
  const [validated, setValidated] = useState({
    emailValid: true,
    passwordValid: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const { useLoginMutation } = useAuth();
  const loginMutation = useLoginMutation();
  const handleLogin = () => {
    loginMutation.mutate(
      { userName, password },
      {
        onSuccess: () => {
          console.log('Navigation to Home');
          navigation.navigate(Paths.Home); // Adjust to your navigation setup
        },
      }
    );
  };
  const handleState = () => {
    setShowPassword((showState) => {
      return !showState;
    });
  };
  return (
    <VStack className="max-w-[440px] w-full" space="md">
      <VStack className="md:items-center" space="md">
        <VStack>
          <Heading className="md:text-center" size="3xl">
            Log in
          </Heading>
          <Text>Login to start using App</Text>
        </VStack>
      </VStack>
      <VStack className="w-full">
        <VStack space="xl" className="w-full">
          <FormControl
            className="w-full"
          >
            <FormControlLabel>
              <FormControlLabelText>Email</FormControlLabelText>
            </FormControlLabel>
            <Controller
              defaultValue="administrator"
              name="email"
              control={control}
              // rules={{
              //   validate: async (value) => {
              //     try {
              //       await loginSchema.parseAsync({ email: value });
              //       return true;
              //     } catch (error: any) {
              //       return error.message;
              //     }
              //   },
              // }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input>
                  <InputField
                    placeholder="Enter email"
                    value={value}
                    onChangeText={(text) => {
                      onChange(text);
                      setUserName(text);

                    }}
                    onBlur={onBlur}
                    returnKeyType="done"
                  />
                </Input>
              )}
            />
            <FormControlError>
              <FormControlErrorIcon as={AlertTriangle} />
              <FormControlErrorText>
                {errors?.email?.message ||
                  (!validated.emailValid && "Email ID not found")}
              </FormControlErrorText>
            </FormControlError>
          </FormControl>
          {/* Label Message */}
          <FormControl
            isInvalid={!!errors.password || !validated.passwordValid}
            className="w-full"
          >
            <FormControlLabel>
              <FormControlLabelText>Password</FormControlLabelText>
            </FormControlLabel>
            <Controller
              defaultValue=""
              name="password"
              control={control}
              rules={{
                validate: async (value) => {
                  try {
                    await loginSchema.parseAsync({ password: value });
                    return true;
                  } catch (error: any) {
                    return error.message;
                  }
                },
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input>
                  <InputField
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter password"
                    value={value}
                    onChangeText={(text) => {
                      onChange(text);
                      setPassword(text);
                    }} onBlur={onBlur}
                    returnKeyType="done"
                  />
                  <InputSlot onPress={handleState} className="pr-3">
                    <InputIcon as={showPassword ? EyeIcon : EyeOffIcon} />
                  </InputSlot>
                </Input>
              )}
            />
            <FormControlError>
              <FormControlErrorIcon as={AlertTriangle} />
              <FormControlErrorText>
                {errors?.password?.message ||
                  (!validated.passwordValid && "Password was incorrect")}
              </FormControlErrorText>
            </FormControlError>
          </FormControl>
          <HStack className="w-full justify-between ">
            <Link href="/auth/forgot-password">
              <LinkText className="font-medium text-sm text-primary-700 group-hover/link:text-primary-600">
                Forgot Password?
              </LinkText>
            </Link>
          </HStack>
        </VStack>
        <VStack className="w-full my-7 " space="lg">
          <Button className="w-full" onPress={handleLogin}>
            <ButtonText className="font-medium">Log in</ButtonText>
          </Button>
          <Button
            variant="outline"
            action="secondary"
            className="w-full gap-1"
            onPress={() => { }}
          >
            <ButtonText className="font-medium">
              Continue with Google
            </ButtonText>
            <ButtonIcon as={GoogleIcon} />
          </Button>
        </VStack>
        <HStack className="self-center" space="sm">
          <Text size="md">Don't have an account?</Text>
          <Link href="/auth/signup">
            <LinkText
              className="font-medium text-primary-700 group-hover/link:text-primary-600  group-hover/pressed:text-primary-700"
              size="md"
            >
              Sign up
            </LinkText>
          </Link>
        </HStack>
      </VStack>
    </VStack>
  );
};

function LoginWithOTP() {
  const [triggerGetEmail, setTriggerGetEmail] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [validated, setValidated] = useState({
    phoneValid: true,
  });
  const { useCheckPhoneQuery } = useAuth();
  const { refetch: refetchCheckPhone, data: checkPhoneData, isFetching } = useCheckPhoneQuery(phoneNumber);

  type PersonalInfoSectionNavigationProp = StackNavigationProp<RootStackParamList>;
  const navigation = useNavigation<PersonalInfoSectionNavigationProp>();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LoginOTPSchemaType>({
    resolver: zodResolver(loginOTPSchema),
  });
  useEffect(() => {
    const getToken = async () => {
      const token = await getItem('tokenUser');
      if (token) {
        console.log(token);
        
        navigation.navigate(Paths.Home);
      }
    }


    getToken();
  }, [navigation]);
  const onSubmit = async () => {
    if (!phoneNumber || !(phoneNumber.trim.length < 10)) {
      return;
    }
    // Trigger the phone number check query
    setLoading(true);
    const response = await refetchCheckPhone();
    setLoading(false);
    console.log(response.data?.data);
    if (response.data?.data) {
      setValidated({ phoneValid: true });
      setLoading(false);
      navigationToOtpScreen();
    } else {
      setValidated({ phoneValid: false });
    }
  };
  const navigationToOtpScreen = () => {
    navigation.navigate(Paths.OtpScreen, { phoneNumber });
  };

  return (
    <VStack className="max-w-[440px] w-full" space="md">
      <Heading className="md:text-center gap-3" size="3xl">
        {/* {t('screen_example.title')} */}
        Đăng Nhập
      </Heading>
      <Text>Đăng nhập để sử dụng ứng dụng</Text>
      <VStack className="w-full">
        <VStack space="xl" className="w-full">
          <FormControl
            isInvalid={!!errors.phoneNumber || !validated.phoneValid}
            className="w-full"
          >
            <FormControlLabel>
              <FormControlLabelText>Số điện thoại</FormControlLabelText>
            </FormControlLabel>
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
                    placeholder="Nhập số điện thoại"
                    value={value}
                    onChangeText={(text) => {
                      onChange(text);
                      setPhoneNumber(text);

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
                  (!validated.phoneValid && "Số điện thoại chưa được đăng kí")}
              </FormControlErrorText>
            </FormControlError>
          </FormControl>
          <Button className="w-full" onPress={onSubmit} disabled={loading} >
            <ButtonText className="font-medium">Log in</ButtonText>
          </Button>
        </VStack>
      </VStack>

    </VStack>
  );
}
export const SignIn = () => {
  return (
    <AuthLayout>
      <LoginWithOTP />
    </AuthLayout>
  );
};

