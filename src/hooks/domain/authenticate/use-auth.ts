import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AuthService } from './auth.service';
import { AxiosError } from 'axios';



const enum AuthQueryKey {
  login = 'loginUser',
  checkPhone = 'checkPhone',
  getEmail = 'getEmail',
  checkDomain = 'checkDomain'
}
const useSendOtpUserMutation = () => {
  return useMutation({
    mutationKey: ['sendOtpUser'], // Optional, helps with debugging
    // mutationFn: () =>
    //   AuthService.sendOTP(),
     mutationFn: async () => {
                try {
                    return await  AuthService.sendOTP();
                } catch (error: any) {
                  if (error.response?.data?.errors) {
                      console.log(error.response.data.errors);
                        throw error.response.data.errors;
                    }
                    throw new Error("An unexpected error occurred");
                }
            },
     onError: (error: AxiosError) => {
      console.error("Error sending OTP:", error.status);
      // You can display a toast or set error state here
    },
  });
};
const useSendOtpUserLoginMutation = () => {
  return useMutation({
    mutationKey: ['sendOtpUserLogin'], // Optional, helps with debugging
    mutationFn: ({ phoneNumber }: { phoneNumber: string }) =>
      AuthService.sendOTPLogin(phoneNumber),
     onError: (error: AxiosError) => {
      console.error("Error sending OTP:", error.status);
      // You can display a toast or set error state here
    },
  });
};
const useGetEmailUserQuery = (phoneNumber: string) => {
  return useQuery({
    queryKey: [AuthQueryKey.getEmail,phoneNumber],
    queryFn: () => AuthService.getEmailUser(phoneNumber),
    enabled: !!phoneNumber,
  });
};

const useCheckPhoneQuery = (phoneNumber: string) => {
  return useQuery({
    queryKey: [AuthQueryKey.checkPhone, phoneNumber],
    queryFn: async () => {
      const res = await AuthService.isCheckPhoneUser(phoneNumber);
      return res ?? null; // đảm bảo không trả về undefined
    },
    enabled: !!phoneNumber,
  });
};

// Hook for login mutation
const useLoginMutation = () => {
  return useMutation({
    mutationFn: ({ userName, password }: { userName: string; password: string }) =>
      AuthService.login(userName, password),
  });
};
const useLoginOtpMutation = () => {
  return useMutation({
    mutationFn: ( req: { phoneNumber: string, otp: string }) =>
      AuthService.loginOtp(req),
  });
};
const useCheckDomain = (domain: string) => {
  return useQuery({
    queryKey: ['checkDomain',domain],
    queryFn: () => AuthService.isCheckDomain(domain),
    enabled: !!domain,
  });
};
// Auth hook to group related functionalities
export const useAuth = () => {
  return {
    useCheckPhoneQuery,
    useLoginMutation,
    useGetEmailUserQuery,
    useSendOtpUserMutation,
    useSendOtpUserLoginMutation,
    useLoginOtpMutation,
    useCheckDomain
  };
};