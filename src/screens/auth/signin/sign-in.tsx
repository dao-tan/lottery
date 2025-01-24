
import { useEffect, useState } from "react";
import { useToast } from "@/src/components/ui/toast";
import { HStack } from "@/src/components/ui/hstack";
import { VStack } from "@/src/components/ui/vstack";
import { Heading } from "@/src/components/ui/heading";
import { Text } from "@/src/components/ui/text";
import { LinkText } from "@/src/components/ui/link";
import { Image } from "@/src/components/ui/image";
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
  AddIcon,
  ArrowLeftIcon,
  CloseIcon,
  EyeIcon,
  EyeOffIcon,
  GlobeIcon,
  Icon,
} from "@/src/components/ui/icon";
import { Button, ButtonText, ButtonIcon } from "@/src/components/ui/button";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, CalendarIcon, CheckCircleIcon, LanguagesIcon } from "lucide-react-native";
import { GoogleIcon } from "../../../../assets/icon/google";
import { AuthLayout } from "../layout";
import { StackNavigationProp } from "@react-navigation/stack/lib/typescript/src/types";
import { CommonActions, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from "../../../navigation/types";
import React from "react";
import { Paths } from "../../../navigation/paths";
import { useAuth } from "../../../hooks/domain/authenticate/use-auth";
import i18next, { t } from "i18next";
import { getItem, removeItem, setItem } from "../../../common/local_storage";
import { API_URL, getApiUrl } from "../../../services/instance";
import CmInput from "../../../components/ui/cm-input/cm-input";
import { debounce } from "lodash";
import { Menu, MenuItem, MenuItemLabel, Spinner, Switch } from "../../../components/ui";
import { useI18n } from "../../../hooks";
import { TouchableOpacity } from "react-native";
import { SupportedLanguages } from "../../../hooks/language/schema";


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
  const [isInputDomain, setIsInputDomain] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [domain, setDomain] = useState<string | null>();
  const [loading, setLoading] = useState(false);
  const [validated, setValidated] = useState({
    phoneValid: true,
  });
  const { useCheckPhoneQuery, useCheckDomain } = useAuth();
  const { refetch: refetchCheckPhone } = useCheckPhoneQuery(phoneNumber);
  const { data: domainValid, isError: isDomainError, isLoading: isDomainLoading, isSuccess: isDomainSuccess } = useCheckDomain(domain);

  type PersonalInfoSectionNavigationProp = StackNavigationProp<RootStackParamList>;
  const navigation = useNavigation<PersonalInfoSectionNavigationProp>();
  const {
    control,
    formState: { errors },
  } = useForm<LoginOTPSchemaType>({
    resolver: zodResolver(loginOTPSchema),
  });
  useEffect(() => {
    // setItem('domain', 'https://uat.quantri.xosobinhphuoc.vn')
    getApiUrl();
  }, [])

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
    try {
      setLoading(true);
      const response = await refetchCheckPhone();
      setLoading(false);
      if (response.data) {
        setValidated({ phoneValid: true });
        setLoading(false);
        navigationToOtpScreen();
      } else {
        setValidated({ phoneValid: false });
      }
    } catch (e) {
      setValidated({ phoneValid: false });
    }
  };
  const navigationToOtpScreen = () => {
    navigation.navigate(Paths.OtpScreen, { phoneNumber });
  };
  const navigationToSignUpScreen = () => {
    navigation.navigate(Paths.SignUp);
  };
  const navigationToFeedbackScreen = () => {
    navigation.navigate(Paths.Feedback);
  };
  const debouncedSearch = debounce((text: string) => {
    setDomain(text)

  }, 500);
  const handleSearch = (text: string) => {
    debouncedSearch(text);
  };
  return (
    <VStack className="max-w-[440px] w-full" space="md">
      <Heading className="md:text-center gap-3" size="3xl">
        {t('lottery.login')}
      </Heading>
      <Text>{t('lottery.loginToUse')}
      </Text>
      <VStack space="xl" className="w-full">
        {
          isInputDomain && (
            // <CmInput
            //   className="flex-1"
            //   placeholder={t("lottery.domain")}
            //   label={t("lottery.domain")}
            //   inputText={API_URL}
            //   onInputChange={function (value: string): void {
            //     handleSearch(value);
            //   }}
            // />
            <Input size="md"
              className="text-center border-border-100"
              style={{ flex: 1 }}
            >
              <InputField defaultValue={API_URL}
                placeholder={t("lottery.domain")}
                onChangeText={(e) => handleSearch(e)}
              />
              {isDomainLoading ? <InputSlot className="pr-3 text-red-600">
                <InputIcon as={CalendarIcon} />
              </InputSlot>
                : isDomainError ? <InputSlot className="pr-3 text-red-600">
                  <InputIcon as={CloseIcon} />
                </InputSlot> : isDomainSuccess ? <InputSlot className="pr-3 text-green-600">
                  <InputIcon as={CheckCircleIcon} />
                </InputSlot> : null}
            </Input>
          )
        }
        {
          !isInputDomain && (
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
                  <Input size="md">
                    <InputField
                      placeholder={t('lottery.phoneNumber')}
                      value={value}
                      onChangeText={(text) => {
                        onChange(text.trim());
                        setPhoneNumber(text.trim());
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
                    (!validated.phoneValid && t('lottery.phoneNumberNotRegistered'))}
                </FormControlErrorText>
              </FormControlError>
            </FormControl>
          )
        }
        {
          !isInputDomain && (
            <Button className="w-full bg-primary " onPress={onSubmit} isDisabled={loading} >
              <ButtonText className="font-medium ">{t('lottery.login')}</ButtonText>
            </Button>
          )

        }
        {
          (isInputDomain && isDomainSuccess) && (
            <Button className="w-full" onPress={async () => {
              await setItem('domain', domainValid);
              await removeItem('tokenUser');
              await removeItem('userId');
              getApiUrl();
              setIsInputDomain(false);
            }} isDisabled={loading} >
              <ButtonText className="font-medium">{t('lottery.next')}</ButtonText>
            </Button>
          )
        }
        {
          (!isInputDomain) && (
            <HStack className='justify-between'>
              <Text onPress={() => setIsInputDomain(true)} className="font-medium text-primary">{t('lottery.changeDomain')}
              </Text>
              <Text onPress={() => navigationToSignUpScreen()} className="font-medium text-primary">{t('lottery.signUp')}
              </Text>
            </HStack>
          )
        }
        {
          isInputDomain && (
            <HStack className='justify-end'>
              <Text onPress={() => setIsInputDomain(false)} className="text-primary">{t('lottery.login')}
              </Text>
            </HStack>
          )
        }
        <Text onPress={()=>navigationToFeedbackScreen()}>
          share feedback
        </Text>
      </VStack>

    </VStack>
  );
}
export const SignIn = () => {
  return (
    <VStack>
      <Image
        source={require("@/assets/images/banner.jpg")}
        className="w-full"
        alt="Radial Gradient"
        resizeMode="contain"
      />
      <AuthLayout >
        <LoginWithOTP />
      </AuthLayout>
    </VStack>

  );
};

