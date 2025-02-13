import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";


export const AuthService = {
  login: async (userName: string, password: string) => {
    try {
      const response = await apiClient.post('/api/auth/Login', {
        userName: userName,
        password: password
      });
      console.log(response.data); // Log the actual response data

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
  async isCheckPhoneUser(phoneNumber: string) {
   console.log('kkkkk');

    return (await apiClient.get<Response<boolean>>(`/api/login-otp/${phoneNumber}`)).data.data;
  },
async isCheckDomain(domain: string) {
    const formattedDomain = domain.startsWith('http')
      ? domain.trim()
      : `https://${domain.trim()}`;

    await apiClient.head(formattedDomain);
    return formattedDomain; // Domain hợp lệ
},



  async sendOTP() {
    var res = (await apiClient.post<Response<string>>(`api/requests/send-otp`, {})).data;
    console.log(res);

    return res.data;
  },
 async sendOTPLogin(phoneNumber: string) {
    var res = (await apiClient.post<Response<string>>(`api/login-otp/send-otp/${phoneNumber}`, {})).data;
    console.log(res);

    return res.data;
  },

  // loginOtp(req: { phoneNumber: string, otp: string }) {
  //   return apiClient.post<Response<any>>(`/api/login-otp/login`, req);
  // },
async  loginOtp(req: { phoneNumber: string; otp: string }): Promise<{
  accessToken: string;
  refreshToken: string;
  isTfaEnabled: boolean;
}> {
  console.log(req);

    const res = (await apiClient.post<Response<any>>(`/api/login-otp/login`, req)).data.data;
    const { accessToken, refreshToken, isTfaEnabled } = res;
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
