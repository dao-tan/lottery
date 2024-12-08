import { t } from "i18next";
import React, { useEffect } from "react";
import { Button, ButtonText, Divider, HStack, Icon, Pressable, ScrollView, VStack, Text, ActionsheetContent, Actionsheet, ActionsheetBackdrop, ChevronRightIcon, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Checkbox, CheckboxIcon, CheckboxIndicator, CheckboxLabel, View, ChevronDownIcon, ChevronLeftIcon, ChevronUpIcon, CheckIcon, Box, Avatar, AvatarBadge, AvatarFallbackText, AvatarImage } from "../../ui";
import { CameraIcon, LinkIcon } from "lucide-react-native";
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { useActivity } from "../../../hooks/domain/activity/use-activity";
import Refresh from "../../ui/error/error";
import { ActivityIndicator, FlatList, RefreshControl } from "react-native";
import { format } from "date-fns";

interface CustomCmActivityProps {
    pageId: string,
    pageKey: string,
}
const CmActivity: React.FC<CustomCmActivityProps> = ({
    pageId, pageKey }) => {
    const { useActivityByIdQuery } = useActivity();
    const { data: activities, refetch, isLoading, isError, isSuccess } = useActivityByIdQuery(pageId, pageKey);
    const [isRefreshing, setIsRefreshing] = React.useState(false);
    useEffect(() => {
        if (pageId && pageKey) {
            refetch();
        }
        if (isSuccess) {
            console.log(activities);

        }
    }, [pageId, pageKey]);
    const onRefresh = React.useCallback(() => {
        setIsRefreshing(true);
        setTimeout(async () => {
            setIsRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    return (
        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
            <FlatList
                data={activities}
                keyExtractor={(item, index) => item.activityId || index.toString()}
                renderItem={({ item }) => (
                    <VStack className="px-3 py-2">
                        <HStack className="items-center gap-3 flex-wrap">
                            {/* Avatar */}
                            <Avatar size="sm">
                                <AvatarFallbackText>Jane Doe</AvatarFallbackText>
                                <AvatarImage
                                    source={{
                                        uri: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=687&q=80",
                                    }}
                                />
                                <AvatarBadge />
                            </Avatar>

                            {/* Name, Content, and Date */}
                            <HStack className="flex-wrap items-center gap-2 flex-1">
                                <Text className="text-md font-medium text-typography-900">
                                    {item.createdUserName}
                                </Text>
                                <Text className="text-md text-typography-700">
                                    {item.content}
                                </Text>
                                <Text className="text-md text-gray-500">
                                    {item?.createDate
                                        ? format(
                                            new Date(
                                                item.createDate
                                                    .replace(" ", "T")
                                                    .replace("+07", "+07:00")
                                            ),
                                            "dd/MM/yyyy HH:mm"
                                        )
                                        : null}
                                </Text>
                            </HStack>
                        </HStack>
                    </VStack>
                )}
                ItemSeparatorComponent={() => <Box className="h-4" />} // Adds spacing between items
                contentContainerStyle={{ paddingVertical: 10 }} // Adds padding to the list
                refreshControl={
                    <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
                }
            />

        )

    );
}
export { CmActivity };
