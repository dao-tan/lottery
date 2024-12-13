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
    const { useGetAllPrizeStructureQuery, usePrizeStructureUpdateMutation } = usePrizeStructure();
    const { data: prizeStructureRes, error, isLoading, isError } = useGetAllPrizeStructureQuery('', isUsed);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const { mutateAsync } = usePrizeStructureUpdateMutation();

    const { useGetCurrentUserQuery } = useUser();

    const { data: userRes, } = useGetCurrentUserQuery();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const handleOpenProcessPopup = (id: string) => {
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
    const options2 = [
        {
            icon: Truck,
            label: "Phiếu bàn giao BKVT",
            path: Paths.CustomerCreateScreen
        },
        {
            icon: LayoutTemplate,
            label: "Bảng liệt kê",
            path: Paths.CustomerCreateScreen
        },
        {
            icon: MonitorCheck,
            label: "Màn hình kiểm đếm vé trúng",
            path: Paths.CustomerCreateScreen
        },
    ];
    const options3 = [
        {
            icon: ClipboardCheck,
            label: "BBGN VTT giao thẩm định",
            path: Paths.CustomerCreateScreen

        },
        {
            icon: Tag,
            label: "BBGN VTT NK lưu trữ",
            path: Paths.CustomerCreateScreen

        },
        {
            icon: PieChart,
            label: "Báo cáo trả thưởng",
            path: Paths.CustomerCreateScreen

        },
    ];
    const navigationToProfileDetail = () => {

    }
    // const printTestPage = async () => {
    //     try {
    //         // Initialize the printer
    //         await SunmiPrinterLibrary.prepare();
    //         console.log("Printed successfully!");
    //     } catch (error) {
    //         console.error("Failed to print:", error);
    //     }
    // };
    return (
        <VStack className="p-4 h-full gap-4">
            <Pressable onPress={navigationToProfileDetail}>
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
            </Pressable>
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
const DashboardOptions = ({ options }: { options: { icon: LucideIcon; label: string; path: keyof RootStackParamList }[] }) => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const navigate = (path: keyof RootStackParamList) => {
        if (path == null) return;
        navigation.navigate(path);
    };

    return (
        <Box className="rounded-xl border border-border-300 p-5 bg-gray-50">
            <HStack className="flex-wrap gap-5 justify-evenly">
                {options.map((e, index) => (
                    <Pressable key={index} onPress={() => navigate(e.path)}>
                        <VStack className="items-center max-w-[100px] gap-2">
                            <Box className="bg-blue-100 p-5 rounded-xl border border-border-0">
                                <Icon
                                    as={e.icon}
                                    size="xl"
                                    className="text-typography-400 items-center text-blue-600"
                                />
                            </Box>
                            <Text className="text-center text-black">
                                {e.label}
                            </Text>
                        </VStack>
                    </Pressable>
                ))}
            </HStack>
        </Box>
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
