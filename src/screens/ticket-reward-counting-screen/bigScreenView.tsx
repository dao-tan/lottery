import {Actions} from "@/src/navigation/types";
import React, {Fragment, useEffect, useState} from "react";
import {useTicketReward} from "@/src/hooks/domain/ticket-reward/use-ticket-reward";
import {
    Button,
    ButtonIcon,
    ButtonText,
    Divider,
    HStack, Icon,
    Pressable,
    Text,
    Toast,
    ToastTitle, TrashIcon,
    useToast,
    VStack
} from "@common-ui";
import {TicketRewardRes} from "@/src/hooks/domain/ticket-reward/types";
import {t} from "i18next";
import {formatCurrency} from "@/src/common/util/currency-format";
import _, {cloneDeep, sumBy} from "lodash";
import CurrencyInput from "@/src/components/system/curency-input/curency-input";
import {ActivityIndicator} from "react-native";
import {QrCodeIcon} from "lucide-react-native";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import TicketCountingScreenInvalidDefectPopup
    from "@/src/screens/ticket-reward-counting-screen/TicketCountingScreenInvalidDefectPopup";
import TicketCheckPopup from "@/src/components/ticket/ticket-check-popup/ticketCheckPopup";
import {TicketCountingScreenRes} from "@/src/hooks/domain/ticket-reward-counting-screen/types";
import moment from "moment";

const BigScreenStrategyView = ({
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
    const [isTicketDefectPopupOpen, setIsTicketDefectPopupOpen] = useState<boolean>(false);
    const [isTicketInvalidOpen, setIsTicketInvalidOpen] = useState<boolean>(false);
    const [typeScanQr, setTypeScanQr] = useState<"ticket" | "validDefect" | null>(null);


    // use query
    const {
        useCheckAdvancedRewardByTicketIdQuery
    } = useTicketReward();

    const { data: ticketReward } = useCheckAdvancedRewardByTicketIdQuery({ id: ticketId });

    useEffect(() => {

        if (typeScanQr === "validDefect")
        {
            handleTicketValidDefect(ticketReward);
        }

        else if (typeScanQr === "ticket")
        {
            handleTicket(ticketReward);
        }

    }, [ticketReward]);

    // use toast
    const toast = useToast();


    // Adjust state while re-rendering
    const handleTicketValidDefect = (data: TicketRewardRes) => {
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
        const isTicketExisted = ticketCountingScreen.ticketCountingBigPrizeScreenValidDefects.some(t => t.ticketId === data.ticketDecode?.ticketId);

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


        let newTicketCountingBigPrizeScreenValidDefects = [
            ...ticketCountingScreen.ticketCountingBigPrizeScreenValidDefects
        ];

        for (let rewardDetail of data.rewardDetails)
        {
            newTicketCountingBigPrizeScreenValidDefects = [
                ...ticketCountingScreen.ticketCountingBigPrizeScreenValidDefects,
                {
                    ticketCountingBigPrizeScreenValidDefectId: null,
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
            ticketCountingBigPrizeScreenValidDefects: newTicketCountingBigPrizeScreenValidDefects,
            ticketCountingBigPrizeScreenSummary: {
                ...prevState.ticketCountingBigPrizeScreenSummary,
                defectiveQuantity: newTicketCountingBigPrizeScreenValidDefects.length + _.sumBy(ticketCountingScreen.ticketCountingBigPrizeScreenInvalidDefects, x => x.quantity)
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

    const handleTicket = (data: TicketRewardRes) => {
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


        // case: Giải trúng đã không có trong danh sách màn hình làm vé lon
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
        const isTicketExisted = ticketCountingScreen.ticketCountingBigPrizeScreens.some(t => t.ticketId === data.ticketDecode?.ticketId);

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





        let newTickets = [
            ...ticketCountingScreen.ticketCountingBigPrizeScreens
        ];

        for (let rewardDetail of data.rewardDetails)
        {
            newTickets = [
                ...ticketCountingScreen.ticketCountingBigPrizeScreens,
                {
                    ticketCountingBigPrizeScreenId: null,
                    ticketPeriodId: data?.ticketDecode?.ticketPeriodId,
                    ticketCharacters: data?.ticketDecode?.ticketCharacters,
                    ticketNumber: data?.ticketDecode?.ticketNumber,
                    winningNumbers: rewardDetail.winningNumber,
                    ticketId: data?.ticketDecode?.ticketId,
                    ticketCountingScreenId: ticketCountingScreen.ticketCountingScreenId
                }
            ];
        }

        setTicketCountingScreen(prevState => ({
            ...prevState,
            ticketCountingBigPrizeScreens: newTickets,
            ticketCountingBigPrizeScreenSummary: {
                ...prevState.ticketCountingBigPrizeScreenSummary,
                quantity: newTickets.length + 1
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
        if (typeScanQr === "ticket")
        {
            handleTicket(data);
            setIsTicketPopupOpen(false);
        } else if (typeScanQr === "validDefect")
        {
            handleTicketValidDefect(data);
            setIsTicketDefectPopupOpen(false);
        }
    }


    const onQuantityChange = (value: number) => {
        // const newState = {
        //     ...ticketCountingScreen.ticketCountingBigPrizeScreenSummary,
        //     quantity: value
        // } as TicketCountingBigPrizeScreenRes
        //
        // const missingQuantity = ticketCountingScreen.ticketQuantity - newState.quantity;
        //
        //
        // // if missing is negative, that means it is the redundant quantity.
        // if (missingQuantity < 0)
        // {
        //     newState.redundantQuantity = Math.abs(missingQuantity);
        //     newState.missingQuantity = 0;
        //
        // } else {
        //     newState.redundantQuantity = 0;
        //     newState.missingQuantity = missingQuantity;
        // }
        //
        //
        // setTicketCountingScreen(prevState => ({
        //     ...prevState,
        //     ticketCountingBigPrizeScreenSummary: {
        //         ...newState
        //     }
        // }))
    }


    const onInvalidQuantityChange = (index: number, value: number) => {
        const newState = {
            ...ticketCountingScreen
        }
        const currentInvalidDefect = cloneDeep(newState.ticketCountingBigPrizeScreenInvalidDefects[index]);

        currentInvalidDefect.quantity = value;
        currentInvalidDefect.totalPrice = currentInvalidDefect.prizePrice * value;

        newState.ticketCountingBigPrizeScreenInvalidDefects[index] = cloneDeep(currentInvalidDefect);
        // newState.defectiveQuantity = _.sumBy(newState.ticketCountingSmallPrizeScreenInvalidDefects, x => x.quantity) + _.sumBy(newState.ticketCountingBigPrizeScreenInvalidDefects, x => x.quantity);

        newState.ticketCountingBigPrizeScreenSummary.defectiveQuantity = _.sumBy(newState.ticketCountingBigPrizeScreenInvalidDefects, x => x.quantity);

        setTicketCountingScreen(newState)

    }

    const handleTicketInvalid = (data: {quantity: number, errorTicketTypeId: string, totalPrice: number, errorTicketTypeName?: string}) => {
        const newState = {
            ...ticketCountingScreen,
            ticketCountingBigPrizeScreenInvalidDefects: [
                ...ticketCountingScreen.ticketCountingBigPrizeScreenInvalidDefects,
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

        newState.ticketCountingBigPrizeScreenSummary.defectiveQuantity += data.quantity;

        setIsTicketInvalidOpen(false);

        setTicketCountingScreen(newState);
    }

    const onValidDescriptionChange = (index: number, value: string) => {
        const newState = {
            ...ticketCountingScreen
        } as TicketCountingScreenRes
        const currentValidDefect = cloneDeep(newState.ticketCountingBigPrizeScreenValidDefects[index]);

        currentValidDefect.description = value;
        newState.ticketCountingBigPrizeScreenValidDefects[index] = cloneDeep(currentValidDefect);

        setTicketCountingScreen(newState)
    };

    const handleRemoveTicket = (ticketId: string) => {
        const newState = {
            ...ticketCountingScreen
        } as TicketCountingScreenRes;

        newState.ticketCountingBigPrizeScreens = newState.ticketCountingBigPrizeScreens.filter(t => t.ticketId !== ticketId);
        newState.ticketCountingBigPrizeScreenSummary.quantity -=1;

        setTicketCountingScreen(prevState => ({
            ...prevState,
            ...newState
        }))
    }

    const handleRemoveTicketValid = (ticketId: string) => {
        const newState = {
            ...ticketCountingScreen
        } as TicketCountingScreenRes;

        newState.ticketCountingBigPrizeScreenValidDefects = newState.ticketCountingBigPrizeScreenValidDefects.filter(t => t.ticketId !== ticketId);
        newState.ticketCountingBigPrizeScreenSummary.quantity -=1;


        setTicketCountingScreen(prevState => ({
            ...prevState,
            ...newState
        }))
    }

    const handleRemoveTicketInvalid = (index: number) => {
        const newState = {
            ...ticketCountingScreen
        } as TicketCountingScreenRes;


        if (index !== -1) {
            const quantity = newState.ticketCountingSmallPrizeScreen.defectiveQuantity;
            newState.ticketCountingBigPrizeScreenInvalidDefects.splice(index, 1);
            newState.ticketCountingBigPrizeScreenSummary.defectiveQuantity -= quantity;

        }

        setTicketCountingScreen(prevState => ({
            ...newState,
        }))
    }

    if (action === Actions.View)
    {
        return (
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
                    {t('com.lack')}: <Text className="text-red-600">{!!ticketCountingScreen.ticketCountingBigPrizeScreenSummary?.missingQuantity ? formatCurrency(ticketCountingScreen.ticketCountingBigPrizeScreenSummary?.missingQuantity) : '_'}</Text>
                </Text>

                <Divider />

                <Text
                    className="text-typography-900 text-base font-medium"
                    numberOfLines={2} // Limit to 2 lines
                    ellipsizeMode="tail" // Add "..." at the end if truncated
                >
                    {t('lottery.failQuantity')}: <Text className="text-yellow-600">{!!ticketCountingScreen.ticketCountingBigPrizeScreenSummary?.defectiveQuantity ? formatCurrency(ticketCountingScreen.ticketCountingBigPrizeScreenSummary?.defectiveQuantity) : '_'}</Text>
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
                                <VStack key={index} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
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
                            <VStack key={index} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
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
        </Fragment>
        )
    }


    else if (action === Actions.Edit)
    {
        return (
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
                    {t('com.redundant')}: <Text className="text-blue-600">{!!ticketCountingScreen.ticketCountingBigPrizeScreenSummary?.redundantQuantity ? formatCurrency(ticketCountingScreen.ticketCountingBigPrizeScreenSummary?.redundantQuantity) : '_'}</Text>
                </Text>

                <Divider />

                <Text
                    className="text-typography-900 text-base font-medium"
                    numberOfLines={2} // Limit to 2 lines
                    ellipsizeMode="tail" // Add "..." at the end if truncated
                >
                    {t('com.lack')}: <Text className="text-red-600">{!!ticketCountingScreen.ticketCountingBigPrizeScreenSummary?.missingQuantity ? formatCurrency(ticketCountingScreen.ticketCountingBigPrizeScreenSummary?.missingQuantity) : '_'}</Text>
                </Text>

                <Divider />

                <Text
                    className="text-typography-900 text-base font-medium"
                    numberOfLines={2} // Limit to 2 lines
                    ellipsizeMode="tail" // Add "..." at the end if truncated
                >
                    {t('lottery.failQuantity')}: <Text className="text-yellow-600">{!!ticketCountingScreen.ticketCountingBigPrizeScreens?.length ? formatCurrency(sumBy(ticketCountingScreen.ticketCountingBigPrizeScreens, x => x.defectiveQuantity)) : '_'}</Text>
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
                    <Text className="text-slate-800 font-semibold text-lg"
                    >
                        {t('lottery.ticket')}
                    </Text>


                    <HStack className="items-center justify-center w-full px-4">
                        <Button
                            className="m-3 "
                            size="md"
                            variant="solid"
                            onPress={() => {
                                setIsTicketPopupOpen(true);
                                setTypeScanQr('ticket');
                            }}
                            disabled={isLoading}
                        >
                            {!isLoading ? <ButtonText>{t('lottery.addTicket')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                        </Button>


                        <Button onPress={() => onSetScannerOpen(true)}>
                            <ButtonIcon as={QrCodeIcon} size="xl" className="text-white"></ButtonIcon>

                        </Button>
                    </HStack>

                    {
                        ticketCountingScreen.ticketCountingBigPrizeScreens
                            .map((ticket, index) => (
                                <VStack key={index} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                    <HStack className="justify-between">
                                        <Text
                                            className="text-typography-900 text-base font-medium"
                                            numberOfLines={2} // Limit to 2 lines
                                            ellipsizeMode="tail" // Add "..." at the end if truncated
                                        >
                                            {t('lottery.ticketPeriod')}: {ticket.ticketPeriodId}
                                        </Text>

                                        <Pressable onPress={() => handleRemoveTicket(ticket.ticketId)}>
                                            <Icon as={TrashIcon} className="text-red-600" size='md' />
                                        </Pressable>
                                    </HStack>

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
                                setIsTicketDefectPopupOpen(true);
                                setTypeScanQr('validDefect');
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
                    ticketCountingScreen.ticketCountingBigPrizeScreenValidDefects
                        .map((validDefect, index) => (
                            <VStack key={index} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                <Text
                                    className="text-typography-900 text-base font-medium"
                                    numberOfLines={2} // Limit to 2 lines
                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                >
                                    {t('lottery.prize(d)')}: {validDefect.prizePrice ? formatCurrency(validDefect.prizePrice) : '_'}
                                </Text>


                                <HStack className="justify-between">
                                    <Text
                                        className="text-typography-900 text-base font-medium"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('lottery.prize(d)')}: {validDefect.prizePrice ? formatCurrency(validDefect.prizePrice) : '_'}
                                    </Text>

                                    <Pressable onPress={() => handleRemoveTicketValid(validDefect.ticketId)}>
                                        <Icon as={TrashIcon} className="text-red-600" size='md' />
                                    </Pressable>
                                </HStack>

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
                    ticketCountingScreen.ticketCountingBigPrizeScreenInvalidDefects
                        .map((invalidDefect, index) => (
                            <VStack key={index} className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                <HStack className="justify-between">
                                    <Text
                                        className="text-typography-900 text-base font-medium"
                                        numberOfLines={2} // Limit to 2 lines
                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                    >
                                        {t('lottery.prize(d)')}: {invalidDefect.prizePrice ? formatCurrency(invalidDefect.prizePrice) : '_'}
                                    </Text>

                                    <Pressable onPress={() => handleRemoveTicketInvalid(index)}>
                                        <Icon as={TrashIcon} className="text-red-600" size='md' />
                                    </Pressable>
                                </HStack>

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
                isOpen={isTicketPopupOpen}
                onClosed={() => setIsTicketPopupOpen(false)}
                onChecked={(data) => handleTicketChecked(data)}
            ></TicketCheckPopup>

            <TicketCheckPopup
                isOpen={isTicketDefectPopupOpen}
                onClosed={() => setIsTicketDefectPopupOpen(false)}
                onChecked={(data) => handleTicketChecked(data)}
            ></TicketCheckPopup>
        </Fragment>
        )
    }

}

export default BigScreenStrategyView;