import React, { useCallback, useEffect, useState } from "react";
import {
    Text,
    VStack,
    RefreshControl,
    View,
    FlatList,
    HStack,
    Image,
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    Pressable,
    SettingsIcon,
    Icon,
    Checkbox,
    CheckboxIcon,
    CheckboxIndicator,
    CheckIcon
} from "../../components/ui";

import { RotatingLogoLoading } from "../../components/ui/rotating-logo-loading/rotating-logo-loading";
import Refresh from "../../components/ui/error/error";
import { t } from "i18next";
import MobileHeader from "../../components/ui/header/header";
import { useNotification } from "../../hooks/domain/notification/use-notification";
import { API_URL } from "../../services/instance";
import moment from "moment";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "expo-router";
import { Paths } from "../../navigation/paths";
import CommonActionSheet from "../../components/ui/common-action-sheet/common-action-sheet";
import { useNotificationSetting } from "../../hooks/domain/notification-setting/use-notification-setting";
import { useUser } from "../../hooks";
import { NotificationUserSettingReq, NotificationUserSettingRes } from "../../hooks/domain/notification-setting/types";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";

const NotificationScreen = () => {
    const [userId, setUserId] = useState(null);
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes, isSuccess: isCurrentUserSuccess, isLoading: isCurrentUserLoading, isError: isCurrentUserError, refetch: getUser } = useGetCurrentUserQuery();
    const { useGetAllNotificationQuery } = useNotification();
    const { data: notificationRes, isLoading, isError, refetch } = useGetAllNotificationQuery();
    const { useGetNotificationSetting, useUpdateNotificationSetting } = useNotificationSetting();
    const { data: notificationSettingRes, isLoading: isNotificationLoading, isError: isNotificationError, refetch: getNotificationSetting } = useGetNotificationSetting(userId);
    const { mutateAsync: updateNotificationSetting } = useUpdateNotificationSetting();
    const [refreshing, setRefreshing] = useState(false);
    const [showSetting, setShowSetting] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [notificationSetting, setNotificationSetting] = useState<NotificationUserSettingRes | undefined>(notificationSettingRes);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
            await getUser();
        }, 2000);
    }, []);
    useEffect(() => {
        if (isCurrentUserSuccess) {
            setUserId(userRes.user.id);
        }
    }, [isCurrentUserSuccess])
    useEffect(() => {
        setNotificationSetting(notificationSettingRes);
    }, [notificationSettingRes]);
    const navigatorToScreen = (url: string) => {
        if (typeof url !== 'string') return;
        if (url.includes("return-ticket-counting-screen")) {
            let codeNumber = '';
            let tabIndex = 0;
            const hash = url.split('#')[1]; // "reject?codeNumber=41262"
            if (hash) {
                const [tab, query] = hash.split('?'); // ["reject", "codeNumber=41262"]
                if (tab === 'reject') tabIndex = 1;
                else if (tab === 'completed') tabIndex = 2;
                else tabIndex = 0;

                if (query) {
                    const params = new URLSearchParams(query);
                    codeNumber = params.get('codeNumber') || '';
                }
            }

            navigation.navigate(Paths.ReturnTicketCountingScreen, { codeNumber, tabIndex });
            return;
        }
        if (url.includes("return-ticket-counting-screen-accounting-report")) {
            navigation.navigate(Paths.ReturnTicketCountingScreenAccounting);
            return;
        }
        if (url.includes("detailed-report-tallying-returned-tickets")) {
            navigation.navigate(Paths.DetailedReportTallyingReturnedTickets);
            return;
        }
        return;
    };
    const handleCloseShowSetting = () => {
        setShowSetting(false);
        setIsDialogOpen(false);
    }
    const handleOpenShowSetting = () => {
        setShowSetting(true);
        setIsDialogOpen(false);
    }

    const handleUpdateSetting = async () => {
        if (!userId) return;
        try {
            const reqBody = convertResToReq(notificationSetting);
            console.log(reqBody, userId);
            await updateNotificationSetting({ userId: userId, req: reqBody });
            setIsDialogOpen(true)
        } catch (e) {
            setIsDialogOpen(false)
        }
    };
    const convertResToReq = (res?: NotificationUserSettingRes): NotificationUserSettingReq => {
        if (!res) return {};

        return {
            userId: res.userId,
            ticketReturnCompletedCounting: res.ticketReturnCompletedCounting,
            ticketReturnApproved: res.ticketReturnApproved,
            ticketReturnRejected: res.ticketReturnRejected,
            rejectedTicketReturnCompletedCounting: res.rejectedTicketReturnCompletedCounting,
        };
    };

    return (
        <View className="h-full w-full bg-background-0 flex-1">
            <MobileHeader title={t('lottery.notification')} rightComponent={
                <Pressable onPress={handleOpenShowSetting}>
                    <Icon as={SettingsIcon} size='xl' />
                </Pressable>
            } />

            <VStack className=" p-3 h-full gap-4">
                {isLoading || isCurrentUserLoading ? <RotatingLogoLoading /> : isError || isCurrentUserError ? <Refresh onPress={onRefresh} /> :
                    <FlatList
                        data={notificationRes}
                        keyExtractor={(item) => item.notificationId}
                        renderItem={({ item }) => (
                            <Pressable onPress={() => navigatorToScreen(item.appLink)}>
                                <HStack className="items-center py-3 border-b border-border-200 space-x-3">
                                    <Avatar size="sm" >
                                        <AvatarFallbackText>{item.sendUserName}</AvatarFallbackText>
                                        <AvatarImage
                                            source={{
                                                uri: API_URL! + item?.image,
                                            }}
                                        />
                                    </Avatar>
                                    <VStack className="flex-1 px-2">
                                        <Text className="text-primary-800 font-medium" numberOfLines={2}>
                                            {item.title}
                                        </Text>
                                        <Text className="text-gray-500 text-md">{item.remark}</Text>
                                        <Text className="text-gray-400 text-md">{moment(item.createDate).format('DD/MM/YYYY HH:mm')}</Text>
                                    </VStack>
                                    {!item.isSeen && (
                                        <View className="w-2 h-2 bg-blue-500 rounded-full" />
                                    )}
                                </HStack>
                            </Pressable>

                        )}
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                        }
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 100 }}
                        ListEmptyComponent={
                            <View className="flex-1 justify-center items-center py-10">
                                <Text className="text-gray-500">{t('lottery.noData')}</Text>
                            </View>
                        }
                    />

                }
            </VStack>
            <CommonActionSheet title={t('lottery.notificationConfig')} titleBottom={t('lottery.save')} isOpen={showSetting} onClose={handleCloseShowSetting} onConfirm={() => handleUpdateSetting()}>
                {isNotificationLoading ? <RotatingLogoLoading /> : isNotificationError ? <Refresh onPress={getNotificationSetting} /> : <VStack className="w-full gap-2 my-3">
                    <Text className="text-typography-800 font-bold">
                        {t('lottery.countAndConfirmReturnedTickets')}
                    </Text>
                    <Text className="text-slate-500">
                        {t('lottery.setupNotificationReturnedTickets')}
                    </Text>
                    <HStack className="flex-1 justify-between">
                        <Text className="flex-2 text-typography-800 font-bold">
                            {t('lottery.case')}
                        </Text>
                        <HStack className="flex-1 justify-between">
                            <Text className="text-typography-800 font-bold">
                                {t('lottery.email')}
                            </Text>
                            <Text className="text-typography-800 font-bold">
                                {t('lottery.app')}
                            </Text>
                        </HStack>
                    </HStack>
                    <HStack className="flex-1 justify-between">
                        <Text className="flex-2 text-slate-500">
                            {t('lottery.returnedTicketCountCompleted')}
                        </Text>
                        <HStack className="flex-1 justify-between px-3">
                            <Checkbox className="text-primary"
                                size="md"
                                isChecked={notificationSetting?.ticketReturnCompletedCounting?.email ?? false}
                                onChange={(checked: boolean) => {
                                    setNotificationSetting((prev) => ({
                                        ...prev,
                                        ticketReturnCompletedCounting: {
                                            ...prev?.ticketReturnCompletedCounting,
                                            email: checked,
                                        },
                                    }));
                                }}
                                value=""
                            >
                                <CheckboxIndicator>
                                    <CheckboxIcon as={CheckIcon} />
                                </CheckboxIndicator>
                            </Checkbox>

                            <Checkbox
                                size="md"
                                isChecked={notificationSetting?.ticketReturnCompletedCounting?.inApp ?? false}
                                onChange={(checked: boolean) => {
                                    setNotificationSetting((prev) => ({
                                        ...prev,
                                        ticketReturnCompletedCounting: {
                                            ...prev?.ticketReturnCompletedCounting,
                                            inApp: checked,
                                        },
                                    }));
                                }}
                                value=""
                            >
                                <CheckboxIndicator>
                                    <CheckboxIcon as={CheckIcon} />
                                </CheckboxIndicator>
                            </Checkbox>
                        </HStack>
                    </HStack>
                    <HStack className="flex-1 justify-between">
                        <Text className="flex-2 text-slate-500">
                            {t('lottery.returnedTicketConfirmed')}
                        </Text>
                        <HStack className="flex-1 justify-between px-3">
                            <Checkbox
                                size="md"
                                isInvalid={false}
                                isDisabled={false}
                                isChecked={notificationSetting?.ticketReturnApproved?.email ?? false}
                                value=""
                                onChange={(e: boolean) => {
                                    setNotificationSetting((prev) => ({
                                        ...prev,
                                        ticketReturnApproved: {
                                            ...prev?.ticketReturnApproved,
                                            email: e,
                                        },
                                    }));
                                }}
                            >
                                <CheckboxIndicator>
                                    <CheckboxIcon as={CheckIcon} />
                                </CheckboxIndicator>
                            </Checkbox>
                            <Checkbox
                                size="md"
                                isInvalid={false}
                                isDisabled={false}
                                isChecked={notificationSetting?.ticketReturnApproved?.inApp ?? false}
                                value=""
                                onChange={(e: boolean) => {
                                    setNotificationSetting((prev) => ({
                                        ...prev,
                                        ticketReturnApproved: {
                                            ...prev?.ticketReturnApproved,
                                            inApp: e,
                                        },
                                    }));
                                }}
                            >
                                <CheckboxIndicator>
                                    <CheckboxIcon as={CheckIcon} />
                                </CheckboxIndicator>
                            </Checkbox>
                        </HStack>

                    </HStack>
                    <HStack className="flex-1 justify-between">
                        <Text className="flex-2 text-slate-500">
                            {t('lottery.returnedTicketRejected')}
                        </Text>
                        <HStack className="flex-1 justify-between px-3">
                            <Checkbox
                                size="md"
                                isInvalid={false}
                                isDisabled={false}
                                isChecked={notificationSetting?.ticketReturnRejected?.email ?? false}
                                value=""
                                onChange={(e: boolean) => {
                                    setNotificationSetting((prev) => ({
                                        ...prev,
                                        ticketReturnRejected: {
                                            ...prev?.ticketReturnRejected,
                                            email: e,
                                        },
                                    }));
                                }}
                            >
                                <CheckboxIndicator>
                                    <CheckboxIcon as={CheckIcon} />
                                </CheckboxIndicator>
                            </Checkbox>

                            <Checkbox
                                size="md"
                                isInvalid={false}
                                isDisabled={false}
                                isChecked={notificationSetting?.ticketReturnRejected?.inApp ?? false}
                                value=""
                                onChange={(e: boolean) => {
                                    setNotificationSetting((prev) => ({
                                        ...prev,
                                        ticketReturnRejected: {
                                            ...prev?.ticketReturnRejected,
                                            inApp: e,
                                        },
                                    }));
                                }}
                            >
                                <CheckboxIndicator>
                                    <CheckboxIcon as={CheckIcon} />
                                </CheckboxIndicator>
                            </Checkbox>
                        </HStack>

                    </HStack>
                    <HStack className="flex-1 justify-between">
                        <Text className="flex-2 text-slate-500">
                            {t('lottery.returnedTicketRecountCompleted')}
                        </Text>
                        <HStack className="flex-1 justify-between px-3">
                            <Checkbox
                                size="md"
                                isInvalid={false}
                                isDisabled={false}
                                isChecked={notificationSetting?.rejectedTicketReturnCompletedCounting?.email ?? false}
                                value=""
                                onChange={(e: boolean) => {
                                    setNotificationSetting((prev) => ({
                                        ...prev,
                                        rejectedTicketReturnCompletedCounting: {
                                            ...prev?.rejectedTicketReturnCompletedCounting,
                                            email: e,
                                        },
                                    }));
                                }}
                            >
                                <CheckboxIndicator>
                                    <CheckboxIcon as={CheckIcon} />
                                </CheckboxIndicator>
                            </Checkbox>

                            <Checkbox
                                size="md"
                                isInvalid={false}
                                isDisabled={false}
                                isChecked={notificationSetting?.rejectedTicketReturnCompletedCounting?.inApp ?? false}
                                value=""
                                onChange={(e: boolean) => {
                                    setNotificationSetting((prev) => ({
                                        ...prev,
                                        rejectedTicketReturnCompletedCounting: {
                                            ...prev?.rejectedTicketReturnCompletedCounting,
                                            inApp: e,
                                        },
                                    }));
                                }}
                            >
                                <CheckboxIndicator>
                                    <CheckboxIcon as={CheckIcon} />
                                </CheckboxIndicator>
                            </Checkbox>
                        </HStack>

                    </HStack>
                </VStack>}
            </CommonActionSheet>
            <CustomAlertDialog
                isOpen={isDialogOpen}
                onClose={handleCloseShowSetting}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
                cancelText={t('lottery.close')}
                onCancel={() => handleCloseShowSetting}
            />
        </View>
    )
}
export default NotificationScreen;
