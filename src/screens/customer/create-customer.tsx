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
import CmFormInput from "../../components/ui/cm-input/cm-form-input";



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
        console.log(data);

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
                    <CmFormInput
                        className="w-full "
                        name="customerCode"
                        control={control}
                        label="lottery.customerCode"
                        handleKeyPress={handleKeyPress}
                        errors={errors}
                    ></CmFormInput>
                    <CmFormInput
                        className="w-full "
                        name="customerName"
                        control={control}
                        label="lottery.customerName"
                        handleKeyPress={handleKeyPress}
                        errors={errors}
                    ></CmFormInput>
                    <CmFormInput
                        className="w-full "
                        name="customerCode"
                        control={control}
                        label="lottery.shortName"
                        handleKeyPress={handleKeyPress}
                        errors={errors}
                    >
                    </CmFormInput>
                    <CmFormInput
                        className="w-full "
                        name="faxNumber"
                        control={control}
                        label="lottery.faxNumber"
                        handleKeyPress={handleKeyPress}
                        errors={errors}
                    >
                        {console.log('errors', errors)}
                    </CmFormInput>
                    <CmFormInput
                        className="w-full "
                        name="customerCode"
                        control={control}
                        label="lottery.legalRepresentative"
                        handleKeyPress={handleKeyPress}
                        errors={errors}
                    >
                    </CmFormInput>
                    <CmFormInput
                        validationSchema={customerCreateSchema}
                        className="w-full "
                        name="faxNumber"
                        control={control}
                        label="lottery.faxNumber"
                        handleKeyPress={handleKeyPress}
                        errors={errors}
                    >
                    </CmFormInput>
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
                    <CmFormInput
                        className="w-full "
                        name="customerCode"
                        control={control}
                        label="lottery.email"
                        handleKeyPress={handleKeyPress}
                        errors={errors}
                    ></CmFormInput>

                    <CmFormInput
                        className="w-full "
                        name="customerCode"
                        control={control}
                        label="lottery.fax"
                        handleKeyPress={handleKeyPress}
                        errors={errors}
                    ></CmFormInput>
                    <CmFormInput
                        className="w-full "
                        name="customerCode"
                        control={control}
                        label="lottery.address"
                        handleKeyPress={handleKeyPress}
                        errors={errors}
                    >

                    </CmFormInput>
                </VStack>
            </ScrollView >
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
        </VStack >
    );
};
export default CustomerCreateScreen;