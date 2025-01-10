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
    Grid,
    GridItem,
    CheckIcon,
    Box,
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
    Home,
    MessageCircle,
    Plus,
    SlidersHorizontal,
    ClipboardCheck,
    ReceiptText,
    ClipboardList,
    LucideIcon,
    Truck,
    LayoutTemplate,
    MonitorCheck,
    Tag,
    PieChart,
} from "lucide-react-native";
import LogoutAlertDialog from "./logout-alert-dialog";
import { useUser } from "../../hooks/domain/user/use-user";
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
import { API_URL } from "../../services/instance";

interface CreatorData {
    icon: string;
    name: string;
    description: string;
}

const HomeScreen = () => {
    const [isUsed, setIsUsed] = useState(true);
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes, } = useGetCurrentUserQuery();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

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
    const options = [
        {
            icon: ClipboardCheck,
            label: "Bảng kê vé trúng",
            path: Paths.TicketRewardOrderAgencyScreen
        },
        {
            icon: ClipboardCheck,
            label: "Bảng kê vé công ty",
            path: Paths.TicketRewardOrderScreen
        },
        {
            icon: ClipboardCheck,
            label: t('lottery.ticketReturnOrder'),
            path: Paths.TicketReturnOrderAgencyScreen
        },
        {
            icon: ReceiptText,
            label: "Phiếu thanh toán",
            path: Paths.CustomerCreateScreen
        },
        {
            icon: ClipboardList,
            label: "Phiếu đề\nnghị chuyển khoản",
            path: Paths.CustomerCreateScreen

        },

    ];
    return (
        <VStack className="p-4 h-full gap-4">
            <HStack className="justify-between items-center" >
                <HStack space="md">
                    <Avatar size="md" >
                        <AvatarFallbackText>{userRes?.fullName}</AvatarFallbackText>
                        <AvatarImage
                            source={{
                                uri: API_URL! + userRes?.imageUrl,
                            }}
                        />
                    </Avatar>

                    <VStack>
                        <Text>{userRes?.fullName}</Text>
                        <Text>{userRes?.email}</Text>
                    </VStack>
                </HStack>
            </HStack>
            {/* {isLoading ? <Heading>Loading...</Heading> : isError ? <Heading>Error fetching todos</Heading> : ( */}
            {/* <ScrollView >
                {prizeStructureRes?.map((e, index) => {
                    return (
                        <Pressable key={index} onPress={() => handleOpenProcessPopup(e.prizeStructureId)}>
                            <Text className={` text-xl`}>
                                {e.name}
                            </Text>
                        </Pressable>
                    );
                })}
                <VStack className="gap-5">
                    <DashboardOptions options={options} />
                    <DashboardOptions options={options2} />
                    <DashboardOptions options={options3} />
                </VStack>


            </ScrollView> */}
        </VStack>


    );
};




const Section = ({ data }: { data: CreatorData[] }) => {
    return (

        <Grid className="gap-4" _extra={{
            className: 'grid-cols-9',
        }}>
            <GridItem
                className="bg-background-50 p-3 rounded-md text-center"
                _extra={{
                    className: 'col-span-3',
                }}
            >
                <Text>A</Text>
            </GridItem>
            <GridItem
                className="bg-background-50 p-3 rounded-md text-center"
                _extra={{
                    className: 'col-span-3',
                }}
            >
                <Text>B</Text>
            </GridItem>
            <GridItem
                className="bg-background-50 p-3 rounded-md text-center"
                _extra={{
                    className: 'col-span-3',
                }}
            >
                <Text>C</Text>
            </GridItem>
        </Grid>

    );
};
export default HomeScreen;
