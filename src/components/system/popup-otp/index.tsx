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
} from "../../ui";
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
import { useRequest } from "../../../hooks/domain/request/use-request";
import { ProcessLogRes } from "../../../hooks/domain/request/type";
interface CustomPopupApprovalLogProps {
    requestId: string,
    isOpen: boolean;
    onClose: () => void;
}
const SystemOtpPopup: React.FC<CustomPopupApprovalLogProps> = ({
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
                    </ModalBody>
                </ModalContent>
            </Modal>
        </>

    );
};
export default SystemOtpPopup;