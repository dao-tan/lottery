import React, {Fragment, useCallback, useMemo, useState} from 'react';
import {Box, Divider, HStack, ScrollView, Text, View, VStack,} from "@common-ui";
import {t} from "i18next";
import {
    useTicketRewardCountingScreen
} from "@/src/hooks/domain/ticket-reward-counting-screen/useTicketRewardCountingScreen";
import {z} from "zod";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import MobileHeader from "@/src/components/ui/header/header";
import {ActivityIndicator, RefreshControl} from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmFormInput from "@/src/components/ui/cm-input/cm-form-input";
import {orderBy} from "lodash";
import {RouteProp} from "@react-navigation/native";
import {RootStackParamList} from "@/src/navigation/types";
import {Paths} from "@/src/navigation/paths";
import {useTicketPeriod} from "@/src/hooks/domain/ticket-period/use-ticket-period";
import {
    TicketCountingScreenRes,
    TicketCountingSmallPrizeScreenRes
} from "@/src/hooks/domain/ticket-reward-counting-screen/types";
import CustomAlertDialog from "@/src/components/ui/custom_dialog/custom_dialog";
import CmScannerQrCode from "@/src/components/system/scanner/scaner";
import {formatCurrency} from "@/src/common/util/currency-format";
import moment from 'moment';

const EditTicketRewardCountingDetailScreen = ({route}: {
    route: RouteProp<RootStackParamList, Paths.EditTicketRewardCountingDetailScreen>
}) => {
    // use query
    const { useGetRewardedOrderDetailFromCountingScreen, useUpdateCountingScreenMutation } = useTicketRewardCountingScreen();
    const {mutateAsync: updateCountingScreenAsync, isSuccess: isUpdateCountingScreenSuccess } = useUpdateCountingScreenMutation();
    const {
        data: res,
        error,
        isLoading,
        isError,
        refetch
    } = useGetRewardedOrderDetailFromCountingScreen(route.params.id);

    // use state
    const [refreshing, setRefreshing] = React.useState(false);
    const [screenStrategy, setScreenStrategy] = useState<'small' | 'big' | undefined>();
    const [selectedCountingScreen, setSelectedCountingScreen] = useState<TicketCountingScreenRes>(null);
    const [isOperating, setIsOperating] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState<boolean>();
    const [isScannerOpen, setScannerOpen] = useState(false); // State to toggle camera
    const [scannedTicketId, setScannedTicketId] = useState<string>();


    // use form
    const ticketRewardCountingSelectSchema = z.object({
        ticketCountingScreenId: z.string()
    })

    const {
        control,
        handleSubmit,
        getValues,
        setValue,
        formState: {errors},
        reset
    } = useForm<TicketRewardCountingSelectSchemaType>({
        resolver: zodResolver(ticketRewardCountingSelectSchema),
        defaultValues: {
            ticketCountingScreenId: null
        },
    });
    type TicketRewardCountingSelectSchemaType = z.infer<typeof ticketRewardCountingSelectSchema>;

    const onRefresh = useCallback(() => {
        setRefreshing(true);

        const getData = async () => {
            await refetch();
            setRefreshing(false);
        }

        getData();
    }, []);


    // properties
    const smallTicketLimitation = 200000;
    const isSmallStrategy = screenStrategy === "small";
    const isBigStrategy = screenStrategy === "big";
    const isNoneStrategy = !screenStrategy;

    // events & call back
    const onSelectChange = (value: string) => {
        const ticketCountingScreen = res.ticketCountingScreens.find(d => d.ticketCountingScreenId === value);

        if (!ticketCountingScreen) {
            return;
        }

        if (ticketCountingScreen.prizePrice > smallTicketLimitation) {
            setScreenStrategy("big");
        } else {
            setScreenStrategy("small");
        }

        setSelectedCountingScreen(ticketCountingScreen);
    }

    const handleSave = async () => {
        setIsOperating(true);

        await updateCountingScreenAsync({
            ticketRewardedWorkOrderDetailId: selectedCountingScreen.ticketRewardedWorkOrderDetailId,
            ticketCountingScreenId: selectedCountingScreen.ticketCountingScreenId,
            body: selectedCountingScreen
        });
        setIsOperating(false);
        setIsDialogOpen(true);
    }

    const handleCloseDialog = () => {
        setIsDialogOpen(false);
    }

    const handleClose = () => {
        setIsDialogOpen(false);
    };



    if (isScannerOpen) {
        return (<CmScannerQrCode isOpen={isScannerOpen} onInputChange={(url) => {
            let result = '';
            const pathSegments = new URL(url).pathname.split('/');

            if (pathSegments.length > 1) {
                result = pathSegments[pathSegments.length - 1];
            } else {
                result = pathSegments[0];
            }

            setScannedTicketId(result);


        }} onClose={() => setScannerOpen(false)}/>)
    }

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-3">
                <Box className="md:hidden">
                    <MobileHeader
                        title={t('lottery.ticketRewardCountingScreen')}
                    />
                </Box>

                {isLoading ? <ActivityIndicator className="items-center" size="small"/> : isError ?
                    <Refresh onPress={refetch}/> : (
                        <VStack className="h-full flex-1">
                            <ScrollView refreshControl={
                                <RefreshControl refreshing={refreshing} onRefresh={onRefresh}/>
                            }>
                                <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3"
                                        space="sm">
                                    <HStack className="justify-between">
                                        <Text className="text-slate-800 font-semibold text-lg"
                                        >
                                            {t('lottery.general')}
                                        </Text>
                                    </HStack>
                                    <Divider/>

                                    <HStack className="gap-3">
                                        <VStack className="flex-1 gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.agencyName')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {res?.agencyName ? res.agencyName : '_'}
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('lottery.ticketRewardWorkOrder')}
                                            </Text>
                                            <Text
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                #{res?.ticketRewardedWorkOrderId}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-3">
                                        <VStack className="flex-1 gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('com.amountHasChecked*')}
                                            </Text>

                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail" className="text-blue-600 text-base"
                                            >
                                                <Text
                                                    className='text-green-600'>{res.totalTicketQuantity == null ? '0' : Intl.NumberFormat('vi-VN').format(res.totalTicketQuantity)}</Text>
                                            </Text>
                                        </VStack>
                                        <VStack className="flex-1 gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('com.redundant')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                <Text
                                                    className='text-blue-600'>{res.performerId == null ? '_' : Intl.NumberFormat('vi-VN').format(res.spareTicketCount)}</Text>
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-3">
                                        <VStack className="flex-1 gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('com.lack')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                <Text
                                                    className='text-red-600'>{res.performerId == null ? '_' : Intl.NumberFormat('vi-VN').format(res.missingTicketCount)}</Text>
                                            </Text>
                                        </VStack>


                                        <VStack className="flex-1 gap-3">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('com.technicalError')}
                                            </Text>
                                            <Text
                                                numberOfLines={1} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                <Text
                                                    className='text-yellow-600'>{res.performerId == null ? '_' : Intl.NumberFormat('vi-VN').format(res.defectiveQuantity ?? 0)}</Text>
                                            </Text>
                                        </VStack>
                                    </HStack>

                                    <HStack className="gap-3">
                                        <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="ticketCountingScreenId"
                                            control={control}
                                            label="lottery.chooseWinningPrize"
                                            type="select"
                                            isRequired={true}
                                            isReadOnly={isLoading}
                                            onInputChange={onSelectChange}
                                            validationSchema={ticketRewardCountingSelectSchema}
                                            options={orderBy(res.ticketCountingScreens, x => x.prizePrice).map(e =>
                                                ({
                                                    label: `${formatCurrency(e.prizePrice)} đồng`,
                                                    value: e.ticketCountingScreenId
                                                }))}
                                            errors={errors}
                                        />
                                    </HStack>
                                </VStack>


                                {getValues('ticketCountingScreenId') ? (
                                    <>
                                        {isSmallStrategy ? (
                                            <SmallScreenStrategyView key={getValues('ticketCountingScreenId')}
                                                                     ticketCountingScreen={selectedCountingScreen}
                                            />
                                        ) : (
                                            <BigScreenStrategyView
                                                key={getValues('ticketCountingScreenId')}
                                                ticketCountingScreen={selectedCountingScreen}
                                            />
                                        )}
                                    </>
                                ) : (<></>)}
                            </ScrollView>
                        </VStack>
                    )}
            </VStack>


            <CustomAlertDialog
                isOpen={isDialogOpen}
                onClose={handleCloseDialog}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
        </View>
    );
};


const SmallScreenStrategyView = ({ ticketCountingScreen }: {
    ticketCountingScreen: TicketCountingScreenRes,
}) => {
    // use state
    const [showSelected, setShowSelected] = useState<boolean>();
    const [values, setValues] = React.useState<string[]>([])
    const [selectedSmallScreens, setSelectedSmallScreens] = useState<TicketCountingSmallPrizeScreenRes[]>([]);



    // use memo

    const anySelectSmallScreens = (data: TicketCountingSmallPrizeScreenRes[]) => data.length > 0;

    const visibleDefectiveQuantityInput = useMemo(() => anySelectSmallScreens(selectedSmallScreens), [selectedSmallScreens]);


    const joinTicket = (ticketPeriodId: string, ticketNumber: string, ticketCharacter: string) => {
        return `${ticketPeriodId} ${ticketNumber} ${ticketCharacter}`
    }


    return (
        <Fragment>
            <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                <Text
                    className="text-typography-900 text-base font-medium"
                    numberOfLines={2} // Limit to 2 lines
                    ellipsizeMode="tail" // Add "..." at the end if truncated
                >
                    {t('lottery.inspectQuantity')}: <Text className="text-green-600">{!!ticketCountingScreen.ticketCountingSmallPrizeScreen?.quantity ? formatCurrency(ticketCountingScreen.ticketCountingSmallPrizeScreen.quantity) : '_'}</Text>
                </Text>

                <Divider />

                <Text
                    className="text-typography-900 text-base font-medium"
                    numberOfLines={2} // Limit to 2 lines
                    ellipsizeMode="tail" // Add "..." at the end if truncated
                >
                    {t('com.redundant')}: <Text className="text-blue-600">{!!ticketCountingScreen.ticketCountingSmallPrizeScreen?.redundantQuantity ? formatCurrency(ticketCountingScreen.ticketCountingSmallPrizeScreen.redundantQuantity) : '_'}</Text>
                </Text>

                <Divider />

                <Text
                    className="text-typography-900 text-base font-medium"
                    numberOfLines={2} // Limit to 2 lines
                    ellipsizeMode="tail" // Add "..." at the end if truncated
                >
                    {t('com.lack')}: <Text className="text-red-600">{!!ticketCountingScreen.ticketCountingSmallPrizeScreen?.missingQuantity ? formatCurrency(ticketCountingScreen.ticketCountingSmallPrizeScreen.missingQuantity) : '_'}</Text>
                </Text>

                <Divider />

                <Text
                    className="text-typography-900 text-base font-medium"
                    numberOfLines={2} // Limit to 2 lines
                    ellipsizeMode="tail" // Add "..." at the end if truncated
                >
                    {t('lottery.failQuantity')}: <Text className="text-yellow-600">{!!ticketCountingScreen.ticketCountingSmallPrizeScreen?.defectiveQuantity ? formatCurrency(ticketCountingScreen.ticketCountingSmallPrizeScreen.defectiveQuantity) : '_'}</Text>
                </Text>
            </VStack>

            <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                <Text className="text-slate-800 font-semibold text-lg"
                >
                    {t('lottery.ticketCountingScreenValidDefects')}
                </Text>

                {
                    ticketCountingScreen.ticketCountingSmallPrizeScreenValidDefects
                        .map((validDefect, index) => (
                            <VStack key={validDefect.ticketCountingSmallPrizeScreenValidDefectId} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.prize(d)')}: {validDefect.prizePrice ? formatCurrency(validDefect.prizePrice) : '_'}
                                </Text>

                                <Divider />

                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.ticketCharacterAndSerial')}: {joinTicket(validDefect.ticketPeriodId, validDefect.ticketNumber, validDefect.ticketCharacter)}
                                </Text>

                                <Divider />

                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.ticketCurrentStatus')}: {validDefect.description}
                                </Text>
                            </VStack>
                        ))
                }
            </VStack>
            <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                <Text className="text-slate-800 font-semibold text-lg"
                >
                    {t('lottery.ticketCountingScreenInvalidDefects')}
                </Text>

                {
                    ticketCountingScreen.ticketCountingSmallPrizeScreenInvalidDefects
                        .map((invalidDefect, index) => (
                            <VStack key={invalidDefect.ticketCountingSmallPrizeScreenInvalidDefectId} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.prize(d)')}: {invalidDefect.prizePrice ? formatCurrency(invalidDefect.prizePrice) : '_'}
                                </Text>

                                <Divider />

                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.quantity')}: {invalidDefect.quantity ? formatCurrency(invalidDefect.quantity) : '_'}
                                </Text>

                                <Divider />

                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('com.total(VND)')}: {invalidDefect.prizePrice ? formatCurrency(invalidDefect.prizePrice) : '_'}
                                </Text>

                                <Divider />

                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.ticketContent')}: {invalidDefect.errorTicketTypeName}
                                </Text>
                            </VStack>
                        ))
                }
            </VStack>
        </Fragment>

    )
}

const BigScreenStrategyView = ({ ticketCountingScreen }: {
    ticketCountingScreen: TicketCountingScreenRes,
}) => {
    // use query
    const {userGetAllTicketPeriod} = useTicketPeriod();

    const {
        data: ticketPeriods,
        isLoading: isTicketPeriodLoading,
        isError: isTicketPeriodError,
        refetch
    } = userGetAllTicketPeriod({ticketPeriodStatusId: 'TICKET_PERIOD_STATUS_CONFIRMED'});


    const joinTicket = (ticketPeriodId: string, ticketNumber: string, ticketCharacter: string) => {
        return `${ticketPeriodId} ${ticketNumber} ${ticketCharacter}`
    }


    return (
        <Fragment>
            <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                <Text
                    className="text-typography-900 text-base font-medium"
                    numberOfLines={2} // Limit to 2 lines
                    ellipsizeMode="tail" // Add "..." at the end if truncated
                >
                    {t('lottery.inspectQuantity')}: <Text className="text-green-600">{!!ticketCountingScreen.ticketCountingBigPrizeScreenSummary?.quantity ? formatCurrency(ticketCountingScreen.ticketCountingBigPrizeScreenSummary.quantity) : '_'}</Text>
                </Text>

                <Divider />

                <Text
                    className="text-typography-900 text-base font-medium"
                    numberOfLines={2} // Limit to 2 lines
                    ellipsizeMode="tail" // Add "..." at the end if truncated
                >
                    {t('com.redundant')}: <Text className="text-blue-600">{!!ticketCountingScreen.ticketCountingBigPrizeScreenSummary?.redundantQuantity ? formatCurrency(ticketCountingScreen.ticketCountingBigPrizeScreenSummary.redundantQuantity) : '_'}</Text>
                </Text>

                <Divider />

                <Text
                    className="text-typography-900 text-base font-medium"
                    numberOfLines={2} // Limit to 2 lines
                    ellipsizeMode="tail" // Add "..." at the end if truncated
                >
                    {t('com.lack')}: <Text className="text-red-600">{!!ticketCountingScreen.ticketCountingBigPrizeScreenSummary?.missingQuantity ? formatCurrency(ticketCountingScreen.ticketCountingBigPrizeScreenSummary.missingQuantity) : '_'}</Text>
                </Text>

                <Divider />

                <Text
                    className="text-typography-900 text-base font-medium"
                    numberOfLines={2} // Limit to 2 lines
                    ellipsizeMode="tail" // Add "..." at the end if truncated
                >
                    {t('lottery.failQuantity')}: <Text className="text-yellow-600">{!!ticketCountingScreen.ticketCountingBigPrizeScreenSummary?.defectiveQuantity ? formatCurrency(ticketCountingScreen.ticketCountingBigPrizeScreenSummary.defectiveQuantity) : '_'}</Text>
                </Text>
            </VStack>

            <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                <Text className="text-slate-800 font-semibold text-lg"
                >
                    {t('lottery.ticket')}
                </Text>

                {
                    ticketCountingScreen.ticketCountingBigPrizeScreens
                        .map((ticket, index) => (
                            <VStack key={ticket.ticketCountingBigPrizeScreenId} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.ticketPeriod')}: { ticket.ticketPeriodId }
                                </Text>

                                <Divider />

                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.rewardDate')}: { ticket.rewardDate ? moment(ticket.rewardDate).format('DD/MM/yyyy') : '_' }
                                </Text>

                                <Divider />

                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.winningNumber')}: { ticket.winningNumbers }
                                </Text>

                                <Divider />

                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.winningTicketNumber')}: { ticket.ticketNumber }
                                </Text>

                                <Divider />

                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.character')}: { ticket.ticketCharacters }
                                </Text>

                            </VStack>
                        ))
                }
            </VStack>

            <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                <Text className="text-slate-800 font-semibold text-lg"
                >
                    {t('lottery.ticketCountingScreenValidDefects')}
                </Text>

                {
                    ticketCountingScreen.ticketCountingBigPrizeScreenValidDefects
                        .map((validDefect, index) => (
                            <VStack key={validDefect.ticketCountingBigPrizeScreenValidDefectId} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.prize(d)')}: {validDefect.prizePrice ? formatCurrency(validDefect.prizePrice) : '_'}
                                </Text>

                                <Divider />

                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.ticketCharacterAndSerial')}: {joinTicket(validDefect.ticketPeriodId, validDefect.ticketNumber, validDefect.ticketCharacter)}
                                </Text>

                                <Divider />

                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.ticketCurrentStatus')}: {validDefect.description}
                                </Text>
                            </VStack>
                        ))
                }
            </VStack>


            <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                <Text className="text-slate-800 font-semibold text-lg"
                >
                    {t('lottery.ticketCountingScreenInvalidDefects')}
                </Text>

                {
                    ticketCountingScreen.ticketCountingBigPrizeScreenInvalidDefects
                        .map((invalidDefect, index) => (
                            <VStack key={invalidDefect.ticketCountingBigPrizeScreenInvalidDefectId} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.prize(d)')}: {!!invalidDefect?.prizePrice ? formatCurrency(invalidDefect.prizePrice) : '_'}
                                </Text>

                                <Divider />

                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.quantity')}: {!!invalidDefect?.quantity ? formatCurrency(invalidDefect.quantity) : '_'}
                                </Text>

                                <Divider />

                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('com.total(VND)')}: {!!invalidDefect?.prizePrice ? formatCurrency(invalidDefect.prizePrice) : '_'}
                                </Text>

                                <Divider />

                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.ticketContent')}: {invalidDefect.errorTicketTypeName}
                                </Text>
                            </VStack>
                        ))
                }
            </VStack>
        </Fragment>

    )

}

export default EditTicketRewardCountingDetailScreen;