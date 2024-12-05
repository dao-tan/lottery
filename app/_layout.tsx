import FontAwesome from "@expo/vector-icons/FontAwesome";
import {
    DarkTheme,
    DefaultTheme,
    NavigationContainer,
    NavigationIndependentTree,
    ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { GluestackUIProvider } from "@/src/components/ui/gluestack-ui-provider";
import { useColorScheme } from "@/src/components/useColorScheme";
import "../global.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { Paths } from "../src/navigation/paths";
import { RootStackParamList } from "../src/navigation/types";
import { createStackNavigator } from "@react-navigation/stack";
import { SafeAreaView } from "../src/components/ui/safe-area-view";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SignIn } from "../src/screens/auth/signin/sign-in";
import OtpScreen from "../src/screens/auth/signin/otp-screen";
import BottomTab from "../src/screens/home/bottom-tab";
import ProfileDetailScreen from "../src/screens/home/profile-detail-screen";
import '@/src/translations'
import DetailPrizeStructure from "../src/screens/prize-structure/detail-prize-structure";
import CustomerCreateScreen from "../src/screens/customer/create-customer";
import TicketRewardOrderScreen from "../src/screens/ticket-reward-order/ticket-reward-order";
import { CreateTicketRewardOrderScreen, } from "../src/screens/ticket-reward-order/create-ticket-reward-order";
import DetailTicketRewardOrderScreen from "../src/screens/ticket-reward-order/detail-ticket-reward-order";
export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: false,
        },
        mutations: {
            retry: false,
        },
    },
});
const Stack = createStackNavigator();

let defaultTheme: "dark" | "light" = "light";

type ThemeContextType = {
    colorMode?: "dark" | "light";
    toggleColorMode?: () => void;
};
export const ThemeContext = React.createContext<ThemeContextType>({
    colorMode: "light",
    toggleColorMode: () => { },
});

export default function App() {
    const [colorMode, setColorMode] = React.useState<"dark" | "light">(
        defaultTheme
    );

    const toggleColorMode = async () => {
        setColorMode((prev) => (prev === "light" ? "dark" : "light"));
    };
    const MyTheme = {
        ...DefaultTheme,
        colors: {
            ...DefaultTheme.colors,
            background: '#FFFFFF',
            primary: '#FFFFFF',
        },
    };
    return (
        <QueryClientProvider client={queryClient}>
            <ThemeContext.Provider value={{ colorMode, toggleColorMode }}>
                <GluestackUIProvider mode={colorMode}>
                    <SafeAreaView
                        style={{
                            flex: 1,
                            backgroundColor: colorMode === "light" ? "#FFFFFF" : "#171717",
                        }}
                    >
                        <NavigationIndependentTree>
                            <NavigationContainer theme={MyTheme} i18nIsDynamicList={true}>
                                <Stack.Navigator screenOptions={{ headerShown: false }}>
                                    <Stack.Screen component={SignIn} name={Paths.SignIn} />
                                    <Stack.Screen component={BottomTab} name={Paths.Home} />
                                    <Stack.Screen component={OtpScreen} name={Paths.OtpScreen} />
                                    <Stack.Screen component={ProfileDetailScreen} name={Paths.ProfileDetailScreen} />
                                    <Stack.Screen component={DetailPrizeStructure} name={Paths.DetailPrizeStructure} />
                                    <Stack.Screen component={TicketRewardOrderScreen} name={Paths.TicketRewardOrderScreen} />
                                    <Stack.Screen component={CreateTicketRewardOrderScreen} name={Paths.CreateTicketRewardOrderScreen} />
                                    <Stack.Screen component={CustomerCreateScreen} name={Paths.CustomerCreateScreen} />
                                    <Stack.Screen component={DetailTicketRewardOrderScreen} name={Paths.DetailTicketRewardOrderScreen} />
                                </Stack.Navigator>
                            </NavigationContainer>
                        </NavigationIndependentTree>

                    </SafeAreaView>
                </GluestackUIProvider>
            </ThemeContext.Provider>
        </QueryClientProvider>
    );
}