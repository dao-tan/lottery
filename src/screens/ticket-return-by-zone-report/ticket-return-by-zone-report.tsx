import { getDefaultDates } from "@/src/common/time/time";
import { VStack, HStack, Text, Icon, Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicatorWrapper, ActionsheetDragIndicator, Box, ChevronLeftIcon, Button, ButtonText } from "@/src/components/ui";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { RootStackParamList } from "@/src/navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "expo-router";
import { t } from "i18next";
import React, { useState } from "react";
import { View, Pressable, ActivityIndicator, ScrollView, RefreshControl } from "react-native";
import { ReturnOrderReportParams, TicketReturnCounting2stOrderReportRes } from "../../hooks/domain/ticket-return-counting-2st-order/types";
import { useTicketReturnCounting2stOrder } from "../../hooks/domain/ticket-return-counting-2st-order/useTicketReturnCounting2stOrder";
import { useTicketReturnCounting1StOrder } from "@/src/hooks/domain/ticket-return-counting-1st-order/useTicketReturnCounting1stOrder";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import { useCommonCode } from "@/src/hooks/domain/common-code/use-common-code";
import { useAddress } from "@/src/hooks/domain/address/use-address";
import { TicketReturnReportByZoneRes } from "@/src/hooks/domain/ticket-return-counting-1st-order/types";
import { Paths } from '../../navigation/paths';
import { Footer } from '@expo/html-elements';
import { FileIcon, FilterIcon, ViewIcon } from 'lucide-react-native';

const TicketReturnByZoneReportScreen = () => {
    const { startOfMonth, endOfMonth } = getDefaultDates();
    const { useGetDetailByZoneQuery, useExportReportByZoneExcelTicketReturnCounting2StOrderQuery } = useTicketReturnCounting2stOrder();
    // const { userGetAllTicketPeriod } = useTicketPeriod();
    // const { data: ticketPeriods, isSuccess: isGetAllTicketPeriodSuccess, isLoading: isTicketPeriodLoading } = userGetAllTicketPeriod({ ticketPeriodStatusId: "TICKET_PERIOD_STATUS_CONFIRMED" });
    const [localParams, setLocalParams] = useState<{ zoneId: string, agencyId: string, startDate: string, endDate: string }>({
        zoneId: null,
        agencyId: null,
        startDate: startOfMonth,
        endDate: endOfMonth
    });
    const { refetch: exportExcel, isLoading: isExportLoading, isSuccess: isExportSuccess, isError: isExportError } = useExportReportByZoneExcelTicketReturnCounting2StOrderQuery();
    // const [params, setParams] = useState<>({
    //     ticketPeriodId: null,
    //     startDate: startOfMonth,
    //     endDate: endOfMonth,
    // });
    const { data: res, error, isLoading, isError, refetch } = useGetDetailByZoneQuery(
        localParams,
    );
    const { useGetAllAgencyQuery } = useAgency();
    const { useGetProvinceCitiesQuery } = useAddress();

    const {data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading} = useGetAllAgencyQuery({ isUsed: true });
    const {data: zones, isSuccess: isGetAllZoneSuccess, isLoading: isZoneLoading} = useGetProvinceCitiesQuery();

    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [refreshing, setRefreshing] = React.useState(false);

    const handleSearch = async () => {
        await refetch();
    };

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    const sumColumn = (columnName: keyof TicketReturnReportByZoneRes) => {
        if (!res) {
            return 0;
        }

        return res.reduce(
            (previousValue, currentValue, currentIndex, array) => {
                if (Number.isNaN(currentValue[columnName])) {
                    return previousValue;
                }

                return previousValue + (currentValue[columnName] as number);
            },
            0
        );
    }

    const [showActionsheet, setShowActionsheet] = useState(false)
    const handleClose = () => {
        setShowActionsheet(false);
    };
    const handleFilter = () => {
        setLocalParams(localParams);
        setShowActionsheet(false);
    };

    const navigateToFile = async () => {
        const res = await exportExcel();
        if (res.data) {
            navigation.navigate(Paths.FileView, {
                url: res.data,
                title: t('lottery.ticketReturnByZoneReport')
            });
            return;
        }
        // Bắt lỗi từ res.error hoặc res.failureReason
        const errorKey = (res.error || res.failureReason) as unknown as String;
        if (errorKey) {
            switch (errorKey) {
                case "error.failedFindingTemplate":
                    alert(t('message.failedFindingTemplate'));
                    break;
                case "error.noData":
                    alert(t('message.noData'));
                    break;
                default:
                    alert(t('message.unknownError'));
                    break;
            }
        }
    };

    // const calculateTotalCounted = (res: TicketReturnCounting2stOrderReportRes[] | undefined) => {
    //     if (!res || res.length === 0) {
    //         return 0;
    //     }
    //     return res.reduce((total, item) => total + (item.countedQuantity || 0), 0);
    // };

    // const totalCounted = calculateTotalCounted(res);


    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 flex-1 mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.ticketReturnByZoneReport')} rightComponent={
                        <Pressable onPress={() => setShowActionsheet(true)
                        }>
                            <Icon as={FilterIcon} className="text-primary" size='xl' />
                        </Pressable>
                    } />

                {/* <VStack space="md" className="items-center w-full px-4">
                    <CmInput
                        isReadOnly={isLoading}
                        className="w-full ios:pb-20 android:pb-10"
                        type="select"
                        placeholder={t("lottery.chooseTicketPeriod")}
                        isRequired={true}
                        onInputChange={function (value: string): void {
                            // localParams.ticketPeriodId = value;
                            setLocalParams((prev) => ({ ...prev, ticketPeriodId: value }));
                            handleSearch();
                        }}
                        options={ticketPeriods?.map((e) => ({
                            label: e.ticketPeriodId.toString(),
                            value: e.ticketPeriodId ?? "",
                        }))}
                    />
                </VStack> */}

                {/* <HStack space="md" className="items-center w-full px-4"> */}
                    {/* <CmInput
                        isReadOnly={isLoading}
                        className="flex-1"
                        type="select"
                        onInputChange={function (value: string): void {
                            localParams.zoneId = value;
                            setLocalParams((prev) => ({ ...prev, zoneId: value }));
                            handleSearch();
                        }}
                        placeholder={t("lottery.selectZone")}
                        options={zones?.map((e) => ({
                            label: e.name.toString(),
                            value: e.provinceCityId?? "",
                        }))}
                    />
                    <CmInput
                        className="flex-1"
                        inputText={localParams.agencyId ?? ''}
                        type="select"
                        placeholder={t("lottery.selectAgency")}
                        onInputChange={function (value: string): void {
                            localParams.agencyId = value;
                            setLocalParams((prev) => ({ ...prev, agencyId: value }));
                            handleSearch();
                        }}
                        options={agencies?.map((e) => ({
                            label: e.name.toString(),
                            value: e.businessAgencyId ?? "",
                        }))}
                    /> */}
                {/* </HStack> */}


                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
                    res && <ScrollView refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>
                        <VStack className="gap-5 px-4">
                            {res.map((item, index) => {
                                return (
                                    <Pressable key={index}>
                                        <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                            <Text
                                                className="text-typography-900 text-base font-medium"
                                                numberOfLines={2}
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.agency')}: {item.businessAgencyName?? "_"}
                                            </Text>
                                            <HStack className="items-center">
                                                <Text
                                                    className="text-typography-900 text-base font-medium"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.agencyCode')}: {item.businessAgencyId?? "_"}
                                                </Text>
                                            </HStack>

                                            <HStack className="justify-between" space="md" reversed={false} >
                                                <Text className="text-typography-900 text-base font-medium">
                                                    {t('lottery.zone')}: {item.zoneName?? "_"}
                                                </Text>
                                            </HStack>

                                            <HStack className="justify-between" space="md" reversed={false} >
                                                <Text className="text-md text-black font-semibold">
                                                    {t('lottery.ticketByRewardedOrder')}: {item.ticketReturnQuantity? new Intl.NumberFormat('de-DE').format(item.ticketReturnQuantity): "_"}
                                                </Text>
                                            </HStack>
                                        </VStack>
                                    </Pressable>
                                );
                            })}
                        </VStack>
                    </ScrollView>
                )
                }
                <HStack className="justify-between items-center px-4" space="md" reversed={false} >
                    <Text className="text-md text-black font-semibold">
                        {t('lottery.totalTicketByRewardedOrder')}:  {new Intl.NumberFormat('de-DE').format(sumColumn('ticketReturnQuantity'))}
                    </Text>
                </HStack>
                <Footer>
                    {(res && res.length) && (
                        <VStack
                            className="border-t border-border-300 rounded-lg px-4 pt-3 justify-between gap-1"
                            space="sm">
                            <HStack className="justify-evenly items-center">
                                <Pressable onPress={() => navigateToFile()}>
                                    {<VStack className="gap-2 items-center">
                                        {!isExportLoading || isExportError ? <Icon as={FileIcon} size='md' /> : <ActivityIndicator className="items-center" size="small" />}
                                        <Text className="text-md">
                                            {!isExportLoading || isExportError ? t('lottery.exportExcel') : t('lottery.theFileIsBeingCreated')}
                                        </Text>
                                    </VStack>}
                                </Pressable>
                            </HStack>
                        </VStack>
                    )}
                </Footer>
            </VStack>
            {/* <Fab
                size="lg"
                className="bg-primary hover:bg-primary-700 active:bg-primary-800"
                placement="bottom right"
                onPress={navigate}
            >
                <FabIcon onPress={navigate} as={AddIcon} className="h-4 w-4" />
            </Fab> */}


            {showActionsheet && <Actionsheet isOpen={showActionsheet} onClose={handleClose}>
            <ActionsheetBackdrop />
                <ActionsheetContent className="w-full ios:pb-20 android:pb-10">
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

                                        setShowActionsheet(false)
                                    }}
                                >
                                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                </Pressable>
                                <Text onPress={() => {

                                }} className="text-slate-900 bold" size="xl">{t('com.filterKit')}</Text>
                            </HStack>
                            <Text className="text-primary text-md" onPress={() => {
                                setLocalParams((prevParams) => ({
                                    ...prevParams,
                                    statusId: null,
                                    startDate: null,
                                    endDate: null,
                                    vendorId: null
                                }));
                            }}>{t("lottery.reset")}</Text>
                        </HStack>
                    </Box>
                    <VStack className="py-5 gap-3">
                        <HStack className="w-full justify-between gap-5 pb-3">
                            <CmInput
                                className="flex-1"
                                placeholder={t("lottery.fromDate")}
                                label={t("lottery.fromDate")}
                                type="datepicker"
                                inputText={localParams.startDate ?? ''}
                                onInputChange={function (value: string): void {
                                    localParams.startDate = value;
                                }}
                            />
                            <CmInput
                                className="flex-1"
                                inputText={localParams.endDate ?? ''}
                                label={t("lottery.toDate")}
                                type="datepicker"
                                onInputChange={function (value: string): void {
                                    localParams.endDate = value;
                                }}
                            />
                        </HStack>
                        <HStack space="md" className="items-center w-full">
                            <CmInput
                                isReadOnly={isLoading}
                                className="flex-1"
                                type="select"
                                onInputChange={function (value: string): void {
                                    localParams.zoneId = value;
                                    setLocalParams((prev) => ({ ...prev, zoneId: value }));
                                    handleSearch();
                                }}
                                placeholder={t("lottery.selectZone")}
                                options={zones?.map((e) => ({
                                    label: e.name.toString(),
                                    value: e.provinceCityId?? "",
                                }))}
                            />
                            <CmInput
                                className="flex-1"
                                inputText={localParams.agencyId ?? ''}
                                type="select"
                                placeholder={t("lottery.selectAgency")}
                                onInputChange={function (value: string): void {
                                    localParams.agencyId = value;
                                    setLocalParams((prev) => ({ ...prev, agencyId: value }));
                                    handleSearch();
                                }}
                                options={agencies?.map((e) => ({
                                    label: e.name.toString(),
                                    value: e.businessAgencyId ?? "",
                                }))}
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
        </View>

    );

};



export default TicketReturnByZoneReportScreen;