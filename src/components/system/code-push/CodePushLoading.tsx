import React, { FC } from "react";
import { View, Text, } from "../../ui";
import { ActivityIndicator } from "react-native";
import { Space } from "lucide-react-native";
interface CodePushLoadingProps {
    header?: string; // Optional prop with default value 'Downloading'
    subHeader?: string; // Optional prop with default value 'general_codePush_codePush_text'
    progress?: string; // Optional prop with default value '0%'
}
const CodePushLoading: FC<CodePushLoadingProps> = ({
    header = 'Downloading',
    subHeader = 'general_codePush_codePush_text',
    progress = '0%',
}) => {
    return (
        <View>
            <Text  >{header}</Text>
            <Space size={12} />
            <Text  >{subHeader}</Text>
            <Space size={24} />
            <ActivityIndicator size="large" />
            <Space size={24} />
            <Text  >{progress}</Text>
        </View>
    );
};

export default CodePushLoading;