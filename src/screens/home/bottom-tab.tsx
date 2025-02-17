import { useEffect, useState } from "react";
import { StatusBar, Platform, ActivityIndicator, PermissionsAndroid } from "react-native";
import {
  Plus,
  MessageCircle,
  User,
  SlidersHorizontal,
  PrinterIcon,
  PieChartIcon,
  HomeIcon,
  FolderIcon,
} from "lucide-react-native";
import {
  Drawer,
  DrawerBackdrop,
  DrawerContent,
  DrawerHeader,
  DrawerCloseButton,
  DrawerBody,
  DrawerFooter, Image, Text, AlertDialog, AlertDialogBackdrop, AlertDialogBody, AlertDialogContent, AlertDialogHeader, Box, Heading, AlertDialogFooter, Button, ButtonText, HStack, ImageBackground, Icon
} from "../../components/ui";
import MobileProfilePage from "./profile-screen";
import MobileBottomTabs from "./mobile-bottom-tabs";
import React from "react";
import { t } from "i18next";
import TicketReturnScreen from "./ticket-return";
import AgencyScreen from "./agency";
import RewardScreen from "./reward";
import { useMenuPage } from "../../hooks/domain/menu-page/use-menu-page";
import ReleasePlanManagementSubsystem from "./releasePlanManagementSubsystem";
import ReportScreen from "./report-screen";
import * as Updates from 'expo-updates';
import BudgetScreen from "./budget";
// import DeviceInfo from 'react-native-device-info';
// import messaging from '@react-native-firebase/messaging';


const bottomTabs = [
  // {
  //   icon: HomeIcon,
  //   label: t('lottery.home'),
  //   screen: <Home />,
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
    permission: 'nav.rewardControl', // Requires `nav.rewardControl` permission
  },
  {
    icon: MessageCircle,
    label: t('lottery.agency'),
    screen: <AgencyScreen />,
    permission: 'nav.agency', // Requires `nav.agency` permission
  },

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
    permission: 'Ngân quỹ', // Always visible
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
  const [showDrawer, setShowDrawer] = useState(false)
  const [isLoadingUpdate, setIsLoadingUpdate] = useState(false);
  // useEffect(() => {
  //   const fetchUniqueId = async () => {
  //     const id = await DeviceInfo.getUniqueId();
  //     console.log(id);
  //   };

  //   fetchUniqueId();
  // }, []);
  // const requestUserPermission = async () => {
  //   if (Platform.OS === 'android') {
  //     // Chỉ yêu cầu quyền trên Android API 33+
  //     if (Platform.Version >= 33) {
  //       await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
  //     }
  //   }

  //   // Yêu cầu quyền thông báo trên cả iOS và Android
  //   const authStatus = await messaging().requestPermission();
  //   const enabled =
  //     authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
  //     authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  //   if (enabled) {
  //     console.log('Authorization status:', authStatus);
  //     try {
  //       const token = await messaging().getToken();
  //       console.log('FCM token:', token);
  //     } catch (error) {
  //       console.error('Lỗi lấy FCM token:', error);
  //     }
  //   } else {
  //     console.log('Người dùng từ chối quyền thông báo.');
  //   }
  // };

  // useEffect(() => {
  //   requestUserPermission();
  // }, []);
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
  const [activeTab, setActiveTab] = useState(
    filteredTabs.length > 0 ? filteredTabs[0].label : t('lottery.profile')
  );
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
  // useEffect(() => {
  //   if (isGetMenuSuccess && filteredTabs.length > 0) setActiveTab(filteredTabs[0].label)
  // }, [filteredTabs, isGetMenuSuccess]);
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
  return (
    <Box className="flex-1">
      <StatusBar />
      <Image
        source={require("@/assets/images/banner.jpg")}
        className="w-full"
        alt="Radial Gradient"
        resizeMode="contain"
      />
      <Box className="flex-1">{activeScreen}</Box>
      <Box className="p-4 items-center w-full flex border-t border-outline-50">

        <MobileBottomTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          bottomTabs={filteredTabs}
        />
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
export default BottomTab;