import React, {Fragment, useCallback, useEffect, useState} from 'react';
import {
    Box,
    Button,
    ButtonIcon,
    ButtonText,
    Divider,
    HStack,
    Icon,
    Pressable,
    ScrollView,
    Text,
    Toast,
    ToastTitle,
    useToast,
    View,
    VStack,
} from "@common-ui";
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
import {RouteProp} from "@react-navigation/native";
import {Actions, RootStackParamList} from "@/src/navigation/types";
import {Paths} from "@/src/navigation/paths";
import {useTicketPeriod} from "@/src/hooks/domain/ticket-period/use-ticket-period";
import {
    TicketCountingScreenReq,
    TicketCountingScreenRes,
    TicketCountingSmallPrizeScreenRes
} from "@/src/hooks/domain/ticket-reward-counting-screen/types";
import CustomAlertDialog from "@/src/components/ui/custom_dialog/custom_dialog";
import CmScannerQrCode from "@/src/components/system/scanner/scaner";
import {formatCurrency} from "@/src/common/util/currency-format";
import moment from 'moment';
import {Edit, QrCodeIcon} from "lucide-react-native";
import CurrencyInput from "@/src/components/system/curency-input/curency-input";
import TicketCheckPopup from "@/src/components/ticket/ticket-check-popup/ticketCheckPopup";
import {TicketRewardRes} from "@/src/hooks/domain/ticket-reward/types";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import {useTicketReward} from "@/src/hooks/domain/ticket-reward/use-ticket-reward";
import TicketCountingScreenInvalidDefectPopup
    from "@/src/screens/ticket-reward-counting-screen/TicketCountingScreenInvalidDefectPopup";

const EditTicketRewardCountingDetailScreen = ({ route }: {
    route: RouteProp<RootStackParamList, Paths.EditTicketRewardCountingDetailScreen>
}) => {
    // use query
    const { useGetRewardedOrderDetailFromCountingScreen, useUpdateCountingScreenMutation } = useTicketRewardCountingScreen();
    const { mutateAsync: updateCountingScreenAsync, isSuccess: isUpdateCountingScreenSuccess } = useUpdateCountingScreenMutation();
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
    const [defaultSelectedCountingScreen, setDefaultSelectedCountingScreen] = useState<TicketCountingScreenRes>(null);


    const [isMutating, setIsMutating] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState<boolean>();
    const [isScannerOpen, setScannerOpen] = useState(false); // State to toggle camera
    const [ticketReward, setTicketReward] = useState<TicketRewardRes | null>(null);
    const [scannedTicketId, setScannedTicketId] = useState<string>();
    const [action, setAction] = useState<Actions>(Actions.View);


    // use query
    const {
        useCheckAdvancedRewardByTicketIdQuery
    } = useTicketReward();

    const {data: ticketRewardScanned} = useCheckAdvancedRewardByTicketIdQuery({id: scannedTicketId})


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
    const smallTicketLimitation = 200000;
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


    useEffect(() => {
        if (!ticketRewardScanned)
        {
            return;
        }


        setTicketReward({...ticketRewardScanned});
    }, [ticketRewardScanned]);





    const onEdit = () => {
        setAction(Actions.Edit);
    }


    const handleSave = async () => {
        try {
            const payload = {
                ...selectedCountingScreen,
                ticketCountingSmallPrizeScreens: cloneDeep(selectedCountingScreen.ticketCountingSmallPrizeScreen)
            } as TicketCountingScreenReq;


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
            <VStack className="flex-1 gap-3">
                <Box className="">
                    <MobileHeader
                        title={t('lottery.ticketRewardCountingScreen')}
                        rightComponent={(!selectedCountingScreen)
                            ? null
                            :
                            (<Fragment>
                                {action === Actions.View && (
                                    <Pressable onPress={() => onEdit()}>
                                        <Icon as={Edit} className="text-primary" size='xl' />
                                    </Pressable>
                                )}

                            </Fragment>)
                            }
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
                                                    className='text-green-600'>{(res?.totalTicketCountingBigPrizeScreen + res?.totalTicketCountingSmallPrizeScreen) == null ? '0' : formatCurrency((res?.totalTicketCountingBigPrizeScreen + res?.totalTicketCountingSmallPrizeScreen))}</Text>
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
                                                    className='text-blue-600'>{res?.performerId == null ? '_' : Intl.NumberFormat('vi-VN').format(res.spareTicketCount)}</Text>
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
                                                    className='text-red-600'>{res?.performerId == null ? '_' : Intl.NumberFormat('vi-VN').format(res.missingTicketCount)}</Text>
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
                                                    className='text-yellow-600'>{res?.performerId == null ? '_' : Intl.NumberFormat('vi-VN').format(res.defectiveQuantity ?? 0)}</Text>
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
                                            />
                                        )}
                                    </>
                                ) : (<></>)}
                            </ScrollView>
                        </VStack>
                    )}
            </VStack>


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
        </View>
    );
};


const SmallScreenStrategyView = ({
                                     ticketCountingScreen,
                                     action,
                                     onScanner,
                                     ticketId,
                                     setTicketCountingScreen
                                 }: {
    ticketCountingScreen: TicketCountingScreenRes,
    ticketId?: string,
    action?: Actions,
    onScanner?: (state: boolean) => void,
    setTicketCountingScreen?: (value: (((prevState: TicketCountingScreenRes) => TicketCountingScreenRes) | TicketCountingScreenRes)) => void
}) => {
    // use state
    const [showSelected, setShowSelected] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isTicketPopupOpen, setIsTicketPopupOpen] = useState<boolean>(false);
    const [isTicketInvalidOpen, setIsTicketInvalidOpen] = useState<boolean>(false)


    // use query
    const {
        useCheckAdvancedRewardByTicketIdQuery
    } = useTicketReward();

    const { data: ticketReward } = useCheckAdvancedRewardByTicketIdQuery({ id: ticketId });

    useEffect(() => {
        handleTicketRewardChange(ticketReward);

    }, [ticketReward]);

    // use toast
    const toast = useToast();


    // Adjust state while re-rendering
    const handleTicketRewardChange = (data: TicketRewardRes) => {
        if (!data)
        {
            return;
        }

        // Vé không tồn tại trong hệ thống
        if (!data.isRealTicket) {
            toast.show({
                placement: "top right",
                render: ({ id }) => {
                    return (
                        <Toast nativeID={id} action="warning">
                            <ToastTitle>{t('message.ticketNotFoundInSystem')}</ToastTitle>
                        </Toast>
                    );
                },
            });
            // setTicketId(null);
            return;
        }
        if (!data.isOpenPrize) {
            //    this.message.create('warning', this._translocoService.translate('message.ticketNotApproachToRewardDateYet'));
            toast.show({
                placement: "top right",
                render: ({ id }) => {
                    return (
                        <Toast nativeID={id} action="warning">
                            <ToastTitle>{t('message.ticketNotApproachToRewardDateYet')}</ToastTitle>
                        </Toast>
                    );
                },
            });
            // setTicketId(null);
            return;
        }

        // case: Vé đã quá thời hạn lĩnh thưởng. Vui lòng liên hệ công ty để được hỗ trợ.
        if (data.isOverdue) {
            //  this.message.create('warning', this._translocoService.translate('message.overduePrizeTicket'));
            toast.show({
                placement: "top right",
                render: ({ id }) => {
                    return (
                        <Toast nativeID={id} action="warning">
                            <ToastTitle>{t('message.overduePrizeTicket')}</ToastTitle>
                        </Toast>
                    );
                },
            });
            // setTicketId(null);
            return;
        }

        // case: Vé đã được trả thưởng. Vui lòng liên hệ công ty để được hỗ trợ.
        if (data.isRewarded) {
            //  this.message.create('warning', this._translocoService.translate('message.ticketHasRewardedAlready'));
            toast.show({
                placement: "top right",
                render: ({ id }) => {
                    return (
                        <Toast nativeID={id} action="warning">
                            <ToastTitle>{t('message.ticketHasRewardedAlready')}</ToastTitle>
                        </Toast>
                    );
                },
            });
            // setTicketId(null);
            return;
        }

        // case: Vé không trúng giải
        if (!data.rewardDetails?.length)
        {
            toast.show({
                placement: "top right",
                render: ({ id }) => {
                    return (
                        <Toast nativeID={id} action="warning">
                            <ToastTitle>{t('message.ticketsNotMatchReward')}</ToastTitle>
                        </Toast>
                    );
                },
            });
            // setTicketId(null);
            return;
        }

        // case: Giải trúng đã không có trong Cơ cấu giải thưởng
        if (!data.rewardDetails.length && data.originalRewardDetails.length) {
            const totalAmount = data.originalRewardDetails.reduce((previousValue, currentValue, currentIndex, array) => {
                return previousValue + currentValue.prizePrice
            }, 0)


            const amount = formatCurrency(totalAmount);
            toast.show({
                placement: "top right",
                render: ({ id }) => {
                    return (
                        <Toast nativeID={id} action="warning">
                            <ToastTitle>{t('message.rewardNotDeclareInPrizeStructure', { amount })}</ToastTitle>
                        </Toast>
                    );
                },
            })
            return;
        }


        // case: Giải trúng đã không có trong danh sách màn hình làm vé nhỏ
        const notMatchPrice = data.rewardDetails.some(
            e => e.prizePrice !== ticketCountingScreen.prizePrice
        );

        if (notMatchPrice) {
            toast.show({
                placement: "top right",
                render: ({ id }) => {
                    return (
                        <Toast nativeID={id} action="warning">
                            <ToastTitle>{t('message.invalidPrizeValueSelectMatchingPrize')}</ToastTitle>
                        </Toast>
                    );
                },
            })
            return;
        }

        // case: Vé đã quét
        const isTicketExisted = ticketCountingScreen.ticketCountingSmallPrizeScreenValidDefects.some(t => t.ticketId === data.ticketDecode?.ticketId);

        if (isTicketExisted)
        {
            toast.show({
                placement: "top right",
                render: ({ id }) => {
                    return (
                        <Toast nativeID={id} action="warning">
                            <ToastTitle>{t('message.scannedTicket')}</ToastTitle>
                        </Toast>
                    );
                },
            });
            return;
        }


        let newTicketCountingSmallPrizeScreenValidDefects = [
            ...ticketCountingScreen.ticketCountingSmallPrizeScreenValidDefects
        ];

        for (let rewardDetail of data.rewardDetails)
        {
            newTicketCountingSmallPrizeScreenValidDefects = [
                ...ticketCountingScreen.ticketCountingSmallPrizeScreenValidDefects,
                {
                    ticketCountingSmallPrizeScreenValidDefectId: null,
                    prizeStructureDetailId: rewardDetail.prizeStructureDetailId,
                    ticketPeriodId: data?.ticketDecode?.ticketPeriodId,
                    ticketCharacter: data?.ticketDecode?.ticketCharacters,
                    ticketNumber: data?.ticketDecode?.ticketNumber,
                    ticketId: data?.ticketDecode?.ticketId,
                    description: null,
                    ticketCountingScreenId: ticketCountingScreen.ticketCountingScreenId,
                    prizeName: rewardDetail.prizeName,
                    prizePrice: rewardDetail.prizePrice
                }
            ];
        }

        setTicketCountingScreen(prevState => ({
            ...prevState,
            ticketCountingSmallPrizeScreenValidDefects: newTicketCountingSmallPrizeScreenValidDefects,
            ticketCountingSmallPrizeScreen: {
                ...prevState.ticketCountingSmallPrizeScreen,
                defectiveQuantity: newTicketCountingSmallPrizeScreenValidDefects.length + _.sumBy(ticketCountingScreen.ticketCountingSmallPrizeScreenInvalidDefects, x => x.quantity)
            }
        }))

        toast.show({
            placement: "top right",
            render: ({ id }) => {
                return (
                    <Toast nativeID={id} action="success">
                        <ToastTitle>{t('Thêm giải trúng thành công')}</ToastTitle>
                    </Toast>
                );
            },
        });
    }



    const onSetScannerOpen = (state: boolean) => {
        onScanner(state);
    }

    const joinTicket = (ticketPeriodId: string, ticketNumber: string, ticketCharacter: string) => {
        return `${ticketPeriodId} ${ticketNumber} ${ticketCharacter}`
    }

    const handleTicketChecked = (data: TicketRewardRes) => {
        handleTicketRewardChange(data);
        setIsTicketPopupOpen(false);
    }


    const onQuantityChange = (value: number) => {
        const newState = {
            ...ticketCountingScreen.ticketCountingSmallPrizeScreen,
            quantity: value
        } as TicketCountingSmallPrizeScreenRes

        const missingQuantity = ticketCountingScreen.ticketQuantity - newState.quantity;


        // if missing is negative, that means it is the redundant quantity.
        if (missingQuantity < 0)
        {
            newState.redundantQuantity = Math.abs(missingQuantity);
            newState.missingQuantity = 0;

        } else {
            newState.redundantQuantity = 0;
            newState.missingQuantity = missingQuantity;
        }


        setTicketCountingScreen(prevState => ({
            ...prevState,
            ticketCountingSmallPrizeScreen: {
                ...newState
            }
        }))
    }


    const onInvalidQuantityChange = (index: number, value: number) => {
        const newState = {
            ...ticketCountingScreen
        }
        const currentInvalidDefect = cloneDeep(newState.ticketCountingSmallPrizeScreenInvalidDefects[index]);

        currentInvalidDefect.quantity = value;
        currentInvalidDefect.totalPrice = currentInvalidDefect.prizePrice * value;

        newState.ticketCountingSmallPrizeScreenInvalidDefects[index] = cloneDeep(currentInvalidDefect);


        newState.ticketCountingSmallPrizeScreen.defectiveQuantity = _.sumBy(newState.ticketCountingSmallPrizeScreenInvalidDefects, x => x.quantity) + ticketCountingScreen.ticketCountingSmallPrizeScreenValidDefects.length;

        setTicketCountingScreen(newState)

    }

    const handleTicketInvalid = (data: {quantity: number, errorTicketTypeId: string, totalPrice: number, errorTicketTypeName?: string}) => {
        const newState = {
            ...ticketCountingScreen,
            ticketCountingSmallPrizeScreenInvalidDefects: [
                ...ticketCountingScreen.ticketCountingSmallPrizeScreenInvalidDefects,
                {
                    ticketCountingSmallPrizeScreenInvalidDefectId: null,
                    ticketCountingScreenId: ticketCountingScreen.ticketCountingScreenId,
                    prizeStructureDetailId: ticketCountingScreen.prizeStructureDetailId,
                    prizeName: ticketCountingScreen.prizeName,
                    prizePrice: ticketCountingScreen.prizePrice,
                    errorTicketTypeId: data.errorTicketTypeId,
                    errorTicketTypeName: data.errorTicketTypeName,
                    totalPrice: data.totalPrice,
                    quantity: data.quantity,
                }
            ]
        } as typeof ticketCountingScreen;

        newState.ticketCountingSmallPrizeScreen.defectiveQuantity = _.sumBy(newState.ticketCountingSmallPrizeScreenInvalidDefects, x => x.quantity) + _.sumBy(ticketCountingScreen.ticketCountingSmallPrizeScreenInvalidDefects, x=> x.quantity);

        setIsTicketInvalidOpen(false);

        setTicketCountingScreen(newState);
    }

    const onValidDescriptionChange = (index: number, value: string) => {
        const newState = {
            ...ticketCountingScreen
        } as TicketCountingScreenRes
        const currentValidDefect = cloneDeep(newState.ticketCountingSmallPrizeScreenValidDefects[index]);

        currentValidDefect.description = value;
        newState.ticketCountingSmallPrizeScreenValidDefects[index] = cloneDeep(currentValidDefect);

        setTicketCountingScreen(newState)
    };
    return (
        <Fragment>
            {action === Actions.View ?
                (<Fragment>
                    <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">

                        <Text
                            className="text-typography-900 text-base font-medium"
                            numberOfLines={2} // Limit to 2 lines
                            ellipsizeMode="tail" // Add "..." at the end if truncated
                        >
                            {t('lottery.quantityReceive*')}: <Text className="text-green-600">{!!ticketCountingScreen.ticketQuantity ? formatCurrency(ticketCountingScreen.ticketQuantity) : '_'}</Text>
                        </Text>

                        <Divider />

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
                                            {t('com.total(VND)')}: {invalidDefect.totalPrice ? formatCurrency(invalidDefect.totalPrice) : '_'}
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
                </Fragment>) : (
                    <Fragment>
                        <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">

                            <Text
                                className="text-typography-900 text-base font-medium"
                                numberOfLines={2} // Limit to 2 lines
                                ellipsizeMode="tail" // Add "..." at the end if truncated
                            >
                                {t('lottery.quantityReceive*')}: <Text className="text-green-600">{!!ticketCountingScreen.ticketQuantity ? formatCurrency(ticketCountingScreen.ticketQuantity) : '_'}</Text>
                            </Text>

                            <Divider />

                            <VStack className='gap-1.5'>
                                <Text className='font-medium text-slate-800'>{ t('lottery.inspectQuantity') }</Text>
                                <CurrencyInput
                                    value={ticketCountingScreen.ticketCountingSmallPrizeScreen?.quantity ?? 0}
                                    className='flex-1'
                                    label='lottery.inspectQuantity'
                                    onChange={onQuantityChange}></CurrencyInput>
                            </VStack>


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


                            <Divider/>

                            {/*<Button*/}
                            {/*    className="m-3 "*/}
                            {/*    size="md"*/}
                            {/*    variant="solid"*/}
                            {/*    onPress={() => onSubmit()}*/}
                            {/*    disabled={isLoading}*/}
                            {/*>*/}
                            {/*    {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}*/}
                            {/*</Button>*/}
                        </VStack>
                        <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                            <VStack className="flex-1">
                                <HStack>
                                    <Text className="text-slate-800 font-semibold text-lg text-wrap"
                                    >
                                        {t('lottery.ticketCountingScreenValidDefects')}
                                    </Text>
                                </HStack>

                                <HStack className="items-center justify-center w-full px-4 mt-3">
                                    <Button
                                        className="m-3 "
                                        size="md"
                                        variant="solid"
                                        onPress={() => {
                                            setIsTicketPopupOpen(true);
                                        }}
                                        disabled={isLoading}
                                    >
                                        {!isLoading ? <ButtonText>{t('lottery.addTicket')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                                    </Button>


                                    <Button onPress={() => onSetScannerOpen(true)}>
                                        <ButtonIcon as={QrCodeIcon} size="xl" className="text-white"></ButtonIcon>

                                    </Button>
                                </HStack>
                            </VStack>

                            {
                                ticketCountingScreen.ticketCountingSmallPrizeScreenValidDefects
                                    .map((validDefect, index) => (
                                        <VStack key={index} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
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

                                            <VStack className='gap-1.5'>
                                                <CmInput
                                                    inputText={validDefect.description}
                                                    className='flex-1'
                                                    label={t('lottery.ticketCurrentStatus')} onInputChange={(value) => onValidDescriptionChange(index, value)}></CmInput>
                                            </VStack>
                                        </VStack>
                                    ))
                            }
                        </VStack>
                        <VStack className="border border-border-300 rounded-lg p-4 justify-between gap-5 m-3" space="sm">
                            <VStack className="flex-1">
                                <HStack>
                                    <Text className="text-slate-800 font-semibold text-lg text-wrap"
                                    >
                                        {t('lottery.ticketCountingScreenInvalidDefects')}
                                    </Text>
                                </HStack>

                                <Button
                                    className="m-3 "
                                    size="md"
                                    variant="solid"
                                    onPress={() => setIsTicketInvalidOpen(true)}
                                    disabled={isLoading}
                                >
                                    {!isLoading ? <ButtonText>{t('lottery.addRow')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                                </Button>
                            </VStack>

                            {
                                ticketCountingScreen.ticketCountingSmallPrizeScreenInvalidDefects
                                    .map((invalidDefect, index) => (
                                        <VStack key={index} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('lottery.prize(d)')}: {invalidDefect.prizePrice ? formatCurrency(invalidDefect.prizePrice) : '_'}
                                            </Text>

                                            <Divider />

                                            <VStack className='gap-1.5'>
                                                <Text className='font-medium text-slate-800'>{ t('lottery.quantity') }</Text>
                                                <CurrencyInput
                                                    value={invalidDefect.quantity ?? 0}
                                                    className='flex-1'
                                                    label='lottery.quantity'
                                                    onChange={(value) => onInvalidQuantityChange(index, value)}></CurrencyInput>
                                            </VStack>

                                            <Divider />

                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2} // Limit to 2 lines
                                                ellipsizeMode="tail" // Add "..." at the end if truncated
                                            >
                                                {t('com.total(VND)')}: {invalidDefect.totalPrice ? formatCurrency(invalidDefect.totalPrice) : '_'}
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


                        <TicketCountingScreenInvalidDefectPopup isOpen={isTicketInvalidOpen}
                                                                prizePrice={ticketCountingScreen.prizePrice}
                                                                prizeStructureDetailId={ticketCountingScreen.prizeStructureDetailId}
                                                                onClosed={() => setIsTicketInvalidOpen(false)}
                                                                onConfirmed={(data) => handleTicketInvalid(data)}
                        />

                        <TicketCheckPopup
                            key={ticketCountingScreen.ticketCountingSmallPrizeScreenValidDefects.length + 1}
                            isOpen={isTicketPopupOpen}
                                          onClosed={() => setIsTicketPopupOpen(false)}
                                          onChecked={(data) => handleTicketChecked(data)}
                        ></TicketCheckPopup>
                </Fragment>
                )
            }
        </Fragment>
    )
}

const BigScreenStrategyView = ({ticketCountingScreen, action}: {
    ticketCountingScreen: TicketCountingScreenRes,
    action?: Actions
}) => {
    // use query
    const { userGetAllTicketPeriod } = useTicketPeriod();

    const {
        data: ticketPeriods,
        isLoading: isTicketPeriodLoading,
        isError: isTicketPeriodError,
        refetch
    } = userGetAllTicketPeriod({ ticketPeriodStatusId: 'TICKET_PERIOD_STATUS_CONFIRMED' });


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
                                    {t('lottery.ticketPeriod')}: {ticket.ticketPeriodId}
                                </Text>

                                <Divider />

                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.rewardDate')}: {ticket.rewardDate ? moment(ticket.rewardDate).format('DD/MM/yyyy') : '_'}
                                </Text>

                                <Divider />

                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.winningNumber')}: {ticket.winningNumbers}
                                </Text>

                                <Divider />

                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.winningTicketNumber')}: {ticket.ticketNumber}
                                </Text>

                                <Divider />

                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.character')}: {ticket.ticketCharacters}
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