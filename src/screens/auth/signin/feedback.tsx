
import { Toast, ToastTitle, useToast } from "@/src/components/ui/toast";
import { VStack } from "@/src/components/ui/vstack";
import { Heading } from "@/src/components/ui/heading";
import { Text } from "@/src/components/ui/text";
import {
    ArrowLeftIcon,
    Icon,
} from "@/src/components/ui/icon";
import { Button, ButtonText } from "@/src/components/ui/button";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pressable } from "@/src/components/ui/pressable";
import { AuthLayout } from "../layout";
import React from "react";
import { t } from "i18next";
import { useNavigation } from "expo-router";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../../../navigation/types";
import { CommonActions } from "@react-navigation/native";
import { Paths } from "../../../navigation/paths";
import CmFormInput from "@/src/components/ui/cm-input/cm-form-input";
import { Textarea, TextareaInput } from "@/src/components/ui";

const signUpSchema = z.object({
    about: z.string().min(1, t('lottery.emailRequired')
    ).email(),
    content: z
        .string()
        .min(6, t('lottery.passwordMinLength')),
});
type SignUpSchemaType = z.infer<typeof signUpSchema>;

const FeedbackWithLeftBackground = () => {
    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<SignUpSchemaType>({
        resolver: zodResolver(signUpSchema),
    });
    const toast = useToast();

    type PersonalInfoSectionNavigationProp = StackNavigationProp<RootStackParamList>;
    const navigation = useNavigation<PersonalInfoSectionNavigationProp>();

    return (
        <VStack className="max-w-[440px] w-full" space="md">
            <VStack className="md:items-center" space="md">
                <Pressable
                    onPress={() => {
                        navigation.dispatch(
                            CommonActions.reset({
                                index: 0,
                                routes: [{ name: Paths.SignIn }],
                            })
                        );
                    }}
                >
                    <Icon
                        as={ArrowLeftIcon}
                        className=" stroke-background-800"
                        size="xl"
                    />
                </Pressable>
                <VStack>
                    <Heading className="md:text-center" size="3xl">
                        Feedback
                    </Heading>
                </VStack>
                <Text className="text-sm">We value your feed back in continuosly improving our app and serving you better</Text>

            </VStack>
            <VStack className="w-full">
                <VStack space="xl" className="w-full">
                    <CmFormInput
                        className="w-full"
                        name="about"
                        control={control}
                        label="About"
                        // handleKeyPress={handleKeyPress}
                        errors={errors}
                        validationSchema={signUpSchema}
                        onInputChange={function (value: string): void {
                        }}
                    />
                    <Text className="text-lg text-black font-medium">
                        What can we improve?
                    </Text>
                    <Textarea size="lg">
                        <TextareaInput className='text-black text-xl'
                            onChangeText={(value) => {

                            }}
                        />
                    </Textarea>
                    {/* <CmFormInput
                        className="w-full"
                        name="content"
                        control={control}
                        label="What can we improve?"
                        // handleKeyPress={handleKeyPress}
                        errors={errors}
                        validationSchema={signUpSchema}
                        onInputChange={function (value: string): void {
                        }}
                    /> */}
                </VStack>

                <VStack className="w-full my-7" space="lg">
                    <Button className="w-full" onPress={() => {
                        toast.show({
                            placement: "top right",
                            render: ({ id }) => {
                                return (
                                    <Toast nativeID={id} variant="solid" action="success">
                                        <ToastTitle>{t("lottery.success")}</ToastTitle>
                                    </Toast>
                                );
                            },
                        });
                        navigation.dispatch(
                            CommonActions.reset({
                                index: 0,
                                routes: [{ name: Paths.SignIn }],
                            })
                        );
                    }}>
                        <ButtonText className="font-medium">Submit</ButtonText>
                    </Button>
                </VStack>

            </VStack>
        </VStack>
    );
};
export const Feedback = () => {
    return (
        <AuthLayout>
            <FeedbackWithLeftBackground />
        </AuthLayout>
    );
};
