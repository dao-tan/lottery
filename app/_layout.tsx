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
import { GluestackUIProvider } from "@/components/ui/gluestack-ui-provider";
import { useColorScheme } from "@/components/useColorScheme";
import "../global.css";
import SignIn from "./auth/signin";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { Paths } from "../src/navigation/paths";
import { RootStackParamList } from "../src/navigation/types";
import { createStackNavigator } from "@react-navigation/stack";
import HomeStayPage from "../screens/home/HomestayPage";
import { SafeAreaView } from "../components/ui/safe-area-view";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Routes from "../src/navigation/Application";
import ApplicationNavigator from "../src/navigation/Application";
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
// type ThemeContextType = {
//   colorMode?: "dark" | "light";
//   toggleColorMode?: () => void;
// };
// export const ThemeContext = React.createContext<ThemeContextType>({
//   colorMode: "light",
//   toggleColorMode: () => {},
// });
// export {
//   // Catch any errors thrown by the Layout component.
//   ErrorBoundary,
// } from "expo-router";

// export const unstable_settings = {
//   // Ensure that reloading on `/modal` keeps a back button present.
//   initialRouteName: "(tabs)",
// };

// // Prevent the splash screen from auto-hiding before asset loading is complete.
// SplashScreen.preventAutoHideAsync();

// export default function RootLayout() {
//   const [loaded, error] = useFonts({
//     SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
//     ...FontAwesome.font,
//   });

//   // Expo Router uses Error Boundaries to catch errors in the navigation tree.
//   useEffect(() => {
//     if (error) throw error;
//   }, [error]);

//   useEffect(() => {
//     if (loaded) {
//       SplashScreen.hideAsync();
//     }
//   }, [loaded]);

//   if (!loaded) {
//     return null;
//   }

//   return <RootLayoutNav />;
// }
// function RootLayoutNav() {
//   const colorScheme = useColorScheme();
//   return (
//     <GluestackUIProvider mode={(colorScheme ?? "light") as "light" | "dark"}>
//       <QueryClientProvider client={queryClient}>
//         <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
//           <SignIn />

//           </ThemeProvider>
//       </QueryClientProvider>
//     </GluestackUIProvider>
//   );
// }
const Stack = createStackNavigator();

let defaultTheme: "dark" | "light" = "light";

type ThemeContextType = {
  colorMode?: "dark" | "light";
  toggleColorMode?: () => void;
};
export const ThemeContext = React.createContext<ThemeContextType>({
  colorMode: "light",
  toggleColorMode: () => {},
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
      {/* top SafeAreaView */}
      <SafeAreaView
        className={`${colorMode === "light" ? "bg-[#E5E5E5]" : "bg-[#262626]"}`}
      />
      <ThemeContext.Provider value={{ colorMode, toggleColorMode }}>
        <GluestackUIProvider mode={colorMode}>
          <SafeAreaView
            className={`${
              colorMode === "light" ? "bg-white" : "bg-[#171717]"
            } flex-1 overflow-hidden`}
          >
             <ApplicationNavigator/>
          </SafeAreaView>
        </GluestackUIProvider>
      </ThemeContext.Provider>
    </QueryClientProvider>
  );
  // return (
  //   <GestureHandlerRootView>
  //     <QueryClientProvider client={queryClient}>
  //     <ThemeContext.Provider value={{ colorMode, toggleColorMode }}>
  //       <ApplicationNavigator/>
  //     {/* <NavigationContainer independent={true}>
  //      <Stack.Navigator initialRouteName="SignIn">

  //       </Stack.Navigator>
  //   </NavigationContainer> */}
  //     </ThemeContext.Provider>
  //     </QueryClientProvider>
  //   </GestureHandlerRootView>
  // );
}