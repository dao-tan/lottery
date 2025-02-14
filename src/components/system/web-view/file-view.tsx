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
import { ActivityIndicator } from "react-native/Libraries/Components/ActivityIndicator/ActivityIndicator";
export const FileView = ({ route }: { route: RouteProp<RootStackParamList, Paths.FileView> }) => {
    const url = route.params.url;
    const [isDownload, setIsDownload] = useState(false);
    const downloadFile = async () => {
        try {
            setIsDownload(true);
            const fileName = url.split('/').pop(); // Lấy tên file từ URL
            const fileUri = FileSystem.documentDirectory + fileName;
            const { uri } = await FileSystem.downloadAsync(url, fileUri);
            setIsDownload(false);
            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(uri);
            } else {
                alert("Sharing is not available on this device");
            }
        } catch (error) {
            setIsDownload(false);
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
                <WebView className="p-0 m-0" source={{ uri: `${url}` }} />
                <Button
                    className="m-3  bg-primary"
                    size="md"
                    variant="solid"
                    onPress={downloadFile}
                    disabled={isDownload}
                >
                    {!isDownload ? <ButtonText>{t('lottery.download')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                </Button>
            </VStack>
        </View>
    )
}
