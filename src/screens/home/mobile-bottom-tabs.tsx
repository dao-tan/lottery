import { HStack, ScrollView, Text } from "../../components/ui";
import { Pressable } from "../../components/ui/pressable";
import { VStack } from "../../components/ui/vstack";
import { Icon } from "../../components/ui/icon";
import React from "react";
const MobileBottomTabs = ({ bottomTabs, activeTab, setActiveTab }: any) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ flexGrow: 1 }}
    >
      <HStack className="w-full justify-evenly">
        {bottomTabs.map((tab: any) => (
          <Pressable
            key={tab.label}
            onPress={() => setActiveTab(tab.label)}
            disabled={tab.disabled}
            className="flex-1 w-20"
            style={{ opacity: tab.disabled ? 0.5 : 1 }}
          >
            <VStack className="items-center">
              <Icon
                as={tab.icon}
                size="xl"
                className={`${activeTab === tab.label
                  ? "text-primary"
                  : "text-typography-400"
                  }`}
              />
              <Text
                size="md"
                numberOfLines={1}
                ellipsizeMode="tail"
                className={`${activeTab === tab.label
                  ? "text-primary"
                  : "text-typography-400"
                  }`}
              >
                {tab.label}
              </Text>
            </VStack>
          </Pressable>
        ))}
      </HStack>
    </ScrollView>
  );
};
export default MobileBottomTabs;
