import { NavigationContainer, useTheme } from "@react-navigation/native";
import { RootStackParamList } from "./types";
import { Paths } from "./paths";
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from "react-native-safe-area-context";
import { SignIn } from "../../screens/auth/signin";
import HomeStayPage from "../../screens/home/HomestayPage";



const Stack = createStackNavigator<RootStackParamList>();

function ApplicationNavigator() {

  return (
    <SafeAreaProvider>
      <NavigationContainer independent={true}>
        <Stack.Navigator  screenOptions={{ headerShown: false }}>
        <Stack.Screen component={SignIn} name={Paths.SignIn} />
        <Stack.Screen component={HomeStayPage} name={Paths.Home} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default ApplicationNavigator;
