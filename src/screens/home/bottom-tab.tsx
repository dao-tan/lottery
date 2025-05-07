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
} from "lucide-react-native";
import {
  Image, Text, AlertDialog, AlertDialogBackdrop, AlertDialogBody, AlertDialogContent, AlertDialogHeader, Box, Heading, AlertDialogFooter, Button, ButtonText,
  HStack,
  Avatar,
  AvatarFallbackText,
  AvatarImage,
  VStack,
  Pressable,
  Icon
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
import messaging, { getMessaging, getToken } from '@react-native-firebase/messaging';
import { getApp } from "@react-native-firebase/app";

const bottomTabs = [
  // {
  //   icon: HomeIcon,
  //   label: t('lottery.home'),
  //   screen: <HomeScreen />,
  //   permission: null, // Requires `nav.rewardControl` permission
  // },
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
    icon: User,
    label: t('lottery.another'),
    screen: <MobileProfilePage />,
    permission: null, // Always visible
  },

];

const BottomTab = () => {
  const { useGetMenuPage } = useMenuPage();
  const { data: menuPermissions, isLoading, isSuccess: isGetMenuSuccess } = useGetMenuPage();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoadingUpdate, setIsLoadingUpdate] = useState(false);
  const { useGetCurrentUserQuery } = useUser();
  const { data: userRes, isLoading: isCurrentUserLoading, isError: isCurrentUserError, refetch } = useGetCurrentUserQuery();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  useEffect(() => {
    // const fetchUniqueId = async () => {
    //   const id = await DeviceInfo.getUniqueId();
    //   console.log(id);
    // };

    //  fetchUniqueId();
  }, []);
  const requestUserPermission = async () => {
    if (Platform.OS === 'android') {
      // Chỉ yêu cầu quyền trên Android API 33+
      if (Platform.Version >= 33) {
        await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
      }
    }

    // Yêu cầu quyền thông báo trên cả iOS và Android
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      console.log('Authorization status:', authStatus);
      try {
        const messaging = getMessaging(getApp());
        const token = await getToken(messaging);
        console.log('FCM token:', token);
      } catch (error) {
        console.error('Lỗi lấy FCM token:', error);
      }
    } else {
      console.log('Người dùng từ chối quyền thông báo.');
    }
  };

  useEffect(() => {
    requestUserPermission();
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
  useEffect(() => {
    // App opened from background notification
    const unsubscribe = messaging().onNotificationOpenedApp(remoteMessage => {
      console.log('Notification caused app to open from background state:', remoteMessage);
      // Navigate or handle logic here
    });

    // App opened from quit state
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log('Notification caused app to open from quit state:', remoteMessage);
          // Navigate or handle logic here
        }
      });

    return unsubscribe;
  }, []);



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
            <Pressable onPress={navigatorToDashboard} className="p-3 rounded-xl border border-border-300">
              <Icon as={PieChartIcon} className="text-typography-800 w-6 h-6" />
            </Pressable>

            {/* <Pressable className="p-3 rounded-xl border border-border-300">
              <Icon as={BellIcon} className="text-typography-800 w-6 h-6" />
            </Pressable> */}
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