import { t } from "i18next";
import React from "react";
import { HStack, VStack, Text, Box, Avatar, AvatarFallbackText, AvatarImage } from "../../ui";
import { useActivity } from "../../../hooks/domain/activity/use-activity";
import Refresh from "../../ui/error/error";
import { ActivityIndicator, FlatList, RefreshControl } from "react-native";
import { API_URL } from "../../../services/instance";
import moment from "moment";

interface CustomCmActivityProps {
    pageId: string;
    pageKey: string;
}

const CmActivity: React.FC<CustomCmActivityProps> = ({ pageId, pageKey }) => {
    const { useActivityByIdQuery } = useActivity();
    const { data: activities, refetch, isLoading, isError } = useActivityByIdQuery(pageId, pageKey);
    const [isRefreshing, setIsRefreshing] = React.useState(false);

    const onRefresh = React.useCallback(() => {
        setIsRefreshing(true);
        setTimeout(async () => {
            await refetch();
            setIsRefreshing(false);
        }, 2000);
    }, [refetch]);

    if (isLoading) {
        return <ActivityIndicator className="items-center" size="small" />;
    }

    if (isError) {
        return <Refresh onPress={refetch} />;
    }

    return (
        <FlatList
            data={activities ?? []}
            keyExtractor={(item, index) => item.activityId || index.toString()}
            renderItem={({ item }) => (
                <VStack className="px-3 py-2">
                    <HStack className="items-center gap-3 flex-wrap">
                        {/* Avatar */}
                        <Avatar size="sm">
                            <AvatarFallbackText>{item.createdUserName}</AvatarFallbackText>
                            {item.createdUserImage ? (
                                <AvatarImage
                                    source={{
                                        uri: `${API_URL ?? ''}${item.createdUserImage}`,
                                    }}
                                />
                            ) : null}
                        </Avatar>

                        {/* Name, Content, and Date */}
                        <HStack className="flex-wrap items-center gap-2 flex-1">
                            <Text className="text-md font-medium text-typography-900">
                                {item.createdUserName}
                            </Text>
                            <Text className="text-md text-typography-700">
                                {t(item.content || '')}
                            </Text>
                            <Text className="text-md text-gray-500">
                                {item.createDate ? moment(item.createDate).format('DD/MM/YYYY HH:mm') : '_'}
                            </Text>
                        </HStack>
                    </HStack>
                </VStack>
            )}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <Box className="h-4" />}
            contentContainerStyle={{ paddingVertical: 10 }}
            refreshControl={
                <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
            }
        />
    );
};

export { CmActivity };