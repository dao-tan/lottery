import {
    Text,
    VStack,
    ScrollView,
    Box,
    Button,
    ButtonText,
    Textarea,
    TextareaInput,
    HStack,
    Pressable,
    View,
} from "../../components/ui";

import { Control, FieldErrors, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import React from "react";
import { ActivityIndicator, Keyboard, RefreshControl } from "react-native";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import CalendarPicker from "../../components/system/calendar/calendar";
import { useAgency } from "../../hooks/domain/agency/use-agency";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import { Actions, RootStackParamList } from "../../navigation/types";
import { Paths } from "../../navigation/paths";
import { AgencyMemberRes, AgencyReq } from "../../hooks/domain/agency/types";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";
import { AgencyTicketReturnOrderCreateReq, AgencyTicketReturnOrderUpdateReq } from "../../hooks/domain/ticket-return-order-agency/types";
import { useTicketReturnOrderAgency } from "../../hooks/domain/ticket-return-order-agency/use-ticket-return-order-agency";
import { useTicketPeriod } from "../../hooks/domain/ticket-period/use-ticket-period";
import Refresh from "../../components/ui/error/error";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { useAddress } from "@/src/hooks/domain/address/use-address";
import { DistrictRes, ProvinceCityRes, WardRes } from "@/src/hooks/domain/address/types";
import { set } from "lodash";

const CreateAgencyInfoScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateAgencyInfoScreen> }) => {
    const action = route.params.action;
    const parentId = route.params.parentId;
    const Tab = createMaterialTopTabNavigator();
    const agencyReqSchema: z.ZodType<AgencyReq> = z.object({
        businessAgencyId: z.string().min(1, t("lottery.required"),),
        idCardNumber: z.string().min(1, t("lottery.required"),),
        name: z.string().min(1, t("lottery.required"),),
        taxCode: z.string(),
        phoneNumber: z.string(),
        email: z.string(),
        description: z.string(),
        criminalRecords: z.string(),
        provinceCityId: z.string().min(1, t("lottery.required"),),
        districtId: z.string(),
        wardsId: z.string(),
        street: z.string(),
        address: z.string(),
        agencyLevel: z.number(),
        imageUrl: z.string(),
        isUsed: z.boolean(),
        parentId: z.string(),
        shortName: z.string(),
    });
    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);
    const [isDialogOpenUserNotExistAgency, setIsDialogOpenUserNotExistAgency] = useState(false);
    const [agencyReq, setAgencyReq] = React.useState<AgencyReq>({
        businessAgencyId: "",
        idCardNumber: "",
        name: "",
        taxCode: "",
        phoneNumber: "",
        email: "",
        description: "",
        criminalRecords: "",
        provinceCityId: "",
        districtId: "",
        wardsId: "",
        street: "",
        address: "",
        agencyLevel: 0,
        imageUrl: "",
        isUsed: true,
        parentId: "",
        shortName: "",
    });


    const { control, handleSubmit, setValue, formState: { errors }, reset } = useForm<AgencyReqSchema>({
        resolver: zodResolver(agencyReqSchema),
        defaultValues: {
            isUsed: true,
        },
    });
    type AgencyReqSchema = z.infer<typeof agencyReqSchema>;

    const { useCreateAgencyMutation, useUpdateAgencyMutation, useGetCurrentUserAgencyQuery } = useAgency();
    const { useGetProvinceCitiesQuery, useGetDistrictsQuery, useGetWardsQuery } = useAddress();

    const [districtId, setDistrictId] = useState<string>('');
    const [provinceCityId, setProvinceCityId] = useState<string>('');

    const { data: provinceCities, isSuccess: isGetProvinceSuccess, isLoading: isProvinceCityLoading, isError: isProvinceCityError, refetch: getProvinceCities } = useGetProvinceCitiesQuery();
    const { data: districts, isSuccess: isGetDistrictSuccess, isLoading: isDistrictLoading, isError: isDistrictError, refetch: getDistricts } = useGetDistrictsQuery(provinceCityId);
    const { data: wards, isSuccess: isGetWardsSuccess, isLoading: isWardsLoading, isError: isWardsError, refetch: getWards } = useGetWardsQuery(districtId);
    const { data: res, isSuccess: isDetailSuccess, } =
        action === Actions.Edit ? useGetCurrentUserAgencyQuery() : { data: null, };
    const { mutateAsync: createAgencyAsync, isSuccess: isCreateSuccess } = useCreateAgencyMutation();
    const { mutateAsync: updateAgencyAsync, isSuccess: isUpdateSuccess } = useUpdateAgencyMutation();

    useEffect(() => {
        if (agencyReq.provinceCityId) {
            getDistricts();
        }
        if (agencyReq.districtId) {
            getWards();
        }
    }, [provinceCityId, districtId])
    const {
        data: userCurrentAgency,
        isLoading: isUserCurrentAgencyLoading,
        isError: isUserCurrentAgencyError,
        refetch: getUserAgencyCurrent,
        isSuccess: isGetUserAgencySuccess,
        error: userAgencyError
    } = useGetCurrentUserAgencyQuery();
    useEffect(() => {
        if (isUserCurrentAgencyError && userAgencyError.message.includes(t('lottery.userIsNotInTheAgent'))) {
            setIsDialogOpenUserNotExistAgency(true);
        }
    }, [isUserCurrentAgencyError]);

    const onSubmit = async () => {
        if (action == Actions.New) {
            if (!agencyReq.businessAgencyId || !agencyReq.name || !agencyReq.idCardNumber || !agencyReq.provinceCityId) { alert(t('lottery.pleaseEnterFullRequired')); return; }
            setIsLoading(true);
            try {
                await createAgencyAsync({ body: agencyReq }).finally(() => {
                    setIsLoading(false);
                    setIsDialogOpen(true);
                    reset();
                })
            } catch (error) {
                setIsDialogOpenError(true);
                setIsLoading(false);
            }
        }
        if (action == Actions.Edit) {
            setIsLoading(true);
            if (!agencyReq.businessAgencyId || !agencyReq.name || !agencyReq.idCardNumber || !agencyReq.provinceCityId) { alert(t('lottery.pleaseEnterFullRequired')); return; }
            setIsLoading(true);
            try {
                await updateAgencyAsync({ id: agencyReq.businessAgencyId!, body: agencyReq }).finally(() => {
                    setIsLoading(false);
                    setIsDialogOpen(true);
                })
            } catch (error) {
                setIsLoading(false);
                setIsDialogOpenError(true);
            }
        }
    };
    const [refreshing, setRefreshing] = React.useState(false);
    const [showActionSheet, setShowActionSheet] = React.useState(false)
    const handleClose = () => {
        setShowActionSheet(false);
        setIsDialogOpenError(false);
        setIsDialogOpenUserNotExistAgency(false);
    }
    const handleKeyPress = () => {
        Keyboard.dismiss();
        handleSubmit(onSubmit)();
    };
    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        navigation.goBack();
    }
    useEffect(() => {
        if (isDetailSuccess && res && action == Actions.Edit && !isUpdateSuccess) {
            reset({
                businessAgencyId: res.businessAgencyId,
                idCardNumber: res.idCardNumber,
                name: res.name,
                taxCode: res.taxCode,
                phoneNumber: res.phoneNumber,
                email: res.email,
                description: res.description,
                criminalRecords: res.criminalRecords,
                provinceCityId: res.provinceCityId,
                districtId: res.districtId,
                wardsId: res.wardsId,
                street: res.street,
                address: res.address,
                imageUrl: res.imageUrl,
                isUsed: res.isUsed,
                shortName: res.shortName,
            });
            setAgencyReq({
                businessAgencyId: res.businessAgencyId,
                idCardNumber: res.idCardNumber,
                name: res.name,
                taxCode: res.taxCode,
                phoneNumber: res.phoneNumber,
                email: res.email,
                description: res.description,
                criminalRecords: res.criminalRecords,
                provinceCityId: res.provinceCityId,
                districtId: res.districtId,
                wardsId: res.wardsId,
                street: res.street,
                address: res.address,
                imageUrl: res.imageUrl,
                isUsed: res.isUsed,
                shortName: res.shortName,
            });
        }
    }, [isDetailSuccess]);

    const onRefresh = () => {
        getUserAgencyCurrent();
    }
    return (
        <View className="h-full w-full bg-background-0">
            <Box className="md:hidden">
                <MobileHeader title={t('lottery.ticketReturnOrder')} />
            </Box>
            <Tab.Navigator
                screenOptions={{
                    tabBarActiveTintColor: '#2563eb',
                    tabBarInactiveTintColor: 'gray',
                    tabBarIndicatorStyle: { backgroundColor: '#2563eb' },
                    tabBarLabelStyle: { fontSize: 14 },
                    tabBarStyle: { backgroundColor: '#f8f8f8' },
                }}
            >
                <Tab.Screen
                    name={t('lottery.general')}
                    children={() => (
                        <VStack className="bg-background-0 flex-1">
                            {isUserCurrentAgencyLoading ? <ActivityIndicator className="items-center" size="small" /> : (isUserCurrentAgencyError) ? <Refresh onPress={getUserAgencyCurrent} /> : (
                                <General
                                    refreshing={refreshing}
                                    onRefresh={onRefresh}
                                    control={control}
                                    handleKeyPress={handleKeyPress}
                                    errors={errors}
                                    isLoading={isLoading}
                                    action={action}
                                    agencyReqSchema={agencyReqSchema}
                                    agencyReq={agencyReq}
                                />)}
                        </VStack>
                    )}
                />
                <Tab.Screen
                    name={t('lottery.address')}
                    children={() => (
                        <VStack className="bg-background-0 flex-1">
                            {isUserCurrentAgencyLoading ? <ActivityIndicator className="items-center" size="small" /> : (isUserCurrentAgencyError) ? <Refresh onPress={getUserAgencyCurrent} /> : (
                                <ScrollView showsVerticalScrollIndicator={false}
                                    refreshControl={
                                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                    }
                                    contentContainerStyle={{
                                        paddingBottom: 160,
                                        flexGrow: 1,
                                    }}>
                                    <VStack className="gap-3 p-4 w-full">
                                        <CmFormInput
                                            className="w-full"
                                            name="provinceCityId"
                                            control={control}
                                            isRequired={true}
                                            label="lottery.province"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            type="select"
                                            isReadOnly={isLoading || action == Actions.Edit}
                                            validationSchema={agencyReqSchema}
                                            onInputChange={(value: string) => {
                                                agencyReq.provinceCityId = value.trim();
                                                setProvinceCityId(value.trim());
                                                getDistricts();
                                            }}
                                            options={provinceCities ? provinceCities.map((item) => {
                                                return {
                                                    value: item.provinceCityId,
                                                    label: item.name
                                                }
                                            }
                                            ) : []}
                                        />
                                        < CmFormInput
                                            className="w-full"
                                            name="districtId"
                                            control={control}
                                            label="lottery.district"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading}
                                            validationSchema={agencyReqSchema}
                                            type="select"
                                            onInputChange={
                                                function (value: string): void {
                                                    agencyReq.districtId = value.trim();
                                                    getWards();
                                                }
                                            }
                                            options={districts ? districts.map((item) => {
                                                return {
                                                    value: item.districtId,
                                                    label: item.name
                                                }
                                            }
                                            ) : []}
                                        />

                                        <CmFormInput
                                            className="w-full"
                                            name="wardsId"
                                            control={control}
                                            label="lottery.wards"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading}
                                            type="select"
                                            validationSchema={agencyReqSchema}
                                            onInputChange={function (value: string): void {
                                                setValue('wardsId', value.trim())
                                                agencyReq.wardsId = value.trim()

                                            }}
                                            options={wards?.map((item) => {
                                                return {
                                                    value: item.wardId,
                                                    label: item.name
                                                }
                                            }
                                            )}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="taxCode"
                                            control={control}
                                            label="lottery.street"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading}
                                            validationSchema={agencyReqSchema}
                                            onInputChange={function (value: string): void {
                                                agencyReq.street = value.trim()
                                            }}
                                        />
                                        <Text className="text-lg text-black font-medium">
                                            {t('lottery.address')}
                                        </Text>
                                        <Textarea size="lg" isReadOnly={isLoading}>
                                            <TextareaInput defaultValue={agencyReq.address ?? ''}
                                                onChangeText={(value) => {
                                                    agencyReq.address = value;
                                                }}
                                            />
                                        </Textarea>
                                    </VStack>
                                </ScrollView>)}
                        </VStack>
                    )}
                />
            </Tab.Navigator>
            {
                !isUserCurrentAgencyLoading ? <Button
                    className="m-3 bg-blue-600"
                    size="md"
                    variant="solid"
                    onPress={onSubmit}
                    disabled={isLoading}
                >
                    {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                </Button> : null
            }

            <CustomAlertDialog
                isOpen={isDialogOpen}
                onClose={handleCloseDialog}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
            <CustomAlertDialog
                isOpen={isDialogOpenError}
                onClose={handleClose}
                title={t('lottery.idExit')}
                description={t('lottery.ticketRewardedOrderIdAlreadyInSystem')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
            <CustomAlertDialog
                isOpen={isDialogOpenUserNotExistAgency}
                onClose={handleClose}
                title={t('lottery.userIsNotInTheAgent')}
                description={t('lottery.uerCurrentlyLoggedInIsNotInTheAgent')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
        </View>
    );
};
const General = ({ refreshing,
    onRefresh,
    control,
    handleKeyPress,
    errors,
    isLoading,
    action,
    agencyReqSchema,
    agencyReq }: {
        refreshing: boolean,
        onRefresh: () => void,
        control: Control<AgencyReq>,
        handleKeyPress: () => void,
        errors: FieldErrors<AgencyReq>,
        isLoading: boolean,
        action: Actions,
        agencyReqSchema: z.ZodType<AgencyReq>,
        agencyReq: AgencyReq
    }) => {
    return (
        <ScrollView showsVerticalScrollIndicator={false}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            contentContainerStyle={{
                paddingBottom: 160,
                flexGrow: 1,
            }}>
            <VStack className="gap-3 p-4 w-full">
                <CmFormInput
                    className="w-full"
                    name="businessAgencyId"
                    control={control}
                    isRequired={true}
                    placeholder="lottery.autoGenerateCode"
                    label="lottery.agencyCode"
                    handleKeyPress={handleKeyPress}
                    errors={errors}
                    isReadOnly={isLoading || action == Actions.Edit}
                    validationSchema={agencyReqSchema}
                    onInputChange={function (value: string): void {
                        agencyReq.businessAgencyId = value.trim()
                    }}
                />
                <CmFormInput
                    className="w-full"
                    name="name"
                    isRequired={true}
                    control={control}
                    label="lottery.agencyName"
                    handleKeyPress={handleKeyPress}
                    errors={errors}
                    isReadOnly={isLoading}
                    validationSchema={agencyReqSchema}
                    onInputChange={function (value: string): void {
                        agencyReq.name = value.trim()
                    }}
                />
                <CmFormInput
                    className="w-full"
                    name="idCardNumber"
                    isRequired={true}
                    control={control}
                    label="lottery.citizenNumber"
                    handleKeyPress={handleKeyPress}
                    errors={errors}
                    isReadOnly={isLoading}
                    validationSchema={agencyReqSchema}
                    onInputChange={function (value: string): void {
                        agencyReq.idCardNumber = value.trim()
                    }}
                />
                <CmFormInput
                    className="w-full"
                    name="taxCode"
                    control={control}
                    label="lottery.faxNumber"
                    handleKeyPress={handleKeyPress}
                    errors={errors}
                    isReadOnly={isLoading}
                    validationSchema={agencyReqSchema}
                    onInputChange={function (value: string): void {
                        agencyReq.taxCode = value.trim()
                    }}
                />
                <CmFormInput
                    className="w-full"
                    name="phoneNumber"
                    control={control}
                    label="lottery.phoneNumber"
                    handleKeyPress={handleKeyPress}
                    errors={errors}
                    isReadOnly={isLoading}
                    validationSchema={agencyReqSchema}
                    onInputChange={function (value: string): void {
                        agencyReq.phoneNumber = value.trim()
                    }}
                />
                <CmFormInput
                    className="w-full"
                    name="email"
                    control={control}
                    label="lottery.email"
                    handleKeyPress={handleKeyPress}
                    errors={errors}
                    isReadOnly={isLoading}
                    validationSchema={agencyReqSchema}
                    onInputChange={function (value: string): void {
                        agencyReq.email = value.trim()
                    }}
                />
                <Text className="text-lg text-black font-medium">
                    {t('lottery.note')}
                </Text>
                <Textarea size="lg" isReadOnly={isLoading}>
                    <TextareaInput defaultValue={agencyReq.description ?? ''}
                        onChangeText={(value) => {
                            agencyReq.description = value;
                        }}
                    />
                </Textarea>
            </VStack>

        </ScrollView>
    )
}
const Address = ({ refreshing,
    onRefresh,
    control,
    handleKeyPress,
    errors,
    isLoading,
    action,
    agencyReqSchema,
    agencyReq,
    getWards,
    getDistricts,
    wards,
    districts,
    provinceCities
}: {
    refreshing: boolean,
    onRefresh: () => void,
    control: Control<AgencyReq>,
    handleKeyPress: () => void,
    errors: FieldErrors<AgencyReq>,
    isLoading: boolean,
    action: Actions,
    agencyReqSchema: z.ZodType<AgencyReq>,
    agencyReq: AgencyReq,
    getWards: () => void,
    getDistricts: () => void,
    wards: WardRes[] | undefined,
    districts: DistrictRes[] | undefined,
    provinceCities: ProvinceCityRes[] | undefined
}) => {
    // return (

    // )
}
export { CreateAgencyInfoScreen };
