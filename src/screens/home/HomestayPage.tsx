import  { useEffect } from "react";
import { StatusBar, Platform } from "react-native";
import {
  Plus,
  Home,
  MessageCircle,
  User,
  SlidersHorizontal,
} from "lucide-react-native";
import { Box, Text } from "../../components/ui";
import MobileBottomTabs from "./MobileBottomTabs";
import MobileModeChangeButton from "./MobileModeChangeButton";
import MobileProfilePage from "./MobileProfilePage";
import Explorepage from "./ExplorePage";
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
    disabled: true,
  },
  {
    icon: User,
    label: "Profile",
  },
];
const HomeStayPage = () => {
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
        {activeTab === "Home" && <Test />}
        {activeTab === "Profile" && <MobileProfilePage isActive />}
        {activeTab === "Explore" && (
          <Test  />
        )}
        <MobileModeChangeButton />
      </Box>
      <Box className="h-[72px] items-center w-full flex md:hidden border-t border-outline-50">
        <MobileBottomTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          bottomTabs={bottomTabs}
        />
      </Box>
    </Box>
  );
};
const Test = () => {
  return <Text>jahjahjks</Text>
}
export default HomeStayPage;