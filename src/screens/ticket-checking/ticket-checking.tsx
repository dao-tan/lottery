import {
    Box,
    VStack,
    View
} from "@common-ui";
import { t } from "i18next";
import React from "react";
import MobileHeader from "../../components/ui/header/header";
import { RouteProp } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";
import {  RootStackParamList } from "../../navigation/types";
import WebView from "react-native-webview"

export const TicketChecking = ({ route }: { route: RouteProp<RootStackParamList, Paths.TicketChecking> })=>{
    const id = route.params.id;
    return (
    <View className="bg-background-0">
        <VStack className="h-full w-full"
          space="xl">
          <Box> 
              <MobileHeader title={t('lottery.checkTicket')}  />
          </Box>
          <WebView className="p-0 m-0" source={{ uri: `https://kqxs.xosobinhphuoc.vn/kq/${id}` }} />
        </VStack>
    </View>
    )
}
