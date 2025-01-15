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
            className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between flex-wrap"
            space="md"
        >
            {/* Phần bên trái */}
            <HStack className="items-center" space="md">
                <Pressable
                    onPress={() => {
                        navigation.goBack();
                    }}
                    onPressIn={() => setIsPressed(true)}
                    onPressOut={() => setIsPressed(false)}
                    className={`p-2 rounded-full bg-background-50 ${isPressed ? 'bg-background-200' : ''}`}
                >
                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                </Pressable>
                <Text className="text-slate-900 bold" size="xl">{title}</Text>
            </HStack>

            {/* Phần bên phải */}
            {rightComponent && (
                <HStack className="items-center">
                    {rightComponent}
                </HStack>
            )}
        </HStack>
    );
};
export default MobileHeader;
