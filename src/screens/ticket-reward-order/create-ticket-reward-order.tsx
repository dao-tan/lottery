import {
    Text,
    VStack,
    ScrollView,
    SafeAreaView,
    Input,
    InputField,
    Box,
    Button,
    ButtonText,
    FormControl,
    FormControlError,
    FormControlErrorIcon,
    FormControlErrorText,
    FormControlLabel,
    FormControlLabelText,
    Textarea,
    TextareaInput,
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
    HStack,
    Pressable,
    View,
    Divider,
    Icon,
    ActionsheetBackdrop,
    Actionsheet,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    ActionsheetItem,
    ActionsheetItemText
} from "../../components/ui";

import {
    AlertCircle,
    AlertTriangle,
    ChevronDownIcon,
    QrCodeIcon,
} from "lucide-react-native";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCustomer } from "../../hooks/domain/customer/use-customer";
import { useState } from "react";
import React from "react";
import { ActivityIndicator, Keyboard } from "react-native";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { NavigationContainer, NavigationIndependentTree } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { useTicketRewardOrder } from "../../hooks/domain/ticket-reward-order/use-ticket-reward-order";
import { TicketRewardedOrderReq } from "../../hooks/domain/ticket-reward-order/types";
import { useUser } from "../../hooks";
import { useTicketType } from "../../hooks/domain/ticket-type/use-ticket-type";
import { usePrizeStructure } from "../../hooks/domain/prize-structure/use-prize-structure";


const CreateTicketRewardOrderScreen = () => {
    const customerCreateSchema = z.object({
        ticketRewardCode: z.string().min(1, t("lottery.required")),
        ticketRewardedOrderDate: z.string().min(1, t("lottery.required")),
        customer: z.string(),
        shipper: z.string(),
        ticketTypePriceId: z.string().min(1, t("lottery.required")),
    });
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes, } = useGetCurrentUserQuery();
    const { useTicketTypeByIdQuery } = useTicketType();
    const { data: ticketTypes } = useTicketTypeByIdQuery('ITEM_TYPE_VTT');
    const { control, handleSubmit, getValues, setValue, formState: { errors } } = useForm<TicketRewardedOrderReq>({
        resolver: zodResolver(customerCreateSchema),
        defaultValues: {
            ticketRewardedOrderId: '',
            ticketRewardedOrderDate: '',
            statusId: '',
            ticketTypePriceId: '',
            customerTypeId: 'AGENCY',
            businessAgencyId: userRes?.user.id,
            businessAgencyMemberId: null,
            customerName: '',
            citizenIdNumber: '',
            customerAddress: '',
            receivedById: '',
            description: '',
            isUsed: false,
            requestId: null,
            totalAmount: 0,
            ticketRewardedOrderDetails: [],
        },
    });
    const { useTickerRewardOrderUpdateMutation } = useTicketRewardOrder();
    const { mutateAsync, isSuccess, isPending, isError, error } = useTickerRewardOrderUpdateMutation();
    const { usePrizeStructureByIdQuery } = usePrizeStructure();
    const [ticketTypePriceId, setTicketTypePrizeId] = useState<string>('');
    const { data: prizeStructureByIdRes, error: prizeStructureByIdIsError, isLoading: prizeStructureIsLoading, isSuccess: typePrizeSuccess, refetch: getPrizeStructure } = usePrizeStructureByIdQuery(ticketTypePriceId);

    // setShowActionSheet(true)
    const onSubmit = () => {
        //  await mutateAsync()
    };
    if (typePrizeSuccess) {
        console.log(prizeStructureByIdRes?.prizeStructureDetails);

    }
    const [showActionSheet, setShowActionSheet] = React.useState(false)
    const handleClose = () => setShowActionSheet(false)
    const Tab = createMaterialTopTabNavigator();
    const handleKeyPress = () => {
        Keyboard.dismiss();
        handleSubmit(onSubmit)();
    };
    const handleActionSheet = async () => {
        const ticketTypePriceId = getValues("ticketTypePriceId"); // Get the value
        console.log("ticketTypePriceId:", ticketTypePriceId);
        setTicketTypePrizeId(ticketTypePriceId)
        await getPrizeStructure()
        setShowActionSheet(true)
    };
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1">
                <Box className="md:hidden">
                    <MobileHeader title={t('lottery.createTicketRewardOrder')} />
                </Box>

                <Tab.Navigator
                    screenOptions={{
                        tabBarActiveTintColor: '#2563eb',
                        tabBarInactiveTintColor: 'gray',
                        tabBarIndicatorStyle: { backgroundColor: '#2563eb' },
                        tabBarLabelStyle: { fontSize: 14 },
                        tabBarStyle: { backgroundColor: '#f8f8f8' },
                    }}>
                    <Tab.Screen
                        name={t('lottery.detail')}
                        children={() => (
                            <VStack>

                                <ScrollView>

                                    <VStack className="gap-3 p-4 w-full">
                                        <FormControl
                                            className="w-full"
                                        >
                                            <FormControlLabel>
                                                <FormControlLabelText>{t('lottery.ticketRewardOrderCode')}</FormControlLabelText>
                                                <FormControlLabelText className="text-red-600">*</FormControlLabelText>
                                            </FormControlLabel>
                                            <Controller
                                                defaultValue=""
                                                name="ticketRewardedOrderId"
                                                control={control}
                                                render={({ field: { onChange, onBlur, value } }) => (
                                                    <Input size="lg">
                                                        <InputField
                                                            readOnly={true}
                                                            placeholder={t("lottery.autoGenerateCode")}
                                                            value={value}
                                                            onChangeText={onChange}
                                                            onBlur={onBlur}
                                                            onSubmitEditing={handleKeyPress}
                                                            returnKeyType="done"
                                                        />
                                                    </Input>
                                                )}
                                            />
                                        </FormControl>
                                        <FormControl
                                            isInvalid={!!errors?.ticketRewardedOrderDate}
                                            className="w-full"
                                        >
                                            <FormControlLabel>
                                                <FormControlLabelText>{t('lottery.ticketRewardOrderDate')}</FormControlLabelText>
                                                <FormControlLabelText className="text-red-600">*</FormControlLabelText>
                                            </FormControlLabel>
                                            <Controller
                                                defaultValue=""
                                                name="ticketRewardedOrderDate"
                                                control={control}
                                                rules={{
                                                    validate: async (value) => {
                                                        try {
                                                            await customerCreateSchema.parseAsync({ ticketRewardedOrderDate: value });
                                                            return true;
                                                        } catch (error: any) {
                                                            return error.message;
                                                        }
                                                    },
                                                }}
                                                render={({ field: { onChange, onBlur, value } }) => (
                                                    <Input size="lg">
                                                        <InputField
                                                            value={value}
                                                            onChangeText={onChange}
                                                            onBlur={onBlur}
                                                            onSubmitEditing={handleKeyPress}
                                                            returnKeyType="done"
                                                        />
                                                    </Input>
                                                )}
                                            />
                                            <FormControlError>
                                                <FormControlErrorIcon as={AlertTriangle} size="md" />
                                                <FormControlErrorText>
                                                    {errors?.ticketRewardedOrderDate?.message}
                                                </FormControlErrorText>
                                            </FormControlError>
                                        </FormControl>
                                        <FormControl
                                            className="w-full"
                                        >
                                            <FormControlLabel>
                                                <FormControlLabelText>{t('lottery.customer')}</FormControlLabelText>
                                            </FormControlLabel>
                                            <Controller
                                                defaultValue=""
                                                name="customerTypeId"
                                                control={control}
                                                render={({ field: { onChange, onBlur, value } }) => (
                                                    <Input size="lg">
                                                        <InputField
                                                            size="xl"
                                                            value={userRes?.user.fullName}
                                                            onChangeText={onChange}
                                                            onBlur={onBlur}
                                                            onSubmitEditing={handleKeyPress}
                                                            returnKeyType="done"
                                                        />
                                                    </Input>
                                                )}
                                            />
                                        </FormControl>
                                        <FormControl
                                            className="w-full"
                                        >
                                            <FormControlLabel>
                                                <FormControlLabelText>{t('lottery.shipper')}</FormControlLabelText>
                                            </FormControlLabel>
                                            <Controller
                                                defaultValue=""
                                                name="receivedById"
                                                control={control}
                                                render={({ field: { onChange, onBlur, value } }) => (
                                                    <Input size="lg">
                                                        <InputField
                                                            value={value ?? ''}
                                                            onChangeText={onChange}
                                                            onBlur={onBlur}
                                                            onSubmitEditing={handleKeyPress}
                                                            returnKeyType="done"
                                                        />
                                                    </Input>
                                                )}
                                            />
                                        </FormControl>
                                        <FormControl isInvalid={!!errors.ticketTypePriceId}>
                                            <FormControlLabel className="mb-2">
                                                <FormControlLabelText>{t('lottery.faceValue')}</FormControlLabelText>
                                                <FormControlLabelText className="text-red-600">*</FormControlLabelText>
                                            </FormControlLabel>
                                            <Controller
                                                defaultValue=""
                                                name="ticketTypePriceId"
                                                control={control}
                                                rules={{
                                                    validate: async (value) => {
                                                        try {
                                                            await customerCreateSchema.parseAsync({ ticketTypePriceId: value });
                                                            return true;
                                                        } catch (error: any) {
                                                            return error.message;
                                                        }
                                                    },
                                                }}
                                                render={({ field: { onChange, value } }) => (
                                                    // <Select onValueChange={onChange} selectedValue={value}>
                                                    //     <SelectTrigger variant="outline" size="md">
                                                    //         <SelectIcon className="mr-3" as={ChevronDownIcon} />
                                                    //     </SelectTrigger>
                                                    //     <SelectPortal>
                                                    //         <SelectBackdrop />
                                                    //         <SelectContent>
                                                    //             <SelectDragIndicatorWrapper>
                                                    //                 <SelectDragIndicator />
                                                    //             </SelectDragIndicatorWrapper>
                                                    //             {ticketTypes?.map((e, index) => (
                                                    //                 <SelectItem key={index} label={e.price.toString()} value={e.ticketTypeId} />
                                                    //             ))}

                                                    //         </SelectContent>
                                                    //     </SelectPortal>
                                                    // </Select>

                                                    <Select onValueChange={(value) => setValue('ticketTypePriceId', value)} >
                                                        <SelectTrigger variant="outline" size="md" >
                                                            <SelectInput placeholder="Select option" />
                                                            <SelectIcon className="mr-3" as={ChevronDownIcon} />
                                                        </SelectTrigger>
                                                        <SelectPortal>
                                                            <SelectBackdrop />
                                                            <SelectContent>
                                                                <SelectDragIndicatorWrapper>
                                                                    <SelectDragIndicator />
                                                                </SelectDragIndicatorWrapper>
                                                                {ticketTypes?.map((e, index) => (
                                                                    <SelectItem key={index} label={new Intl.NumberFormat('de-DE').format(e.price ?? 0)} value={e.ticketTypePriceId} />
                                                                ))}
                                                            </SelectContent>
                                                        </SelectPortal>
                                                    </Select>
                                                )}
                                            />
                                            <FormControlError>
                                                <FormControlErrorIcon as={AlertTriangle} />
                                                <FormControlErrorText>
                                                    {errors?.ticketTypePriceId?.message && t('lottery.required')}
                                                </FormControlErrorText>
                                            </FormControlError>
                                        </FormControl>
                                        <Text className="font-medium text-black">
                                            {t('lottery.note')}
                                        </Text>
                                        <Textarea size="sm" isReadOnly={false} isInvalid={false} isDisabled={false}>
                                            <TextareaInput
                                            />
                                        </Textarea>
                                    </VStack>

                                </ScrollView>

                            </VStack>
                        )}
                    />
                    <Tab.Screen
                        name={t('lottery.winningPrize')}
                        children={() => (
                            <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3" space="sm">
                                <HStack className="justify-between items-center">
                                    <Text
                                        className="text-typography-900 font-bold "
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('lottery.winningPrize')}
                                    </Text>
                                    <HStack className="gap-2">
                                        <Button
                                            size="md"
                                            variant="solid"
                                            onPress={handleActionSheet}
                                        >
                                            <ButtonText>{t('lottery.save')}</ButtonText>
                                        </Button>
                                        <Icon as={QrCodeIcon} className="text-typography-500 w-10 h-10" />
                                    </HStack>


                                </HStack>
                                <Divider />
                                {prizeStructureByIdRes?.prizeStructureDetails == null ? null :
                                    prizeStructureByIdRes.prizeStructureDetails.map((e, index) => (
                                        <Text>{e.prizeName}</Text>
                                    ))
                                }
                            </VStack>

                        )}
                    />
                </Tab.Navigator>

                <Button
                    className="mx-3 mt-4"
                    size="md"
                    variant="solid"
                    onPress={handleSubmit(onSubmit)}
                >
                    <ButtonText>{t('lottery.save')}</ButtonText>
                </Button>
            </VStack>
            <Actionsheet isOpen={showActionSheet} onClose={handleClose}>
                <ActionsheetBackdrop />
                <ActionsheetContent>
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    {prizeStructureIsLoading ? (
                        <HStack className="items-center justify-center py-4">
                            <ActivityIndicator size="small" color="#0000ff" />
                            <Text className="ml-2">Loading...</Text>
                        </HStack>
                    ) : prizeStructureByIdRes?.prizeStructureDetails != null ? (
                        prizeStructureByIdRes.prizeStructureDetails.map((e, index) => (
                            <ActionsheetItem
                                key={e.prizeStructureDetailId ?? index} // Use unique ID if available, fallback to index
                                onPress={() => {
                                    handleClose(); // Close Actionsheet
                                }}
                            >
                                <ActionsheetItemText>
                                    {e.prizeName || `Prize ${index + 1}`} {/* Display meaningful text */}
                                </ActionsheetItemText>
                            </ActionsheetItem>
                        ))
                    ) : (
                        <HStack className="items-center justify-center py-4">
                            <Text>No items available</Text>
                        </HStack>
                    )}
                </ActionsheetContent>
            </Actionsheet>


        </View>
    );
};
const FormCreate1 = ({ tabKey, onDataChange }: { tabKey: string; onDataChange: (data: any) => void }) => {
    const [formData, setFormData] = React.useState({});

    const handleInputChange = (field: string, value: string) => {
        const updatedData = { ...formData, [field]: value };
        setFormData(updatedData);
        onDataChange(updatedData); // Notify the parent about the change
    };
    const customerCreateSchema = z.object({
        ticketRewardCode: z.string().min(1, t("lottery.required")),
        ticketRewardDate: z.string().min(1, t("lottery.required")),
        customer: z.string(),
        shipper: z.string(),
        cost: z.string().min(1, t("lottery.required")),
    });

    type LoginSchemaType = z.infer<typeof customerCreateSchema>;
    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginSchemaType>({
        resolver: zodResolver(customerCreateSchema),
    });
    const handleKeyPress = () => {
        Keyboard.dismiss();
        handleSubmit(onSubmit)();
    };
    const onSubmit = () => {

    };
    return (
        <VStack>

            <ScrollView>

                <VStack className="gap-3 p-4 w-full">
                    <FormControl
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.ticketRewardOrderCode')}</FormControlLabelText>
                            <FormControlLabelText className="text-red-600">*</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="ticketRewardCode"
                            control={control}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input size="lg">
                                    <InputField
                                        readOnly={true}
                                        placeholder={t("lottery.autoGenerateCode")}
                                        value={value}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        onSubmitEditing={handleKeyPress}
                                        returnKeyType="done"
                                    />
                                </Input>
                            )}
                        />
                    </FormControl>
                    <FormControl
                        isInvalid={!!errors?.ticketRewardDate}
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.ticketRewardOrderDate')}</FormControlLabelText>
                            <FormControlLabelText className="text-red-600">*</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="ticketRewardDate"
                            control={control}
                            rules={{
                                validate: async (value) => {
                                    try {
                                        await customerCreateSchema.parseAsync({ ticketRewardDate: value });
                                        return true;
                                    } catch (error: any) {
                                        return error.message;
                                    }
                                },
                            }}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input size="lg">
                                    <InputField
                                        value={value}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        onSubmitEditing={handleKeyPress}
                                        returnKeyType="done"
                                    />
                                </Input>
                            )}
                        />
                        <FormControlError>
                            <FormControlErrorIcon as={AlertTriangle} size="md" />
                            <FormControlErrorText>
                                {errors?.ticketRewardDate?.message}
                            </FormControlErrorText>
                        </FormControlError>
                    </FormControl>
                    <FormControl
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.customer')}</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="customer"
                            control={control}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input size="lg">
                                    <InputField
                                        value={value}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        onSubmitEditing={handleKeyPress}
                                        returnKeyType="done"
                                    />
                                </Input>
                            )}
                        />
                    </FormControl>
                    <FormControl
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.deliver')}</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="shipper"
                            control={control}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input size="lg">
                                    <InputField
                                        value={value}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        onSubmitEditing={handleKeyPress}
                                        returnKeyType="done"
                                    />
                                </Input>
                            )}
                        />
                    </FormControl>
                    <FormControl isInvalid={!!errors.cost}>
                        <FormControlLabel className="mb-2">
                            <FormControlLabelText>{t('lottery.faceValue')}</FormControlLabelText>
                            <FormControlLabelText className="text-red-600">*</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            name="cost"
                            control={control}
                            rules={{
                                validate: async (value) => {
                                    try {
                                        await customerCreateSchema.parseAsync({ cost: value });
                                        return true;
                                    } catch (error: any) {
                                        return error.message;
                                    }
                                },
                            }}
                            render={({ field: { onChange, value } }) => (
                                <Select onValueChange={onChange} selectedValue={value}>
                                    <SelectTrigger variant="outline" size="md">
                                        <SelectInput placeholder="Select" />
                                        <SelectIcon className="mr-3" as={ChevronDownIcon} />
                                    </SelectTrigger>
                                    <SelectPortal>
                                        <SelectBackdrop />
                                        <SelectContent>
                                            <SelectDragIndicatorWrapper>
                                                <SelectDragIndicator />
                                            </SelectDragIndicatorWrapper>
                                        </SelectContent>
                                    </SelectPortal>
                                </Select>
                            )}
                        />
                        <FormControlError>
                            <FormControlErrorIcon as={AlertTriangle} />
                            <FormControlErrorText>
                                {errors?.cost?.message && t('lottery.required')}
                            </FormControlErrorText>
                        </FormControlError>
                    </FormControl>
                    <Text className="font-medium text-black">
                        {t('lottery.note')}
                    </Text>
                    <Textarea size="sm" isReadOnly={false} isInvalid={false} isDisabled={false}>
                        <TextareaInput
                        />
                    </Textarea>
                    <Textarea size="sm" isReadOnly={false} isInvalid={false} isDisabled={false}>
                        <TextareaInput
                        />
                    </Textarea>
                    <Textarea size="sm" isReadOnly={false} isInvalid={false} isDisabled={false}>
                        <TextareaInput
                        />
                    </Textarea>

                </VStack>

            </ScrollView>

        </VStack>
    );
};

const CreateTicketRewardOrderScreens = () => {
    const [isUsed, setIsUsed] = useState(true);
    const { useGetAllCustomerQuery } = useCustomer();
    const customerCreateSchema = z.object({
        ticketRewardCode: z.string().min(1, t("lottery.required")),
        ticketRewardDate: z.string().min(1, t("lottery.required")),
        customer: z.string(),
        shipper: z.string(),
        cost: z.string().min(1, t("lottery.required")),
    });

    type LoginSchemaType = z.infer<typeof customerCreateSchema>;
    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginSchemaType>({
        resolver: zodResolver(customerCreateSchema),
    });
    const handleKeyPress = () => {
        Keyboard.dismiss();
        handleSubmit(onSubmit)();
    };
    const onSubmit = () => {

    };
    const tab = [
        { name: 'Tab 1', index: 0 },
        { name: 'Tab 2', index: 1 },
    ];

    const [activeTab, setActiveTab] = React.useState(0);
    const Tab = createMaterialTopTabNavigator();

    return (
        <View>
            <VStack className="h-full w-full bg-background-0">
                <Box className="md:hidden">
                    <MobileHeader title={t('lottery.createTicketRewardOrder')} />
                </Box>
                <Tab.Navigator>
                    <Tab.Screen
                        name={t('lottery.detail')}
                        component={FormCreate}
                    />
                    <Tab.Screen
                        name={t('lottery.winningPrize')}
                        component={FormCreate}
                    //  initialParams={{ SettingsScreenn }} // Pass the updateAuthentication function as a parameter
                    />
                </Tab.Navigator>
                <Button
                    className="mx-3"
                    size="md"
                    variant="solid"
                    onPress={handleSubmit(onSubmit)}
                >
                    <ButtonText>{t('lottery.save')}</ButtonText>
                </Button>
            </VStack>

        </View>

    );
};
const FormCreate = () => {
    const customerCreateSchema = z.object({
        ticketRewardCode: z.string().min(1, t("lottery.required")),
        ticketRewardDate: z.string().min(1, t("lottery.required")),
        customer: z.string(),
        shipper: z.string(),
        cost: z.string().min(1, t("lottery.required")),
    });

    type LoginSchemaType = z.infer<typeof customerCreateSchema>;
    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginSchemaType>({
        resolver: zodResolver(customerCreateSchema),
    });
    const handleKeyPress = () => {
        Keyboard.dismiss();
        handleSubmit(onSubmit)();
    };
    const onSubmit = () => {

    };
    return (
        <VStack>

            <ScrollView>

                <VStack className="gap-3 p-4 w-full">
                    <FormControl
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.ticketRewardCode')}</FormControlLabelText>
                            <FormControlLabelText className="text-red-600">*</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="ticketRewardCode"
                            control={control}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input size="lg">
                                    <InputField
                                        readOnly={true}
                                        placeholder={t("lottery.autoGenerateCode")}
                                        value={value}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        onSubmitEditing={handleKeyPress}
                                        returnKeyType="done"
                                    />
                                </Input>
                            )}
                        />
                    </FormControl>
                    <FormControl
                        isInvalid={!!errors?.ticketRewardDate}
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.ticketRewardDate')}</FormControlLabelText>
                            <FormControlLabelText className="text-red-600">*</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="ticketRewardDate"
                            control={control}
                            rules={{
                                validate: async (value) => {
                                    try {
                                        await customerCreateSchema.parseAsync({ ticketRewardDate: value });
                                        return true;
                                    } catch (error: any) {
                                        return error.message;
                                    }
                                },
                            }}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input size="lg">
                                    <InputField
                                        value={value}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        onSubmitEditing={handleKeyPress}
                                        returnKeyType="done"
                                    />
                                </Input>
                            )}
                        />
                        <FormControlError>
                            <FormControlErrorIcon as={AlertTriangle} size="md" />
                            <FormControlErrorText>
                                {errors?.ticketRewardDate?.message}
                            </FormControlErrorText>
                        </FormControlError>
                    </FormControl>
                    <FormControl
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.customer')}</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="customer"
                            control={control}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input size="lg">
                                    <InputField
                                        value={value}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        onSubmitEditing={handleKeyPress}
                                        returnKeyType="done"
                                    />
                                </Input>
                            )}
                        />
                    </FormControl>
                    <FormControl
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.shipper')}</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="shipper"
                            control={control}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input size="lg">
                                    <InputField
                                        value={value}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        onSubmitEditing={handleKeyPress}
                                        returnKeyType="done"
                                    />
                                </Input>
                            )}
                        />
                    </FormControl>
                    <FormControl isInvalid={!!errors.cost}>
                        <FormControlLabel className="mb-2">
                            <FormControlLabelText>{t('lottery.faceValue')}</FormControlLabelText>
                            <FormControlLabelText className="text-red-600">*</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            name="cost"
                            control={control}
                            rules={{
                                validate: async (value) => {
                                    try {
                                        await customerCreateSchema.parseAsync({ cost: value });
                                        return true;
                                    } catch (error: any) {
                                        return error.message;
                                    }
                                },
                            }}
                            render={({ field: { onChange, value } }) => (
                                <Select onValueChange={onChange} selectedValue={value}>
                                    <SelectTrigger variant="outline" size="md">
                                        <SelectInput placeholder="Select" />
                                        <SelectIcon className="mr-3" as={ChevronDownIcon} />
                                    </SelectTrigger>
                                    <SelectPortal>
                                        <SelectBackdrop />
                                        <SelectContent>
                                            <SelectDragIndicatorWrapper>
                                                <SelectDragIndicator />
                                            </SelectDragIndicatorWrapper>
                                            <SelectItem label="Male" value="male" />
                                            <SelectItem label="Female" value="female" />
                                            <SelectItem label="Others" value="others" />
                                        </SelectContent>
                                    </SelectPortal>
                                </Select>
                            )}
                        />
                        <FormControlError>
                            <FormControlErrorIcon as={AlertTriangle} />
                            <FormControlErrorText>
                                {errors?.cost?.message && t('lottery.required')}
                            </FormControlErrorText>
                        </FormControlError>
                    </FormControl>
                    <Text className="font-medium text-black">
                        {t('lottery.note')}
                    </Text>
                    <Textarea size="sm" isReadOnly={false} isInvalid={false} isDisabled={false}>
                        <TextareaInput
                        />
                    </Textarea>
                    <Textarea size="sm" isReadOnly={false} isInvalid={false} isDisabled={false}>
                        <TextareaInput
                        />
                    </Textarea>
                    <Textarea size="sm" isReadOnly={false} isInvalid={false} isDisabled={false}>
                        <TextareaInput
                        />
                    </Textarea>

                </VStack>

            </ScrollView>

        </VStack>
    );
}
export { CreateTicketRewardOrderScreen, };
