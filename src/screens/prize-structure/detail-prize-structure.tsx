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
    Box,
    Badge,
    BadgeText,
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
import { Paths } from "../../navigation/paths";
import { RootStackParamList } from "../../navigation/types";
import { RouteProp } from "@react-navigation/native";
import MobileHeader from "../../components/ui/header/header";
import {
    Table,
    TableHeader,
    TableBody,
    TableFooter,
    TableHead,
    TableRow,
    TableData,
    TableCaption,
} from '../../components/ui';
import CmProcess from "../../components/system/system-approval-list/cm-process";
import { PrizeStructureUpdateReq } from "../../hooks/domain/prize-structure/types";
const DetailPrizeStructure = ({ route }: { route: RouteProp<RootStackParamList, Paths.DetailPrizeStructure> }) => {
    const [requestId, setRequestId] = useState('');
    const [isUsed, setIsUsed] = useState(true);
    const { useGetAllPrizeStructureQuery, usePrizeStructureUpdateMutation, usePrizeStructureByIdQuery } = usePrizeStructure();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const { mutateAsync } = usePrizeStructureUpdateMutation();
    const { data: prizeStructureByIdRes, error: prizeStructureByIdIsError, isLoading: prizeStructureIsLoading, isSuccess, refetch: getPrizeStructure } = usePrizeStructureByIdQuery(route.params.id);
    const handleClose = () => setIsDialogOpen(false);
    const handleOpenProcessPopup = async () => {
        setIsDialogOpen(true)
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
        const prizeStructureUpdateReq = prizeStructureByIdRes as PrizeStructureUpdateReq;
        prizeStructureUpdateReq.requestId = requestId;
        console.log(prizeStructureUpdateReq);

        try {
            const res = await mutateAsync({ id: prizeStructureUpdateReq.prizeStructureId, body: prizeStructureUpdateReq });
            console.log('AAAA', res);
            setRequestId(requestId);
        } catch (e) {
            console.log(e);
            setRequestId('')
        }
    }
    useEffect(() => {
        if (isSuccess && prizeStructureByIdRes?.requestId != null) {
            setRequestId(prizeStructureByIdRes?.requestId!);
        }
    }, []);
    return (
        <VStack className="h-full w-full bg-background-0">
            <Box className="md:hidden">
                <MobileHeader title={t('lottery.prizeStructureDetail')} />
            </Box>
            <ScrollView>
                {prizeStructureIsLoading ? <Heading>Loading...</Heading> : prizeStructureByIdIsError ? <Heading>Error fetching todos</Heading> : (
                    <View className="m-5 gap-2">
                        {requestId != '' ? <CmProcess requestId={requestId} modelChange={function (value: string): void {
                            throw new Error("Function not implemented.");
                        }} /> : null}

                        <Text className="text-dark ">{t('lottery.prizeStructureName')}</Text>
                        <Text> {prizeStructureByIdRes?.name}</Text>
                        <HStack className="justify-between">
                            <VStack>
                                <Text className="text-dark ">{t('lottery.faceValue')}</Text>
                                <Text>{prizeStructureByIdRes?.ticketTypePricePrice}</Text>
                            </VStack>
                            <VStack>
                                <Text className="text-dark ">{t('lottery.applicableDate')}</Text>
                                <Text>{prizeStructureByIdRes?.appliedDate == null ? '' : new Date(prizeStructureByIdRes?.appliedDate!).toLocaleDateString()}</Text>
                            </VStack>
                        </HStack>
                        <Text className="text-dark ">
                            {t('lottery.status')}
                        </Text>
                        <Box className="bg-gray-700 p-2 w-[20%]">
                            <Text className="text-typography-0">{prizeStructureByIdRes?.prizeStructureStatus}</Text>
                        </Box>
                        <ScrollView horizontal={true}>
                            <Box className="p-3 bg-background-0 rounded-lg overflow-hidden">
                                <Table className="w-[1000px]">
                                    <TableHeader>
                                        <TableRow className="border-b-0 bg-background-0 hover:bg-background-0">
                                            <TableHead className="font-bold">Order id</TableHead>
                                            <TableHead>Items</TableHead>
                                            <TableHead>Name</TableHead>
                                            <TableHead>City</TableHead>
                                            <TableHead>Order price</TableHead>
                                            <TableHead>Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        <TableRow className="border-b-0 bg-background-50">
                                            <TableData>5771</TableData>
                                            <TableData>3</TableData>
                                            <TableData>Rajesh Kumar</TableData>
                                            <TableData>New Jersey</TableData>
                                            <TableData>$ 200</TableData>
                                            <TableData>
                                                <Badge
                                                    size="sm"
                                                    action="success"
                                                    className="w-fit justify-center"
                                                >
                                                    <BadgeText>Completed</BadgeText>
                                                </Badge>
                                            </TableData>
                                        </TableRow>
                                        <TableRow className="border-b-0 hover:bg-background-0">
                                            <TableData>5231</TableData>
                                            <TableData>2</TableData>
                                            <TableData>Priya Sharma</TableData>
                                            <TableData>Austin</TableData>
                                            <TableData>$ 150</TableData>
                                            <TableData>
                                                <Badge size="sm" action="info" className="w-fit justify-center">
                                                    <BadgeText>Processing</BadgeText>
                                                </Badge>
                                            </TableData>
                                        </TableRow>
                                        <TableRow className="border-b-0 bg-background-50">
                                            <TableData>5771</TableData>
                                            <TableData>3</TableData>
                                            <TableData>Ravi Patel</TableData>
                                            <TableData>Seattle</TableData>
                                            <TableData>$ 215</TableData>
                                            <TableData>
                                                <Badge
                                                    size="sm"
                                                    action="warning"
                                                    className="w-fit justify-center"
                                                >
                                                    <BadgeText>Shipped</BadgeText>
                                                </Badge>
                                            </TableData>
                                        </TableRow>
                                        <TableRow className="border-b-0 hover:bg-background-0">
                                            <TableData>5231</TableData>
                                            <TableData>4</TableData>
                                            <TableData>Ananya Gupta</TableData>
                                            <TableData>California</TableData>
                                            <TableData>$ 88</TableData>
                                            <TableData>
                                                <Badge size="sm" action="info" className="w-fit justify-center">
                                                    <BadgeText>Processing</BadgeText>
                                                </Badge>
                                            </TableData>
                                        </TableRow>
                                        <TableRow className="border-b-0 bg-background-50">
                                            <TableData>5771</TableData>
                                            <TableData>3</TableData>
                                            <TableData>Arjun Singh</TableData>
                                            <TableData>Seattle</TableData>
                                            <TableData>$ 115</TableData>
                                            <TableData>
                                                <Badge
                                                    size="sm"
                                                    action="success"
                                                    className="w-fit justify-center"
                                                >
                                                    <BadgeText>Completed</BadgeText>
                                                </Badge>
                                            </TableData>
                                        </TableRow>
                                        <TableRow className="border-b-0 bg-background-0 hover:bg-background-0 items-center">
                                            <TableData>5771</TableData>
                                            <TableData>3</TableData>
                                            <TableData>Nisha Verma</TableData>
                                            <TableData>Seattle</TableData>
                                            <TableData>$ 115</TableData>
                                            <TableData>
                                                <Badge size="sm" action="info" className="w-fit justify-center ">
                                                    <BadgeText>Processing</BadgeText>
                                                </Badge>
                                            </TableData>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </Box>
                        </ScrollView>
                    </View>)}
            </ScrollView>
            <Button className="mx-3" size="md" variant="solid" action="primary" onPress={handleOpenProcessPopup} >
                <ButtonText>{t('lottery.save')}</ButtonText>
            </Button>
            < SystemApprovalListPopup
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                title={t('lottery.resend')}
                description={t('lottery.pleaseTryAgainLater')}
                cancelText={t('lottery.close')}
                onRequestIdReceived={async (requestId) => {
                    console.log("Received Request ID:", requestId);
                    if (requestId) {
                        // await  getPrizeStructure();
                        await handleUpdate(requestId);
                    }
                }}
                processTypeId={'PAGE_COLUMN_CONFIG_PRIZE_STRUCTURE'} />
        </VStack>
    );
};

export default DetailPrizeStructure;
