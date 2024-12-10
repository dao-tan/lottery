import axios, { AxiosError } from 'axios';
import { getItem } from '../common/local_storage';

export const  API_URL = process.env.EXPO_PUBLIC_API_URL;

export const apiClient = axios.create({
  baseURL:   API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});// Set up an interceptor to add the access token to the request headers
apiClient.interceptors.request.use(
  async (config) => {
 let accessToken=   await getItem('tokenUser');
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
    const originalRequest = error.config;
    // if (error.response.status === 401 && !originalRequest._retry) {
    //   originalRequest._retry = true;
    // }
    return Promise.reject(error);
  }
);