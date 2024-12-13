import { useEffect } from "react";
import { StatusBar, Platform } from "react-native";
import {
  Plus,
  Home,
  MessageCircle,
  User,
  SlidersHorizontal,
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


const bottomTabs = [
  {
    icon: Home,
    label: t('lottery.home'),
  },
  {
    icon: SlidersHorizontal,
    label: t('lottery.reward'),
  },
  {
    icon: Plus,
    label: t('lottery.ticketReturn'),
  },
  {
    icon: MessageCircle,
    label: t('lottery.agency'),
  },
  {
    icon: User,
    label: t('lottery.another'),
  },
];
const BottomTab = () => {
  const [activeTab, setActiveTab] = React.useState(t('lottery.home'));

  useEffect(() => {
    if (Platform.OS === "web") {
      document.body.style.overflow = "hidden";
      document.body.style.height = "100%";
    }
  }, []);

  return (
    <Box className="flex-1">
      <StatusBar />
      <Box className="flex-1">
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
        {/* <MobileModeChangeButton /> */}
      </Box>
      <Box className="p-4 -mt-4 items-center w-full flex md:hidden border-t border-outline-50">
        <MobileBottomTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          bottomTabs={bottomTabs}
        />
      </Box>
    </Box>
  );
};
export default BottomTab;