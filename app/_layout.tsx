import FontAwesome from "@expo/vector-icons/FontAwesome";
import {
    DarkTheme,
    DefaultTheme,
    NavigationContainer,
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
import Routes from "../src/navigation/Application";
import ApplicationNavigator from "../src/navigation/Application";
import { SignIn } from "../src/screens/auth/signin/sign-in";
import HomeStayPage from "../src/screens/home/HomestayPage";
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
                        <NavigationContainer
                        >
                            <Stack.Navigator screenOptions={{ headerShown: false }}>
                                <Stack.Screen component={SignIn} name={Paths.SignIn} />
                                <Stack.Screen component={HomeStayPage} name={Paths.Home} />
                            </Stack.Navigator>
                        </NavigationContainer>
                    </SafeAreaView>
                </GluestackUIProvider>
            </ThemeContext.Provider>
        </QueryClientProvider>
    );
}