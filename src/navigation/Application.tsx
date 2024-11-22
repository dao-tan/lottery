import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootStackParamList } from './types';
import React from 'react';
import { Paths } from './paths';
import { SignIn } from '../screens/auth/signin/sign-in';
import HomeStayPage from '../screens/home/HomestayPage';

const Stack = createStackNavigator<RootStackParamList>();

function ApplicationNavigator() {
  const initialState = {
    index: 0,
    routes: [{ name: Paths.Home }],
  };

  return (
    <SafeAreaProvider>
      <NavigationContainer independent={true} initialState={initialState}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen component={SignIn} name={Paths.SignIn} />
          <Stack.Screen component={HomeStayPage} name={Paths.Home} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default ApplicationNavigator;
