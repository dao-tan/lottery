import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../../../navigation/types";
import { useNavigation } from "@react-navigation/native";
import { ArrowLeftIcon, ChevronLeftIcon, HStack, Icon, Pressable, Text } from "../../ui";
import React, { useState } from "react";

type MobileHeaderProps = {
    title: string;
    rightComponent?: React.ReactNode;
};

const MobileHeader = ({ title, rightComponent }: MobileHeaderProps) => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [isPressed, setIsPressed] = useState(false);

    return (
        <HStack
            className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between flex-wrap w-full"
            space="md"
        >
            {/* Left Section */}
            <HStack className="items-center" space="md" style={{ flex: 1 }}>
                <Pressable
                    onPress={() => {
                        if (navigation.canGoBack()) {
                            navigation.goBack();
                        }
                    }}
                    // onPressIn={() => setIsPressed(true)}
                    // onPressOut={() => setIsPressed(false)}
                    className={`p-2 rounded-full bg-background-50 ${isPressed ? 'bg-background-200' : ''}`}
                >
                    <Icon as={ChevronLeftIcon} className="text-slate-900" size="xl" />
                </Pressable>
                <Text
                    className="text-slate-900 bold"
                    size="xl"
                    numberOfLines={2} // Limit text to 1 line
                    ellipsizeMode="tail" // Show ellipsis when text overflows
                    style={{ flexShrink: 1 }} // Ensure text shrinks properly
                >
                    {title}
                </Text>
            </HStack>

            {/* Right Section */}
            {rightComponent && (
                <HStack className="items-center">
                    {rightComponent}
                </HStack>
            )}
        </HStack>
    );
};

export default MobileHeader;
