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
    Pressable,
    Icon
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
import { Edit } from "lucide-react-native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Actions, RootStackParamList } from "../../navigation/types";
import { useNavigation } from "expo-router";
import { Paths } from "../../navigation/paths";
const EmployeeProfileScreen = () => {
    const [employeeId, setEmployeeId] = useState(null);
    const { useGetEmployeesProfileUserCurrent, useGetEmployeesProfileWorkInfo } = useEmployeesProfile();
    const { data: res, isLoading, isError, refetch: getAll } = useGetEmployeesProfileUserCurrent();
    const { data: data, isLoading: isWorkLoading, refetch: getWork } = useGetEmployeesProfileWorkInfo(employeeId);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [tabIndex, setTabIndex] = useState(0);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            getAll();
        }, 2000);
    }, []);
    useEffect(() => {
        if (res) {
            setEmployeeId(res?.employeeId);
        }
    }, [res, getWork]);
    const navigateToEdit = (id: string) => {
        navigation.navigate(Paths.EditEmployeeProfileScreen, { action: Actions.Edit, id: id });
    };
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.employeeProfileDetail')} rightComponent={

                    res?.employeeId != null ? (
                        <Pressable onPress={() => navigateToEdit(res?.employeeId!)}>
                            <Icon as={Edit} className="text-primary" size='xl' />
                        </Pressable>
                    ) : null
                } />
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
                                className="bg-white rounded-lg border border-gray-200 shadow p-4"
                            >
                                {/* Header */}
                                <Text className="text-lg text-black font-medium mb-2">{t('lottery.general')}</Text>
                                <Divider />

                                {/* Avatar + Basic Info */}
                                <HStack className="gap-4 mb-3 items-center">
                                    <Box className="flex-1">
                                        <Avatar size="xl">
                                            <AvatarFallbackText>{res?.fullName}</AvatarFallbackText>
                                            <AvatarImage
                                                source={{
                                                    uri: API_URL! + res?.avatar,
                                                }}
                                            />
                                        </Avatar>
                                    </Box>
                                    <VStack className="flex-1 items-start">
                                        <VStack className="mb-3">
                                            <Text className="font-medium text-slate-500">{t('lottery.employeeCode')}</Text>
                                            <Text className="text-lg">{res?.employeeCode}</Text>
                                        </VStack>
                                        <VStack className="mb-3">
                                            <Text className="text-gray-500 mt-1">{t('lottery.fullName')}</Text>
                                            <Text className="text-lg">{res?.fullName}</Text>
                                        </VStack>


                                    </VStack>
                                </HStack>

                                {/* Info Grid */}
                                <HStack className="flex-wrap space-between" >
                                    <VStack className="flex-1 mb-3">
                                        <Text className="font-medium text-slate-500">{t('lottery.birthday')}</Text>
                                        <Text className="text-lg">{res?.birthDay ? moment(res?.birthDay).format('DD/MM/YYYY') : '_'}</Text>
                                    </VStack>
                                    <VStack className="flex-1 items-start mb-3">
                                        <Text className="font-medium text-slate-500">{t('lottery.sex')}</Text>
                                        <Text className="text-lg">{res?.genderName}</Text>
                                    </VStack>
                                </HStack>
                                <HStack className="flex-wrap space-between" >
                                    <VStack className="flex-1 mb-3">
                                        <Text className="font-medium text-slate-500">{t('lottery.nation')}</Text>
                                        <Text className="text-lg">{res?.ethnicName ?? '_'}</Text>
                                    </VStack>
                                    <VStack className="flex-1 items-start mb-3">
                                        <Text className="font-medium text-slate-500">{t('lottery.religion')}</Text>
                                        <Text className="text-lg">{res?.religionName}</Text>
                                    </VStack>
                                </HStack>
                                <HStack className="flex-wrap space-between" >
                                    <VStack className="flex-1 mb-3">
                                        <Text className="font-medium text-slate-500">{t('lottery.nationality')}</Text>
                                        <Text className="text-lg">{res?.nationalityName ?? '_'}</Text>
                                    </VStack>
                                    <VStack className="flex-1 items-start mb-3">
                                        <Text className="font-medium text-slate-500">{t('lottery.personalIdentificationNumber')}</Text>
                                        <Text className="text-lg">{res?.identifyNumber}</Text>
                                    </VStack>
                                </HStack>
                                <HStack className="flex-wrap space-between" >
                                    <VStack className="flex-1 mb-3">
                                        <Text className="font-medium text-slate-500">{t('lottery.dateOfIssue')}</Text>
                                        <Text className="text-lg">{res?.identifyNumberIssuedDate ? moment(res?.identifyNumberIssuedDate).format('DD/MM/YYYY') : '_'}</Text>
                                    </VStack>
                                    <VStack className="flex-1 items-start mb-3">
                                        <Text className="font-medium text-slate-500">{t('lottery.dateOfExpiration')}</Text>
                                        <Text className="text-lg">{res?.identifyNumberExpiredDate ? moment(res?.identifyNumberExpiredDate).format('DD/MM/YYYY') : '_'}</Text>
                                    </VStack>
                                </HStack>
                            </Box>
                        </VStack>
                    )}
                    {tabIndex == 1 && (
                        <VStack className="flex-1">
                            <Box className="bg-white rounded-lg border border-gray-200 shadow p-4 mb-3">
                                {/* Header */}
                                <Text className="text-lg text-black font-medium mb-2">{t('lottery.contactInfo')}</Text>
                                <Divider className="mb-3" />

                                {/* Phone */}
                                <HStack className="mb-3 space-between">
                                    <VStack className="w-[48%]">
                                        <Text className="font-medium text-slate-500">{t('lottery.mainPhone')}</Text>
                                        <Text className="text-lg">{res?.mobile || '-'}</Text>
                                    </VStack>
                                    <VStack className="w-[48%]">
                                        <Text className="font-medium text-slate-500">{t('lottery.otherPhone')}</Text>
                                        <Text className="text-lg">{res?.otherMobile || '-'}</Text>
                                    </VStack>
                                </HStack>

                                {/* Email */}
                                <HStack className="mb-3 space-between" >
                                    <VStack className="w-[48%]">
                                        <Text className="font-medium text-slate-500">{t('lottery.officeEmail')}</Text>
                                        <Text className="text-lg">{res?.officeEmail || '-'}</Text>
                                    </VStack>
                                    <VStack className="w-[48%]">
                                        <Text className="font-medium text-slate-500">{t('lottery.personalEmail')}</Text>
                                        <Text className="text-lg">{res?.personalEmail || '-'}</Text>
                                    </VStack>
                                </HStack>

                                {/* Address */}
                                <VStack className="mb-3">
                                    <Text className="font-medium text-slate-500">{t('lottery.nativeAddress')}</Text>
                                    <Text className="text-lg">{res?.nativeAddress || '-'}</Text>
                                </VStack>
                                <VStack>
                                    <Text className="font-medium text-slate-500">{t('lottery.currentAddress')}</Text>
                                    <Text className="text-lg">{res?.currentAddress || '-'}</Text>
                                </VStack>
                                <Text className="text-lg text-black font-medium my-5">{t('lottery.emergencyContact')}</Text>
                                <VStack className="gap-5">
                                    {res?.employeesProfileEmergencyContacts?.length ? (
                                        res?.employeesProfileEmergencyContacts.map((item, index) => (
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

export default EmployeeProfileScreen;