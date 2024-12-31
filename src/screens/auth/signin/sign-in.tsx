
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
import { CommonActions, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from "../../../navigation/types";
import React from "react";
import { Paths } from "../../../navigation/paths";
import { useAuth } from "../../../hooks/domain/authenticate/use-auth";
import { t } from "i18next";
import { getItem } from "../../../common/local_storage";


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

;

function LoginWithOTP() {
  const [triggerGetEmail, setTriggerGetEmail] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [validated, setValidated] = useState({
    phoneValid: true,
  });
  const { useCheckPhoneQuery } = useAuth();
  const { refetch: refetchCheckPhone } = useCheckPhoneQuery(phoneNumber);

  type PersonalInfoSectionNavigationProp = StackNavigationProp<RootStackParamList>;
  const navigation = useNavigation<PersonalInfoSectionNavigationProp>();
  const {
    control,
    formState: { errors },
  } = useForm<LoginOTPSchemaType>({
    resolver: zodResolver(loginOTPSchema),
  });
  useEffect(() => {
    const getToken = async () => {
      const token = await getItem('tokenUser');
      if (token) {
        console.log(token);
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: Paths.Home }],
          })
        );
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
    if (response.data?.data.data == true) {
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
        {t('lottery.login')}
      </Heading>
      <Text>{t('lottery.loginToUse')}
      </Text>
      <VStack className="w-full">
        <VStack space="xl" className="w-full">
          <FormControl
            isInvalid={!!errors.phoneNumber || !validated.phoneValid}
            className="w-full"
          >
            <FormControlLabel>
              <FormControlLabelText>{t('lottery.phoneNumber')}</FormControlLabelText>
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
                    placeholder={t('lottery.phoneNumber')}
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
                  (!validated.phoneValid && t('lottery.phoneNumberNotRegistered'))}
              </FormControlErrorText>
            </FormControlError>
          </FormControl>
          <Button className="w-full" onPress={onSubmit} isDisabled={loading} >
            <ButtonText className="font-medium">{t('lottery.login')}</ButtonText>
          </Button>
        </VStack>
      </VStack>

    </VStack>
  );
}
export const SignIn = () => {
  return (
    <AuthLayout >
      <LoginWithOTP />
    </AuthLayout>
  );
};

