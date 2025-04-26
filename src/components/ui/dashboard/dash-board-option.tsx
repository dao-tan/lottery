import React from "react";
import { Pressable, Text } from "react-native";
import { Box, VStack, View, Icon } from "@common-ui";
import { useNavigation } from "@react-navigation/native";
import type { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../../../navigation/types";
import { LucideIcon } from "lucide-react-native";

type DashboardOptionItem = {
  icon: LucideIcon;
  label: string;
  path: keyof RootStackParamList;
};

type DashboardOptionsProps = {
  options: DashboardOptionItem[];
  title?: string;
};

const DashboardOptions = ({ options, title }: DashboardOptionsProps) => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const navigate = (path: keyof RootStackParamList) => {
    if (!path) return;
    navigation.navigate(path);
  };

  return (
    <Box className="rounded-xl border border-border-300 p-5 relative">
      {title && <Text className="font-bold text-base text-black mb-4">{title}</Text>}

      <Box style={{ position: "relative", height: 300 }}>
        {/* Vertical line */}
        <View
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: "50%",
            width: 1,
            backgroundColor: "#E5E7EB",
            zIndex: 1,
          }}
        />
        {/* Horizontal line */}
        <View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "50%",
            height: 1,
            backgroundColor: "#E5E7EB",
            zIndex: 1,
          }}
        />

        <Box
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            width: "100%",
            height: "100%",
          }}
        >
          {options.map((item, index) => (
            <Box
              key={index}
              style={{
                width: "50%",
                height: "50%",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Pressable onPress={() => navigate(item.path)}>
                <VStack className="items-center gap-2">
                  <Box className="bg-blue-200 p-5 rounded-xl">
                    <Icon as={item.icon} size="2xl" className="text-primary" />
                  </Box>
                  <Text
                    className="text-center text-black"
                    numberOfLines={2}
                    ellipsizeMode="tail"
                  >
                    {item.label}
                  </Text>
                </VStack>
              </Pressable>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardOptions;