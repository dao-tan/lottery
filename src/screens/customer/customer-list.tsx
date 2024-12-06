import {
    HStack,
    Text,
    Heading,
    Avatar,
    VStack,
    ScrollView,
    AvatarImage,
    SafeAreaView,
    Input,
    InputField,
    InputIcon,
    InputSlot,
    Box,
    Icon,
    Button,
    ButtonText,
} from "../../components/ui";

import {
    Blinds,
    ChevronRight,
    SearchIcon,
    View,
} from "lucide-react-native";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import { useCustomer } from "../../hooks/domain/customer/use-customer";
import { API_URL } from "../../services/instance";
import { useState } from "react";
import React from "react";
import { ActivityIndicator, Pressable } from "react-native";
import { t } from "i18next";

const CustomerListScreen = () => {
    const [isUsed, setIsUsed] = useState(true);
    const { useGetAllCustomerQuery } = useCustomer();
    const { data: customers, error, isLoading, isError } = useGetAllCustomerQuery('', isUsed);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const handleClose = () => setIsDialogOpen(false);
    const handleOpenProcessPopup = async (id: string) => {
        navigation.navigate(Paths.DetailPrizeStructure, { id })
    }
    type userSchemaDetails = z.infer<typeof userSchema>;
    const userSchema = z.object({
        process: z
            .string()
            .min(1, "Country is required")
            .max(100, "Country must be less than 100 characters"),
    });
    const {
        control,
        formState: { errors },
        handleSubmit,
        reset,
    } = useForm<userSchemaDetails>({
        resolver: zodResolver(userSchema),
    });
    const onSubmit = async () => {
        navigation.navigate(Paths.CustomerCreateScreen);
    }

    return (
        // </VStack>
        <SafeAreaView>
            <VStack className="p-4 px-4 md:px-10 md:pt-6 md:pb-0 h-full w-full max-w-[1500px] self-center  mb-20 md:mb-2"
                space="xl">
                <HStack space="md" className="items-center w-full">
                    <Input
                        className="text-center md:hidden border-border-100"
                        style={{ flex: 3 }}
                    >
                        <InputField placeholder="Search" />
                        <InputSlot className="pr-3">
                            <InputIcon as={SearchIcon} />
                        </InputSlot>
                    </Input>
                    <Button
                        onPress={onSubmit}
                        className="bg-primary-500 rounded-md"
                    >
                        <ButtonText className="font-medium">{t('lottery.add')}</ButtonText>
                    </Button>
                </HStack>
                <HStack className="h-full w-full">
                    {isLoading ? <ActivityIndicator className="items-center" size="small" color="#0000ff" /> : (isError || !customers) ? <Heading>Error fetching todos</Heading> : (
                        <ScrollView>
                            <VStack
                                className="border border-border-300 rounded-lg px-4 py-2 items-center justify-between"
                                space="sm"
                            >

                                {customers.map((item, index) => {
                                    return (
                                        <HStack space="lg" key={index} className="px-4 py-2">
                                            <Avatar>
                                                <AvatarImage
                                                    source={{ uri: API_URL! + item.logo }}
                                                />
                                            </Avatar>
                                            <VStack>
                                                <Text className="text-typography-900 font-roboto line-clamp-1" isTruncated={true}>
                                                    {item.customerName}
                                                </Text>
                                                <Text className="text-sm font-roboto line-clamp-1" isTruncated={true}>
                                                    {item.address}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                    );
                                })}
                            </VStack>
                        </ScrollView>


                    )
                    }
                </HStack>
            </VStack>
        </SafeAreaView>
    );
};

export default CustomerListScreen;
