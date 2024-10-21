// import 'react-native-gesture-handler';

// import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
// import { GestureHandlerRootView } from 'react-native-gesture-handler';
// import { MMKV } from 'react-native-mmkv';

// import { ThemeProvider } from '@/theme';
// import ApplicationNavigator from '@/navigation/Application';

// import '@/translations';

// export const queryClient = new QueryClient({
//   defaultOptions: {
//     queries: {
//       retry: false,
//     },
//     mutations: {
//       retry: false,
//     },
//   },
// });

// export const storage = new MMKV();

// function App() {
//   return (
//     <GestureHandlerRootView>
//       <QueryClientProvider client={queryClient}>
//         <ThemeProvider storage={storage}>
//           <ApplicationNavigator />
//         </ThemeProvider>
//       </QueryClientProvider>
//     </GestureHandlerRootView>
//   );
// }

// export default App;

import '../global.css';

import { QueryClient } from '@tanstack/react-query';
import React from 'react';

import { GluestackUIProvider } from './components/ui/gluestack-ui-provider';
import { SafeAreaView } from './components/ui/safe-area-view';
import HomeStayPage from './screens/home/home_screen';
import { AuthLayout } from './screens/sign_in/layout/auth_layout';
import SignIn from './screens/sign_in/sign_in';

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
const defaultTheme: 'dark' | 'light' = 'light';

type ThemeContextType = {
  colorMode?: 'dark' | 'light';
  toggleColorMode?: () => void;
};
export const ThemeContext = React.createContext<ThemeContextType>({
  colorMode: 'light',
  toggleColorMode: () => {},
});

export default function App() {
  const [colorMode, setColorMode] = React.useState<'dark' | 'light'>(
    defaultTheme,
  );

  const toggleColorMode = async () => {
    setColorMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <>
      {/* top SafeAreaView */}
      <SafeAreaView
        className={`${colorMode === 'light' ? 'bg-[#E5E5E5]' : 'bg-[#262626]'}`}
      />
      <ThemeContext.Provider value={{ colorMode, toggleColorMode }}>
        <GluestackUIProvider mode={colorMode}>
          {/* bottom SafeAreaView */}
          <SafeAreaView
            className={`${
              colorMode === 'light' ? 'bg-white' : 'bg-[#171717]'
            } flex-1 overflow-hidden`}
          >
            <SignIn></SignIn>
          </SafeAreaView>
        </GluestackUIProvider>
      </ThemeContext.Provider>
    </>
  );
}
