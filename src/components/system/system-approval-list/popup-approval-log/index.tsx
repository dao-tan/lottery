import React, { useEffect, useState } from "react";
import {
    HStack,
    Text,
    Heading,
    Avatar,
    VStack,
    Icon,
    Pressable,
    Divider,
    AvatarFallbackText,
    AvatarImage,
    View,
    Modal,
    ModalBackdrop,
    ModalContent,
    CloseIcon,
    ModalBody,
    ModalCloseButton,
    ModalHeader,
    Box,
    FlatList,
    ScrollView,
} from "../../../ui";
import { useRequest } from "../../../../hooks/domain/request/use-request";
import { ProcessLogRes } from "../../../../hooks/domain/request/types";
import { API_URL } from "../../../../services/instance";
import { t } from "i18next";

interface CustomPopupApprovalLogProps {
    requestId: string,
    isOpen: boolean;
    onClose: () => void;
}
const PopupApprovalLog: React.FC<CustomPopupApprovalLogProps> = ({
    requestId, isOpen, onClose
}) => {
    const {
        useGetLogsQuery } = useRequest();
    const { data: logsRes, refetch, isSuccess } = useGetLogsQuery({
        requestId,

    }); const [logGroups, setLogGroups] = useState<{ name: string; logs: ProcessLogRes[], index: number }[]>([]);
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

            const logs = splitValues
                .filter(e => e.length > 0)
                .map((e, i) => ({
                    name: `Lần ${i + 1}`,
                    logs: e,
                    index: i,
                }));

            setLogGroups(logs);
        }
    }, [isSuccess, logsRes]);
    useEffect(() => {
        if (isOpen && requestId) {
            refetch();
        }
    }, [isOpen, requestId, refetch]);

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
                        <Heading size="md" className="text-typography-950">
                            {t('lottery.approvalProcess')}
                        </Heading>
                        <ModalCloseButton onPress={onClose}>
                            <Icon as={CloseIcon} className="stroke-background-500" />
                        </ModalCloseButton>
                    </ModalHeader>
                    <ModalBody  >
                        {logGroups == null ? null : < TabLog logGroups={logGroups ?? []} />}
                    </ModalBody>
                </ModalContent>
            </Modal>
        </>

    );
};

const TabLog = ({ logGroups }: { logGroups: { name: string; logs: ProcessLogRes[]; index: number }[] }) => {
    const [activeTab, setActiveTab] = React.useState(0);
    const activeTabGroup = logGroups[activeTab] || { logs: [], name: '', index: 0 };

    return (
        <Box className="flex-1">
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <HStack className="mx-0.5 xl:gap-5 2xl:gap-6 my-2">
                    {logGroups.map((tab) => (
                        <Pressable
                            key={tab.index}
                            className={`my-0.5 py-1 px-4 ${activeTab === tab.index ? "border-b-[3px]" : "border-b-0"} border-outline-900 hover:border-b-[3px] ${activeTab === tab.index ? "hover:border-outline-900" : "hover:border-outline-200"}`}
                            onPress={() => setActiveTab(tab.index)}
                        >
                            <Text
                                size="xl"
                                className={`${activeTab === tab.index ? "text-typography-900" : "text-typography-600"} font-medium`}
                            >
                                {tab.name}
                            </Text>
                        </Pressable>
                    ))}
                </HStack>
            </ScrollView>

            {/* Tab Content */}
            {activeTabGroup.logs.map((item, index) => (
                <LogItem key={index} log={item} isLastItem={index === activeTabGroup.logs.length - 1} />
            ))}
        </Box>
    );
};
const LogItem = ({ log, isLastItem }: {
    log: ProcessLogRes,
    isLastItem: boolean
}) => {
    console.log(log);

    return (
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
                <VStack className="gap-2">
                    <Text className=" text-base font-semibold leading-5">
                        {log.userName}
                    </Text>
                    {log.stateId === 'STARTED' && (
                        <Text >
                            {log.title} {new Date(log.createDate!).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}
                        </Text>
                    )}
                    {log.stateId === 'WAITING' && (
                        <VStack >
                            <Text >{t(log.stateName)}</Text>
                            <Text className="break-words" numberOfLines={0}>
                                {log.stepName}
                            </Text>

                        </VStack>
                    )}

                    {log.stateId === 'RETURNED' && (
                        <View className="gap-2">
                            <Text className="text-red-600 text-md">
                                {t('com.rejectProcess')} {t('com.at')}{' '}
                                {new Date(log.createDate!).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}
                            </Text>
                            {log.title && (
                                <Box
                                    className="bg-slate-300 p-3"
                                >
                                    <Text className="text-md text-black">{log.title}</Text>
                                </Box>

                            )}
                        </View>
                    )}

                    {log.stateId === 'DONE' && (
                        <View>
                            <Text className="text-green-600">
                                {t(log.stateName)} {t('com.at')}{' '}
                                {new Date(log.createDate!).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}
                            </Text>
                            {/* <Text>&bull;</Text> */}
                            <Text >{log.stepName}</Text>
                        </View>
                    )}

                    {log.stateId === 'RESTART' && (
                        <Text>
                            {t(log.stateName)} {t('com.at')}{' '}
                            {new Date(log.createDate!).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}
                        </Text>
                    )}
                </VStack>
            </HStack>
            {!isLastItem && <Divider orientation="vertical" className="h-10 items-center mx-6" />}
        </VStack>

    );
}
export default PopupApprovalLog;
