import axios from 'axios';
import { getItem, removeItem, setItem } from '../common/local_storage';
import { resetToSignIn } from '../../app/_layout';
import { t } from 'i18next';

let isToastVisible = false; // Biến để kiểm soát trạng thái hiển thị thông báo
export let API_URL = process.env.EXPO_PUBLIC_API_URL;
export const getApiUrl = async (): Promise<string> => {
  API_URL = await getItem('domain') ?? API_URL; // Key lưu domain trong local storage.
  apiClient.defaults.baseURL = API_URL;
  return API_URL;
};
export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  validateStatus: (status) => status >= 200 && status < 300, // Chỉ chấp nhận 2xx, còn lại coi là lỗi
});// Set up an interceptor to add the access token to the request headers
apiClient.interceptors.request.use(
  async (config) => {
    let accessToken = await getItem('tokenUser');
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 404) {
      showErrorToast("Không tìm thấy tài nguyên được yêu cầu.");
    }
    if (
      error.response.status === 401
    ) {
      try {
        // console.error('🔥 Interceptor Caught Error:', error.response?.status, error);
        // const accessToken = JSON.parse(
        //   await getItem('tokenUser')
        // );
        // const refreshToken = JSON.parse(
        //   await getItem('refreshToken')
        // );
        // const refreshedTokenResponse = await apiClient.post(
        //   "/api/auth/Refresh",
        //   {
        //     'accessToken': accessToken, 'refreshToken': refreshToken
        //   }
        // );

        // const newAccessToken = refreshedTokenResponse.data.newAccessToken;
        // if (!newAccessToken) {
          showErrorToast(t('message.tokenExpired'));
          removeItem('tokenUser');
          return Promise.reject(error);
        // } else {
        //   setItem('tokenUser', JSON.stringify(newAccessToken));
        // }
        // originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        // return apiClient(originalRequest);
      } catch (refreshError) {
        showErrorToast(t('message.tokenExpired'));
        setTimeout(() => {
          removeItem('tokenUser');
          removeItem('refreshToken');
          resetToSignIn(); // Điều hướng về màn hình đăng nhập
        }, 5000); // Xóa token và điều hướng sau 3 giây
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);
const showErrorToast = (message) => {
if (!isToastVisible) {
    isToastVisible = true; // Đánh dấu thông báo đã được hiển thị
    alert(message);
    setTimeout(() => {
      isToastVisible = false; // Reset lại trạng thái sau 3 giây
    }, 3000);
  }
};