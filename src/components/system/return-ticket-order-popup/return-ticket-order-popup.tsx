import React, { useEffect, useRef, useState } from 'react';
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
    Toast,
    ToastTitle,
    useToast,
    VStack
} from "@common-ui";
import { t } from "i18next";
import CmFormInput from "@/src/components/ui/cm-input/cm-form-input";
import { ActivityIndicator } from "react-native";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTicketReward } from "@/src/hooks/domain/ticket-reward/use-ticket-reward";
import { useAgency } from '../../../hooks/domain/agency/use-agency';
import { useUser } from '../../../hooks';
import CurrencyInput from '../curency-input/curency-input';
import { useTicketReturnOrderCompany } from '../../../hooks/domain/ticket-return-order-company/use-ticket-return-order-company';
import { CompanyTicketReturnOrderCreateReq, CompanyTicketReturnOrderRes, CompanyTicketReturnOrderUpdateReq } from '../../../hooks/domain/ticket-return-order-company/types';
import { useTicketReturnCounting1StOrder } from '../../../hooks/domain/ticket-return-counting-1st-order/useTicketReturnCounting1stOrder';
import { isNullOrWhiteSpace } from '../../../common/util/util';

type TicketPopupTypes = {
    isOpen: boolean,
    onClosed?: Function,
    onSaveDataCallBack?: (data: CompanyTicketReturnOrderRes) => void,
    ticketReturnOrderId?: string,
    action?: 'NEW' | 'EDIT',
    ticketPeriodId: string,
    ticketReturnCounting1stOrderId: string,
}


function ReturnTicketOrderPopup({
    isOpen,
    onSaveDataCallBack,
    onClosed,
    ticketReturnOrderId,
    action = 'NEW',
    ticketPeriodId,
    ticketReturnCounting1stOrderId,

}: TicketPopupTypes) {

    // States
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [total, setTotal] = useState<number>(null);
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes, isSuccess: isCurrentUserSuccess, isLoading: isCurrentUserLoading } = useGetCurrentUserQuery();
    const ticketSchema = z.object({
        businessAgencyId: z
            .string()
            .min(1, t('lottery.required')),

        quantity: z
            .number()
            .min(1, t('lottery.required')),

        receivedById: z
            .string()
            .min(1, t('lottery.required')),

        businessAgencyMemberName: z
            .string()
            .min(1, t('lottery.required')),
        total: z
            .number()
            .min(1, t('lottery.required')),
        isUsed: z.boolean().optional(),
    });

    type ticketSchemaType = z.infer<typeof ticketSchema>;
    const { useGetAllAgencyQuery } = useAgency();
    const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading, refetch: getAllAgency } = useGetAllAgencyQuery({ isUsed: true });
    const { useGetAllUserQuery } = useUser();
    const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, refetch: getAllUser } = useGetAllUserQuery();

    const ref = useRef(null);
    const { useTickerReturnOrderCompanyUpdateMutation, useTicketReturnOrderCompanyByIdQuery } = useTicketReturnOrderCompany();
    const { data: res, error, isLoading: isGetDetailLoading, isError, refetch, isSuccess: isTicketReturnOrderSuccess } = action == 'EDIT' && ticketReturnOrderId ? useTicketReturnOrderCompanyByIdQuery(ticketReturnOrderId) : { data: null, };
    const { useCreateTicketReturnOrderMutation } = useTicketReturnCounting1StOrder();
    const { mutateAsync: createAsync } = useCreateTicketReturnOrderMutation();
    const { mutateAsync: updateTicketReturnOrderAsync } = useTickerReturnOrderCompanyUpdateMutation();

    const toast = useToast()

    const {
        control,
        formState: { errors },
        handleSubmit,
        setValue,
        getValues,
        reset,
    } = useForm<ticketSchemaType>({
        resolver: zodResolver(ticketSchema),
        defaultValues: {
            businessAgencyId: null,
            quantity: null,
            businessAgencyMemberName: null,
            receivedById: null,
            isUsed: true,
        }
    });
    useEffect(() => {
        if (userRes && users) {
            var id = users.find((f) => f.id == userRes.user.id).id;
            setValue('receivedById', id)

        }
    }, [isCurrentUserSuccess, isSuccessUser])
    useEffect(() => {
        if (res && isTicketReturnOrderSuccess) {
            reset({
                businessAgencyId: res.businessAgencyId,
                quantity: res.quantity,
                receivedById: res.receivedById,
                businessAgencyMemberName: res.businessAgencyMemberName!,
            });
            setTotal((res?.quantity ?? 0) * 10000)
        }
    }, [isTicketReturnOrderSuccess, res])

    const handleCancel = () => {
        if (onClosed) onClosed();

        reset();
        // setValue('businessAgencyId', null);
        // setValue('quantity', null);
        // setValue('businessAgencyMemberName', null);
        // setValue('receivedById', null);
    };

    const handleConfirm = async () => {

        try {
            setIsLoading(true);
            if (action == 'EDIT') {
                const payload = res as CompanyTicketReturnOrderUpdateReq;
                payload.quantity = getValues('quantity');
                payload.businessAgencyId = getValues('businessAgencyId');
                payload.businessAgencyMemberName = getValues('businessAgencyMemberName');
                payload.receivedById = getValues('receivedById');
                console.log('payload', payload);
                const resp = await updateTicketReturnOrderAsync({
                    id: ticketReturnOrderId,
                    body: payload
                });
                onSaveDataCallBack(resp);
                reset();
                onClosed();
            } else {
                const payload: CompanyTicketReturnOrderCreateReq = {
                    ...(getValues() as CompanyTicketReturnOrderCreateReq),
                    statusId: res?.statusId ?? 'TICKET_RETURN_ORDERS_STATUS_NEW',
                    ticketPeriodId: ticketPeriodId,
                    ticketReturnOrderDate: new Date().toISOString(),
                };
                if (isNullOrWhiteSpace(payload.businessAgencyId) || isNullOrWhiteSpace(payload.ticketPeriodId)
                    || !payload.quantity
                    || isNullOrWhiteSpace(payload.businessAgencyMemberName)) {
                    alert(t('lottery.pleaseEnterFullRequired'));
                    return;
                }
                await createAsync({
                    ticketReturnCounting1stOrderId: ticketReturnCounting1stOrderId,
                    body: payload
                });
                toast.show({
                    placement: "top right",
                    render: ({ id }) => {
                        return (
                            <Toast nativeID={id} action="success">
                                <ToastTitle>{t('lottery.success')}</ToastTitle>
                            </Toast>
                        );
                    },
                });
            }
            setIsLoading(false);

        } catch (e) {
            alert(
                t('message.pleaseTryAgain')
            )
            console.log(e);
            setIsLoading(false);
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
                        {t('lottery.ticketReturnOrder')}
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
                    {isCurrentUserLoading || isAgencyLoading || isUserLoading || isGetDetailLoading ? <ActivityIndicator className="items-center" size="small" /> : <VStack className='gap-3 flex-1'>
                        <CmFormInput
                            className="w-full ios:pb-20 android:pb-10"
                            name="businessAgencyId"
                            control={control}
                            label={t("lottery.customer")}
                            type="select"
                            isReadOnly={isLoading}
                            isRequired={true}
                            onInputChange={(value: string) => {
                            }}
                            options={agencies?.map((e) => ({
                                label: `[${e.businessAgencyId}] ${e.name}`,
                                value: e.businessAgencyId ?? "",
                            }))}
                            validationSchema={ticketSchema}
                            errors={errors}
                        />
                        <CurrencyInput value={res?.quantity} isRequired={true} isDisabled={isLoading} label={t("lottery.qtyByAgency*")} onChange={function (value: number): void {
                            setValue('quantity', value);
                            setTotal(value * 10000)
                        }} />
                        <CmFormInput
                            className="w-full ios:pb-20 android:pb-10"
                            name="businessAgencyMemberName"
                            control={control}
                            label={t("lottery.payer")}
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
                            name="receivedById"
                            control={control}
                            label={t("lottery.receiveBy")}
                            type="select"
                            options={users?.map(char => ({
                                label: char.fullName,
                                value: char.id
                            }))}
                            isReadOnly={isLoading}
                            isRequired={true}
                            onInputChange={(value: string) => {
                            }}
                            validationSchema={ticketSchema}
                            errors={errors}
                        />

                        <CurrencyInput value={total} isShowMoney={true} isDisabled={isLoading} label={t("lottery.intoMoney")} onChange={function (value: number): void {
                        }} />
                    </VStack>}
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
                        {!isCurrentUserLoading || !isAgencyLoading || !isUserLoading || !isLoading ? <ButtonText>{t('lottery.confirm')}</ButtonText> :
                            <ActivityIndicator className="items-center" size="small" />}
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default ReturnTicketOrderPopup;