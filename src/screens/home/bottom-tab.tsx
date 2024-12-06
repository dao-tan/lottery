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


const bottomTabs = [
  {
    icon: Home,
    label: "Home",
  },
  {
    icon: SlidersHorizontal,
    label: "Filter",
  },
  {
    icon: Plus,
    label: "Listing",
  },
  {
    icon: MessageCircle,
    label: "Inbox",
  },
  {
    icon: User,
    label: "Profile",
  },
];
const BottomTab = () => {
  const [activeTab, setActiveTab] = React.useState("Home");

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
        {activeTab === "Home" && <HomeScreen />}
        {activeTab === "Profile" && <MobileProfilePage isActive />}
        {activeTab === "Explore" &&
          <CustomerListScreen />
        }
        {activeTab === "Filter" &&
          <CustomerListScreen />
        }
        {activeTab === "Listing" &&
          <HomeScreen />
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