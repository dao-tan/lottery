import { HStack, Text } from "../../components/ui";
import { Pressable } from "../../components/ui/pressable";
import { VStack } from "../../components/ui/vstack";
import { Icon } from "../../components/ui/icon";
import { useContext } from "react";
import { ThemeContext } from "../../../app/_layout";
import React from "react";

const MobileBottomTabs = ({ bottomTabs, activeTab, setActiveTab }: any) => {
  const [modalVisible, setModalVisible] = React.useState(false);
  const [actionsheetVisible, setActionsheetVisible] = React.useState(false);

  return (
    <>
      <HStack className="w-full justify-evenly">
        {bottomTabs.map((tab: any) => (
          <Pressable
            key={tab.label}
            onPress={() => setActiveTab(tab.label)}
            disabled={tab.disabled}
            //@ts-ignore
            opacity={tab.disabled ? 0.5 : 1}
            className="flex-1"
          >
            <VStack className="items-center">
              <Icon
                as={tab.icon}
                size="xl"
                className={`${activeTab === tab.label
                  ? "text-typography-900"
                  : "text-typography-400"
                  }`}
              />
              <Text
                size="md"
                numberOfLines={1}
                ellipsizeMode="tail"
                className={`${activeTab === tab.label
                  ? "text-typography-900"
                  : "text-typography-400"
                  }`}
              >
                {tab.label}
              </Text>
            </VStack>
          </Pressable>
        ))}
      </HStack>

    </>
  );
};

export default MobileBottomTabs;
