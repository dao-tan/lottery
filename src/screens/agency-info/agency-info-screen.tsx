import {
    Box,
    Button,
    Divider,
    HStack,
    Icon,
    Link,
    LinkText,
    PhoneIcon,
    Pressable,
    ScrollView,
    Text,
    View,
    VStack
} from "../../components/ui";

import CustomAlertDialog from "@/src/components/ui/custom_dialog/custom_dialog";
import { AgencyDetailRes, AgencyMemberRes } from "@/src/hooks/domain/agency/types";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import { API_URL } from "@/src/services/instance";
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { t } from "i18next";
import { DeleteIcon, Edit, MailIcon } from "lucide-react-native";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator } from "react-native";
import { RefreshControl } from "react-native-gesture-handler";
import { CmDocument } from "../../components/system/document/document";
import Refresh from "../../components/ui/error/error";
import MobileHeader from "../../components/ui/header/header";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import AgencyCreateEditMemberPopup from "./add-user";
import { debounce, set } from "lodash";
import { CmActivity } from "@/src/components/system/activity/activity";
import CmFormInput from "@/src/components/ui/cm-input/cm-form-input";
import CmInput from "@/src/components/ui/cm-input/cm-input";

const AgencyInfoScreen = () => {
    const [agencyId, setAgencyId] = useState('');
    const [agencyChildrenTextSearch, setAgencyChildrenTextSearch] = useState('');
    const Tab = createMaterialTopTabNavigator();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const navigateToEdit = (id: string, parentId: string) => {
        navigation.navigate(Paths.CreateAgencyInfoScreen, { action: Actions.Edit, id: id, parentId: parentId });
    };
    const navigateToCreateNewAgency = (parentId: string) => {
        navigation.navigate(Paths.CreateAgencyInfoScreen, { action: Actions.New, parentId: parentId });
    }
    const navigateToAgencyChildDetail = (id: string) => {
        setAgencyId(id);
    }
    const { useGetCurrentUserAgencyQuery, useGetAgencyChildrenQuery, useGetAgencyByIdQuery } = useAgency();
    const {
        data: userCurrentAgency,
        isLoading: isUserCurrentAgencyLoading,
        isError: isUserCurrentAgencyError,
        refetch: getUserAgencyCurrent,
        isSuccess: isGetUserAgencySuccess,
        error: userAgencyError
    } = agencyId != '' || undefined ? useGetAgencyByIdQuery(agencyId) : useGetCurrentUserAgencyQuery();
    const {
        data: agencyChildren,
        isLoading: isAgencyChildrenLoading,
        isError: isAgencyChildrenError,
        refetch: getAgencyChildren,
        isSuccess: isGetAgencyChildrenSuccess,
        error: agencyChildrenError
    } = useGetAgencyChildrenQuery(userCurrentAgency?.businessAgencyId ?? '', agencyChildrenTextSearch, true);

    useEffect(() => {
        getUserAgencyCurrent();
        getAgencyChildren();
    }, [agencyId])
    const debouncedGetAgencyChildren = useCallback(
        debounce(() => {
            getAgencyChildren();
        }, 300),
        [getAgencyChildren]
    );
    useEffect(() => {
        debouncedGetAgencyChildren();
    }, [agencyChildrenTextSearch, debouncedGetAgencyChildren]);
    const [refreshing, setRefreshing] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isShowCreateEditMemberPopup, setIsShowCreateEditMemberPopup] = useState(false);

    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        navigation.goBack();
    }
    const handleClose = () => {
        getUserAgencyCurrent();
        getAgencyChildren();
        setIsDialogOpen(false);
        setIsShowCreateEditMemberPopup(false);
        setIsDialogOpenUserNotExistAgency(false);
        navigation.goBack();
    }
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        getUserAgencyCurrent().finally(() => setRefreshing(false));
        setRefreshing(true);
        getAgencyChildren().finally(() => setRefreshing(false));
    }, []);
    const [fileList, setFileList] = useState<Array<{ uid: string, url: string, name: string, size: number, status: string }>>([]);
    useEffect(() => {
        if (isGetUserAgencySuccess) {
            setFileList(JSON.parse(userCurrentAgency?.criminalRecords ?? '[]'));
        }

    }, [userCurrentAgency?.criminalRecords]);
    const [isDialogOpenUserNotExistAgency, setIsDialogOpenUserNotExistAgency] = useState(false);
    useEffect(() => {
        if (isUserCurrentAgencyError && userAgencyError.message.includes("lottery.userNotInAgency")) {
            setIsDialogOpenUserNotExistAgency(true);
        }
    }, [isUserCurrentAgencyError]);
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-3">
                <Box className="md:hidden">
                    <MobileHeader
                        title={userCurrentAgency?.name ?? t('lottery.agencyInfo')}
                        rightComponent={
                            <Pressable onPress={() => userCurrentAgency?.businessAgencyId && navigateToEdit(userCurrentAgency.businessAgencyId, userCurrentAgency.parentId ?? '')}>
                                <Icon as={Edit} className="text-blue-500" size='xl' />
                            </Pressable>
                        }
                    />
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
                        name={t('lottery.detail')}
                        children={() => (
                            <VStack>
                                {isUserCurrentAgencyLoading ? <ActivityIndicator className="items-center" size="small" /> : isUserCurrentAgencyError ? <Refresh onPress={getUserAgencyCurrent} /> : (

                                    <VStack className="h-full">
                                        <ScrollView className="flex-1"
                                            refreshControl={
                                                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                            }
                                        >
                                            <General userCurrentAgency={userCurrentAgency} fileList={fileList} />
                                            <Address userCurrentAgency={userCurrentAgency} />
                                        </ScrollView >
                                    </VStack>
                                )}
                            </VStack>
                        )
                        }
                    />
                    <Tab.Screen
                        name={t('lottery.members')}
                        children={() => (
                            <VStack>
                                {isUserCurrentAgencyLoading ? <ActivityIndicator className="items-center" size="small" /> : isUserCurrentAgencyError ? <Refresh onPress={getUserAgencyCurrent} /> : (

                                    <VStack className="h-full">
                                        <ScrollView className="flex-1"
                                            refreshControl={
                                                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                            }
                                        >
                                            <HStack className="flex flex-1  justify-end gap-3 items-center py-4 px-3">
                                                <Button
                                                    onPress={() => (setIsShowCreateEditMemberPopup(true))}
                                                >
                                                    <Text className="text-white font-medium">{t('lottery.add')}</Text>
                                                </Button>
                                            </HStack>
                                            <VStack className="gap-3">
                                                <Member
                                                    members={userCurrentAgency?.members ?? []}
                                                    handleClosePopup={handleClose} />
                                            </VStack>
                                            {
                                                isShowCreateEditMemberPopup &&
                                                <AgencyCreateEditMemberPopup
                                                    action={Actions.New}
                                                    agencyId={userCurrentAgency?.businessAgencyId ?? ''}
                                                    isShowActionSheet={isShowCreateEditMemberPopup}
                                                    onClose={handleClose}

                                                ></AgencyCreateEditMemberPopup>
                                            }
                                        </ScrollView >
                                    </VStack>
                                )}

                            </VStack>
                        )
                        }
                    />
                    <Tab.Screen
                        name={t('lottery.agencyChild')}
                        children={() => (
                            <VStack>
                                {isAgencyChildrenLoading ? <ActivityIndicator className="items-center" size="small" /> : isAgencyChildrenError ? <Refresh onPress={getAgencyChildren} /> : (

                                    <VStack className="h-full">
                                        <ScrollView className="flex-1 p-3"
                                            refreshControl={
                                                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                            }
                                        >
                                            <HStack className="flex flex-1  justify-end gap-3 items-center pb-4 ">
                                                <CmInput
                                                    className="flex-1"
                                                    placeholder={t('lottery.findByCodeTaxCodePhoneNumberEmail')}
                                                    inputText={agencyChildrenTextSearch}
                                                    onInputChange={(value) => {
                                                        setAgencyChildrenTextSearch(value);
                                                    }}
                                                >

                                                </CmInput>
                                                <Button
                                                    onPress={() => userCurrentAgency?.businessAgencyId && navigateToCreateNewAgency(userCurrentAgency.businessAgencyId)}
                                                >
                                                    <Text className="text-white font-medium">{t('lottery.add')}</Text>
                                                </Button>
                                            </HStack>
                                            <VStack className="gap-3">
                                                <AgencyChild childAgencies={agencyChildren ?? []} navigateToAgencyChildDetail={navigateToAgencyChildDetail} />
                                            </VStack>
                                        </ScrollView >
                                    </VStack>
                                )}

                            </VStack>
                        )
                        }
                    />
                    < Tab.Screen
                        name={t('lottery.document')}
                        children={() => {
                            return (
                                isUserCurrentAgencyLoading ? <ActivityIndicator className="items-center" size="small" /> : isUserCurrentAgencyError ? <Refresh onPress={getUserAgencyCurrent} /> : (
                                    userCurrentAgency?.businessAgencyId ?
                                        <CmDocument pageId='PAGE_COLUMN_CONFIG_AGENCY' pageKey={userCurrentAgency?.businessAgencyId ?? ''} />
                                        : null
                                )
                            );
                        }}
                    />
                    {/* < Tab.Screen
                        name={t('lottery.diary')}
                        children={() => {
                            return (
                                isUserCurrentAgencyLoading ? <ActivityIndicator className="items-center" size="small" /> : isUserCurrentAgencyError ? <Refresh onPress={getUserAgencyCurrent} /> : (
                                    userCurrentAgency?.businessAgencyId ?
                                        <CmActivity pageId={"PAGE_COLUMN_CONFIG_AGENCY"} pageKey={userCurrentAgency?.businessAgencyId ?? ''} />
                                        : null
                                )

                            );
                        }}
                    /> */}

                </Tab.Navigator >
            </VStack >
            <CustomAlertDialog
                isOpen={isDialogOpen}
                onClose={handleCloseDialog}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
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
        </View >

    );

};

const CmTextView = ({ className, title, value, type }: { className?: string, title: string, value: any, type: string }) => {
    return (
        <VStack className={className}>
            <Text className="font-medium text-slate-500">{title}</Text>
            {
                type == 'text' ? <Text numberOfLines={1} ellipsizeMode="tail">{value}</Text> :
                    type == 'number' ? <Text numberOfLines={1} ellipsizeMode="tail">{new Intl.NumberFormat('de-DE').format(value as number)}</Text> :
                        type == 'date' ? <Text numberOfLines={1} ellipsizeMode="tail">{new Date(value).toLocaleDateString('vi-VN')}</Text> : null
            }
        </VStack>
    );
}

const General = ({ userCurrentAgency, fileList }: { userCurrentAgency: AgencyDetailRes | undefined, fileList: Array<{ uid: string, url: string, name: string, size: number, status: string }> }) => {
    return <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3" space="sm">
        <HStack className="justify-between">
            <Text className="text-slate-800 font-semibold text-lg"
            >
                {t('lottery.general')}
            </Text>

        </HStack>
        <Divider />
        <HStack className="gap-3">
            <CmTextView
                className="flex-1 gap-3"
                title={t('lottery.agencyCode')}
                value={userCurrentAgency?.businessAgencyId ?? '_'}
                type='text'
            />
            <CmTextView
                className="flex-1 gap-3"
                title={t('lottery.agencyName')}
                value={userCurrentAgency?.name ?? '_'}
                type='text'
            />

        </HStack>
        <HStack className="gap-3">
            <CmTextView
                className="flex-1 gap-3"
                title={t('lottery.faxNumber')}
                value={userCurrentAgency?.taxCode ?? '_'}
                type='text'
            />
            <CmTextView
                className="flex-1 gap-3"
                title={t('lottery.citizenNumber')}
                value={userCurrentAgency?.idCardNumber ?? '_'}
                type='text'
            />
        </HStack>
        <HStack className="gap-3">
            <CmTextView
                className="flex-1 gap-3"
                title={t('lottery.phoneNumber')}
                value={userCurrentAgency?.phoneNumber ?? '_'}
                type='text'
            />
            <CmTextView
                className="flex-1 gap-3"
                title={t('lottery.email')}
                value={userCurrentAgency?.email ?? '_'}
                type='text'
            />
        </HStack>
        <HStack className="gap-3">
            <CmTextView
                className="flex-1 gap-3"
                title={t('lottery.note')}
                value={userCurrentAgency?.description ?? '_'}
                type='text'
            />
        </HStack>
        <VStack className="gap-3">
            <Text
                className="font-medium text-slate-500"
            >
                {t('lottery.legalDocument')}
            </Text>

            <VStack>
                {Array.isArray(fileList) && fileList.length > 0 ? (
                    fileList.map((element, index) => (
                        <Link key={index} href={`${API_URL}${element.url}`}>
                            <LinkText>{element.name}</LinkText>
                        </Link>
                    ))
                ) : null}
            </VStack>
        </VStack>
    </VStack>
}

const Address = ({ userCurrentAgency }: { userCurrentAgency: AgencyDetailRes | undefined }) => {
    return <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3" space="sm">
        <HStack className="justify-between">
            <Text className="text-slate-800 font-semibold text-lg"
            >
                {t('lottery.address')}
            </Text>
        </HStack>
        <Divider />
        <HStack className="gap-3">
            <CmTextView
                className="flex-1 gap-3"
                title={t('lottery.province')}
                value={userCurrentAgency?.provinceCityName ?? '_'}
                type='text'
            />
            <CmTextView
                className="flex-1 gap-3"
                title={t('lottery.province')}
                value={userCurrentAgency?.districtName ?? '_'}
                type='text'
            />

        </HStack>
        <HStack className="gap-3">
            <CmTextView
                className="flex-1 gap-3"
                title={t('lottery.district')}
                value={userCurrentAgency?.wardsName ?? '_'}
                type='text'
            />
            <CmTextView
                className="flex-1 gap-3"
                title={t('lottery.street')}
                value={userCurrentAgency?.street ?? '_'}
                type='text'
            />
        </HStack>
        <HStack className="gap-3">
            <CmTextView
                className="flex-1 gap-3"
                title={t('lottery.address')}
                value={userCurrentAgency?.address ?? '_'}
                type='text'
            />
        </HStack>
    </VStack>
}
const Member = ({ members, handleClosePopup }: { members: AgencyMemberRes[], handleClosePopup: () => void }) => {
    const [isShowActionSheet, setIsShowActionSheet] = useState(false);
    const [isMemberEditing, setIsMemberEditing] = useState('');
    const handleClose = () => {
        handleClosePopup();
        setIsShowActionSheet(false);
        setIsMemberEditing('');
    }
    return (
        members.map((member, index) => (
            <VStack key={index} className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 mx-3" space="sm">
                <HStack
                    className="flex justify-between flex-1 gap-3"
                >
                    <HStack className="font-bold text-lg  flex-1 gap-3 items-center"
                    >
                        <Text className="font-bold">{member.fullName}</Text>
                    </HStack >
                    <HStack className="flex flex-1  justify-end gap-3 items-center">
                        <Pressable onPress={() => { setIsShowActionSheet(true), setIsMemberEditing(member.businessAgencyMemberId) }}>
                            <Icon as={Edit} className="text-blue-500" size='xl' />
                        </Pressable>

                        <Pressable onPress={() => { }}>
                            <Icon as={DeleteIcon} className="text-red-500" size='xl' />
                        </Pressable>
                    </HStack>
                </HStack>
                <Divider />
                <VStack className="justify-between flex gap-3">
                    <HStack className=" font-medium text-lg flex gap-3 items-center">
                        <Icon as={PhoneIcon} className="" />
                        <Text>{member.phone}</Text>
                    </HStack>
                    <HStack className=" font-medium text-lg flex gap-3 items-center">
                        <Icon as={MailIcon} className="" />
                        <Text>{member.email}</Text>
                    </HStack>
                </VStack>
                {
                    isMemberEditing == member.businessAgencyMemberId &&
                    <AgencyCreateEditMemberPopup
                        action={Actions.Edit}
                        agencyId={member.businessAgencyId}
                        isShowActionSheet={isShowActionSheet}
                        userId={member.userId}
                        onClose={handleClose}
                    ></AgencyCreateEditMemberPopup>
                }
            </VStack >

        ))
    );
}
const AgencyChild = ({ childAgencies, navigateToAgencyChildDetail }: { childAgencies: AgencyDetailRes[], navigateToAgencyChildDetail(id: string): void }) => {
    return (
        childAgencies.map((childAgency, index) => (
            <VStack key={index} className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 " space="md"
                onTouchEnd={() => navigateToAgencyChildDetail(childAgency.businessAgencyId)}
            >
                <HStack
                    className="flex justify-between flex-1 gap-3"
                >
                    <HStack className="font-bold text-lg  flex-1 gap-3 items-center"
                    >
                        <Text className="font-bold">{childAgency.name}</Text>
                    </HStack >
                </HStack>
                <Divider />
                <VStack className="justify-between flex gap-3">
                    <HStack className=" font-medium text-lg flex gap-3 items-center">
                        <Icon as={PhoneIcon} className="" />
                        <Text>{childAgency.phoneNumber ?? "_"}</Text>
                    </HStack>
                    <HStack className=" font-medium text-lg flex gap-3 items-center">
                        <Icon as={MailIcon} className="" />
                        <Text>{childAgency.email ?? "_"}</Text>
                    </HStack>
                </VStack>
            </VStack >
        ))
    );
}
export default AgencyInfoScreen;
