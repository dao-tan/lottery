import React, {useEffect, useRef, useState} from 'react';
import {
    Button,
    ButtonText,
    CloseIcon,
    Heading,
    Icon,
    Modal,
    ModalBackdrop,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalFooter,
    ModalHeader,
    VStack
} from "@common-ui";
import {t} from "i18next";
import CmFormInput from "@/src/components/ui/cm-input/cm-form-input";
import {ActivityIndicator} from "react-native";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {z} from "zod";
import {useTicketPeriod} from "@/src/hooks/domain/ticket-period/use-ticket-period";
import moment from "moment";
import {useCommonCode} from "@/src/hooks/domain/common-code/use-common-code";
import {useTicketComparison} from "@/src/hooks/domain/ticket-comparison/useTicketComparison";
import {useTicketReward} from "@/src/hooks/domain/ticket-reward/use-ticket-reward";
import {TicketRewardRes} from "@/src/hooks/domain/ticket-reward/types";

type TicketPopupTypes = {
    isOpen: boolean,
    onClosed?: Function,
    onChecked?: (data: TicketRewardRes) => void
}


function TicketCheckPopup({
                              isOpen,
                              onChecked,
                              onClosed,
                          }: TicketPopupTypes) {

    // States
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isLoadingTicketCheck, setIsLoadingTicketCheck] = useState<boolean>(false);
    const [ticketId, setTicketId] = useState<string>();

    const {
        userGetAllTicketPeriod
    } = useTicketPeriod();

    const {useManualCompare} = useTicketComparison();

    const {useCheckAdvancedRewardByTicketIdQuery} = useTicketReward();
    const {
        data: ticketRewardRes,
        isLoading: isLoadingCheckAdvanced
    } = useCheckAdvancedRewardByTicketIdQuery({id: ticketId});

    const {
        mutateAsync: manualCompareAsync
    } = useManualCompare();

    const {data: listOfTicketPeriods} = userGetAllTicketPeriod();

    const {
        useCommonCodeById
    } = useCommonCode();

    const {data: listOfCharacters} = useCommonCodeById('TICKET_CHARACTER')

    const ticketSchema = z.object({
        ticketPeriodId: z
            .string()
            .min(1, t('lottery.required')),

        rewardDate: z
            .string()
            .min(1, t('lottery.required')),

        ticketCharacters: z
            .string()
            .min(1, t('lottery.required')),

        ticketNumber: z
            .string()
            .min(1, t('lottery.required'))
    });

    type ticketSchemaType = z.infer<typeof ticketSchema>;


    const ref = useRef(null);

    const {
        control,
        formState: {errors},
        handleSubmit,
        setValue,
        getValues,
        reset,
    } = useForm<ticketSchemaType>({
        resolver: zodResolver(ticketSchema),
        defaultValues: {
            ticketPeriodId: null,
            rewardDate: null,
            ticketNumber: null,
            ticketCharacters: null
        }
    });



    const handleCancel = () => {
        if (onClosed) onClosed();

        reset();
        // setValue('ticketPeriodId', null);
        // setValue('rewardDate', null);
        // setValue('ticketNumber', null);
        // setValue('ticketCharacters', null);
    };

    const handleConfirm = async () => {

        const ticketPeriodMatched = listOfTicketPeriods.find(tp => tp.ticketPeriodId === getValues('ticketPeriodId'));

        if (!ticketPeriodMatched) {
            return
        }


        const payload = {
            ...getValues(),
            rewardDate: ticketPeriodMatched.rewardDate
        };

        try {
            setIsLoadingTicketCheck(true);
            const resp = await manualCompareAsync({
                ticketPeriodId: payload.ticketPeriodId,
                rewardDate: payload.rewardDate,
                ticketNumber: payload.ticketNumber,
                ticketCharacters: payload.ticketCharacters
            });
            setIsLoadingTicketCheck(false);

            if (!resp) {
                alert(
                    t('message.ticketNotFound')
                )
                return;
            }

            setTicketId(resp.ticketId);
        } catch (e) {
            alert(
                t('message.ticketNotFound')
            )
        } finally {
            reset();
        }
    }

    useEffect(() => {
        if (!ticketRewardRes) {
            reset();
            return;
        }

        if (onChecked) {
            onChecked(ticketRewardRes);
        }

        return () => {
            reset()
        }

    }, [ticketRewardRes]);


    useEffect(() => {
        setIsLoading(isLoadingTicketCheck || isLoadingTicketCheck);
    }, [isLoadingCheckAdvanced, isLoadingTicketCheck]);

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleCancel}
            finalFocusRef={ref}
            size="lg">
            <ModalBackdrop/>
            <ModalContent>
                <ModalHeader>
                    <Heading size="md" className="text-typography-950">
                        {t('lottery.ticket')}
                    </Heading>
                    <ModalCloseButton>
                        <Icon
                            as={CloseIcon}
                            size="md"
                            onPress={handleCancel}
                        />
                    </ModalCloseButton>
                </ModalHeader>
                <ModalBody>
                    <VStack space="2xl">
                        <CmFormInput
                            className="w-full ios:pb-20 android:pb-10"
                            name="ticketPeriodId"
                            control={control}
                            label={t("com.symbol")}
                            type="select"
                            isReadOnly={isLoading}
                            isRequired={true}
                            onInputChange={(value: string) => {
                                const ticketPeriodMatched = listOfTicketPeriods.find(tp => tp.ticketPeriodId === value);

                                if (!ticketPeriodMatched) {
                                    return
                                }

                                setValue('rewardDate', moment(ticketPeriodMatched.rewardDate).format('DD/MM/yyyy'));
                            }}
                            options={listOfTicketPeriods?.map(tp => ({
                                label: tp.ticketPeriodId,
                                value: tp.ticketPeriodId
                            }))}
                            validationSchema={ticketSchema}
                            errors={errors}
                        />


                        <CmFormInput
                            className="w-full ios:pb-20 android:pb-10"
                            name="rewardDate"
                            control={control}
                            label={t("lottery.rewardDate")}
                            type="text"
                            isReadOnly={isLoading}
                            isRequired={true}
                            onInputChange={(value: string) => {
                            }}
                            validationSchema={ticketSchema}
                            errors={errors}
                        />


                        <CmFormInput
                            className="w-full ios:pb-20 android:pb-10"
                            name="ticketCharacters"
                            control={control}
                            label={t("com.symbol")}
                            type="select"
                            options={listOfCharacters?.map(char => ({
                                label: char.name,
                                value: char.id
                            }))}
                            isReadOnly={isLoading}
                            isRequired={true}
                            onInputChange={(value: string) => {
                            }}
                            validationSchema={ticketSchema}
                            errors={errors}
                        />

                        <CmFormInput
                            className="w-full ios:pb-20 android:pb-10"
                            name="ticketNumber"
                            control={control}
                            label={t("lottery.ticketNumber")}
                            type="text"
                            isReadOnly={isLoading}
                            isRequired={true}
                            onInputChange={(value: string) => {
                            }}
                            validationSchema={ticketSchema}
                            errors={errors}
                        />
                    </VStack>
                </ModalBody>
                <ModalFooter>
                    <Button
                        variant="outline"
                        action="secondary"
                        onPress={handleCancel}
                        disabled={isLoading}
                    >
                        <ButtonText>{t('lottery.cancel')}</ButtonText>

                    </Button>
                    <Button
                        onPress={() => handleConfirm()}
                        disabled={isLoading}
                    >
                        {!isLoading ? <ButtonText>{t('lottery.confirm')}</ButtonText> :
                            <ActivityIndicator className="items-center" size="small"/>}
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default TicketCheckPopup;