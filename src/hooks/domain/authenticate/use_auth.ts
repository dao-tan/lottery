import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AuthService } from './auth_service';



const enum AuthQueryKey {
  login = 'loginUser',
  checkPhone = 'checkPhoneUser',
  getEmail = 'getEmail'
}
const useSendOtpUserMutation = () => {
  return useMutation({
    mutationKey: ['sendOtpUser'], // Optional, helps with debugging
    mutationFn: ({ phoneNumber }: { phoneNumber: string }) =>
      AuthService.sendOTP(phoneNumber),
  });
};

const useGetEmailUserQuery = (phoneNumber: string) => {
  return useQuery({
    queryKey: [AuthQueryKey.getEmail,phoneNumber],
    queryFn: () => AuthService.getEmailUser(phoneNumber),
    enabled: !!phoneNumber,
    retry: false, // Disable automatic retries
  });
};

const useCheckPhoneQuery = (phoneNumber: string) => {
  return useQuery({
    queryKey: [AuthQueryKey.checkPhone,phoneNumber],
    queryFn: () => AuthService.isCheckPhoneUser(phoneNumber),
    enabled: !!phoneNumber,
    retry: false, // Disable automatic retries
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

// Auth hook to group related functionalities
export const useAuth = () => {
  return {
    useCheckPhoneQuery,
    useLoginMutation,
    useGetEmailUserQuery,
    useSendOtpUserMutation,
    useLoginOtpMutation
  };
};