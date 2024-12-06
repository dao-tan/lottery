import type { StackScreenProps } from '@react-navigation/stack';
import { Paths } from './paths';
import { UserDetailRes } from '../hooks/domain/user/types';
import { ProcessLogRes } from '../hooks/domain/request/types';

export type RootStackParamList = {
  [Paths.SignIn]: undefined;
  [Paths.Home]: undefined;
  [Paths.OtpScreen]: { phoneNumber: string };
  [Paths.ProfileDetailScreen]: { userDetailRes: UserDetailRes }
  [Paths.DetailPrizeStructure]: { id: string }
  [Paths.TabLog]: { logs: ProcessLogRes[] };
  [Paths.CustomerCreateScreen]: undefined;
  [Paths.TicketRewardOrderScreen]: undefined;
  [Paths.CreateTicketRewardOrderScreen]: {action:Actions, id?: string };
  [Paths.DetailTicketRewardOrderScreen]: { id: string };
    [Paths.TicketRewardOrderAgencyScreen]: undefined;
  [Paths.CreateTicketRewardOrderAgencyScreen]: {action:Actions, id?: string };
  [Paths.DetailTicketRewardOrderAgencyScreen]:{ id: string }
};

export type RootScreenProps<
  S extends keyof RootStackParamList = keyof RootStackParamList,
> = StackScreenProps<RootStackParamList, S>;
export const enum Actions {
  New = 'New',
  Edit = 'Edit',
}
