import {
    Box,
    Button,
    ButtonText,
    VStack,
    View
} from "@common-ui";
import { t } from "i18next";
import React, { useState } from "react";
import { RouteProp } from "@react-navigation/native";
import WebView from "react-native-webview"
import { RootStackParamList } from "../../../navigation/types";
import { Paths } from "../../../navigation/paths";
import MobileHeader from "../../ui/header/header";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
export const FileView = ({ route }: { route: RouteProp<RootStackParamList, Paths.FileView> }) => {
    const url = route.params.url;
    const downloadFile = async () => {
        try {
            const fileName = url.split('/').pop(); // Lấy tên file từ URL
            const fileUri = FileSystem.documentDirectory + fileName;
            const { uri } = await FileSystem.downloadAsync(url, fileUri);
            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(uri);
            } else {
                alert("Tính năng chia sẻ không khả dụng trên thiết bị này");
            }
        } catch (error) {
            alert("Tải không thành công");
        }
    };
    return (
        <View className="bg-background-0">
            <VStack className="h-full w-full"
                space="xl">
                <Box>
                    <MobileHeader title={route.params.title} />
                </Box>
                <WebView className="w-full p-0 m-0" source={{ uri: `${url}` }} />
                <Button
                    className="m-3  bg-primary"
                    size="md"
                    variant="solid"
                    onPress={downloadFile}
                >
                    <ButtonText>{t('lottery.download')}</ButtonText>
                </Button>
            </VStack>
        </View>
    )
}
