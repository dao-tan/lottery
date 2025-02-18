import React, { useCallback, useState } from 'react';
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, AddIcon, Box, Button, ButtonText, ChevronLeftIcon, Fab, FabIcon, HStack, Icon, Pressable, RefreshControl, Text, View, VStack } from "@common-ui";
import MobileHeader from "@/src/components/ui/header/header";
import { t } from "i18next";
import { ActivityIndicator, FlatList, ScrollView } from "react-native";
import Refresh from "@/src/components/ui/error/error";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import moment from 'moment';
import { useUser } from '../../hooks';
import { debounce } from 'lodash';
import { useMoneyType } from '../../hooks/domain/money-type/use-activity';
import { MoneyTypeReq, MoneyTypeRes } from '../../hooks/domain/money-type/types';
import { isNullOrWhiteSpace, toDotNumberUnit } from '../../common/util/util';
import CustomAlertDialog from '../../components/ui/custom_dialog/custom_dialog';
import CurrencyInput from '../../components/system/curency-input/curency-input';

const MoneyType = () => {
    const [typeError, setTypeError] = useState<string>(null);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isLoadingMutation, setIsLoading] = useState(false);
    const [moneyTypeSelected, setMoneyTypeSelected] = useState<MoneyTypeRes>(null);
    const [isActionSheetCreate, setIsActionSheetCreate] = useState(false);
    const handleClose = () => { setMoneyTypeSelected(null); setIsDialogOpen(false); setIsActionSheetCreate(false); setIsLoading(false); setIsDialogOpenError(false) };
    // @ ------------------ States ------------------ @ //
    const [refreshing, setRefreshing] = useState(false);
    const req: MoneyTypeReq = {
        moneyTypeId: null,
        moneyTypeName: null,
        isUse: true,
        value: null,
        orderIndex: null
    };

    const [params, setParams] = useState<{ moneyTypeId?: string, moneyTypeName?: string }>(
        {
            moneyTypeId: null,
            moneyTypeName: null
        }
    );
    // @ ------------------ Queries & Mutations ------------------ @ //
    const { useGetAllMoneyType, useUpdateMoneyTypeMutation, useCreateMoneyTypeMutation, useDeleteMoneyTypeMutation } = useMoneyType()
    const { data: res, error, isLoading, isError, refetch } = useGetAllMoneyType(params);
    const { mutateAsync: createAsync } = useCreateMoneyTypeMutation();
    const { mutateAsync: updateAsync } = useUpdateMoneyTypeMutation();
    const { mutateAsync: deleteAsync } = useDeleteMoneyTypeMutation();

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);

    const debouncedSetTextSearch = useCallback(
        debounce((value) => {
            console.log(value);
            setParams(prev => ({
                ...prev,
                moneyTypeName: value
            }));
        }, 1000), // 300ms debounce
        []
    );
    const onSubmitUpdate = async (moneyTypeId?: string) => {
        var req = moneyTypeSelected as MoneyTypeReq;
        try {
            if (isNullOrWhiteSpace(req.moneyTypeName) || isNullOrWhiteSpace(req.moneyTypeName)) {
                alert(t('lottery.pleaseEnterFullRequired'));
                return;
            }
            setIsLoading(true);
            await updateAsync({ moneyTypeId: moneyTypeId, req: req });
            setIsDialogOpen(true)
        } catch (e) {
            setIsDialogOpen(false);
            setIsLoading(false);

        }
    }
    const onSubmitAdd = async () => {
        try {
            console.log(req);
            if (isNullOrWhiteSpace(req.moneyTypeName) || isNullOrWhiteSpace(req.moneyTypeName)) {
                alert(t('lottery.pleaseEnterFullRequired'));
                return;
            }
            setIsLoading(true);
            var res = await createAsync(req);
            console.log(res);
            setIsDialogOpen(true)
        } catch (e) {
            setIsDialogOpen(false);
            setIsLoading(false);
            console.log(e);

            if (e == "error.moneyTypeValueAlreadyExist") {
                setTypeError("message.moneyTypeValueAlreadyInSystem");
                console.log(e);
                setIsDialogOpenError(true);
                setIsLoading(false);
            }
        }
    }
    const onSubmitDelete = async (moneyTypeId: string) => {
        try {

            await deleteAsync(moneyTypeId);
            setIsDialogOpen(true)
        } catch (e) {
            setIsDialogOpen(false);
            setIsLoading(false);
        }
    }
    const renderSummaryItem = ({ item, index }: { item: MoneyTypeRes; index: number }) => (
        <VStack key={index} className="border border-border-300 rounded-lg m-2 px-4 py-2 justify-between gap-3" space="sm">
            <HStack className="gap-3">
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.moneyTypeList')}
                    </Text>
                    <Text
                    >
                        {item.moneyTypeName ?? '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.value(d)')}
                    </Text>
                    <Text

                    >
                        {item?.value ? toDotNumberUnit(item.value) : '_'}
                        {/* {item?.performDate ? moment(item?.performDate).format('DD/MM/YYYY hh:mm') : '_'} */}
                    </Text>
                </VStack>
            </HStack>
            <HStack className="gap-3">
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.displayOrder')}
                    </Text>
                    <Text

                    >
                        {item?.orderIndex}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.createdBy')}
                    </Text>
                    <Text

                    >
                        {item?.createdUserName}
                    </Text>
                </VStack>
            </HStack>
            <HStack className="gap-3">
                <VStack className="flex-1 gap-3">
                    <Text
                        className="font-medium text-slate-500"
                    >
                        {t('lottery.createdDate')}
                    </Text>
                    <Text

                    >
                        {item?.createDate ? moment(item?.createDate).format('DD/MM/yyyy HH:mm') : '_'}
                    </Text>
                </VStack>
                <VStack className="flex-1 gap-3">
                    <Text onPress={() => setMoneyTypeSelected(item)}
                        className="font-medium text-blue-600 underline"
                    >
                        {t('lottery.detail')}
                    </Text>

                </VStack>
            </HStack>
        </VStack>
    )

    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.moneyType')}

                />
                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        placeholder={t("placeholder.findByMoneyType")}
                        onInputChange={function (value: string): void {
                            debouncedSetTextSearch(value);
                        }}
                    />
                </HStack>
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={onRefresh} /> : (
                    res && <FlatList
                        data={res}
                        renderItem={renderSummaryItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    >
                    </FlatList>
                )}
            </VStack>
            <Fab
                size="lg"
                className="bg-primary hover:bg-primary-700 active:bg-primary-800"
                placement="bottom right"
                onPress={() => setIsActionSheetCreate(true)}
            >
                <FabIcon onPress={() => setIsActionSheetCreate(true)} as={AddIcon} className="h-4 w-4" />
            </Fab>
            <Actionsheet isOpen={!!moneyTypeSelected} onClose={handleClose}>
                <ActionsheetBackdrop />
                <ActionsheetContent className="w-full ios:pb-20 android:pb-10" style={{ maxHeight: '90%', minHeight: '90%', borderRadius: 12 }}>
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <Box className=" w-full">
                        <HStack
                            className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between"
                            space="md"
                        >
                            <HStack className="items-center" space="xl">
                                <Pressable
                                    onPress={() => {
                                        setMoneyTypeSelected(null)
                                    }}
                                >
                                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                </Pressable>
                                <Text className="text-slate-900 bold" size="xl">{t('lottery.moneyType')}</Text>
                            </HStack>

                        </HStack>
                    </Box>
                    <ScrollView className="w-full" scrollEnabled={true}>
                        {moneyTypeSelected && (
                            <VStack className="p-2 gap-5">
                                <CmInput label={t('lottery.moneyType')} className='text-black text-xl' defaultValue={moneyTypeSelected.moneyTypeName ?? ''}
                                    onInputChange={(value) => {
                                        moneyTypeSelected.moneyTypeName = value;
                                    }}
                                />
                                <HStack className="justify-between gap-3">
                                    <CmInput keyboardType='numeric' label={t('lottery.moneyType')} className='text-black text-xl flex-1' defaultValue={toDotNumberUnit(moneyTypeSelected.value).toString()}
                                        onInputChange={(value) => {
                                            moneyTypeSelected.value = parseInt(value);
                                        }}
                                    />
                                    <CmInput keyboardType='numeric' label={t('lottery.displayOrder')} className='text-black text-xl flex-1' defaultValue={moneyTypeSelected.orderIndex ? moneyTypeSelected.orderIndex.toString() : ''}
                                        onInputChange={(value) => {
                                            moneyTypeSelected.orderIndex = parseInt(value);

                                        }}
                                    />
                                </HStack>
                                <Button
                                    className="w-full mx-3 mt-4 flex-1 bg-red-500"
                                    size="md"
                                    variant="solid"
                                    onPress={
                                        () => onSubmitDelete(moneyTypeSelected.moneyTypeId)
                                    }
                                    disabled={isDialogOpen}
                                >
                                    {!isDialogOpen ? <ButtonText>{t('lottery.delete')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                                </Button>
                            </VStack>
                        )}
                    </ScrollView>
                    <HStack >
                        <Button
                            className="w-full mx-3 mt-4 flex-1"
                            size="md"
                            variant="solid"
                            onPress={
                                () => onSubmitUpdate(moneyTypeSelected.moneyTypeId)
                            }
                            disabled={isDialogOpen}
                        >
                            {!isDialogOpen ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                        </Button>
                        <Button
                            className="w-full mx-3 mt-4 flex-1 bg-red-500"
                            size="md"
                            variant="solid"
                            onPress={
                                handleClose
                            }
                        >
                            {<ButtonText>{t('lottery.close')}</ButtonText>}
                        </Button>
                    </HStack>
                </ActionsheetContent>
            </Actionsheet>
            <Actionsheet isOpen={!!isActionSheetCreate} onClose={handleClose}>
                <ActionsheetBackdrop />
                <ActionsheetContent className="w-full ios:pb-20 android:pb-10" style={{ maxHeight: '90%', minHeight: '90%', borderRadius: 12 }}>
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <Box className=" w-full">
                        <HStack
                            className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between"
                            space="md"
                        >
                            <HStack className="items-center" space="xl">
                                <Pressable
                                    onPress={() => {
                                        setMoneyTypeSelected(null)
                                    }}
                                >
                                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                </Pressable>
                                <Text className="text-slate-900 bold" size="xl">{t('lottery.moneyType')}</Text>
                            </HStack>

                        </HStack>
                    </Box>
                    <ScrollView className="w-full" scrollEnabled={true}>
                        <VStack className="p-2 gap-5">
                            <CmInput label={t('lottery.moneyType')} className='text-black text-xl'
                                onInputChange={(value) => {
                                    req.moneyTypeName = value;
                                }}
                            />
                            <HStack className="justify-between gap-3">
                                {/* <CmInput keyboardType='numeric' label={t('lottery.moneyType')} className='text-black text-xl flex-1'
                                    onInputChange={(value) => {
                                        req.value = parseInt(value);
                                    }}
                                /> */}

                                <CurrencyInput className='text-black text-xl flex-1' label={t('lottery.moneyType')} onChange={function (value: number): void {
                                    req.value = value;
                                }} />
                                <CmInput keyboardType='numeric' label={t('lottery.displayOrder')} className='text-black text-xl flex-1'
                                    onInputChange={(value) => {
                                        req.orderIndex = parseInt(value);
                                    }}
                                />
                            </HStack>
                        </VStack>
                    </ScrollView>
                    <HStack >
                        <Button
                            className="w-full mx-3 mt-4 flex-1"
                            size="md"
                            variant="solid"
                            onPress={
                                () => onSubmitAdd()
                            }
                            disabled={isLoadingMutation}
                        >
                            {!isLoadingMutation ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                        </Button>
                        <Button
                            className="w-full mx-3 mt-4 flex-1 bg-red-500"
                            size="md"
                            variant="solid"
                            onPress={
                                handleClose
                            }
                        >
                            {<ButtonText>{t('lottery.close')}</ButtonText>}
                        </Button>
                    </HStack>
                </ActionsheetContent>
            </Actionsheet>
            <CustomAlertDialog
                isOpen={isDialogOpen}
                onClose={handleClose}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
            <CustomAlertDialog
                isOpen={isDialogOpenError}
                onClose={handleClose}
                title={t('message.moneyTypeValueAlreadyExist')}
                description={t(typeError)}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
        </View>
    );
};

export default MoneyType;