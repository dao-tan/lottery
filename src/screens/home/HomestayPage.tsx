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
  useEffect(() => {
    if (Platform.OS === "web") {
      document.body.style.overflow = "hidden";
      document.body.style.height = "100%";
    }
  }, []);

  const [activeTab, setActiveTab] = React.useState("Home");
  return (
    <>
      <Box className="flex-1">
        {/* <StatusBar />
        <Box className="flex-1">
          {activeTab === "Home" && <Explorepage setActiveTab={setActiveTab} />}
          {activeTab === "Filter" && <Test1 />}
          {activeTab === "Listing" && <Test2 />}
            {activeTab === "Profile" && <MobileProfilePage />}
        </Box> */}
         <StatusBar />

<Box className="flex-1">
  <MobileProfilePage isActive={activeTab === "Profile"} />

  <Explorepage setActiveTab={setActiveTab} activeTab={activeTab} />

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
    </>
  );
};
const Test1 =() => {
return <></>
};const Test2 =() => {
  return <></>
  };
  const Test3 =() => {
    return <>
         <Box className="flex-1">
         <Text className="mb-6">Are you sure, you want to logout?</Text>
         </Box>
      </>
    };
export default HomeStayPage;
