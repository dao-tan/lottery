import axios, { AxiosError } from 'axios';
import { getItem } from '../common/local_storage';
import { StackNavigationProp } from "@react-navigation/stack/lib/typescript/src/types";
import { RootStackParamList } from '../navigation/types';
import { CommonActions, RouteProp, useNavigation } from '@react-navigation/native';
import { Paths } from '../navigation/paths';

export let API_URL = process.env.EXPO_PUBLIC_API_URL;
export const getApiUrl = async (): Promise<string> => {
  API_URL = await getItem('domain') ?? API_URL; // Key lưu domain trong local storage.
  apiClient.defaults.baseURL = API_URL;
  return API_URL;
};
export const apiClient = axios.create({
  baseURL:  API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});// Set up an interceptor to add the access token to the request headers
apiClient.interceptors.request.use(
  async (config) => {
    let accessToken = await getItem('tokenUser');
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`; // Set it in the request header
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error: AxiosError) => {
    if (error.status === 401) {
      console.log('jjj');
//       const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
//  navigation.dispatch(
//                  CommonActions.reset({
//                      index: 0,
//                      routes: [{ name: Paths.SignIn }],
//                  })
//              );
//       return;
    }
    return Promise.reject(error);
  }
);