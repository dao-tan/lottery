import ky from 'ky';
import axios from 'axios';

const prefixUrl = `${process.env.API_URL ? process.env.API_URL : ''}`;

export const instance = ky.extend({
  prefixUrl,
  headers: {
    Accept: 'application/json',
  },
});

export const apiClient = axios.create({
  baseURL:   'https://realtimepatrol.vn',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});// Set up an interceptor to add the access token to the request headers
apiClient.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem('token'); // Get the stored access token
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`; // Set it in the request header
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');
      // if (refreshToken) {
      //   try {
      //     const response = await axios.post(`${BASE_URL}/refreshToken`, {refreshToken});
      //     // don't use axious instance that already configured for refresh token api call
      //     const newAccessToken = response.data.accessToken;
      //     localStorage.setItem('accessToken', newAccessToken);  //set new access token
      //     originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      //     return axios(originalRequest); //recall Api with new token
      //   } catch (error) {
      //     // Handle token refresh failure
      //     // mostly logout the user and re-authenticate by login again
      //   }
      // }
    }
    return Promise.reject(error);
  }
);