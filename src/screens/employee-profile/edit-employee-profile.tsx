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
import { ActivityIndicator } from "react-native";
import { useEmployeesProfile } from "../../hooks/domain/employee-profile/use-employee-profile-agency";
import CustomSegmentedControl from "../../components/ui/CustomSegmentedControl/CustomSegmentedControl";
import { API_URL } from "../../services/instance";
import moment from "moment";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { EmployeesProfileCreateReq, EmployeesProfileUpdateReq } from "../../hooks/domain/employee-profile/types";
import { Paths } from "../../navigation/paths";
import { RootStackParamList } from "../../navigation/types";
import { RouteProp } from "@react-navigation/native";
import { useCommonCode } from "../../hooks/domain/common-code/use-common-code";
import { useNationality } from "../../hooks/domain/nationality/use-nationality";
import { useEthnic } from "../../hooks/domain/ethnic/use-ethnic";
import { useReligion } from "../../hooks/domain/religion/use-religion";
import { useMaritalStatus } from "../../hooks/domain/marital-status/use-marital-status";
const EditEmployeeProfileScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.EditEmployeeProfileScreen> }) => {
    const [employeeId, setEmployeeId] = useState(null);
    const { useGetEmployeesProfileById } = useEmployeesProfile();
    const { data: res, isLoading, isSuccess, isError, refetch: getAll } = useGetEmployeesProfileById(route.params.id);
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
        //2
        mobile: z.string().optional(),
        otherMobile: z.string().optional(),
        officeEmail: z.string().email("Email công ty không hợp lệ").optional(),
        personalEmail: z.string().email("Email cá nhân không hợp lệ").optional(),
        nativeAddress: z.string().optional(),
        currentAddress: z.string().optional(),
        //
        departmentId: z.string().optional(),
        jobPositionId: z.string().optional(),
        hireDate: z.string().optional(),
        isUsed: z.boolean(),
        isHeadHouseHold: z.boolean(),
        isSameNative: z.boolean(),
        isTradeUnion: z.boolean(),
    });

    const buildReq = (res?: Partial<EmployeesProfileUpdateReq>): EmployeesProfileUpdateReq => ({
        employeeId: res?.employeeId,
        avatar: res?.avatar,
        employeeCode: res?.employeeCode,
        fullName: res?.fullName,
        genderId: res?.genderId,
        genderName: res?.genderName,
        birthDay: res?.birthDay,
        birthPlace: res?.birthPlace,
        homeLand: res?.homeLand,
        maritalStatusId: res?.maritalStatusId,
        maritalStatusName: res?.maritalStatusName,
        personalTaxCode: res?.personalTaxCode,
        ethnicId: res?.ethnicId,
        ethnicName: res?.ethnicName,
        religionId: res?.religionId,
        religionName: res?.religionName,
        nationalityId: res?.nationalityId,
        nationalityName: res?.nationalityName,
        kindOfPaperId: res?.kindOfPaperId,
        kindOfPaperName: res?.kindOfPaperName,
        identifyNumber: res?.identifyNumber,
        identifyNumberIssuedPlaceId: res?.identifyNumberIssuedPlaceId,
        identifyNumberIssuedPlaceName: res?.identifyNumberIssuedPlaceName,
        identifyNumberIssuedDate: res?.identifyNumberIssuedDate,
        identifyNumberExpiredDate: res?.identifyNumberExpiredDate,
        passportNumber: res?.passportNumber,
        passportIssuedDate: res?.passportIssuedDate,
        passportIssuedPlaceId: res?.passportIssuedPlaceId,
        passportIssuedPlaceName: res?.passportIssuedPlaceName,
        passportEffectToDate: res?.passportEffectToDate,
        educationLevel: res?.educationLevel,
        levelId: res?.levelId,
        levelName: res?.levelName,
        educationPlaceId: res?.educationPlaceId,
        educationPlaceName: res?.educationPlaceName,
        educationFacultyId: res?.educationFacultyId,
        educationFacultyName: res?.educationFacultyName,
        educationMajorId: res?.educationMajorId,
        educationMajorName: res?.educationMajorName,
        awardedYear: res?.awardedYear,
        educationDegreeId: res?.educationDegreeId,
        educationDegreeName: res?.educationDegreeName,
        mobile: res?.mobile,
        officeTel: res?.officeTel,
        homeTel: res?.homeTel,
        otherMobile: res?.otherMobile,
        officeEmail: res?.officeEmail,
        personalEmail: res?.personalEmail,
        otherEmail: res?.otherEmail,
        nativeCountryId: res?.nativeCountryId,
        nativeCountryName: res?.nativeCountryName,
        nativeProvinceId: res?.nativeProvinceId,
        nativeProvinceName: res?.nativeProvinceName,
        nativeDistrictId: res?.nativeDistrictId,
        nativeDistrictName: res?.nativeDistrictName,
        nativeWardId: res?.nativeWardId,
        nativeWardName: res?.nativeWardName,
        nativeStreetHouseNumber: res?.nativeStreetHouseNumber,
        nativeAddress: res?.nativeAddress,
        registrationBookNumber: res?.registrationBookNumber,
        registrationBookCode: res?.registrationBookCode,
        isHeadHouseHold: res?.isHeadHouseHold ?? false,
        currentCountryId: res?.currentCountryId,
        currentCountryName: res?.currentCountryName,
        currentProvinceId: res?.currentProvinceId,
        currentProvinceName: res?.currentProvinceName,
        currentDistrictId: res?.currentDistrictId,
        currentDistrictName: res?.currentDistrictName,
        currentWardId: res?.currentWardId,
        currentWardName: res?.currentWardName,
        currentStreetHouseNumber: res?.currentStreetHouseNumber,
        currentAddress: res?.currentAddress,
        isSameNative: res?.isSameNative ?? false,
        departmentId: res?.departmentId,
        departmentName: res?.departmentName,
        jobPositionId: res?.jobPositionId,
        jobPositionName: res?.jobPositionName,
        jobTitleId: res?.jobTitleId,
        jobTitleName: res?.jobTitleName,
        employeeGradeId: res?.employeeGradeId,
        employeeGradeName: res?.employeeGradeName,
        employeeStatusId: res?.employeeStatusId,
        employeeStatusName: res?.employeeStatusName,
        employeeNatureId: res?.employeeNatureId,
        employeeNatureName: res?.employeeNatureName,
        workingPlace: res?.workingPlace,
        laborBookNumber: res?.laborBookNumber,
        contractTypeId: res?.contractTypeId,
        contractTypeName: res?.contractTypeName,
        shiftCode: res?.shiftCode,
        probationDate: res?.probationDate,
        hireDate: res?.hireDate,
        receiveDate: res?.receiveDate,
        reportToId: res?.reportToId,
        reportToName: res?.reportToName,
        supervisorId: res?.supervisorId,
        supervisorName: res?.supervisorName,
        terminationReasonId: res?.terminationReasonId,
        terminationReasonName: res?.terminationReasonName,
        terminationDate: res?.terminationDate,
        terminationApprovalId: res?.terminationApprovalId,
        terminationApprovalName: res?.terminationApprovalName,
        terminationComments: res?.terminationComments,
        salaryGrade: res?.salaryGrade ?? 0,
        salaryCoefficient: res?.salaryCoefficient ?? 0,
        salaryBasic: res?.salaryBasic ?? 0,
        salarySocialInsurance: res?.salarySocialInsurance ?? 0,
        salaryTotal: res?.salaryTotal ?? 0,
        bankAccountNo: res?.bankAccountNo,
        bankId: res?.bankId,
        bankName: res?.bankName,
        bankBranchId: res?.bankBranchId,
        bankBranchName: res?.bankBranchName,
        socialInsuranceSupplementingDate: res?.socialInsuranceSupplementingDate,
        insuranceRate: res?.insuranceRate ?? 0,
        socialInsuranceRate: res?.socialInsuranceRate ?? 0,
        healthInsuranceRate: res?.healthInsuranceRate ?? 0,
        unemploymentInsuranceRate: res?.unemploymentInsuranceRate ?? 0,
        socialInsuranceNumber: res?.socialInsuranceNumber,
        socialInsuranceCode: res?.socialInsuranceCode,
        isTradeUnion: res?.isTradeUnion ?? false,
        participateInsuranceId: res?.participateInsuranceId,
        participateInsuranceName: res?.participateInsuranceName,
        identifyNumberIssuedProvinceId: res?.identifyNumberIssuedProvinceId,
        identifyNumberIssuedProvinceName: res?.identifyNumberIssuedProvinceName,
        healthInsuranceNumber: res?.healthInsuranceNumber,
        healthCareId: res?.healthCareId,
        healthCareName: res?.healthCareName,
        isUsed: res?.isUsed ?? true,
        employeeFamilies: res?.employeeFamilies ?? [],
        employeesProfileEmergencyContacts: res?.employeesProfileEmergencyContacts ?? [],
    });
    const [employeesProfileEmergencyContacts, setEmployeesProfileEmergencyContacts] = useState(res?.employeesProfileEmergencyContacts ?? []);
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            getAll();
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
            reset({
                fullName: res.fullName,
                birthDay: res.birthDay,
                genderId: res.genderId,
                ethnicId: res.ethnicId,
                religionId: res.religionId,
                nationalityId: res.nationalityId,
                identifyNumber: res.identifyNumber,
                identifyNumberIssuedPlaceId: res.identifyNumberIssuedPlaceId,
                identifyNumberIssuedDate: res.identifyNumberIssuedDate ? moment(res.identifyNumberIssuedDate).format('YYYY-MM-DD') : '',
                identifyNumberExpiredDate: res.identifyNumberExpiredDate ? moment(res.identifyNumberExpiredDate).format('YYYY-MM-DD') : '',
                //2
                mobile: res.mobile,
                otherMobile: res.otherMobile,
                personalEmail: res.personalEmail,
                officeEmail: res.officeEmail,
                nativeAddress: res.nativeAddress,
                currentAddress: res.currentAddress,
                //
                departmentId: res.departmentId,
                jobPositionId: res.jobPositionId,
                hireDate: res.hireDate,
                isUsed: res.isUsed ?? true,
                isHeadHouseHold: res.isHeadHouseHold ?? false,
                isSameNative: res.isSameNative ?? false,
                isTradeUnion: res.isTradeUnion ?? false,
            });

        }
    }, [isSuccess]);
    const handleAddEmergencyContact = () => {
        setEmployeesProfileEmergencyContacts((prev) => [
            ...prev,
            {
                employeeId: res?.employeeId,
                fullName: '',
                relationship: '',
                phoneNumber: '',
                address: '',
            },
        ]);
    }
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.employeeProfileDetail')} />
                <CustomSegmentedControl
                    values={[t('lottery.general*'), t('lottery.contact'), t('lottery.family'), t('lottery.work')]}
                    selectedIndex={tabIndex}
                    onChange={
                        setTabIndex}
                />
                {/* {isLoading ? <ActivityIndicator className="items-center" size="small" /> :
                    (isError) ? <Refresh onPress={onRefresh}
                    /> :
                        ( */}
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
                                        options={ethnics?.map((e) => ({
                                            label: `${e.name}`,
                                            value: e.id ?? "",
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
                                            value: e.id ?? "",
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
                                    <CmFormInput
                                        className="flex-1"
                                        name="identifyNumberIssuedDate"
                                        control={control}
                                        placeholder="lottery.citizenCardIssuedDate"
                                        label="lottery.citizenCardIssuedDate"
                                        errors={errors}
                                        isRequired={false}
                                        validationSchema={schema}
                                        type="datepicker"
                                        onInputChange={function (value: string): void {

                                        }}
                                    />
                                    <CmFormInput
                                        className="flex-1"
                                        name="identifyNumberExpiredDate"
                                        control={control}
                                        placeholder="lottery.expiryDate"
                                        label="lottery.expiryDate"
                                        errors={errors}
                                        isRequired={false}
                                        validationSchema={schema}
                                        type="datepicker"
                                        onInputChange={function (value: string): void {

                                        }}
                                    />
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
                                        disabled={isLoading}
                                    >
                                        {!isLoading ? <ButtonText>{t('lottery.add')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                                    </Button>
                                </HStack>
                                <VStack className="gap-5">
                                    {employeesProfileEmergencyContacts?.length ? (
                                        employeesProfileEmergencyContacts.map((item, index) => (
                                            <Box
                                                key={index}
                                                className="p-3 border border-gray-200 rounded-lg mb-3"
                                            >
                                                <Text className="font-bold mb-2">{item.name || '-'}</Text>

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
                                                </VStack>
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

                                <Text className="text-lg text-black font-medium mb-3">{t('lottery.familyInfo')}</Text>
                                <Divider className="mb-3" />
                                {(
                                    res?.employeeFamilies.map((f, index) => (
                                        <Box
                                            key={f.employeeFamilyId || index}
                                            className="rounded-lg border border-gray-200 shadow p-4 mb-3"
                                        >
                                            <Text className="text-lg text-black font-medium">{f.fullName || '-'}</Text>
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
                                            </HStack>



                                        </Box>
                                    ))
                                )}
                            </Box>
                        </VStack>
                    )}
                    {tabIndex == 3 && (
                        <VStack className="flex-1">
                            <Box className="bg-white rounded-lg border border-gray-200 shadow p-4 mb-3">
                                {/* Tiêu đề */}
                                <Text className="text-lg text-black font-medium mb-2">{t('lottery.workInfo')}</Text>
                                <Divider className="mb-3" />

                                {/* Quản lý trực tiếp & gián tiếp */}
                                <HStack className="mb-3" >
                                    <VStack className="flex-1">
                                        <Text className="font-medium text-slate-500">{t('lottery.directManager')}</Text>
                                        <Text className="text-lg">{res?.reportToName || "-"}</Text>
                                    </VStack>
                                    <VStack className="flex-1">
                                        <Text className="font-medium text-slate-500">{t('lottery.indirectManager')}</Text>
                                        <Text className="text-lg">{res?.supervisorName || "-"}</Text>
                                    </VStack>
                                </HStack>

                                {/* Đơn vị công tác & vị trí công việc */}
                                <HStack className="mb-3" >
                                    <VStack className="flex-1">
                                        <Text className="font-medium text-slate-500">{t('lottery.department')}</Text>
                                        <Text className="text-lg">{res?.departmentName || "-"}</Text>
                                    </VStack>
                                    <VStack className="flex-1">
                                        <Text className="font-medium text-slate-500">{t('lottery.jobPosition')}</Text>
                                        <Text className="text-lg">{res?.jobPositionName || "-"}</Text>
                                    </VStack>
                                </HStack>

                                {/* Ngày thử việc & Ngày chính thức */}
                                <HStack className="mb-3" >
                                    <VStack className="flex-1">
                                        <Text className="font-medium text-slate-500">{t('lottery.probationDate')}</Text>
                                        <Text className="text-lg"> {res?.probationDate ? moment(res?.probationDate).format('DD/MM/YYYY') : '_'}</Text>
                                    </VStack>
                                    <VStack className="flex-1">
                                        <Text className="font-medium text-slate-500">{t('lottery.hireDate')}</Text>
                                        <Text className="text-lg"> {res?.hireDate ? moment(res?.hireDate).format('DD/MM/YYYY') : '_'}</Text>
                                    </VStack>
                                </HStack>

                                {/* Địa điểm làm việc */}
                                <VStack>
                                    <Text className="font-medium text-slate-500">{t('lottery.workPlace')}</Text>
                                    <Text className="text-lg">{res?.workingPlace || "-"}</Text>
                                </VStack>
                            </Box>
                        </VStack>
                    )}
                </ScrollView>
                {/* )} */}
            </VStack>

        </View>
    );
};

export default EditEmployeeProfileScreen;