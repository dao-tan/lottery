import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../../../navigation/types";
import { useNavigation } from "@react-navigation/native";
import { ArrowLeftIcon, ChevronLeftIcon, HStack, Icon, Pressable, Text } from "../../ui";
import React from "react";

type MobileHeaderProps = {
    title: string;
    rightComponent?: React.ReactNode;
};

const MobileHeader = ({ title, rightComponent }: MobileHeaderProps) => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    return (
        <HStack
            className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between"
            space="md"
        >
            {/* Phần bên trái */}
            <HStack className="items-center" space="xl">
                <Pressable
                    onPress={() => {
                        navigation.goBack();
                    }}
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
