import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { Button, ButtonText, Divider, HStack, Icon, Image, Pressable, ScrollView, VStack, Text, ActionsheetContent, Actionsheet, ActionsheetBackdrop, ChevronRightIcon, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Checkbox, CheckboxIcon, CheckboxIndicator, CheckboxLabel, View, ChevronDownIcon, ChevronLeftIcon, ChevronUpIcon, CheckIcon, Box, Avatar, AvatarBadge, AvatarFallbackText, AvatarImage, FlatList, Center, Textarea, TextareaInput } from "../../ui";
import { CameraIcon, FileArchive, FileIcon, ImageIcon, LinkIcon, TrashIcon } from "lucide-react-native";
import { useDocument } from "../../../hooks/domain/document/use-document";
import { ActivityIndicator, KeyboardAvoidingView, RefreshControl } from "react-native";
import Refresh from "../../ui/error/error";
import * as ImagePicker from 'expo-image-picker';
import { useUploadFile } from "@/src/hooks/domain/upload/use-upload";
import CmInput from "../../ui/cm-input/cm-input";
//import { compressImage } from "./compress-file";
import { API_URL } from "../../../services/instance";
import { DocumentReq, FileReq } from "../../../hooks/domain/document/types";
import uuid from 'react-native-uuid';
import moment from "moment";
import { Paths } from "../../../navigation/paths";
import { RootStackParamList } from "../../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "expo-router";
// import { compressImage } from "./compress-file";
// import * as DocumentPicker from 'expo-document-picker';
// import * as ImageManipulator from 'expo-image-manipulator';
import CustomAlertDialog from "../../ui/custom_dialog/custom_dialog";
import { Platform } from "react-native";
interface CustomCmProcessProps {
    pageId: string,
    pageKey: string
}
const CmDocument: React.FC<CustomCmProcessProps> = ({
    pageId, pageKey }) => {
    const { useGetAllFileQuery, useCreatePageFileMutation, useDeletePageFileMutation, useAddLinkMutation } = useDocument();
    const { mutateAsync, isSuccess: isAddFileSuccess } = useCreatePageFileMutation();
    const { mutateAsync: deleteFile } = useDeletePageFileMutation();
    const { mutateAsync: addLink } = useAddLinkMutation();

    const { data: files, refetch, isLoading, isError, isSuccess } = useGetAllFileQuery(pageId, pageKey);
    const [showActionSheet, setShowActionSheet] = React.useState(false)
    const [showAddLink, setShowAddLink] = React.useState(false)

    const [isRefreshing, setIsRefreshing] = React.useState(false);
    const { useUploadFileCreateMutation } = useUploadFile();
    const { mutateAsync: uploadDocument, isSuccess: isUpdateSuccess, isPending } = useUploadFileCreateMutation();
    // const [image, setImage] = useState<String[]>([]);
    const [fileReq, setFileReq] = useState<FileReq[]>([]);
    const [newFileReq, setNewFileReq] = useState<FileReq[]>([]);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const handleClose = () => {
        setIsDialogOpen(false);
    }
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const requestCameraPermissions = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            alert('Camera permissions are required to use this feature.');
            return false;
        }
        return true;
    };
    const pickImage = async () => {
        const hasPermission = await requestCameraPermissions();
        if (!hasPermission) return;
        let result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images', 'videos'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
            base64: false,

        });
        if (!result.canceled) {
            // const manipResult = await ImageManipulator.manipulateAsync(
            //     result.assets[0].uri,
            //     [],
            //     { compress: 0.0, format: ImageManipulator.SaveFormat.PNG }
            // )
            // const file = {
            //     uri: manipResult.uri, // URI từ file nén
            //     name: result.assets[0].fileName ?? uuid.v4(), // Tên file
            //     type: 'image/jpeg', // MIME type
            // };
            // const originalUri = result.assets[0];
            // var res = await uploadDocument({ body: file });
            // let item = {
            //     fileName: file.name,
            //     fileSize: originalUri.fileSize,
            //     fileTypeId: 'image/png',
            //     remark: '',
            //     pageFileId: uuid.v4(),
            //     filePath: res,
            //     pageId: pageId,
            //     pageKey: pageKey,
            // };
            // setNewFileReq([item, ...newFileReq])
            // setFileReq([item, ...fileReq])
        }
    };
    const ImageLibrary = async () => {
        const hasPermission = await requestCameraPermissions();
        if (!hasPermission) return;
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images', 'videos'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.1,
            base64: false,
        });
        if (!result.canceled && result.assets.length > 0) {
            // const manipResult = await ImageManipulator.manipulateAsync(
            //     result.assets[0].uri,
            //     [],
            //     { compress: 0.0, format: ImageManipulator.SaveFormat.PNG }
            // )
            // console.log(result.assets[0]);

            // const file = {
            //     uri: manipResult.uri, // URI từ file nén
            //     name: result.assets[0].fileName ?? uuid.v4(), // Tên file
            //     type: 'image/jpeg', // MIME type
            // };
            // const originalUri = result.assets[0];
            // var res = await uploadDocument({ body: file });
            // let item = {
            //     fileName: file.name,
            //     fileSize: originalUri.fileSize,
            //     fileTypeId: 'image/png',
            //     remark: '',
            //     pageFileId: uuid.v4(),
            //     filePath: res,
            //     pageId: pageId,
            //     pageKey: pageKey,
            // };
            // console.log(res);

            // setNewFileReq([item, ...newFileReq])
            // setFileReq([item, ...fileReq])
        }
    };
    const pickFile = () => {
        // DocumentPicker.getDocumentAsync({ type: '*/*' }).then(async (res) => {
        //     if (res.assets) {
        //         let filePicked = res.assets[0]
        //         if (filePicked.size && filePicked.size <= 20 * 1024 * 1024) { // Check if file size is less than or equal to 20MB
        //             const file = {
        //                 uri: filePicked.uri, // URI từ file nén
        //                 name: filePicked.name || '', // Tên file
        //                 type: filePicked.mimeType || 'application/octet-stream', // MIME type
        //             };
        //             var data = await uploadDocument({ body: file })
        //             let item = {
        //                 fileName: file.name,
        //                 fileSize: filePicked.size,
        //                 fileTypeId: 'image/jpg',
        //                 remark: '',
        //                 pageFileId: uuid.v4(),
        //                 filePath: data,
        //                 pageId: pageId,
        //                 pageKey: pageKey,
        //             };
        //             // setImage([data, ...image]);
        //             setNewFileReq([item, ...newFileReq])
        //             setFileReq([item, ...fileReq]);
        //         } else {
        //             alert(t('lottery.fileSizeIsTooLarge'));
        //         }
        //     }
        // });
    }


    const onRefresh = React.useCallback(() => {
        setIsRefreshing(true);
        setTimeout(async () => {
            setIsRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    const onSubmit = async () => {
        await mutateAsync({ pageId, pageKey, fileReq })
        setShowAddLink(false);
        setShowActionSheet(false);
        setNewFileReq([]);
    }
    const navigateToFile = async (url: string) => {
        navigation.navigate(Paths.FileView, {
            url: url,
            title: ''
        });

    };
    const deleteDocument = (id: string) => {
        deleteFile({ pageId, pageKey, fileId: id });
    }
    const handleAddLink = () => {
        setShowAddLink(false);
        setShowActionSheet(false)
        addLink({ pageId, pageKey, fileReq: newFileReq[0] });
        setNewFileReq([]);
    }
    const handleCloseAddLink = () => {
        setShowAddLink(false);
        setNewFileReq([]);
    }
    return (
        <VStack className="h-full w-full bg-background-0">
            <VStack className="border border-border-300 rounded-lg p-4 gap-5 m-3" space="sm">


                <Box className="w-full max-h-[60vh] ">
                    <HStack className="justify-between pb-5">
                        <Text
                            className="text-typography-900 font-bold flex-shrink"
                        >
                            {t('lottery.document')}
                        </Text>
                        <HStack className="gap-2">
                            <Button
                                size="md"
                                variant="solid"
                                onPress={() => setShowAddLink(true)}
                            >
                                <ButtonText>{t('lottery.addLink')}</ButtonText>
                            </Button>
                            {/* <Button
                                size="md"
                                variant="solid"
                                onPress={() => setShowActionSheet(true)}
                            >
                                <ButtonText>{t('lottery.add')}</ButtonText>
                            </Button> */}

                        </HStack>
                    </HStack>
                    <Divider />
                    {isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (

                        <ScrollView scrollEnabled={true} className="h-full flex ">
                            <View className="flex-1">
                                {files?.map((item, index) => (
                                    <HStack key={index} className="flex items-center gap-3 flex-1" >
                                        <VStack>
                                            <Icon as={TrashIcon} className="text-red-600" size="xl" onPress={() => deleteDocument(item.fileId)} />
                                        </VStack>
                                        <VStack className=" flex flex-row border border-border-300 rounded-lg px-4 py-4 my-2 justify-between w-[75vw]">

                                            <HStack className="items-center gap-3  flex flex-row flex-1">
                                                <Center className="bg-slate-100 h-[40px] w-[40px] border-border-100 rounded-md">
                                                    {item.fileType === "image/png" ? (
                                                        <Icon as={ImageIcon} className="text-slate-500" size="xl" />
                                                    )
                                                        : item.fileType === "link" ? (
                                                            <Icon as={LinkIcon} className="text-slate-500" size="xl" />
                                                        )
                                                            : (
                                                                <Icon as={FileArchive} className="text-slate-500" size="xl" />
                                                            )}
                                                </Center>
                                                <Pressable key={index} onPress={() => {
                                                    if (item.fileType === "link") { navigateToFile(item.filePath) }
                                                    else navigateToFile(API_URL + item.filePath)
                                                }}>
                                                    <VStack className="items-start gap-2 " >
                                                        <Text className="text-md font-medium text-typography-900" numberOfLines={2} // Limit to 2 lines
                                                            ellipsizeMode="tail" >
                                                            {item.fileName}
                                                        </Text>
                                                        <Text className="text-md text-gray-500">
                                                            {item.createDate ? moment(item.createDate).format('DD/MM/YYYY HH:mm') : '_'}
                                                        </Text>
                                                    </VStack>
                                                </Pressable>
                                            </HStack>
                                        </VStack>
                                    </HStack>
                                ))}
                            </View>
                        </ScrollView>
                    )}
                </Box>




            </VStack>
            <Actionsheet isOpen={showActionSheet} onClose={() => setShowActionSheet(false)}>
                <ActionsheetBackdrop />
                <ActionsheetContent className="min-h-[50%] max-h-[50%] ios:pb-20 android:pb-10" style={{ maxHeight: '90%', borderRadius: 12 }}>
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
                                {t('lottery.document')}
                            </Text>
                            <Box className="p-2" />
                        </HStack>
                    </Box>
                    <ScrollView className="w-full" scrollEnabled={true}>
                        {isPending ? <ActivityIndicator className="items-center" size="small" /> : isError ? <Refresh onPress={refetch} /> : (
                            newFileReq?.map((item, index) => (
                                <Pressable key={index} onPress={() => navigateToFile(API_URL + item.filePath)}>
                                    <VStack className="border border-border-300 rounded-lg px-4 py-4 my-2 justify-between">
                                        <HStack className="items-center gap-3 flex-wrap">
                                            <Center className="bg-slate-100 h-[50px] w-[50px] border-border-100 rounded-md">
                                                {item.fileType === "image/png" ? (
                                                    <Icon as={ImageIcon} className="text-slate-500" size="xl" />
                                                )
                                                    : item.fileType === "link" ? (
                                                        <Icon as={LinkIcon} className="text-slate-500" size="xl" />
                                                    )
                                                        : (
                                                            <Icon as={FileArchive} className="text-slate-500" size="xl" />
                                                        )}
                                            </Center>
                                            <VStack className="flex-wrap items-start gap-2 flex-1">
                                                <Text className="text-md font-medium text-typography-900" numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" >
                                                    {item.fileName}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                    </VStack>
                                </Pressable>

                            )))}


                    </ScrollView>

                    <HStack
                        className="justify-end gap-5 pt-5"
                    >

                        <Pressable onPress={pickImage}>
                            <Box className="bg-slate-100 p-3">
                                <Icon as={CameraIcon} className="text-slate-500" />
                            </Box>
                        </Pressable>
                        <Pressable onPress={pickFile}>
                            <Box
                                className="bg-slate-100 p-3"
                            >
                                <Icon as={LinkIcon} className="text-slate-500" />
                            </Box>
                        </Pressable>

                        <Pressable onPress={ImageLibrary}>
                            <Box
                                className="bg-slate-100 p-3"
                            >
                                <Icon as={ImageIcon} className="text-slate-500" />

                            </Box>
                        </Pressable>

                    </HStack>
                    <Button
                        className="m-3 w-full"
                        size="md"
                        variant="solid"
                        onPress={onSubmit}
                        disabled={isLoading}
                    >
                        {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                    </Button>

                </ActionsheetContent>
            </Actionsheet>
            <CustomAlertDialog
                isOpen={isDialogOpen}
                onClose={handleClose}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
            <Actionsheet isOpen={showAddLink} className="" onClose={() => setShowAddLink(false)} >
                <ActionsheetBackdrop />
                <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={{ flex: 1 }}>
                    <ActionsheetContent className=" ios:pb-20 android:pb-10 h-full" style={{ maxHeight: '90%', borderRadius: 12 }}>
                        <ActionsheetDragIndicatorWrapper>
                            <ActionsheetDragIndicator />
                        </ActionsheetDragIndicatorWrapper>

                        <VStack className="w-full">
                            <HStack
                                className="py-2 px-4 border-b border-border-100 bg-background-0 items-center justify-between"
                                space="md"
                            >
                                <Pressable
                                    onPress={() => handleCloseAddLink()}
                                    className="p-2"
                                >
                                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                </Pressable>
                                <Text className="text-slate-900 font-bold text-lg">
                                    {t('lottery.attachLink')}
                                </Text>
                                <Box className="p-2" />
                            </HStack>
                            <CmInput
                                className=""
                                label={t("lottery.linkName")}
                                onInputChange={function (value: string): void {
                                    setNewFileReq([{
                                        fileName: value,
                                        fileSize: 0,
                                        fileType: 'link',
                                        pageId: pageId,
                                        pageKey: pageKey,
                                        filePath: newFileReq[0]?.filePath,
                                    }])
                                }}
                            />
                            <Text className="font-medium text-black">
                                {t('lottery.linkInput')}
                            </Text>
                            <Textarea size="sm">
                                <TextareaInput
                                    onChangeText={(value) => {
                                        setNewFileReq([{
                                            fileName: newFileReq[0]?.fileName,
                                            fileSize: 0,
                                            fileType: 'link',
                                            pageId: pageId,
                                            pageKey: pageKey,
                                            filePath: value,
                                        }])
                                    }}
                                />
                            </Textarea>
                            <Button
                                className="my-3 "
                                size="md"
                                variant="solid"
                                onPress={() => handleAddLink()}
                            >
                                <ButtonText>{t('lottery.save')}</ButtonText>
                            </Button>
                        </VStack>
                    </ActionsheetContent>
                </KeyboardAvoidingView>
            </Actionsheet>
        </VStack>


    );
}
export { CmDocument };
