import React, {Fragment, useCallback, useEffect, useState} from 'react';
import {Box, Button, ButtonText, Divider, Fab, FabIcon, HStack, ScrollView, Text, View, VStack,} from "@common-ui";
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
import _, {cloneDeep, orderBy} from "lodash";
import {RouteProp, useNavigation} from "@react-navigation/native";
import {Actions, RootStackParamList} from "@/src/navigation/types";
import {Paths} from "@/src/navigation/paths";
import {TicketCountingScreenRes} from "@/src/hooks/domain/ticket-reward-counting-screen/types";
import CustomAlertDialog from "@/src/components/ui/custom_dialog/custom_dialog";
import CmScannerQrCode from "@/src/components/system/scanner/scaner";
import {formatCurrency} from "@/src/common/util/currency-format";
import {Edit} from "lucide-react-native";
import {TicketRewardRes} from "@/src/hooks/domain/ticket-reward/types";
import {useTicketReward} from "@/src/hooks/domain/ticket-reward/use-ticket-reward";
import SmallScreenStrategyView from "@/src/screens/ticket-reward-counting-screen/smallScreenView";
import BigScreenStrategyView from "@/src/screens/ticket-reward-counting-screen/bigScreenView";

const EditTicketRewardCountingDetailScreen = ({ route }: {
    route: RouteProp<RootStackParamList, Paths.EditTicketRewardCountingDetailScreen>
}) => {
    // use query
    const { useGetRewardedOrderDetailFromCountingScreen, useUpdateCountingScreenMutation, useMarkCompleteMutation } = useTicketRewardCountingScreen();
    const { mutateAsync: updateCountingScreenAsync, isSuccess: isUpdateCountingScreenSuccess } = useUpdateCountingScreenMutation();
    const {
        data: res,
        error,
        isLoading,
        isError,
        refetch
    } = useGetRewardedOrderDetailFromCountingScreen(route.params.id);

    const {
        mutateAsync: markCompleteAsync
    } = useMarkCompleteMutation();

    // use state

    const [refreshing, setRefreshing] = React.useState(false);
    const [screenStrategy, setScreenStrategy] = useState<'small' | 'big' | undefined>();
    const [selectedCountingScreen, setSelectedCountingScreen] = useState<TicketCountingScreenRes>(null);
    const [defaultSelectedCountingScreen, setDefaultSelectedCountingScreen] = useState<TicketCountingScreenRes>(null);


    const [isMutating, setIsMutating] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState<boolean>();
    const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState<boolean>();
    const [isScannerOpen, setScannerOpen] = useState(false); // State to toggle camera
    const [ticketReward, setTicketReward] = useState<TicketRewardRes | null>(null);
    const [scannedTicketId, setScannedTicketId] = useState<string>();
    const [action, setAction] = useState<Actions>(Actions.View);
    const [isConfirm, setIsConfirm] = useState<boolean>(false);


    // use query
    const {
        useCheckAdvancedRewardByTicketIdQuery
    } = useTicketReward();

    const {data: ticketRewardScanned} = useCheckAdvancedRewardByTicketIdQuery({id: scannedTicketId})


    // use navigate
    const navigation = useNavigation();

    // use form
    const ticketRewardCountingSelectSchema = z.object({
        ticketCountingScreenId: z.string()
    })

    const {
        control,
        handleSubmit,
        getValues,
        setValue,
        formState: { errors },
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
    const smallTicketLimitation = 100000;
    const isSmallStrategy = screenStrategy === "small";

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
        setDefaultSelectedCountingScreen(cloneDeep(ticketCountingScreen));
    }


    const handleCloseDialog = () => {
        setIsDialogOpen(false);
    }


    const handleClose = () => {
        setIsDialogOpen(false);
    };

    const handleCloseConfirmDialog = () => {
        setIsConfirmDialogOpen(false);
    }


    const handleCloseConfirm = () => {
        setIsConfirmDialogOpen(false);
    };

    const handleConfirmDialog = () => {
        setIsConfirmDialogOpen(false);
        setIsConfirm(true);
    }


    useEffect(() => {
        if (!ticketRewardScanned)
        {
            return;
        }


        setTicketReward({...ticketRewardScanned});
    }, [ticketRewardScanned]);


    useEffect(() => {
        if (!isConfirm)
        {
            return;
        }

        const handleAsync = async () => {
            try {
                const resp = await markCompleteAsync({
                    ticketRewardedWorkOrderDetailId: route.params.id
                });

                navigation.navigate(Paths.TicketRewardCountingScreen);
            } catch (e) {

            }
        }

        handleAsync();

    }, [isConfirm]);





    const onEdit = () => {
        setAction(Actions.Edit);
    }


    const handleSave = async () => {
        try {
            let payload = {
                ...selectedCountingScreen
            }

            payload.defectiveQuantity = _.sumBy(payload.ticketCountingSmallPrizeScreenInvalidDefects, x => x.quantity) + _.sumBy(payload.ticketCountingBigPrizeScreenInvalidDefects, x => x.quantity);

            if (payload.ticketCountingSmallPrizeScreens)
            {
                const calculate = payload.ticketCountingSmallPrizeScreens.quantity - selectedCountingScreen.ticketQuantity;

                if (calculate < 0)
                {
                    payload.ticketCountingSmallPrizeScreens.missingQuantity = 0 - calculate;
                }

                if (calculate > 0)
                {
                    payload.ticketCountingSmallPrizeScreens.redundantQuantity = calculate;
                }

                if (calculate == 0)
                {
                    payload.ticketCountingSmallPrizeScreens.redundantQuantity = calculate;
                    payload.ticketCountingSmallPrizeScreens.missingQuantity = calculate;
                }

            }

            else if (payload.ticketCountingBigPrizeScreenSummary) {

                const calculate = payload.ticketCountingBigPrizeScreenSummary.quantity - selectedCountingScreen.ticketQuantity;
                if (calculate < 0)
                {
                    payload.ticketCountingBigPrizeScreenSummary.missingQuantity = 0 - calculate;
                }

                if (calculate > 0)
                {
                    payload.ticketCountingBigPrizeScreenSummary.redundantQuantity = calculate;
                }

                if (calculate == 0)
                {
                    payload.ticketCountingBigPrizeScreenSummary.redundantQuantity = calculate;
                    payload.ticketCountingBigPrizeScreenSummary.missingQuantity = calculate;
                }

            }


            setIsMutating(true);
            await updateCountingScreenAsync({
                ticketRewardedWorkOrderDetailId: selectedCountingScreen.ticketRewardedWorkOrderDetailId,
                ticketCountingScreenId: selectedCountingScreen.ticketCountingScreenId,
                body: payload,
            });
            setIsMutating(false);
            setIsDialogOpen(true);
            setAction(Actions.View);

        } catch (err) {
            setIsMutating(false);
        }
    }

    const handleCancel = () => {
        setSelectedCountingScreen({
            ...defaultSelectedCountingScreen
        })
        setAction(Actions.View);
    }

    if (isScannerOpen) {
        return (<CmScannerQrCode isOpen={isScannerOpen} onInputChange={(url) => {
            let result = '';

            try {
                const pathSegments = new URL(url).pathname.split('/');

                if (pathSegments.length > 1) {
                    result = pathSegments[pathSegments.length - 1];
                } else {
                    result = pathSegments[0];
                }
            } catch (e) {

            }

            setScannedTicketId(result);


        }} onClose={() => setScannerOpen(false)} />)
    }


    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="flex-1 gap-2">
                <Box className="">
                    <MobileHeader
                        title={t('lottery.ticketRewardCountingScreen')}
                    />
                </Box>

                {isMutating ? <ActivityIndicator className="items-center" size="small" /> : isError ?
                    <Refresh onPress={refetch} /> : (
                        <VStack className="h-full flex-1">
                            <ScrollView refreshControl={
                                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                            }>
                                <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3"
                                    space="sm">
                                    <HStack className="justify-between">
                                        <Text className="text-slate-800 font-semibold text-lg"
                                        >
                                            {t('lottery.general')}
                                        </Text>
                                    </HStack>
                                    <Divider />

                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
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

                                        <VStack className="flex-1 gap-2">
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
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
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
                                                    className='text-green-600'>{(res?.totalTicketCountingBigPrizeScreen + res?.totalTicketCountingSmallPrizeScreen) == null ? '0' : formatCurrency((res?.totalTicketCountingBigPrizeScreen + res?.totalTicketCountingSmallPrizeScreen))}</Text>
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
                                            <Text
                                                className="font-medium text-slate-500"
                                            >
                                                {t('com.amountHasReceived*')}
                                            </Text>

                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail" className="text-blue-600 text-base"
                                            >
                                                <Text
                                                    className='text-green-600'>{(res?.totalTicketQuantity) == null ? '0' : formatCurrency((res?.totalTicketQuantity))}</Text>
                                            </Text>
                                        </VStack>

                                    </HStack>

                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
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
                                                    className='text-blue-600'>{res?.performerId == null ? '_' : Intl.NumberFormat('vi-VN').format(res.spareTicketCount)}</Text>
                                            </Text>
                                        </VStack>

                                        <VStack className="flex-1 gap-2">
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
                                                    className='text-red-600'>{res?.performerId == null ? '_' : Intl.NumberFormat('vi-VN').format(res.missingTicketCount)}</Text>
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <HStack className="gap-2">
                                        <VStack className="flex-1 gap-2">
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
                                                    className='text-yellow-600'>{res?.performerId == null ? '_' : Intl.NumberFormat('vi-VN').format(res.defectiveQuantity ?? 0)}</Text>
                                            </Text>
                                        </VStack>
                                        <VStack className="flex-1 gap-2">
                                            <HStack className="flex-1">
                                                {
                                                    (action === Actions.View) &&
                                                    (
                                                        <Button onPress={() => setIsConfirmDialogOpen(true)} className={'bg-green-600 mt-3'}>
                                                            <ButtonText>{t('com.confirmCompletion')}</ButtonText>
                                                        </Button>
                                                    )
                                                }
                                            </HStack>
                                        </VStack>

                                    </HStack>

                                    <HStack className="gap-2">
                                        <CmFormInput
                                            className="w-full ios:pb-20 android:pb-10"
                                            name="ticketCountingScreenId"
                                            control={control}
                                            label="lottery.chooseWinningPrize"
                                            type="select"
                                            isRequired={true}
                                            isReadOnly={isMutating}
                                            onInputChange={onSelectChange}
                                            validationSchema={ticketRewardCountingSelectSchema}
                                            options={orderBy(res?.ticketCountingScreens, x => x.prizePrice).map(e =>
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
                                            <SmallScreenStrategyView key={getValues('ticketCountingScreenId')} action={action}
                                                ticketCountingScreen={selectedCountingScreen}
                                                                     ticketId={scannedTicketId}
                                                                     setTicketCountingScreen={setSelectedCountingScreen}
                                                                     onScanner={setScannerOpen}
                                            />
                                        ) : (
                                            <BigScreenStrategyView
                                                key={getValues('ticketCountingScreenId')} action={action}
                                                ticketCountingScreen={selectedCountingScreen}
                                                ticketId={scannedTicketId}
                                                setTicketCountingScreen={setSelectedCountingScreen}
                                                onScanner={setScannerOpen}
                                            />
                                        )}
                                    </>
                                ) : (<></>)}
                            </ScrollView>
                        </VStack>
                    )}
            </VStack>

            {
                (selectedCountingScreen && action === Actions.View) && (
                    <Fab
                        size="lg"
                        className="bg-primary hover:bg-primary-700 active:bg-primary-800"
                        placement="bottom right"
                        onPress={() => onEdit()}
                    >
                        <FabIcon onPress={() => onEdit()} as={Edit} className="h-4 w-4" />
                    </Fab>
                )

            }

            {
                action !== Actions.View && (
                    <HStack className="w-full">
                        <Button
                            className="m-3 flex-1"
                            size="md"
                            variant="solid"
                            onPress={() => handleSave()}
                            disabled={isMutating}
                        >
                            {!isMutating ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                        </Button>

                        <Button
                            className="m-3 flex-1"
                            size="md"
                            variant="outline"
                            action="secondary"
                            onPress={() => handleCancel()}
                            disabled={isMutating}
                        >
                            {!isMutating ? <ButtonText>{t('lottery.cancel')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                        </Button>
                    </HStack>
                )
            }

            <CustomAlertDialog
                isOpen={isDialogOpen}
                onClose={handleCloseDialog}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />

            <CustomAlertDialog
                isOpen={isConfirmDialogOpen}
                onClose={handleCloseConfirmDialog}
                onConfirm={() => handleConfirmDialog()}
                title={t('message.confirmCompleted')}
                description={t('message.areYouSureConfirmCompleted')}
                cancelText={t('lottery.close')}
                onCancel={() => handleCloseConfirm}
            />
        </View>
    );
};






export default EditTicketRewardCountingDetailScreen;