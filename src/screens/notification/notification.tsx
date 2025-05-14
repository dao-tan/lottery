import React, { useCallback, useState } from "react";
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
    Pressable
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
import { Pre } from "@expo/html-elements";

const NotificationScreen = () => {
    const { useGetAllNotificationQuery } = useNotification();
    const { data: notificationRes, isLoading, isError, refetch } = useGetAllNotificationQuery();
    const [refreshing, setRefreshing] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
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

        if (url.includes("ticket-reward-orders")) {
            navigation.navigate(Paths.TicketRewardOrderScreen);
            return;
        }

        return;
    };

    return (
        <View className="h-full w-full bg-background-0 flex-1">
            <MobileHeader title={t('lottery.notification')} />

            <VStack className=" p-3 h-full gap-4">
                {isLoading ? <RotatingLogoLoading /> : isError ? <Refresh onPress={onRefresh} /> :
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
        </View>
    )
}
export default NotificationScreen;
