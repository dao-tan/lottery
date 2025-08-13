import { useEffect, useState } from "react";
import { StatusBar, Platform, ActivityIndicator, TouchableOpacity, PermissionsAndroid } from "react-native";
import {
  Plus,
  User,
  SlidersHorizontal,
  PrinterIcon,
  PieChartIcon,
  FolderIcon,
  DatabaseBackupIcon,
  LayoutDashboardIcon,
  PersonStandingIcon,
  HomeIcon,
} from "lucide-react-native";
import {
  Image, Text, AlertDialog, AlertDialogBackdrop, AlertDialogBody, AlertDialogContent, AlertDialogHeader, Box, Heading, AlertDialogFooter, Button, ButtonText,
  HStack,
  Avatar,
  AvatarFallbackText,
  AvatarImage,
  VStack,
  Pressable,
  Icon,
  BellIcon,
  Badge,
  BadgeText
} from "../../components/ui";
import MobileProfilePage from "./profile-screen";
import MobileBottomTabs from "./mobile-bottom-tabs";
import React from "react";
import { t } from "i18next";
import TicketReturnScreen from "./ticket-return";
import RewardScreen from "./reward";
import { useMenuPage } from "../../hooks/domain/menu-page/use-menu-page";
import ReleasePlanManagementSubsystem from "./releasePlanManagementSubsystem";
import ReportScreen from "./report-screen";
import * as Updates from 'expo-updates';
import BudgetScreen from "./budget";
import StorageScreen from "./storage";
import { API_URL } from "../../services/instance";
import { useUser } from "../../hooks";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigation/types";
import { useNavigation } from "expo-router";
import { Paths } from "../../navigation/paths";
import { UserRes } from "../../hooks/domain/user/types";
import Refresh from "../../components/ui/error/error";
import AgencyOverviewScreen from "./agency_overview";
import Carousel from 'react-native-reanimated-carousel';
import { Dimensions } from "react-native";
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';
import { useNotification } from "../../hooks/domain/notification/use-notification";
import DeviceInfo from 'react-native-device-info';
import { NotificationTokenReq } from "../../hooks/domain/notification/types";
import { setItem } from "../../common/local_storage";
import HrScreen from "./hr";
import AttendanceScreen from "../attendance/attendance";

const bottomTabs = [
  {
    icon: HomeIcon,
    label: t('lottery.attendance'),
    screen: <AttendanceScreen />,
    permission: null, // Requires `nav.rewardControl` permission
  },
  {
    icon: SlidersHorizontal,
    label: t('lottery.reward'),
    screen: <RewardScreen />,
    permission: 'nav.rewardControl', // Requires `nav.rewardControl` permission
  },
  {
    icon: Plus,
    label: t('lottery.ticketReturn'),
    screen: <TicketReturnScreen />,
    permission: 'nav.recoverUnsoldTicketsFromAgents', // Requires `nav.recoverUnsoldTicketsFromAgents` permission
  },
  {
    icon: LayoutDashboardIcon,
    label: t('lottery.agencyOverview'),
    screen: <AgencyOverviewScreen />,
    permission: 'nav.agency', // Requires `nav.agency` permission
  },
  // {
  //   icon: MessageCircle,
  //   label: t('lottery.agency'),
  //   screen: <AgencyScreen />,
  //   permission: 'nav.agency', // Requires `nav.agency` permission
  // },

  {
    icon: PrinterIcon,
    label: t('lottery.releasePlanManagementSubsystem'),
    screen: <ReleasePlanManagementSubsystem />,
    permission: 'nav.releasePlanManagementSubsystem', // Always visible
  },
  {
    icon: PieChartIcon,
    label: t('lottery.report'),
    screen: <ReportScreen />,//tu them vao
    permission: 'nav.reports', // Always visible
  },
  {
    icon: FolderIcon,
    label: t('lottery.budget'),
    screen: <BudgetScreen />,//tu them vao
    permission: "Ngân Quỹ", // Always visible
  },
  {
    icon: DatabaseBackupIcon,
    label: t('lottery.storage'),
    screen: <StorageScreen />,//tu them vao
    permission: t('lottery.storage') || t('master.archive'), // Always visible
  },
  {
    icon: PersonStandingIcon,
    label: t('lottery.hr'),
    screen: <HrScreen />,//tu them vao
    permission: t('lottery.hr') || t('Nhân sự'), // Always visible
  },
  {
    icon: User,
    label: t('lottery.another'),
    screen: <MobileProfilePage />,
    permission: null, // Always visible
  },

];

const BottomTab = () => {
  const { useCreateTokenNotification, useGetNotificationCountUnread } = useNotification();
  const { mutateAsync: createTokenNotification } = useCreateTokenNotification();
  const { useGetMenuPage } = useMenuPage();
  const { data: menuPermissions, isLoading, isSuccess: isGetMenuSuccess } = useGetMenuPage();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoadingUpdate, setIsLoadingUpdate] = useState(false);
  const { useGetCurrentUserQuery } = useUser();
  const { data: userRes, isLoading: isCurrentUserLoading, isError: isCurrentUserError, refetch } = useGetCurrentUserQuery();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [token, setToken] = useState<string | null>(null);
  const { data: totalCountUnread } = useGetNotificationCountUnread();
  useEffect(() => {
    const fetchUniqueId = async () => {
      try {
        const id = await DeviceInfo.getUniqueId();
        const deviceName =
          Platform.OS === 'ios'
            ? DeviceInfo.getSystemName()
            : await DeviceInfo.getDeviceName(); // <-- fixed: await this on Android

        const req: NotificationTokenReq = {
          tokenFirebase: token,
          deviceId: id,
          deviceName,
        };
        const idToken = await createTokenNotification({ req: req });
        if (idToken) await setItem('idToken', idToken);
      } catch (error) {
        console.error('Error creating token notification:', error);
      }
    };
    if (token) {
      fetchUniqueId();
    }
  }, [token]);

  const requestUserPermission = async () => {
    try {
      if (Platform.OS === 'android' && Platform.Version >= 33) {
        await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
      }

      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        const token = await messaging().getToken();
        setToken(token);
        console.log('✅ FCM Token:', token);
        return true;
      } else {
        console.warn('⚠️ Notification permission not granted');
        return false;
      }
    } catch (error) {
      console.error('❌ Error requesting permission:', error);
      return false;
    }
  };


  useEffect(() => {
    const setupFCM = async () => {
      // 1. Xin quyền thông báo
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        console.log('✅ Notification permission granted.');
      }

      // 2. Tạo notification channel cho Android
      await notifee.createChannel({
        id: 'default',
        name: 'Default Channel',
        importance: AndroidImportance.HIGH,
      });

      // 3. Khi app đang mở (foreground)
      const unsubscribeOnMessage = messaging().onMessage(async remoteMessage => {
        console.log('📲 FCM Received in foreground:', remoteMessage);

        // Hiển thị thông báo custom
        await notifee.displayNotification({
          title: remoteMessage.notification?.title || 'Thông báo mới',
          body: remoteMessage.notification?.body || '',
          android: {
            channelId: 'default',
            pressAction: {
              id: 'default',
            },
          },
        });
      });

      // 4. Khi user bấm thông báo mở app từ background
      const unsubscribeOnNotificationOpened = messaging().onNotificationOpenedApp(remoteMessage => {
        if (remoteMessage) {
          console.log('🔄 App opened from background:', remoteMessage);
          // TODO: Điều hướng tùy thuộc vào remoteMessage.data
        }
      });

      // 5. Khi user bấm thông báo mở app từ trạng thái kill
      const initialNotification = await messaging().getInitialNotification();
      if (initialNotification) {
        console.log('🚀 App opened from quit state:', initialNotification);
        // TODO: Điều hướng tùy thuộc vào initialNotification.data
      }

      // Cleanup
      return () => {
        unsubscribeOnMessage();
        unsubscribeOnNotificationOpened();
      };
    };
    requestUserPermission();
    setupFCM();
  }, []);

  useEffect(() => {
    if (Platform.OS === "web") {
      document.body.style.overflow = "hidden";
      document.body.style.height = "100%";
    }
  }, []);
  const filteredTabs = bottomTabs.filter(
    (tab) =>
      !tab.permission || // Include if no specific permission is required
      menuPermissions?.some((permission) => permission.title === tab.permission)
  );
  const [activeTab, setActiveTab] = useState<string>(t('lottery.another'));

  useEffect(() => {
    if (filteredTabs.length > 0 && !activeTab) {
      setActiveTab(filteredTabs[0].label);
    }
  }, [filteredTabs, activeTab]);

  const activeScreen = filteredTabs.find((tab) => tab.label === activeTab)?.screen;

  const checkForUpdates = async () => {
    try {
      if (!__DEV__) {
        const update = await Updates.checkForUpdateAsync();
        if (update.isAvailable) {
          setIsDialogOpen(true);
        } else {
          console.log('Ứng dụng chưa có gì mới');
        }
      }
    } catch (e) {
      setIsDialogOpen(false);
      console.error('Error checking for updates:', e);
    }
  };

  useEffect(() => {
    checkForUpdates();
  }, []);
  const handleUpdate = async () => {
    try {
      setIsLoadingUpdate(true)
      await Updates.fetchUpdateAsync();
      await Updates.reloadAsync();
      setIsDialogOpen(false);
      setIsLoadingUpdate(false)
    } catch (e) {
      setIsDialogOpen(false);
      setIsLoadingUpdate(false)
    }
  }
  const navigationToProfileDetail = (userDetailRes: UserRes) => {
    navigation.navigate(Paths.ProfileDetailScreen, { userDetailRes })
  }
  const navigatorToDashboard = () => {
    navigation.navigate(Paths.Dashboard,)
  }
  const navigatorToNotification = () => {
    navigation.navigate(Paths.NotificationScreen,)
  }
  return (
    <Box className="flex-1 w-full">
      <StatusBar />
      <MyImageSlider />
      {/* <Image
        source={require("@/assets/images/banner.jpg")}
        className="w-full"
        alt="Radial Gradient"
        resizeMode="contain"
      /> */}
      {isCurrentUserLoading ? <ActivityIndicator className="items-center" size="small" /> : (isCurrentUserError) ? <Refresh onPress={refetch} /> : <Pressable onPress={() => userRes ? navigationToProfileDetail(userRes.user) : null}>
        <HStack className="justify-between items-center px-5 py-2">
          <HStack space="md" className="flex-1">
            <Avatar size="md">
              <AvatarFallbackText>{userRes?.user?.fullName}</AvatarFallbackText>
              <AvatarImage
                source={{
                  uri: API_URL! + userRes?.user?.imageUrl,
                }}
              />
            </Avatar>

            <VStack style={{ maxWidth: '70%' }}>
              <Text
                className="text-lg font-semibold text-black"
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {`${t('lottery.hi')}, ${userRes?.user?.fullName ?? ''}`}
              </Text>
              <Text
                numberOfLines={1}
                ellipsizeMode="tail"
                className="text-base text-black"
              >
                {userRes?.agencyName ?? userRes.user?.jobTitle?.jobTitleName ?? userRes.user?.email}
              </Text>
            </VStack>
          </HStack>

          <HStack space="md">
            {/* Dashboard Button */}
            <Pressable
              onPress={navigatorToDashboard}
              className="p-3 rounded-xl border border-border-300 items-center justify-center"
            >
              <Icon as={PieChartIcon} className="text-typography-800 w-6 h-6" />
            </Pressable>

            {/* Notification Button with Badge */}
            <Pressable
              onPress={navigatorToNotification}
              className="relative p-3 rounded-xl border border-border-300 items-center justify-center"
            >
              {/* Notification Icon */}
              <Icon as={BellIcon} className="text-typography-800 w-6 h-6" />

              {/* Notification Badge */}
              {totalCountUnread > 0 && (
                <Badge
                  variant="solid"
                  className="absolute -top-1 -right-1 px-1 min-w-[20px] h-6 bg-indigo-600 rounded-full flex items-center justify-center"
                >
                  <BadgeText className="text-indigo-50 text-xs font-medium text-center">
                    {totalCountUnread > 99 ? '99+' : totalCountUnread + 10}
                  </BadgeText>
                </Badge>
              )}
            </Pressable>
          </HStack>


        </HStack>

      </Pressable>}
      <Box className="flex-1">{activeScreen}</Box>
      <Box className="p-4 items-center w-full flex border-t border-outline-50">
        {isLoading ? <ActivityIndicator className="items-center" size="small" /> : <MobileBottomTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          bottomTabs={filteredTabs}
        />}
      </Box>
      <AlertDialog isOpen={isDialogOpen} onClose={() => setIsDialogOpen(false)} size="md">
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogHeader>
            <Heading className="text-typography-950 font-semibold" size="md">
              {t("lottery.updateTheApplication")}
            </Heading>
          </AlertDialogHeader>
          <AlertDialogBody className="mt-3 mb-4">
            <Text size="sm">
              {!isLoadingUpdate ? t("lottery.newUpdateAvailable") : t("lottery.theApplicationIsBeingUpdated")}
            </Text>

          </AlertDialogBody>
          <AlertDialogFooter className="">
            <Button
              variant="outline"
              action="secondary"
              onPress={() => setIsDialogOpen(false)}
              size="sm"
              disabled={isLoadingUpdate}
            >
              {!isLoadingUpdate ? <ButtonText>{t('lottery.cancel')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
            </Button>
            <Button size="sm" disabled={isLoadingUpdate} onPress={() => {
              handleUpdate();
            }}>
              {/* <ButtonText>{t('lottery.update')}</ButtonText> */}
              {!isLoadingUpdate ? <ButtonText>{t('lottery.update')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}

            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Box >
  );
};



const MyImageSlider = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const { width } = Dimensions.get('window');
  const images = [
    {
      source: require('@/assets/images/banner.jpg'),
      onPress: () => console.log('Clicked banner 1'),
    },
    {
      source: require('@/assets/images/kqxs.png'),
      onPress: () => navigation.navigate(Paths.TicketRewardScreen),
    },
  ];

  return (
    <Carousel
      loop
      autoPlay
      autoPlayInterval={2000} // chuyển sau mỗi 3s
      scrollAnimationDuration={1000} // mượt
      width={width}
      height={65}
      data={images}
      renderItem={({ item }) => (
        <TouchableOpacity onPress={item.onPress} activeOpacity={0.8}>
          <Image
            source={item.source}
            className="w-full"
            alt="Radial Gradient"
            resizeMode="contain"
          />
        </TouchableOpacity>
      )}
    />
  );
};
export default BottomTab;

