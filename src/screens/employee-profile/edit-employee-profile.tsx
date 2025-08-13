import {
    VStack,
    ScrollView,
    Box,
    RefreshControl,
    View,
    Text,
    Divider,
    HStack,
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    Checkbox,
    CheckboxIndicator,
    CheckboxIcon,
    CheckIcon,
    Button,
    ButtonText
} from "../../components/ui";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import React, { useCallback, useEffect } from "react";
import { t } from "i18next";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform } from "react-native";
import { useEmployeesProfile } from "../../hooks/domain/employee-profile/use-employee-profile";
import CustomSegmentedControl from "../../components/ui/CustomSegmentedControl/CustomSegmentedControl";
import { API_URL } from "../../services/instance";
import moment from "moment";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { EmployeeFamilyRes, EmployeesProfileCreateReq, EmployeesProfileUpdateReq } from "../../hooks/domain/employee-profile/types";
import { Paths } from "../../navigation/paths";
import { RootStackParamList } from "../../navigation/types";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { useCommonCode } from "../../hooks/domain/common-code/use-common-code";
import { useNationality } from "../../hooks/domain/nationality/use-nationality";
import { useEthnic } from "../../hooks/domain/ethnic/use-ethnic";
import { useReligion } from "../../hooks/domain/religion/use-religion";
import { useMaritalStatus } from "../../hooks/domain/marital-status/use-marital-status";
import CmInput from "../../components/ui/cm-input/cm-input";
import { useRelationship } from "../../hooks/domain/relationship/use-relationship";
import { set } from "lodash";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import { StackNavigationProp } from "@react-navigation/stack";
import { isNullOrWhiteSpace } from "../../common/util/util";
import { Key } from "lucide-react-native";
const EditEmployeeProfileScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.EditEmployeeProfileScreen> }) => {
    const [employeeId, setEmployeeId] = useState(null);
    const { useGetEmployeesProfileById, useUpdateEmployeeProfile } = useEmployeesProfile();
    const { data: res, isLoading: isDetailLoading, isSuccess, isError, refetch: getDetail } = useGetEmployeesProfileById(route.params.id);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [tabIndex, setTabIndex] = useState(0);
    const { useCommonCodeById } = useCommonCode();
    const { data: genders, refetch: getGender } = useCommonCodeById('GENDER')
    const { data: identifyPlaces, refetch: getIdentifyPlace } = useCommonCodeById('IDENTIFY_NUMBER_ISSUED_PLACE')
    const { useGetNationalities } = useNationality();
    const { data: nationalities, refetch: getNationality } = useGetNationalities()
    const { useGetEthnics } = useEthnic();
    const { data: ethnics, refetch: getEthnic } = useGetEthnics()
    const { useGetReligions } = useReligion();
    const { data: religions, refetch: getReligion } = useGetReligions()
    const { useGetMaritalStatuses } = useMaritalStatus();
    const { data: maritalStatuses, refetch: getMaritalStatus } = useGetMaritalStatuses()
    const { useGetRelationship } = useRelationship();
    const { data: relationships, refetch: getRelationship } = useGetRelationship()
    const {
        mutateAsync: updateEmployeeProfile
    } = useUpdateEmployeeProfile();
    const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState<boolean>(false);
    const [typeError, setTypeError] = useState<string>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const schema = z.object({
        fullName: z.string().trim().min(1, "Họ và tên là bắt buộc"),
        birthDay: z.string().optional(),
        genderId: z.string().optional(),
        ethnicId: z.string().optional(),
        religionId: z.string().trim(),
        nationalityId: z.string().optional(),
        identifyNumber: z.string().optional(),
        identifyNumberIssuedPlaceId: z.string().optional(),
        identifyNumberIssuedDate: z.string().optional(),
        identifyNumberExpiredDate: z.string().optional(),
        maritalStatusId: z.string().optional(),
        //2
        mobile: z.string().optional(),
        otherMobile: z.string().optional(),
        officeEmail: z.string().email("Email công ty không hợp lệ").optional(),
        personalEmail: z.string().email("Email cá nhân không hợp lệ").optional(),
        nativeAddress: z.string().optional(),
        currentAddress: z.string().optional(),
    });

    const [employeesProfileEmergencyContacts, setEmployeesProfileEmergencyContacts] = useState(res?.employeesProfileEmergencyContacts ?? []);
    const [employeeFamilies, setEmployeeFamilies] = useState(res?.employeeFamilies ?? []);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>(); // use navigation

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await getDetail();
            await getGender();
            await getIdentifyPlace();
            await getNationality();
            await getEthnic();
            await getReligion();
            await getMaritalStatus();
            await getRelationship();

        }, 2000);
    }, []);
    type SchemaType = z.infer<typeof schema>;
    const { control, handleSubmit, setValue, formState: { errors }, reset, getValues } = useForm<SchemaType>({
        resolver: zodResolver(schema),
        defaultValues: {
        },
    });
    useEffect(() => {
        if (isSuccess && res) {
            console.log(res);

            reset({
                fullName: res?.fullName,
                birthDay: res?.birthDay,
                genderId: res?.genderId,
                ethnicId: res?.ethnicId,
                religionId: res?.religionId,
                nationalityId: res?.nationalityId,
                identifyNumber: res?.identifyNumber,
                identifyNumberIssuedPlaceId: res?.identifyNumberIssuedPlaceId,
                identifyNumberIssuedDate: res?.identifyNumberIssuedDate,
                identifyNumberExpiredDate: res?.identifyNumberExpiredDate,
                maritalStatusId: res?.maritalStatusId,
                //2
                mobile: res?.mobile,
                otherMobile: res?.otherMobile,
                personalEmail: res?.personalEmail,
                officeEmail: res?.officeEmail,
                nativeAddress: res?.nativeAddress,
                currentAddress: res?.currentAddress,
            });
            if (res.employeesProfileEmergencyContacts?.length) {
                setEmployeesProfileEmergencyContacts(res?.employeesProfileEmergencyContacts ?? []);
            }
            if (res.employeeFamilies?.length) {
                setEmployeeFamilies(res?.employeeFamilies ?? []);
            }

        }
    }, [isSuccess]);
    const handleAddEmergencyContact = () => {
        setEmployeesProfileEmergencyContacts((prev) => [

            {
                emergencyContactId: null,
                employeeId: res?.employeeId,
                fullName: null,
                relationshipId: null,
                phoneNumber: null,
                address: null,
                index: prev.length + 1,
            },
            ...prev,
        ]);
    }
    const handleDeleteEmergencyContact = (index) => {
        setEmployeesProfileEmergencyContacts((prev) => {
            const newContacts = [...prev];
            newContacts.splice(index, 1);
            return newContacts;
        });
    }
    const handleAddEmployeeFamily = () => {
        setEmployeeFamilies((prev) => [

            {
                employeeFamilyId: null,
                employeeId: route.params.id,
                relationshipId: null,
                relationshipName: null,
                fullName: null,
                birthday: null,
                phoneNumer: null,
                address: null,
                isHeadHouseHold: false,
                isDependent: false,
                isDead: false,
                dependenTaxCode: null,
                dependenIdentification: null,
                dependenStart: null,
                dependenEnd: null,
                isUse: true,
                index: prev.length,
            }, ...prev,
        ]);
    };
    const handleDeleteEmployeeFamily = (index) => {
        setEmployeeFamilies((prev) => {
            const family = [...prev];
            family.splice(index, 1);
            return family;
        });
    }
    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        setIsDialogOpenError(false);
        setIsLoading(false);
        navigation.goBack();
    }
    const onClose = () => {
        setIsDialogOpen(false);
        setIsDialogOpenError(false);
        setIsLoading(false);
    }
    const validateBeforeSubmit = () => {
        // Kiểm tra tên nhân viên
        if (isNullOrWhiteSpace(getValues().fullName)) {
            setIsDialogOpenError(true);
            setTypeError('lottery.pleaseInputRequiredData');
            return false;
        }

        // Kiểm tra employeeFamilies
        const invalidFamilies = employeeFamilies.filter(
            (item) => isNullOrWhiteSpace(item.fullName) || isNullOrWhiteSpace(item.relationshipId)
        );
        if (invalidFamilies.length > 0) {
            setIsDialogOpenError(true);
            setTypeError('lottery.pleaseInputNameAndRelationship');
            return false;
        }

        // Kiểm tra employeesProfileEmergencyContacts
        const invalidEmergencyContacts = employeesProfileEmergencyContacts.filter(
            (item) => isNullOrWhiteSpace(item.name) || isNullOrWhiteSpace(item.relationshipId)
        );
        if (invalidEmergencyContacts.length > 0) {
            setIsDialogOpenError(true);
            setTypeError('lottery.pleaseInputNameAndRelationship');
            return false;
        }

        return true;
    };

    const onSubmit = async () => {
        try {
            setIsLoading(true);
            if (!validateBeforeSubmit()) {
                setIsLoading(false);
                return;
            }

            const data = getValues();
            const req: EmployeesProfileUpdateReq = {
                ...res,
                ...data,
                isUsed: true,
                employeeId: route.params.id,
                employeeFamilies: employeeFamilies.map((item) => ({
                    ...item,
                    employeeId: route.params.id,
                })),
                employeesProfileEmergencyContacts: employeesProfileEmergencyContacts.map((item) => ({
                    ...item,
                    employeeId: route.params.id,
                })),
            };
            console.log("Submitting employee profile update with data:", req);
            await updateEmployeeProfile({ employeeId: req.employeeId, req });
            setIsDialogOpen(true);
            reset();
        } catch (error) {
            setIsDialogOpenError(true);
            setTypeError(error);
        } finally {
            setIsLoading(false);
        }
    };
    return (
        <View className="h-full w-full bg-background-0">
            <MobileHeader title={t('lottery.employeeProfileDetail')} />
            <CustomSegmentedControl
                values={[t('lottery.general*'), t('lottery.contact'), t('lottery.family')]}
                selectedIndex={tabIndex}
                onChange={
                    setTabIndex}
            />
            <VStack className="flex-1 pb-2 mb-2 md:mb-2"
                space="xl">

                {/* {isDetailLoading ? <ActivityIndicator className="items-center" size="small" /> :
                    (isError) ? <Refresh onPress={onRefresh}
                    /> :
                        ( */}
                <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={{ flex: 1 }}>
                    <ScrollView className="px-4" refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>

                        {tabIndex == 0 && (
                            <VStack className="flex-1">
                                <Box
                                    className="bg-white rounded-lg border border-gray-200 shadow p-4 gap-3"
                                >
                                    {/* Header */}
                                    <Text className="text-lg text-black font-medium mb-2">{t('lottery.general')}</Text>
                                    <Divider />
                                    <CmFormInput
                                        className="w-full"
                                        name="fullName"
                                        control={control}
                                        placeholder="lottery.fullName"
                                        label="lottery.fullName"
                                        errors={errors}
                                        isRequired={true}
                                        validationSchema={schema}
                                        onInputChange={function (value: string): void {
                                        }}
                                    />
                                    <HStack className="gap-3">
                                        <CmFormInput
                                            className="flex-1"
                                            name="birthDay"
                                            control={control}
                                            placeholder="lottery.birthday"
                                            label="lottery.birthday"
                                            errors={errors}
                                            isRequired={false}
                                            validationSchema={schema}
                                            type="datepicker"
                                            onInputChange={function (value: string): void {

                                            }}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="genderId"
                                            control={control}
                                            placeholder="lottery.sex"
                                            label="lottery.sex"
                                            errors={errors}
                                            isRequired={false}
                                            validationSchema={schema}
                                            type="select"
                                            onInputChange={function (value: string): void {

                                            }}
                                            options={genders?.map((e) => ({
                                                label: `${e.name}`,
                                                value: e.id ?? "",
                                            }))}
                                        />
                                    </HStack>
                                    <HStack className="gap-3">
                                        <CmFormInput
                                            className="flex-1"
                                            name="nationalityId"
                                            control={control}
                                            placeholder="lottery.nationality"
                                            label="lottery.nationality"
                                            errors={errors}
                                            isRequired={false}
                                            validationSchema={schema}
                                            type="select"
                                            onInputChange={function (value: string): void {

                                            }}
                                            options={nationalities?.map((e) => ({
                                                label: `${e.name}`,
                                                value: e.nationalityId ?? "",
                                            }))}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="ethnicId"
                                            control={control}
                                            placeholder="lottery.nation"
                                            label="lottery.nation"
                                            errors={errors}
                                            isRequired={false}
                                            validationSchema={schema}
                                            type="select"
                                            options={ethnics?.map((e) => ({
                                                label: `${e.name}`,
                                                value: e.ethnicId ?? "",
                                            }))}
                                        />
                                    </HStack>
                                    <HStack className="gap-3">

                                        <CmFormInput
                                            className="flex-1"
                                            name="religionId"
                                            control={control}
                                            placeholder="lottery.religion"
                                            label="lottery.religion"
                                            errors={errors}
                                            isRequired={false}
                                            validationSchema={schema}
                                            type="select"
                                            options={religions?.map((e) => ({
                                                label: `${e.name}`,
                                                value: e.id ?? "",
                                            }))}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="maritalStatusId"
                                            control={control}
                                            placeholder="lottery.maritalStatus"
                                            label="lottery.maritalStatus"
                                            errors={errors}
                                            isRequired={false}
                                            validationSchema={schema}
                                            type="select"
                                            options={maritalStatuses?.map((e) => ({
                                                label: `${e.name}`,
                                                value: e.id ?? "",
                                            }))}
                                        />
                                    </HStack>
                                    <HStack className="gap-3">
                                        <CmFormInput
                                            className="flex-1"
                                            name="identifyNumber"
                                            control={control}
                                            placeholder="lottery.personalIdentificationNumber"
                                            label="lottery.personalIdentificationNumber"
                                            errors={errors}
                                            isRequired={false}
                                            validationSchema={schema}

                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="identifyNumberIssuedPlaceId"
                                            control={control}
                                            placeholder="lottery.citizenCardIssuedPlace"
                                            label="lottery.citizenCardIssuedPlace"
                                            errors={errors}
                                            isRequired={false}
                                            validationSchema={schema}
                                            type="select"
                                            options={identifyPlaces?.map((e) => ({
                                                label: `${e.name}`,
                                                value: e.id ?? "",
                                            }))}
                                        />
                                    </HStack>
                                    <HStack className="gap-3">
                                        {/* <CmFormInput
                                            className="flex-1"
                                            name="identifyNumberIssuedDate"
                                            control={control}
                                            placeholder="lottery.citizenCardIssuedDate"
                                            label="lottery.citizenCardIssuedDate"
                                            errors={errors}
                                            isRequired={false}
                                            validationSchema={schema}
                                            isReadOnly={true}
                                            type="datepicker"
                                            onInputChange={function (value: string): void {

                                            }}
                                        /> */}
                                        <CmInput
                                            className="flex-1"
                                            label={t("lottery.citizenCardIssuedDate")}
                                            type="datepicker"
                                            inputText={res?.identifyNumberIssuedDate}
                                            onInputChange={function (value: string): void {
                                                res.identifyNumberIssuedDate = value;
                                                setValue('identifyNumberIssuedDate', value);
                                            }}
                                        />
                                        <CmInput
                                            className="flex-1"
                                            label={t("lottery.expiryDate")}
                                            type="datepicker"
                                            inputText={res?.identifyNumberExpiredDate}
                                            onInputChange={function (value: string): void {
                                                res.identifyNumberExpiredDate = value;
                                                setValue('identifyNumberExpiredDate', value);
                                            }}
                                        />
                                        {/* <CmFormInput
                                            className="flex-1"
                                            name="identifyNumberExpiredDate"
                                            control={control}
                                            placeholder="lottery.expiryDate"
                                            label="lottery.expiryDate"
                                            errors={errors}
                                            isReadOnly={true}
                                            isRequired={false}
                                            validationSchema={schema}
                                            type="datepicker"
                                            onInputChange={function (value: string): void {

                                            }}
                                        /> */}
                                    </HStack>
                                </Box>
                            </VStack>
                        )}
                        {tabIndex == 1 && (
                            <VStack className="flex-1">
                                <Box className="bg-white rounded-lg border border-gray-200 shadow p-4 gap-3">
                                    {/* Header */}
                                    <Text className="text-lg text-black font-medium mb-2">{t('lottery.contactInfo')}</Text>
                                    <Divider className="mb-3" />

                                    {/* Phone */}
                                    {/* <HStack className="mb-3 space-between">
                                    <VStack className="flex-1">
                                        <Text className="font-medium text-slate-500">{t('lottery.mainPhone')}</Text>
                                        <Text className="text-lg">{res?.mobile || '-'}</Text>
                                    </VStack>
                                    <VStack className="flex-1">
                                        <Text className="font-medium text-slate-500">{t('lottery.otherPhone')}</Text>
                                        <Text className="text-lg">{res?.otherMobile || '-'}</Text>
                                    </VStack>
                                </HStack> */}
                                    <HStack className="gap-3">
                                        <CmFormInput
                                            className="flex-1"
                                            name="mobile"
                                            control={control}
                                            placeholder="lottery.mainPhone"
                                            label="lottery.mainPhone"
                                            errors={errors}
                                            isRequired={false}
                                            validationSchema={schema}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="otherMobile"
                                            control={control}
                                            placeholder="lottery.otherPhone"
                                            label="lottery.otherPhone"
                                            errors={errors}
                                            isRequired={false}
                                            validationSchema={schema}
                                        />
                                    </HStack>
                                    <HStack className="gap-3">
                                        <CmFormInput
                                            className="flex-1"
                                            name="officeEmail"
                                            control={control}
                                            placeholder="lottery.officeEmail"
                                            label="lottery.officeEmail"
                                            errors={errors}
                                            isRequired={false}
                                            validationSchema={schema}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="personalEmail"
                                            control={control}
                                            placeholder="lottery.personalEmail"
                                            label="lottery.personalEmail"
                                            errors={errors}
                                            isRequired={false}
                                            validationSchema={schema}
                                        />
                                    </HStack>
                                    <HStack className="gap-3">
                                        <CmFormInput
                                            className="flex-1"
                                            name="nativeAddress"
                                            control={control}
                                            placeholder="lottery.nativeAddress"
                                            label="lottery.nativeAddress"
                                            errors={errors}
                                            isRequired={false}
                                            validationSchema={schema}
                                        />
                                        <CmFormInput
                                            className="flex-1"
                                            name="currentAddress"
                                            control={control}
                                            placeholder="lottery.currentAddress"
                                            label="lottery.currentAddress"
                                            errors={errors}
                                            isRequired={false}
                                            validationSchema={schema}
                                        />
                                    </HStack>


                                    <HStack className="justify-between items-center">
                                        <Text className="text-lg text-black font-medium my-5">{t('lottery.emergencyContact')}</Text>
                                        <Button
                                            className="m-3 "
                                            size="md"
                                            variant="solid"
                                            onPress={handleAddEmergencyContact}
                                            disabled={isDetailLoading}
                                        >
                                            {!isDetailLoading ? <ButtonText>{t('lottery.add')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                                        </Button>
                                    </HStack>
                                    <VStack className="gap-5">
                                        {employeesProfileEmergencyContacts?.length ? (
                                            employeesProfileEmergencyContacts.map((item, index) => (
                                                <Box
                                                    key={index}
                                                    className="p-3 border border-gray-200 rounded-lg gap-3"
                                                >
                                                    {/* <Text className="font-bold mb-2">{item.name || '-'}</Text>

                                                <VStack className="mb-2">
                                                    <Text className="font-medium text-slate-500">{t('lottery.phoneNumber')}</Text>
                                                    <Text className="text-lg">{item.phoneNumber || '-'}</Text>
                                                </VStack>

                                                <VStack className="mb-2">
                                                    <Text className="font-medium text-slate-500">{t('lottery.email')}</Text>
                                                    <Text className="text-lg">{item.email || '-'}</Text>
                                                </VStack>

                                                <VStack>
                                                    <Text className="font-medium text-slate-500">{t('lottery.address')}</Text>
                                                    <Text className="text-lg">{item.address || '-'}</Text>
                                                </VStack> */}
                                                    <HStack className="gap-3">
                                                        <CmInput
                                                            isReadOnly={isDetailLoading}
                                                            className="flex-1"
                                                            isRequired={true}
                                                            label={`${t('lottery.fullName')}`}
                                                            placeholder={t("lottery.fullName")}
                                                            isShowNotSelectedOption={false}
                                                            onInputChange={function (value: string): void {
                                                                item.name = value;
                                                            }}
                                                            inputText={item.name ?? ""}
                                                        />
                                                        <CmInput
                                                            isReadOnly={isDetailLoading}
                                                            className="flex-1"
                                                            label={`${t('lottery.phoneNumber')}`}
                                                            placeholder={t("lottery.phoneNumber")}
                                                            isShowNotSelectedOption={false}
                                                            onInputChange={function (value: string): void {
                                                                item.phoneNumber = value;
                                                            }}
                                                            inputText={item.phoneNumber ?? ""}
                                                        />
                                                    </HStack>
                                                    <HStack className="gap-3">
                                                        <CmInput
                                                            isReadOnly={isDetailLoading}
                                                            className="flex-1"
                                                            type="select"
                                                            isRequired={true}
                                                            label={`${t('lottery.relationship')}`}
                                                            placeholder={t("lottery.relationship")}
                                                            isShowNotSelectedOption={false}
                                                            onInputChange={function (value: string): void {
                                                                item.relationshipId = value;
                                                            }}
                                                            inputText={item.relationshipId ?? ""}
                                                            options={relationships?.map((e) => ({
                                                                label: `${e.name}`,
                                                                value: e.id ?? "",
                                                            }))}
                                                        />
                                                        <CmInput
                                                            isReadOnly={isDetailLoading}
                                                            className="flex-1"
                                                            label={`${t('lottery.email')}`}
                                                            placeholder={t("lottery.email")}
                                                            isShowNotSelectedOption={false}
                                                            onInputChange={function (value: string): void {
                                                                item.email = value;
                                                            }}
                                                            inputText={item.email ?? ""}
                                                        />
                                                    </HStack>
                                                    <CmInput
                                                        isReadOnly={isDetailLoading}
                                                        className="flex-1"
                                                        label={`${t('lottery.address')}`}
                                                        placeholder={t("lottery.address")}
                                                        isShowNotSelectedOption={false}
                                                        onInputChange={function (value: string): void {
                                                            item.address = value;
                                                        }}
                                                        inputText={item.address ?? ""}
                                                    />
                                                    <Button
                                                        className="bg-red-500 text-white rounded-md px-4 py-2 mt-3"
                                                        size="md"
                                                        variant="solid"
                                                        onPress={handleDeleteEmergencyContact.bind(null, index)}
                                                        disabled={isDetailLoading}
                                                    >
                                                        {!isDetailLoading ? <ButtonText>{t('lottery.delete')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                                                    </Button>
                                                </Box>
                                            ))

                                        ) : (
                                            <Text className="text-gray-400 italic">Không có thông tin</Text>
                                        )}
                                    </VStack>
                                </Box>
                            </VStack>
                        )}
                        {tabIndex == 2 && (
                            <VStack className="flex-1">
                                <Box className="bg-white rounded-lg border border-gray-200 shadow p-4 mb-3">
                                    <HStack className="justify-between items-center">
                                        <Text className="text-lg text-black font-medium my-5">{t('lottery.familyInfo')}</Text>
                                        <Button
                                            className="m-3 "
                                            size="md"
                                            variant="solid"
                                            onPress={handleAddEmployeeFamily}
                                            disabled={isDetailLoading}
                                        >
                                            {!isDetailLoading ? <ButtonText>{t('lottery.add')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                                        </Button>
                                    </HStack>
                                    <Divider className="mb-3" />
                                    {(
                                        employeeFamilies.map((item, index) => (
                                            <Box
                                                key={item.employeeFamilyId || index}
                                                className="rounded-lg border border-gray-200 shadow p-4 gap-3 mb-3"
                                            >
                                                {/* <Text className="text-lg text-black font-medium">{f.fullName || '-'}</Text>
                                            <HStack className="flex-wrap space-between" >
                                                <VStack className="flex-1 mb-3">
                                                    <Text className="font-medium text-slate-500">{t('lottery.relation')}</Text>
                                                    <Text className="text-lg">{f.relationshipName ?? '_'}</Text>
                                                </VStack>
                                                <VStack className="flex-1 items-start mb-3">
                                                    <Text className="font-medium text-slate-500">{t('lottery.birthday')}</Text>
                                                    <Text className="text-lg">{f.birthday ? moment(f.birthday).format('DD/MM/YYYY') : '_'}</Text>
                                                </VStack>
                                            </HStack>
                                            <HStack className="flex-wrap space-between" >
                                                <VStack className="flex-1 mb-3">
                                                    <Text className="font-medium text-slate-500">{t('lottery.phoneNumber')}</Text>
                                                    <Text className="text-lg">{f.phoneNumer ?? '_'}</Text>
                                                </VStack>
                                                <VStack className="flex-1 items-start mb-3">
                                                    <Text className="font-medium text-slate-500">{t('lottery.address')}</Text>
                                                    <Text className="text-lg">{f.address ?? '_'}</Text>
                                                </VStack>
                                            </HStack>

                                            <HStack className="justify-between">
                                                <VStack className="flex-1 items-center mb-3">
                                                    <Text className="font-medium text-slate-500">{t('lottery.headHouseHold')}</Text>
                                                    <Checkbox isChecked={f.isHeadHouseHold} value={""}>
                                                        <CheckboxIndicator>
                                                            <CheckboxIcon as={CheckIcon} />
                                                        </CheckboxIndicator>
                                                    </Checkbox>
                                                </VStack>

                                                <VStack className="flex-1 items-center mb-3">
                                                    <Text className="font-medium text-slate-500">{t('lottery.dependent')}</Text>
                                                    <Checkbox isChecked={f.isDependent} value={""}>
                                                        <CheckboxIndicator>
                                                            <CheckboxIcon as={CheckIcon} />
                                                        </CheckboxIndicator>
                                                    </Checkbox>
                                                </VStack>

                                                <VStack className="flex-1 items-center mb-3">
                                                    <Text className="font-medium text-slate-500">{t('lottery.dead')}</Text>
                                                    <Checkbox isChecked={f.isDead} value={""}>
                                                        <CheckboxIndicator>
                                                            <CheckboxIcon as={CheckIcon} />
                                                        </CheckboxIndicator>
                                                    </Checkbox>
                                                </VStack>
                                            </HStack> */}
                                                <HStack className="gap-3">
                                                    <CmInput
                                                        isReadOnly={isDetailLoading}
                                                        className="flex-1"
                                                        label={`${t('lottery.fullName')}`}
                                                        isRequired={true}
                                                        placeholder={t("lottery.fullName")}
                                                        isShowNotSelectedOption={false}
                                                        onInputChange={function (value: string): void {
                                                            item.fullName = value;
                                                        }}
                                                        inputText={item.fullName ?? ""}
                                                    />
                                                    <CmInput
                                                        isReadOnly={isDetailLoading}
                                                        className="flex-1"
                                                        label={`${t('lottery.phoneNumber')}`}
                                                        placeholder={t("lottery.phoneNumber")}
                                                        isShowNotSelectedOption={false}
                                                        onInputChange={function (value: string): void {
                                                            item.phoneNumer = value;
                                                        }}
                                                        inputText={item.phoneNumer ?? ""}
                                                    />
                                                </HStack>
                                                <HStack className="gap-3">
                                                    <CmInput
                                                        isReadOnly={isDetailLoading}
                                                        className="flex-1"
                                                        type="select"
                                                        isRequired={true}
                                                        label={`${t('lottery.relationship')}`}
                                                        placeholder={t("lottery.relationship")}
                                                        isShowNotSelectedOption={false}
                                                        onInputChange={function (value: string): void {
                                                            item.relationshipName = value;
                                                        }}
                                                        inputText={item.relationshipId ?? ""}
                                                        options={relationships?.map((e) => ({
                                                            label: `${e.name}`,
                                                            value: e.id ?? "",
                                                        }))}
                                                    />
                                                    <CmInput
                                                        isReadOnly={isDetailLoading}
                                                        className="flex-1"
                                                        label={`${t('lottery.birthday')}`}
                                                        placeholder={t("lottery.birthday")}
                                                        isShowNotSelectedOption={false}
                                                        onInputChange={function (value: string): void {
                                                            item.birthday = value;
                                                        }}
                                                        inputText={item.birthday ?? ""}
                                                        type="datepicker"
                                                    />
                                                </HStack>
                                                <CmInput
                                                    isReadOnly={isDetailLoading}
                                                    className="flex-1"
                                                    label={`${t('lottery.address')}`}
                                                    placeholder={t("lottery.address")}
                                                    isShowNotSelectedOption={false}
                                                    onInputChange={function (value: string): void {
                                                        item.address = value;
                                                    }}
                                                    inputText={item.address ?? ""}
                                                />
                                                <Button
                                                    className="bg-red-500 text-white rounded-md px-4 py-2 mt-3"
                                                    size="md"
                                                    variant="solid"
                                                    onPress={handleDeleteEmployeeFamily.bind(null, index)}
                                                    disabled={isDetailLoading}
                                                >
                                                    {!isDetailLoading ? <ButtonText>{t('lottery.delete')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                                                </Button>


                                            </Box>
                                        ))
                                    )}
                                </Box>
                            </VStack>
                        )}

                    </ScrollView>
                </KeyboardAvoidingView>
            </VStack>

            <CustomAlertDialog
                isOpen={isDialogOpen}
                onClose={handleCloseDialog}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
                cancelText={t('lottery.close')}
                onCancel={onClose}
            />
            <CustomAlertDialog
                isOpen={isDialogOpenError}
                onClose={onClose}
                title={t('lottery.notification')}
                description={t(typeError)}
                cancelText={t('lottery.close')}
                onCancel={onClose}
            />
            {
                !isDetailLoading ? <Button
                    className="m-3 "
                    size="md"
                    variant="solid"
                    onPress={onSubmit}
                    disabled={isDetailLoading}
                >
                    {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                </Button> : null

            }
        </View >

    );
};

export default EditEmployeeProfileScreen;