import {
    HStack,
    Text,
    VStack,
    Box,
    RefreshControl,
    Icon,
    View,
    Button,
    ButtonText,
    Heading,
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
    Pressable,
    ActionsheetContent,
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetDragIndicatorWrapper,
    ActionsheetDragIndicator,
    ChevronLeftIcon,
} from '@common-ui';
import React, { useCallback, useState } from 'react';
import {
    useTicketReturnCountingScreen
} from "@/src/hooks/domain/return-ticket-counting-screen/useTicketReturnCountingScreen";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, FlatList, Keyboard, TouchableWithoutFeedback } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import moment from "moment";
import { debounce } from 'lodash';
import { TicketReturnCounting2stOrderDetailReturnCountingScreenRes, TicketReturnCounting2stOrderDetailUpdateStatusReq } from '../../hooks/domain/return-ticket-counting-screen/types';
import { formatCurrency } from '../../common/util/currency-format';
import { FilterIcon } from 'lucide-react-native';
import CmInput from '../../components/ui/cm-input/cm-input';
import { useTicketPeriod } from '../../hooks/domain/ticket-period/use-ticket-period';
import { useCommonCode } from '../../hooks/domain/common-code/use-common-code';
import CustomAlertDialog from '../../components/ui/custom_dialog/custom_dialog';

const ReturnTicketCountingScreenAccounting = () => {
    const [showActionsheet, setShowActionsheet] = useState(false)
    const [showConfirm, setShowConfirm] = useState(false)
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [idSelected, setIdSelected] = useState<string>();
    const [reason, setReason] = useState<string>();
    const [selectedData, setSelectedData] = useState<TicketReturnCounting2stOrderDetailReturnCountingScreenRes>();
    const [localParams, setLocalParams] = useState<{ codeNumber?: string, ticketPeriodId?: string, statusId?: string, performerId?: string }>({
        codeNumber: null,
        ticketPeriodId: null,
        statusId: null,
        performerId: null,
    });
    const [params, setParams] = useState<{ codeNumber?: string, ticketPeriodId?: string, statusId?: string, performerId?: string }>(
        {
            codeNumber: null,
            ticketPeriodId: null,
            statusId: null,
            performerId: null,
        }
    );
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isLoading: isTicketPeriodLoading, isError: isTicketPeriodError, isSuccess: getTicket } = userGetAllTicketPeriod();
    const { useCommonCodeById } = useCommonCode();
    const { data: statuses, refetch: getZone } = useCommonCodeById('CODE_NUMBER_STATUS')

    // --------- USE STATES --------- //
    const [refreshing, setRefreshing] = useState(false);

    // --------- USE STATES --------- //

    // --------- USE QUERIES, MUTATIONS --------- //
    const { useGetReportDetails } = useTicketReturnCountingScreen();
    const { data: listOfData, isLoading: isLoadingReport, isError, refetch } = useGetReportDetails(
        params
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
            setParams(prev => ({
                ...prev,
                codeNumber: value
            }));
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

    const confirmed = async (data: TicketReturnCounting2stOrderDetailReturnCountingScreenRes) => {
        setIsLoading(true);
        const payload = { ...data };
        const performReq: TicketReturnCounting2stOrderDetailUpdateStatusReq = {
            ticketReturnCounting2stOrderDetailId: payload.ticketReturnCounting2stOrderDetailId,
            codeNumber: payload.codeNumber,
            statusId: "CODE_NUMBER_STATUS_APPROVED",
            reason: null
        };
        try {
            await updateStatus({
                ticketReturnCounting2stOrderDetailId: payload.ticketReturnCounting2stOrderDetailId,
                body: performReq,
                returnTicketCountingScreenId: payload.returnTicketCountingScreens.returnTicketCountingScreenId
            });
            setIsLoading(false);
            setIdSelected(undefined);
        } catch (e) {
            setIsLoading(false);
            setIdSelected(undefined);
        }
    }
    const reject = async (data: TicketReturnCounting2stOrderDetailReturnCountingScreenRes) => {
        //  const data = listOfData?.find(t => t.ticketReturnCounting2stOrderDetailId === id);
        setIsLoading(true);
        const payload = { ...data };
        const performReq: TicketReturnCounting2stOrderDetailUpdateStatusReq = {
            ticketReturnCounting2stOrderDetailId: payload.ticketReturnCounting2stOrderDetailId,
            codeNumber: payload.codeNumber,
            statusId: "CODE_NUMBER_STATUS_REJECTED",
            reason: reason
        };
        try {
            setIsLoading(true);
            await updateStatus({
                ticketReturnCounting2stOrderDetailId: payload.ticketReturnCounting2stOrderDetailId,
                body: performReq,
                returnTicketCountingScreenId: payload.returnTicketCountingScreens.returnTicketCountingScreenId
            });
            setIsLoading(false);
            setIdSelected(undefined);
        } catch (e) {
            setIsLoading(false);
            setIdSelected(undefined);
        }

    }
    const handleClose = async () => {
        setIdSelected(null);
    }
    const handleFilter = () => {
        setParams(localParams);
        setShowActionsheet(false);
    };
    const renderSummaryItem = ({ item, index }: { item: TicketReturnCounting2stOrderDetailReturnCountingScreenRes; index: number }) => (
        <VStack key={index} className="border border-border-300 rounded-lg m-2 px-4 py-2 justify-between gap-3" space="sm">
            <Text className="text-slate-800 font-semibold text-lg"
            >
                {t('lottery.general')}
            </Text>
            <HStack className="gap-3">
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.codeNumber')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.codeNumber}
                    </Text>
                </VStack>

                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.status')}
                    </Text>
                    <HStack space="md" >
                        <VStack>
                            <Box
                                style={{ backgroundColor: item.statusColor }}
                                className={`border border-border-300 rounded-lg  py-2 px-5`}
                            >
                                <Text className='text-typography-0'>
                                    {t(item.statusName)}
                                </Text>
                            </Box>
                            <Text className='text-red-500 text-md'>
                                {t(item.reason)}
                            </Text>
                        </VStack>
                    </HStack>
                </VStack>
            </HStack>
            <HStack className="gap-3">
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('com.performer')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.performFullName}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.performDate')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item?.performDate ? moment(item?.performDate).format('DD/MM/YYYY hh:mm') : '_'}
                    </Text>
                </VStack>

            </HStack>
            <HStack className="gap-3">
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.quantityForRewardOrder')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        className='text-ellipsis truncate font-semibold'
                    >
                        {formatCurrency(item.ticketReturnQuantity)}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.actualQuantity*')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        style={{ color: item.isFulfill ? 'green' : 'red' }}
                        className='text-green-500 text-ellipsis truncate font-semibold'
                    >
                        {!item.countedQuantity ? '_' : formatCurrency(item.countedQuantity)}
                    </Text>
                </VStack>
            </HStack>
            <HStack className="gap-3">
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.redundant')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"

                    >
                        {!item.surplusQuantity ? '_' : formatCurrency(item.surplusQuantity)}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.lack')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {!item.missingQuantity ? '_' : formatCurrency(item.missingQuantity)}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('com.countingTime')}
                    </Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {item.currentTime == -1 ? '3' : item.currentTime}
                    </Text>
                </VStack>
            </HStack>
            {item.statusId !== "CODE_NUMBER_STATUS_APPROVED" ?
                <HStack className="gap-5">
                    <Button
                        className='bg-red-500  flex-1'
                        size="md"
                        variant="solid"
                        onPress={() => {
                            setSelectedData(item);
                            setReason('');
                            perform(item.ticketReturnCounting2stOrderDetailId)
                        }}
                        disabled={isLoading}
                    >
                        {!isLoading ? <ButtonText>{t("com.reject")}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                    </Button>
                    <Button
                        className='bg-primary flex-1'
                        size="md"
                        variant="solid"
                        onPress={() => {
                            setSelectedData(item);
                            setReason('');
                            setShowConfirm(true)
                        }}
                        disabled={isLoading}
                    >
                        {!isLoading ? <ButtonText>{t("com.confirm")}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                    </Button>

                </HStack>
                : <Button
                    className='bg-red-500'
                    size="md"
                    variant="solid"
                    onPress={() => {
                        setSelectedData(item);
                        setReason('');
                        perform(item.ticketReturnCounting2stOrderDetailId)
                    }}
                    disabled={isLoading}
                >
                    {!isLoading ? <ButtonText>{t("com.reject")}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                </Button>}
        </VStack>
    )
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="w-full pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <Box>
                    <MobileHeader title={t('lottery.returnTicketCountingScreenAccounting')}
                        rightComponent={
                            <Pressable onPress={() => setShowActionsheet(true)
                            }>
                                <Icon as={FilterIcon} className="text-primary" size='xl' />
                            </Pressable>
                        } />

                </Box>
                <HStack space="md" className="items-center px-4">
                    <CmInput
                        className="flex-1"
                        placeholder={t("placeholder.enterEncodedBallotCountForCounting")}
                        onInputChange={function (value: string): void {
                            debouncedSetTextSearch(value);
                        }}
                    />
                </HStack>
                {isLoadingReport ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
                    listOfData && <FlatList
                        data={listOfData}
                        renderItem={renderSummaryItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    >

                    </FlatList>
                )}
            </VStack>
            {showActionsheet && <Actionsheet isOpen={showActionsheet} onClose={handleClose}>
                <ActionsheetBackdrop />
                <ActionsheetContent className="w-full ios:pb-20 android:pb-10">
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <VStack className=" w-full">
                        <HStack
                            className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between"
                            space="md"
                        >
                            <HStack className="items-center" space="xl">
                                <Pressable
                                    onPress={() => {

                                        setShowActionsheet(false)
                                    }}
                                >
                                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                </Pressable>
                                <Text className="text-slate-900 bold" size="xl">{t('com.filterKit')}</Text>
                            </HStack>
                            <Text onPress={() => {
                                setLocalParams((prevParams) => ({
                                    ...prevParams,
                                    statusId: null,
                                    performerId: null,
                                    ticketPeriodId: null
                                }));
                            }}>{t("lottery.reset")}</Text>
                        </HStack>
                    </VStack>
                    <VStack className="py-5 gap-3">
                        <HStack className="w-full justify-between gap-5 pb-3">
                            <CmInput
                                className="flex-1"
                                label={t("lottery.ticketPeriod")}
                                type="select"
                                onInputChange={function (value: string): void {
                                    setLocalParams(prev => ({
                                        ...prev,
                                        ticketPeriodId: value
                                    }));
                                }}
                                defaultValue={localParams.ticketPeriodId}
                                options={ticketPeriods?.map((e) => ({
                                    label: e.ticketPeriodId ?? '',
                                    value: e.ticketPeriodId ?? "",
                                }))} />
                            <CmInput
                                className="flex-1"
                                label={t("lottery.status")}
                                defaultValue={localParams.statusId}
                                type="select"
                                options={statuses?.map((e) => ({
                                    label: e.name ?? '',
                                    value: e.id ?? "",
                                }))}
                                onInputChange={function (value: string): void {
                                    setLocalParams(prev => ({
                                        ...prev,
                                        statusId: value
                                    }));
                                }}
                            />
                        </HStack>

                    </VStack>
                    <Button
                        className="w-full mx-10 mt-10  "
                        size="md"
                        variant="solid"
                        onPress={handleFilter}
                    >
                        <ButtonText>{t('lottery.choose')}</ButtonText>
                    </Button>
                </ActionsheetContent>
            </Actionsheet>}
            <Modal
                isOpen={!!idSelected}
                onClose={handleClose}
                size="full"
            >
                <ModalBackdrop />
                <ModalContent>
                    <ModalHeader>
                        <Heading size="md" className="text-typography-950">
                            {t('message.confirmRejectionOfCountingResults')}
                        </Heading>

                        <ModalCloseButton onPress={handleClose}>
                            <Icon as={CloseIcon} className="stroke-background-500" />
                        </ModalCloseButton>
                    </ModalHeader>
                    {/* <ModalBody>
                        <Text size="sm" className="text-typography-500">
                            {t('message.areYouSureConfirmApprovalOfCountingResults', { codeNumber: selectedData?.codeNumber })}
                        </Text>
                    </ModalBody> */}
                    <ModalBody>
                        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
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
                        </TouchableWithoutFeedback>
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
                            onPress={() => {
                                if (!reason) return;
                                reject(selectedData)
                            }}
                        >
                            <ButtonText>{t('lottery.save')}</ButtonText>
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
            <CustomAlertDialog
                isOpen={showConfirm}
                onClose={() => setShowConfirm(false)}
                title={t('message.confirmApprovalOfCountingResults')}
                description={t('message.areYouSureConfirmRejectionOfCountingResults', { codeNumber: selectedData?.codeNumber })}
                cancelText={t('lottery.close')}
                onCancel={() => { setShowConfirm(false) }}
                onConfirm={() => { confirmed(selectedData) }}
            />
        </View>
    );
};

export default ReturnTicketCountingScreenAccounting;