import React, { useRef, useState } from 'react';
import { t } from "i18next";
import CurrencyInput from "@/src/components/system/curency-input/curency-input";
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
    Text,
    VStack
} from "@common-ui";
import { ActivityIndicator } from "react-native";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import { formatCurrency } from "@/src/common/util/currency-format";
import { useErrorTicketType } from "@/src/hooks/domain/error-ticket-type/use-error-ticket-type";
import CmFormInput from "@/src/components/ui/cm-input/cm-form-input";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

type TicketCountingScreenInvalidDefectPopupTypes = {
    isOpen: boolean,
    onClosed?: Function,
    onConfirmed?: (data: any) => void,
    prizePrice: number
    prizeStructureDetailId: string
}

function TicketCountingScreenInvalidDefectPopup({
    isOpen,
    onConfirmed,
    onClosed,
    prizePrice,
    prizeStructureDetailId
}: TicketCountingScreenInvalidDefectPopupTypes) {
    // States
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const [invalidReq, setInvalidReq] = useState<{ quantity: number, errorTicketTypeId: string, totalPrice: number, errorTicketTypeName?: string }>({
        quantity: 0,
        errorTicketTypeId: null,
        errorTicketTypeName: null,
        totalPrice: 0
    })

    const {
        useGetErrorTicketTypes
    } = useErrorTicketType();

    const ticketRewardCountingInvalidDefectSchema = z.object({
        errorTicketTypeId: z.string()
    })

    const {
        control,
        handleSubmit,
        getValues,
        setValue,
        formState: { errors },
        reset
    } = useForm<TicketRewardCountingInvalidDefectSchemaType>({
        resolver: zodResolver(ticketRewardCountingInvalidDefectSchema),
        defaultValues: {
            errorTicketTypeId: null
        },
    });
    type TicketRewardCountingInvalidDefectSchemaType = z.infer<typeof ticketRewardCountingInvalidDefectSchema>;


    const { data: listOfErrorTicketTypes } = useGetErrorTicketTypes({ isUsed: true });

    const ref = useRef(null);


    const handleCancel = () => {
        if (onClosed) onClosed();
    };

    const handleConfirm = () => {
        if (onConfirmed) {
            onConfirmed(invalidReq);

            setInvalidReq({
                quantity: 0,
                errorTicketTypeId: null,
                errorTicketTypeName: null,
                totalPrice: 0
            })
        }
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleCancel}
            finalFocusRef={ref}
            size="lg">
            <ModalBackdrop />
            <ModalContent>
                <ModalHeader>
                    <Heading size="md" className="text-typography-950">
                        {t('lottery.ticketCountingScreenInvalidDefects')}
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
                        <CmInput
                            className="w-full ios:pb-20 android:pb-10"
                            label={t("lottery.prize(d)")}
                            type="text"
                            defaultValue={formatCurrency(prizePrice)}
                            isReadOnly={true}
                        />

                        <VStack className='gap-1.5'>
                            <Text className='font-medium text-slate-800'>{t('lottery.quantity')}</Text>
                            <CurrencyInput
                                className="w-full ios:pb-20 android:pb-10"
                                value={invalidReq.quantity}
                                onChange={(value: number) => {
                                    const newState = {
                                        ...invalidReq,
                                        quantity: value,
                                        totalPrice: prizePrice * value
                                    };

                                    setInvalidReq({ ...newState })
                                }}
                            />
                        </VStack>

                        {/* <CmInput
                            className="w-full ios:pb-20 android:pb-10"
                            label={t("lottery.amount(d)")}
                            type="text"
                            inputText={formatCurrency(invalidReq.totalPrice)}
                            isReadOnly={true}
                        /> */}
                        <CurrencyInput
                            label={t("lottery.amount(d)")}
                            isDisabled={true}
                            className="w-full ios:pb-20 android:pb-10"
                            value={invalidReq.totalPrice}
                            isShowMoney={true}
                            onChange={function (value: number): void {
                            }} />
                        <CmFormInput
                            className="w-full ios:pb-20 android:pb-10"
                            label={t("lottery.ticketContent")}
                            type="select"
                            isReadOnly={isLoading}
                            isRequired={true}
                            options={listOfErrorTicketTypes?.map(err => ({
                                label: `[${err.errorTicketTypeId}] ${err.errorName}`,
                                value: err.errorTicketTypeId
                            }))}
                            onInputChange={(value: string) => {
                                const newState = { ...invalidReq };

                                const errorTypeFound = listOfErrorTicketTypes.find(t => t.errorTicketTypeId === value);

                                newState.errorTicketTypeId = value;
                                newState.errorTicketTypeName = errorTypeFound?.errorName

                                setInvalidReq(newState);
                            }}
                            control={control} name='errorTicketTypeId' />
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
                            <ActivityIndicator className="items-center" size="small" />}
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default TicketCountingScreenInvalidDefectPopup;