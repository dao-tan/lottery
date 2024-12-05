import {
    Text,
    VStack,
    Box,
    Button,
    ButtonText,
    ScrollView,
    Input,
    InputField,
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
    ChevronDownIcon,
} from "../../components/ui";
import { useUser } from "../../hooks/domain/user/use-user";
import MobileHeader from "../../components/ui/header/header";
import { t } from "i18next";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import React, { useEffect, useState } from "react";
import { CustomerCreateReq } from "../../hooks/domain/customer/types";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Keyboard } from "react-native";
import { AlertTriangle } from "lucide-react-native";
import { theme } from "../../common/color/theme";



const CustomerCreateScreen = () => {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [customerCreateReq, setCustomerCreateReq] = React.useState<CustomerCreateReq>({
        logo: null,
        customerCode: '',
        customerShortName: null,
        customerName: '',
        taxCode: '',
        representative: null,
        phoneNumber: null,
        email: null,
        faxNumber: null,
        address: null,
        remark: '',
        isUsed: true,
        expectedRevenueId: null,
        staffSizeId: null,
        foundingDate: null,
    }); const { useUserEditMutation, useGetCurrentUserQuery } = useUser();
    const [loading, setLoading] = useState(false);
    const { mutateAsync: userEdit } = useUserEditMutation();
    useGetCurrentUserQuery();
    const customerCreateSchema = z.object({
        customerCode: z.string().min(1, t("lottery.required")),
        customerName: z.string().min(1, t("lottery.required")),
        faxNumber: z.string().min(1, t("lottery.required")),
    });

    type LoginSchemaType = z.infer<typeof customerCreateSchema>;
    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<LoginSchemaType>({
        resolver: zodResolver(customerCreateSchema),
    });
    const handleInputChange = (key: keyof CustomerCreateReq, value: string | Date) => {
        setCustomerCreateReq((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    const handleClose = () => setIsDialogOpen(false)
    useEffect(() => {

    }, []);
    const handleKeyPress = () => {
        Keyboard.dismiss();
        handleSubmit(onSubmit)();
    };
    const onSubmit = (data: LoginSchemaType) => {
        console.log('kkk');

    };
    return (
        <VStack className="h-full w-full bg-background-0">
            <Box className="md:hidden">
                <MobileHeader title={t('lottery.customerCreate')} />
            </Box>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingBottom: 160,
                    flexGrow: 1,
                }}
            >
                <VStack className="gap-3 p-4">
                    <FormControl
                        isInvalid={!!errors?.customerCode}
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.customerCode')}</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="customerCode"
                            control={control}
                            rules={{
                                validate: async (value) => {
                                    try {
                                        await customerCreateSchema.parseAsync({ email: value });
                                        return true;
                                    } catch (error: any) {
                                        return error.message;
                                    }
                                },
                            }}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input>
                                    <InputField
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
                        <FormControlError>
                            <FormControlErrorIcon as={AlertTriangle} />
                            <FormControlErrorText>
                                {errors?.customerCode?.message}
                            </FormControlErrorText>
                        </FormControlError>
                    </FormControl>
                    <FormControl
                        isInvalid={!!errors?.customerName}
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.customerName')}</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="customerName"
                            control={control}
                            rules={{
                                validate: async (value) => {
                                    try {
                                        await customerCreateSchema.parseAsync({ email: value });
                                        return true;
                                    } catch (error: any) {
                                        return error.message;
                                    }
                                },
                            }}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input>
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
                            <FormControlErrorIcon as={AlertTriangle} />
                            <FormControlErrorText>
                                {errors?.customerName?.message}
                            </FormControlErrorText>
                        </FormControlError>
                    </FormControl><FormControl
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.shortName')}</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="customerCode"
                            control={control}

                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input>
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
                    </FormControl><FormControl
                        isInvalid={!!errors?.faxNumber}
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.faxNumber')}</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="faxNumber"
                            control={control}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input>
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
                            <FormControlErrorIcon as={AlertTriangle} />
                            <FormControlErrorText>
                                {errors?.faxNumber?.message}
                            </FormControlErrorText>
                        </FormControlError>
                    </FormControl><FormControl
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.legalRepresentative')}</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="customerCode"
                            control={control}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input>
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

                    </FormControl><FormControl
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.DateOfEstablishment')}</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="customerCode"
                            control={control}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input>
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
                    {/* <FormControl
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.PersonnelSize')}</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="customerCode"
                            control={control}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input>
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
                    </FormControl> */}
                    <Text className="text-black">
                        {t('lottery.PersonnelSize')}
                    </Text>
                    <Select>
                        <SelectTrigger className='justify-between' variant="outline" size="md">
                            <SelectInput placeholder="Select option" />
                            <SelectIcon className="mr-3" as={ChevronDownIcon} />
                        </SelectTrigger>
                        <SelectPortal>
                            <SelectBackdrop />
                            <SelectContent>
                                <SelectDragIndicatorWrapper>
                                    <SelectDragIndicator />
                                </SelectDragIndicatorWrapper>
                                <SelectItem label="UX Research" value="ux" />
                                <SelectItem label="Web Development" value="web" />
                                <SelectItem
                                    label="Cross Platform Development Process"
                                    value="Cross Platform Development Process"
                                />
                                <SelectItem
                                    label="UI Designing"
                                    value="ui"
                                    isDisabled={true}
                                />
                                <SelectItem
                                    label="Backend Development"
                                    value="backend"
                                />
                            </SelectContent>
                        </SelectPortal>
                    </Select>

                    <FormControl
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.email')}</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="customerCode"
                            control={control}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input>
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

                    </FormControl><FormControl
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.phoneNumber')}</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="customerCode"
                            control={control}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input>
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

                    </FormControl><FormControl
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.fax')}</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="customerCode"
                            control={control}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input>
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

                    </FormControl><FormControl
                        className="w-full"
                    >
                        <FormControlLabel>
                            <FormControlLabelText>{t('lottery.address')}</FormControlLabelText>
                        </FormControlLabel>
                        <Controller
                            defaultValue=""
                            name="customerCode"
                            control={control}

                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input>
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
                </VStack>
            </ScrollView>
            <Button
                className="mx-3"
                size="md"
                variant="solid"
                style={{ backgroundColor: theme.colors.customPrimary }}
                onPress={handleSubmit(onSubmit)}
                disabled={loading}
            >
                <ButtonText>{t('lottery.save')}</ButtonText>
            </Button>


            <CustomAlertDialog
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
        </VStack>
    );
};
export default CustomerCreateScreen;