import {
    HStack,
    Text,
    VStack,
    ScrollView,
    Input,
    InputField,
    InputSlot,
    Box,
    RefreshControl,
    Icon,
    View,
    Center,
    Button,
    ButtonText,
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogContent,
    AlertDialogHeader,
    Heading,
    AlertDialogBody,
    AlertDialogFooter,
    Modal,
    ModalBackdrop,
    ModalContent,
    ModalHeader,
    ModalCloseButton,
    ModalBody,
    FormControl,
    FormControlLabel,
    FormControlLabelText,
    Textarea,
    CloseIcon,
    TextareaInput,
    ModalFooter,
} from '@common-ui';
import React, { useCallback, useState } from 'react';
import {
    useTicketReturnCountingScreen
} from "@/src/hooks/domain/return-ticket-counting-screen/useTicketReturnCountingScreen";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, Pressable } from "react-native";
import { QrCodeIcon } from "lucide-react-native";
import Refresh from "@/src/components/ui/error/error";
import moment from "moment";
import { toDotNumberUnit } from "@/src/common/util/util";
import { debounce } from 'lodash';
import CmScannerQrCode from '../../components/system/scanner/scaner';
import { TicketReturnCounting2stOrderDetailReturnCountingScreenRes, TicketReturnCounting2stOrderDetailUpdateStatusReq } from '../../hooks/domain/return-ticket-counting-screen/types';

const ReturnTicketCountingScreenAccounting = () => {
    const [isScannerOpen, setScannerOpen] = useState(false); // State to toggle camera
    const [isProcessing, setIsProcessing] = useState<boolean>(false);
    const [idSelected, setIdSelected] = useState<string>();
    const [reason, setReason] = useState<string>();

    // --------- USE STATES --------- //
    const [textSearch, setTextSearch] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    // --------- USE STATES --------- //

    // --------- USE QUERIES, MUTATIONS --------- //
    const { useGetReportDetails } = useTicketReturnCountingScreen();
    const { data: listOfData, isLoading, isError, refetch } = useGetReportDetails(
        { codeNumber: textSearch },
    );
    // --------- USE QUERIES, MUTATIONS --------- //



    // --------- USE CALLBACK --------- //
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    // --------- USE CALLBACK --------- //
    const debouncedSetTextSearch = useCallback(
        debounce((value) => {
            setTextSearch(value);
        }, 300), // 300ms debounce
        []
    );
    const {
        useUpdateStatus,
    } = useTicketReturnCountingScreen();

    const { mutateAsync: updateStatus } = useUpdateStatus();
    const perform = (id: string) => {
        console.log(id);
        setIdSelected(id);
    }

    const confirmed = async (id: string) => {
        const data = listOfData?.find(t => t.ticketReturnCounting2stOrderDetailId === id);

        const payload = { ...data };

        setIsProcessing(true);

        const performReq: TicketReturnCounting2stOrderDetailUpdateStatusReq = {
            ticketReturnCounting2stOrderDetailId: payload.ticketReturnCounting2stOrderDetailId,
            codeNumber: payload.codeNumber,
            statusId: "CODE_NUMBER_STATUS_APPROVED",
            reason: reason
        };
        await updateStatus({
            ticketReturnCounting2stOrderDetailId: payload.ticketReturnCounting2stOrderDetailId,
            body: performReq,
            returnTicketCountingScreenId: payload.returnTicketCountingScreens.returnTicketCountingScreenId
        });
        setIsProcessing(false);
        setIdSelected(undefined);
        // navigate(id);

    }
    const handleClose = async () => {
        setIdSelected(null);
    }
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <Box>
                    <MobileHeader title={t('lottery.returnTicketCountingScreenAccounting')} />

                </Box>
                <HStack space="md" className="items-center w-full px-4">
                    <Input className="text-center  border-border-100 flex-1">
                        <InputField size="md"
                            placeholder={t("placeholder.enterEncodedBallotCountForCounting")}
                            defaultValue={textSearch}
                            onChangeText={(e) => {
                                debouncedSetTextSearch(e);
                            }}
                        />
                        {/* <InputSlot className="pr-3">
                            <Pressable onPress={() => setScannerOpen(true)}>
                                <Icon as={QrCodeIcon} size="md" className="text-gray-500" />
                            </Pressable>
                        </InputSlot> */}
                    </Input>
                </HStack>

                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
                    listOfData && <ScrollView refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>
                        <VStack className="gap-5 px-4">
                            {listOfData.map((item, index) => {
                                return (
                                    <VStack key={index} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">


                                        <HStack className="justify-between" space="md" reversed={false}>
                                            <Text
                                                className="text-typography-900 text-lg font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.codeNumber')}: {item.codeNumber}
                                            </Text>
                                        </HStack>

                                        <HStack className="justify-between" space="md" reversed={false}>
                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('com.performer')}: {item.performFullName}
                                            </Text>
                                        </HStack>

                                        <HStack className="justify-between" space="md" reversed={false}>
                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('com.performDate')}: {item.performDate ? moment(item.performDate).format('DD/MM/YYYY HH:mm') : '_'}
                                            </Text>
                                        </HStack>

                                        <HStack className="justify-between" space="md" reversed={false}>
                                            <Text
                                                className="text-typography-900 text-lg font-semibold"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.quantityForRewardOrder')}: {toDotNumberUnit(item.ticketReturnQuantity)}
                                            </Text>
                                        </HStack>

                                        <HStack className="justify-between" space="md" reversed={false}>
                                            <Text
                                                className="text-typography-900 text-lg text-green-500 font-semibold"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.actualQuantity*')}: {toDotNumberUnit(item.countedQuantity)}
                                            </Text>
                                        </HStack>

                                        <HStack className="justify-between" space="md" reversed={false}>
                                            <Text
                                                className="text-typography-900 text-lg font-semibold"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('com.redundant')}: {item.surplusQuantity ? toDotNumberUnit(item.surplusQuantity) : '_'}
                                            </Text>


                                            <Text
                                                className="text-typography-900 text-lg font-semibold"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.lack')}: {item.missingQuantity ? toDotNumberUnit(item.missingQuantity) : '_'}
                                            </Text>

                                            <Box></Box>
                                        </HStack>
                                        <HStack className="justify-between" space="md">
                                            <Center className={`border border-border-300 rounded-lg py-2 px-5 ${item.statusId === 'CODE_NUMBER_STATUS_NEW'
                                                ? "bg-gray-700" : item.statusId === 'CODE_NUMBER_STATUS_APPROVED' ? "bg-green-600" : item.statusId === 'CODE_NUMBER_STATUS_REJECTED' ? "bg-red-600"
                                                    : ""
                                                }`}>
                                                <Text
                                                    className="text-md text-white"
                                                    numberOfLines={1} // Single line with ellipses
                                                    ellipsizeMode="tail"
                                                >
                                                    {t(item.statusName)}
                                                </Text>
                                            </Center>

                                            <Center className={`border border-border-300 rounded-lg py-2 px-5`}>
                                                <Text
                                                    className="text-typography-900 text-lg font-semibold"
                                                    numberOfLines={2} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    {t('com.countingTime')}: {item.currentTime == -1 ? '3' : item.currentTime}
                                                </Text>
                                            </Center>
                                        </HStack>
                                        {/* {item.statusId !== "CODE_NUMBER_STATUS_APPROVED" ?
                                            <Button
                                                className='bg-primary flex-1'
                                                size="md"
                                                variant="solid"
                                                onPress={() => {
                                                    console.log("Approve button pressed!");
                                                }}
                                                disabled={isLoading}
                                            >
                                                <ButtonText>{t("approve")}</ButtonText>
                                            </Button>
                                            : <Button
                                                className='bg-red-500'
                                                size="md"
                                                variant="solid"
                                                onPress={() => perform(item.ticketReturnCounting2stOrderDetailId)}
                                                disabled={isLoading}
                                            >
                                                <ButtonText>{t("reject")}</ButtonText>
                                            </Button>} */}
                                    </VStack>);
                            })}
                        </VStack>

                    </ScrollView>
                )
                }
            </VStack>
            {/* <Fab
                size="lg"
                className="bg-primary hover:bg-primary-700 active:bg-primary-800"
                placement="bottom right"
                onPress={null}
            >
                <FabIcon onPress={null} as={AddIcon} className="h-4 w-4" />
            </Fab> */}
            {/* <AlertDialog isOpen={!!idSelected} onClose={() => setIdSelected(undefined)} size="sm">
                <AlertDialogBackdrop />
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <Heading size="md" className="font-semibold">
                            {t('lottery.confirmedPerformTicketRewardCounting')}
                        </Heading>
                    </AlertDialogHeader>
                    <AlertDialogBody className="mt-3 mb-4">
                        <Text size="sm">{t('lottery.doYouWantPerformTicketRewardCounting', { id: idSelected })}</Text>
                    </AlertDialogBody>
                    <AlertDialogFooter>
                        <Button variant="outline" action="secondary" onPress={() => setIdSelected(undefined)} size="sm">
                            <ButtonText>{t('lottery.cancel')}</ButtonText>
                        </Button>
                        <Button size="lg" onPress={() => confirmed(idSelected)}>
                            {!isProcessing ?
                                <ButtonText>{t('lottery.confirm')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}

                        </Button>

                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog> */}
            <Modal
                isOpen={!!idSelected}
                onClose={handleClose}
                size="md"
            >
                <ModalBackdrop />
                <ModalContent>
                    <ModalHeader>
                        <Heading size="md" className="text-typography-950">
                            {t('com.rejectProcess')}
                        </Heading>
                        <ModalCloseButton onPress={handleClose}>
                            <Icon as={CloseIcon} className="stroke-background-500" />
                        </ModalCloseButton>
                    </ModalHeader>
                    <ModalBody>
                        <FormControl className="w-full" size="sm">
                            <FormControlLabel>
                                <FormControlLabelText>
                                    {t('lottery.reason')}
                                </FormControlLabelText>
                            </FormControlLabel>
                            <Textarea>
                                <TextareaInput placeholder={t('lottery.reason')} onChangeText={(text) => {
                                    setReason(text!);
                                }} />
                            </Textarea>

                        </FormControl>
                    </ModalBody>
                    <ModalFooter>
                        <Button
                            variant="outline"
                            action="secondary"
                            onPress={handleClose}
                        >
                            <ButtonText>{t('lottery.cancel')}</ButtonText>
                        </Button>
                        <Button
                            onPress={() => confirmed(idSelected)}
                        >
                            <ButtonText>{t('lottery.save')}</ButtonText>
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </View>
    );
};

export default ReturnTicketCountingScreenAccounting;