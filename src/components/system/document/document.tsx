import { t } from "i18next";
import React, { useEffect } from "react";
import { Button, ButtonText, Divider, HStack, Icon, Pressable, ScrollView, VStack, Text, ActionsheetContent, Actionsheet, ActionsheetBackdrop, ChevronRightIcon, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Checkbox, CheckboxIcon, CheckboxIndicator, CheckboxLabel, View, ChevronDownIcon, ChevronLeftIcon, ChevronUpIcon, CheckIcon, Box, Avatar, AvatarBadge, AvatarFallbackText, AvatarImage, FlatList, Center } from "../../ui";
import { CameraIcon, FileArchive, ImageIcon, LinkIcon } from "lucide-react-native";
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { useDocument } from "../../../hooks/domain/document/use-document";
import { ActivityIndicator, RefreshControl } from "react-native";
import Refresh from "../../ui/error/error";
import { format } from "date-fns";

interface CustomCmProcessProps {
    pageId: string,
    pageKey: string
}
const CmDocument: React.FC<CustomCmProcessProps> = ({
    pageId, pageKey }) => {
    const { useGetAllFileQuery } = useDocument();
    const { data: files, refetch, isLoading, isError, isSuccess } = useGetAllFileQuery(pageId, pageKey);
    const [showActionSheet, setShowActionSheet] = React.useState(false)


    const [isRefreshing, setIsRefreshing] = React.useState(false);

    useEffect(() => {
        if (pageId && pageKey) {
            refetch();
        }
        if (isSuccess) {
            console.log(files);

        }
    }, [pageId, pageKey]);
    const handleOpenImagePicker = () => {
        console.log('kkk');

        launchImageLibrary(
            {
                mediaType: "photo",
                selectionLimit: 1, // Chọn 1 ảnh (bạn có thể chỉnh sửa)
            },
            (response) => {
                if (response.didCancel) {
                    console.log("User cancelled image picker");
                } else if (response.errorCode) {
                    console.error("ImagePicker Error: ", response.errorMessage);
                } else {
                    console.log("Selected image: ", response.assets);
                }
            }
        );
    };
    const onRefresh = React.useCallback(() => {
        setIsRefreshing(true);
        setTimeout(async () => {
            setIsRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    return (
        <VStack className="h-full w-full bg-background-0">

            <VStack className="border border-border-300 rounded-lg p-4  gap-5 m-3" space="sm">
                <HStack className="flex justify-between items-center">
                    <Text
                        className="text-typography-900 font-bold flex-shrink"
                    >
                        {t('lottery.document')}
                    </Text>
                    {/* <HStack className="gap-2">
                        <Button
                            size="md"
                            variant="solid"
                            onPress={() => setShowActionSheet(true)}
                        >
                            <ButtonText>{t('lottery.add')}</ButtonText>
                        </Button>
                    </HStack> */}
                </HStack>
                <Divider />
                {
                    isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                        <FlatList
                            data={files}
                            keyExtractor={(item, index) => item.fileId || index.toString()}
                            renderItem={({ item }) => (
                                <VStack className="border border-border-300 rounded-lg px-4 py-4 justify-between">
                                    <HStack className="items-center gap-3 flex-wrap">
                                        <Center className="bg-slate-100 h-[50px] w-[50px] border-border-100 rounded-md">
                                            {item.fileType === "image/png" ? (
                                                <Icon as={ImageIcon} className="text-slate-500" size="xl" />
                                            ) : item.fileType === "link" ? (
                                                <Icon as={LinkIcon} className="text-slate-500" size="xl" />
                                            ) : (
                                                <Icon as={FileArchive} className="text-slate-500" size="xl" />
                                            )}
                                        </Center>
                                        <VStack className="flex-wrap items-start gap-2 flex-1">
                                            <Text className="text-md font-medium text-typography-900" numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" >
                                                {item.fileName}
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
                                        </VStack>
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
                }

            </VStack>
            <Actionsheet isOpen={showActionSheet} onClose={() => setShowActionSheet(false)}>
                <ActionsheetBackdrop />
                <ActionsheetContent className=" ios:pb-20 android:pb-10" style={{ maxHeight: '90%', borderRadius: 12 }}>
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <Box className="w-full">
                        <HStack
                            className="py-2 px-4 border-b border-border-100 bg-background-0 items-center justify-between"
                            space="md"
                        >
                            <Pressable
                                onPress={() => setShowActionSheet(false)}
                                className="p-2"
                            >
                                <Icon as={ChevronLeftIcon} className="text-slate-900" />
                            </Pressable>
                            <Text className="text-slate-900 font-bold text-lg">
                                {t('lottery.winningPrize')}
                            </Text>
                            {/* Empty Box to balance spacing for justify-between */}
                            <Box className="p-2" />
                        </HStack>
                    </Box>
                    <ScrollView className="w-full" scrollEnabled={true}>
                        <Text>ssss</Text>
                        <Text>ssss</Text>
                        <Text>ssss</Text>
                        <Text>ssss</Text>
                        <Text>ssss</Text>
                        <Text>ssss</Text>
                        <Text>ssss</Text>
                        <Text>ssss</Text>
                        <Text>ssss</Text>
                    </ScrollView>

                    <HStack
                        className="justify-end gap-5"
                    >

                        <Pressable onPress={handleOpenImagePicker}>
                            <Box className="bg-slate-100 p-3">
                                <Icon as={CameraIcon} className="text-slate-500" />
                            </Box>
                        </Pressable>
                        <Box
                            className="bg-slate-100 p-3"
                        >
                            <Icon as={LinkIcon} className="text-slate-500" />

                        </Box><Box
                            className="bg-slate-100 p-3"
                        >
                            <Icon as={ChevronDownIcon} className="text-slate-500" />

                        </Box><Box
                            className="bg-slate-100 p-3"
                        >
                            <Icon as={ChevronDownIcon} className="text-slate-500" />

                        </Box>
                    </HStack>
                    <HStack className="justify-between">
                        <Button
                            className="mx-3 mt-4"
                            size="md"
                            variant="solid"
                            onPress={handleOpenImagePicker}
                        >
                            <ButtonText>{t('lottery.choose')}</ButtonText>
                        </Button>
                        <Button
                            className=" mx-3 mt-4"
                            size="md"
                            variant="solid"
                        >
                            <ButtonText>{t('lottery.choose')}</ButtonText>
                        </Button>
                    </HStack>

                </ActionsheetContent>
            </Actionsheet>

        </VStack>


    );
}
export { CmDocument };
