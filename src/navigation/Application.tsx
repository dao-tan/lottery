// import { NavigationContainer } from '@react-navigation/native';
// import { createStackNavigator } from '@react-navigation/stack';
// import { SafeAreaProvider } from 'react-native-safe-area-context';
// import { RootStackParamList } from './types';
// import React from 'react';
// import { Paths } from './paths';
// import { SignIn } from '../screens/auth/signin/sign-in';
// import BottomTab from '../screens/home/bottom-tab';

// const Stack = createStackNavigator<RootStackParamList>();

// function ApplicationNavigator() {
//   const initialState = {
//     index: 0,
//     routes: [{ name: Paths.Home }],
//   };

//   return (
//     <SafeAreaProvider>
//       <NavigationContainer independent={true}>
//         <Stack.Navigator screenOptions={{ headerShown: false }}>
//           <Stack.Screen component={SignIn} name={Paths.SignIn} />
//           <Stack.Screen component={BottomTab} name={Paths.Home} />
//         </Stack.Navigator>
//       </NavigationContainer>
//     </SafeAreaProvider>
//   );
// }

// export default ApplicationNavigator;
