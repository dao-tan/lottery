import React from "react";
import { Box, VStack, View, Icon, Pressable, Text, HStack } from "@common-ui";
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

  const numColumns = 2;
  const numRows = Math.ceil(options.length / numColumns);

  return (
    <Box className="rounded-xl border border-border-300 p-5 relative">
      {title && <Text className="font-bold text-base text-black mb-4">{title}</Text>}

      <Box style={{ position: "relative", height: numRows * 140 }}>
        {/* Vertical line */}
        {numColumns > 1 && (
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
        )}

        {/* Horizontal line(s) */}
        {[...Array(numRows - 1)].map((_, rowIndex) => (
          <View
            key={`row-${rowIndex}`}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: `${((rowIndex + 1) * 100) / numRows}%`,
              height: 1,
              backgroundColor: "#E5E7EB",
              zIndex: 1,
            }}
          />
        ))}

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
                width: `${100 / numColumns}%`,
                height: `${100 / numRows}%`,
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
export const DashboardOptions2 = ({
  options,
}: {
  options: {
    icon: any;
    label: string;
    path: keyof RootStackParamList;
    bgColor: string;
    iconColor: string;
    textColor: string;
  }[];
}) => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const navigate = (path: keyof RootStackParamList) => {
    if (!path) return;
    navigation.navigate(path);
  };

  const rows = [];
  for (let i = 0; i < options.length; i += 2) {

    rows.push(options.slice(i, i + 2));
  }
  console.log("rows", rows);

  return (
    <VStack>
      {rows.map((row, rowIndex) => (
        <HStack key={rowIndex} className="gap-4 mb-4">
          {row.map((item, colIndex) => (
            <Pressable
              key={colIndex}
              onPress={() => navigate(item.path)}
              style={{ flex: 1 }}
            >
              <Box
                style={{
                  backgroundColor: item.bgColor,
                  borderRadius: 6,
                  paddingVertical: 20,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon as={item.icon} size="xl" className={`${item.iconColor} h-7 w-7`} />
                <Text
                  className={` ${item.textColor} text-center mt-2 font-medium text-lg`}
                  numberOfLines={2}
                >
                  {item.label}
                </Text>
              </Box>
            </Pressable>
          ))}

          {/* Nếu hàng chỉ có 1 ô thì thêm khoảng trống để căn giữa */}
          {row.length === 1 && <Box style={{ flex: 1 }} />}
        </HStack>
      ))}
    </VStack>
  );
};

export const DashboardOptions3 = ({
  options,
  title,
}: {
  options: { icon: LucideIcon; label: string; path: keyof RootStackParamList }[];
  title?: string;
}) => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const navigate = (path: keyof RootStackParamList) => {
    if (path == null) return;
    navigation.navigate(path);
  };

  return (
    <Box className="rounded-xl border border-border-300 p-5 relative">
      {title && <Text className="font-bold text-base text-black">{title}</Text>}

      {/* Khu vực lưới */}
      <Box style={{ position: 'relative', flexDirection: 'row', flexWrap: 'wrap' }}>
        {/* Đường kẻ dọc */}
        <View
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: '50%',
            width: 1,
            backgroundColor: '#E5E7EB',
            zIndex: 1,
          }}
        />

        {/* Grid items */}
        {options.map((e, index) => (
          <Box
            key={index}
            style={{
              width: '50%',
              justifyContent: 'center',
              alignItems: 'center',
              paddingVertical: 20, // Thêm padding dọc để có khoảng cách nếu cần
            }}
          >
            <Pressable onPress={() => navigate(e.path)}>
              <VStack className="items-center gap-2">
                <Box className="bg-blue-200 p-5 rounded-xl">
                  <Icon
                    as={e.icon}
                    size="2xl"
                    className="text-primary"
                  />
                </Box>
                <Text
                  className="text-center text-black"
                  numberOfLines={2}
                  ellipsizeMode="tail"
                >
                  {e.label}
                </Text>
              </VStack>
            </Pressable>
          </Box>
        ))}
      </Box>
    </Box>
  );
};


export default DashboardOptions;