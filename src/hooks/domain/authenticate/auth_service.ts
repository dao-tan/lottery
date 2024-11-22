import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";

const prefixUrl = `${process.env.API_URL ? process.env.API_URL : ''}`;

export const AuthService = {
  login: async (userName: string, password: string) => {
    console.log(prefixUrl);
    try {
      const response = await apiClient.post('/api/auth/Login', {
        userName: userName,
        password: password
      });
      console.log(response);

      let token = response.data['data']['accessToken'];
      let userId = response.data['data']['user']['id'];

      if (token) {
        // Lưu token vào AsyncStorage
        await setItem('tokenUser', token);
        console.log('Token has been saved successfully');
      }
      if (userId) {
        await setItem('userId', userId);

      }
      console.log(response.data); // Log the actual response data
      return response.data; // Return the response data directly
    } catch (error) {
      console.error('Login failed:', error);
      throw new Error('Login failed'); // Rethrow the error to be caught in the query
    }
  },
  isCheckPhoneUser(phoneNumber: string) {
    return apiClient.get<Response<boolean>>(`/api/login-otp/${phoneNumber}`);
  },

  sendOTP(phoneNumber: string) {
    return apiClient.post<Response<string>>(`/api/login-otp/send-otp/${phoneNumber}`, {});
  },

  // loginOtp(req: { phoneNumber: string, otp: string }) {
  //   return apiClient.post<Response<any>>(`/api/login-otp/login`, req);
  // },
async  loginOtp(req: { phoneNumber: string; otp: string }): Promise<{
  accessToken: string;
  refreshToken: string;
  isTfaEnabled: boolean;
}> {
    // Make the API call
    const res = (await apiClient.post<Response<any>>(`/api/login-otp/login`, req)).data;

    // Extract necessary fields from the response
    const { accessToken, refreshToken, isTfaEnabled } = res.data;

    // Return the required data
    return {
      accessToken,
      refreshToken,
      isTfaEnabled,
    };
},
  getEmailUser(phoneNumber: string) {
    return apiClient.get<Response<string>>(`/api/login-otp/${phoneNumber}/email`);
  },
};
