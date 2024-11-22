import type { StackScreenProps } from '@react-navigation/stack';
import { Paths } from './paths';
import { UserRes } from '../hooks/domain/user/types';

export type RootStackParamList = {
  [Paths.SignIn]: undefined;
  [Paths.Home]: undefined;
  [Paths.OtpScreen]: { phoneNumber: string };
  [Paths.ProfileScreen]:{userDetail:UserRes}
};

export type RootScreenProps<
  S extends keyof RootStackParamList = keyof RootStackParamList,
> = StackScreenProps<RootStackParamList, S>;
