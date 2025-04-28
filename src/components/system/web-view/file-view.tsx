import {
    Box,
    Button,
    ButtonText,
    VStack,
    View,
    Text
} from "@common-ui";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { RouteProp } from "@react-navigation/native";
import WebView from "react-native-webview"
import { RootStackParamList } from "../../../navigation/types";
import { Paths } from "../../../navigation/paths";
import MobileHeader from "../../ui/header/header";
// import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { ActivityIndicator, Linking, Platform } from "react-native";
import { getItem } from "../../../common/local_storage";
export const FileView = ({ route }: { route: RouteProp<RootStackParamList, Paths.FileView> }) => {
    const url = route.params.url;
    const [isDownloading, setIsDownloading] = useState<boolean>(false);
    const [isLoading, setLoading] = useState(false);
    const downloadFile = async () => {
        try {
            setIsDownloading(true);
            // const fileName = url.split('/').pop(); // Lấy tên file từ URL
            // const fileUri = FileSystem.documentDirectory + fileName;
            // const { uri } = await FileSystem.downloadAsync(url, fileUri);
            // if (await Sharing.isAvailableAsync()) {
            //     await Sharing.shareAsync(uri);
            // } else {
            alert("Tính năng chia sẻ không khả dụng trên thiết bị này");
            // }
            setIsDownloading(false);
        } catch (error) {
            alert("Tải không thành công");
            setIsDownloading(false);
        }
    };
    const handleClick = (url: string) => {
        Linking.canOpenURL(url).then(supported => {
            if (supported) {
                Linking.openURL(url);
            } else {
                console.log("Don't know how to open URI: " + url);
            }
        });
    };
    useEffect(() => {
        if (url && !Platform.OS) handleClick(url);
    }, [url])
    return (
        <View className="bg-background-0">
            <VStack className="h-full w-full"
                space="xl">
                <MobileHeader title={route.params.title} />
                {!Platform.OS ? <Text className="text-blue-500" onPress={() => handleClick(url)}>{t('lottery.openFile')}
                </Text> : <WebView on className="w-full p-0 m-0" source={{ uri: `${url}` }} onLoadProgress={({ nativeEvent }) => {
                    if (nativeEvent.progress != 1 && isLoading == false) {
                        setLoading(true)
                    } else if (nativeEvent.progress == 1) {
                        setLoading(false)
                    }
                }} />}
                {isLoading && (
                    <View style={{ flex: 10, backgroundColor: 'white' }}>
                        <ActivityIndicator
                            size="large"
                        />
                    </View>
                )}
                <Button
                    className="m-3  bg-primary"
                    size="md"
                    variant="solid"
                    onPress={downloadFile}
                    disabled={isDownloading}
                >
                    {!isDownloading ? <ButtonText>{t('lottery.download')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                </Button>
            </VStack>
        </View>
    )
}

