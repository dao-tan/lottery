import React, { useEffect, useState } from "react";
import {
    HStack,
    Text,
    Heading,
    Avatar,
    VStack,
    Link,
    Icon,
    Pressable,
    Divider,
    Button,
    ButtonText,
    AvatarFallbackText,
    AvatarImage,
    LinkText,
    ScrollView,
    View,
    Center,
    Modal,
    ModalBackdrop,
    ModalContent,
    CloseIcon,
    ModalBody,
    ModalCloseButton,
    ModalFooter,
    ModalHeader,
    FormControl,
    FormControlError,
    FormControlErrorIcon,
    FormControlErrorText,
    FormControlLabel,
    FormControlLabelText,
    Select,
    SelectBackdrop,
    SelectContent,
    SelectDragIndicator,
    SelectDragIndicatorWrapper,
    SelectIcon,
    SelectInput,
    SelectItem,
    SelectPortal,
    SelectTrigger,
    Input,
    InputField,
    CopyIcon,
    Box,
    FlatList,
} from "../../../ui";
import {
    Blinds,
    ChevronRight,
    Settings,
    Tablets,
    User,
    MessageCircleQuestionIcon,
    HeadsetIcon,
    AlertCircle,
    ChevronDownIcon,
} from "lucide-react-native";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { useRequest } from "../../../../hooks/domain/request/use-request";
import { ProcessLogRes } from "../../../../hooks/domain/request/type";
import { API_URL } from "../../../../services/instance";
interface CustomPopupApprovalLogProps {
    requestId: string,
    isOpen: boolean;
    onClose: () => void;
}
const PopupApprovalLog: React.FC<CustomPopupApprovalLogProps> = ({
    requestId, isOpen, onClose
}) => {
    const [isUsed, setIsUsed] = useState(true);
    const {
        useGetLogsQuery } = useRequest();
    const { data: logsRes, error, isLoading, isError, isSuccess } = useGetLogsQuery({ requestId });
    const [logGroups, setLogGroups] = useState<{ name: string; logs: ProcessLogRes[], index: number }[]>([]);
    useEffect(() => {
        if (isSuccess) {
            const splitValues = logsRes.reduce<ProcessLogRes[][]>((m, o) => {
                if (o.stateId === 'RETURNED') {
                    m[m.length - 1].push(o);
                    m.push([]);
                } else {
                    m[m.length - 1].push(o);
                }
                return m;
            }, [[]]);

            const test = splitValues
                .filter(e => e.length > 0)
                .map((e, i) => ({
                    name: `Lần ${i + 1}`,
                    logs: e,
                    index: i,
                }));

            setLogGroups(test);
        }
    }, [isSuccess, logsRes]);

    return (
        <>
            <Modal
                isOpen={isOpen}
                onClose={onClose}
                size="full"

            >
                <ModalBackdrop />
                <ModalContent >
                    <ModalHeader className="gap-2 items-start">
                        <VStack className="gap-1">
                            <Heading size="md" className="text-typography-950">
                                Invite your team
                            </Heading>
                            <Text size="sm" className="text-typography-500">
                                You have created a new project! Invite colleagues to collaborate
                                on this project.
                            </Text>
                        </VStack>
                        <ModalCloseButton onPress={onClose}>
                            <Icon as={CloseIcon} className="stroke-background-500" />
                        </ModalCloseButton>
                    </ModalHeader>
                    <ModalBody
                        className="mb-0"
                        contentContainerClassName="gap-4 space-between flex-row items-center"
                    >
                        {logGroups == null ? null : < TabLog logGroups={logGroups ?? []} />}
                    </ModalBody>
                </ModalContent>
            </Modal>
        </>

    );
};
const TabLog = ({ logGroups }: {
    logGroups: {
        name: string;
        logs: ProcessLogRes[];
        index: number;
    }[]
}) => {
    const [activeTab, setActiveTab] = React.useState(0);
    const activeTabGroup = logGroups[activeTab] || { logs: [], name: '', index: 0 };

    return (
        <Box className="border-b border-outline-50 md:border-b-0 md:border-transparent">
            <Box className="py-5">
                <HStack space="lg" className="mx-0.5 xl:gap-5 2xl:gap-6 my-2">
                    <View>
                        {logGroups.map((tab) => (
                            <Pressable
                                key={tab.index}
                                className={`my-0.5 py-1 ${activeTab === tab.index ? "border-b-[3px]" : "border-b-0"} border-outline-900 hover:border-b-[3px] ${activeTab === tab.index
                                    ? "hover:border-outline-900"
                                    : "hover:border-outline-200"} `}
                                onPress={() => setActiveTab(tab.index)}
                            >
                                <Text
                                    size="xl"
                                    className={`${activeTab === tab.index
                                        ? "text-typography-900"
                                        : "text-typography-600"} font-medium`}
                                >
                                    {tab.name}
                                </Text>
                            </Pressable>

                        ))}
                        <FlatList
                            data={activeTabGroup.logs}
                            keyExtractor={(item, index) => `${index}`}
                            renderItem={({ item }) => <LogItem log={item} />}
                        />

                    </View>

                </HStack>
            </Box>
        </Box>
    );
};
const LogItem = ({ log }: {
    log: ProcessLogRes
}) => {
    return (
        <View>
            <Divider orientation="vertical" className="h-10 items-center" />
            <VStack className="relative flex flex-auto">
                <HStack>
                    <VStack className="mr-3">
                        <Avatar size="md" >
                            <AvatarFallbackText>{log.userName}</AvatarFallbackText>
                            <AvatarImage
                                source={{
                                    uri: API_URL! + log?.userImageUrl,
                                }}
                            />
                        </Avatar>
                    </VStack>
                    <VStack className="gap-1">
                        <Text className=" text-base font-semibold leading-5">
                            {log.userName}
                        </Text>
                        <View >
                            {/* STARTED State */}
                            {log.stateId === 'STARTED' && (
                                <Text >
                                    {log.title} {new Date(log.createDate!).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}
                                </Text>
                            )}
                            {/* WAITING State */}
                            {log.stateId === 'WAITING' && (
                                <View >
                                    <Text >{log.stateName}</Text>
                                    <Text>{log.stepName}</Text>
                                </View>
                            )}

                            {/* RETURNED State */}
                            {log.stateId === 'RETURNED' && (
                                <View>
                                    <Text>
                                        {'com.rejectProcess'} {'com.at'}{' '}
                                        {new Date(log.createDate!).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}
                                    </Text>
                                    {log.title && (
                                        <View >
                                            <Text>{log.title}</Text>
                                        </View>
                                    )}
                                </View>
                            )}

                            {/* DONE State */}
                            {log.stateId === 'DONE' && (
                                <View>
                                    <Text>
                                        {log.stateName} {'com.at'}{' '}
                                        {new Date(log.createDate!).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}
                                    </Text>
                                    <Text>&bull;</Text>
                                    <Text >{log.stepName}</Text>
                                </View>
                            )}

                            {/* RESTART State */}
                            {log.stateId === 'RESTART' && (
                                <Text >
                                    {log.stateName} {'com.at'}{' '}
                                    {new Date(log.createDate!).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}
                                </Text>
                            )}
                        </View>
                    </VStack>
                </HStack>

            </VStack>

        </View>
    );
}
const MobileTopTabs = ({ topTabs, activeTab, setActiveTab }: any) => {
    return (
        <HStack className="content-center absolute top-0 justify-between w-full py-3 px-6">
            {topTabs.map((tab: any) => {
                return (
                    <Pressable
                        key={tab.label}
                        onPress={() => {
                            setActiveTab(tab.label);
                        }}
                        disabled={tab.disabled}
                        //@ts-ignore
                        opacity={tab.disabled ? 0.5 : 1}
                    >
                        <VStack className="items-center">
                            <Icon
                                as={tab.icon}
                                size="md"
                                className={`${activeTab === tab.label
                                    ? "text-typography-900"
                                    : "text-typography-400"
                                    }`}
                            />
                            <Text
                                size="xs"
                                className={`${activeTab === tab.label
                                    ? "text-typography-900"
                                    : "text-typography-400"
                                    }`}
                            >
                                {tab.label}
                            </Text>
                        </VStack>
                    </Pressable>
                );
            })}
        </HStack>
    );
};
export default PopupApprovalLog;
