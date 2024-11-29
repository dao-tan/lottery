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
} from "../../components/ui";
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
import LogoutAlertDialog from "./LogoutAlertDialog";
import { useUser } from "../../hooks/domain/user/use-user";
import { UserDetailRes } from "../../hooks/domain/user/types";
import { usePrizeStructure } from "../../hooks/domain/prize-structure/use-prize-structure";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import { t } from "i18next";
import SystemApprovalListPopup from "../../components/system/system-approval-list/popup-approval-list";
import ModalComponent from "../../components/system/modal/modal";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { RootStackParamList } from "../../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { Paths } from "../../navigation/paths";

const HomeScreen = () => {
    const [isUsed, setIsUsed] = useState(true);
    const { useGetAllPrizeStructureQuery, usePrizeStructureUpdateMutation } = usePrizeStructure();
    const { data: prizeStructureRes, error, isLoading, isError } = useGetAllPrizeStructureQuery('', isUsed);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const { mutateAsync } = usePrizeStructureUpdateMutation();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const handleClose = () => setIsDialogOpen(false);
    const handleOpenProcessPopup = async (id: string) => {
        console.log(id);
        navigation.navigate(Paths.DetailPrizeStructure, { id })
    }
    type userSchemaDetails = z.infer<typeof userSchema>;
    const userSchema = z.object({
        process: z
            .string()
            .min(1, "Country is required")
            .max(100, "Country must be less than 100 characters"),
    });
    const {
        control,
        formState: { errors },
        handleSubmit,
        reset,
    } = useForm<userSchemaDetails>({
        resolver: zodResolver(userSchema),
    });
    const handleUpdate = async (requestId: string) => {

        // const res = await mutateAsync({ id: requestId, body: descriptionProcess });
    }
    return (
        <VStack className="h-full items-center bg-background-0 m-5">
            {isLoading ? <Heading>Loading...</Heading> : isError ? <Heading>Error fetching todos</Heading> : (
                <View>
                    {prizeStructureRes?.map(e => {
                        return (
                            <Pressable key={e.prizeStructureId} onPress={() => handleOpenProcessPopup(e.prizeStructureId)}>
                                <Text className={`mb-2 text-xl ${e.name ? 'line-through' : ''}`}>
                                    {e.name}
                                </Text>
                            </Pressable>
                        );
                    })}

                </View>)}


        </VStack>


    );
};

export default HomeScreen;
