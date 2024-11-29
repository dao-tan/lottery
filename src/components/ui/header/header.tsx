import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../../../navigation/types";
import { useNavigation } from "@react-navigation/native";
import { ArrowLeftIcon, ChevronLeftIcon, HStack, Icon, Pressable, Text } from "../../ui";
import React from "react";

type MobileHeaderProps = {
    title: string;
};

const MobileHeader = ({ title }: MobileHeaderProps) => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    return (
        <HStack
            className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between"
            space="md"
        >
            <HStack className="items-center" space="xl">
                <Pressable
                    onPress={() => {
                        navigation.goBack();
                    }}
                >
                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                </Pressable>
                <Text className="text-slate-900 bold" size="xl" >{title}</Text>
            </HStack>
        </HStack>
    );
};
export default MobileHeader;
