import { useEffect } from "react";
import { StatusBar, Platform } from "react-native";
import {
  Plus,
  Home,
  MessageCircle,
  User,
  SlidersHorizontal,
  PlaneIcon,
  PrinterIcon,
} from "lucide-react-native";
import { Box, Text } from "../../components/ui";
import MobileModeChangeButton from "./mobile-mode-change-button";
import MobileProfilePage from "./profile-screen";
import HomeScreen from "./home-screen";
import MobileBottomTabs from "./mobile-bottom-tabs";
import CustomerListScreen from "../customer/customer-list";
import React from "react";
import { t } from "i18next";
import TicketReturnScreen from "./ticket-return";
import AgencyScreen from "./agency";
import RewardScreen from "./reward";
import { useMenuPage } from "../../hooks/domain/menu-page/use-menu-page";
import ReleasePlanManagementSubsystem from "./releasePlanManagementSubsystem";


const bottomTabs = [
  // {
  //   icon: Home,
  //   label: t('lottery.home'),
  //   screen: <HomeScreen />,
  //   permission: null, // Always visible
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
    icon: User,
    label: t('lottery.another'),
    screen: <MobileProfilePage />,
    permission: null, // Always visible
  },

];

const BottomTab = () => {
  const [activeTab, setActiveTab] = React.useState(t('lottery.reward'));
  const { useGetMenuPage } = useMenuPage();
  const { data: menuPermissions, isLoading } = useGetMenuPage();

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

  const activeScreen = filteredTabs.find((tab) => tab.label === activeTab)?.screen;
  console.log(activeScreen);

  return (
    <Box className="flex-1">
      <StatusBar />
      {/* <Box className="flex-1">
        {activeTab === t('lottery.home') && <HomeScreen />}
        {activeTab === t('lottery.ticketReturn') && <TicketReturnScreen />}
        {activeTab === t('lottery.agency') &&
          <AgencyScreen />
        }
        {activeTab === t('lottery.reward') &&
          <RewardScreen />
        }
        {activeTab === t('lottery.another') &&
          <MobileProfilePage />
        }
      </Box> */}
      <Box className="flex-1">{activeScreen}</Box>

      <Box className="p-4 -mt-4 items-center w-full flex md:hidden border-t border-outline-50">
        <MobileBottomTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          bottomTabs={filteredTabs}
        />
      </Box>
    </Box>
  );
};
export default BottomTab;