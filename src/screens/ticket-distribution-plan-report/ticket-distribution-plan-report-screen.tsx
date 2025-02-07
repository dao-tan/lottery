import { getDefaultDates } from "@/src/common/time/time";
import { VStack, HStack, Text, Divider, Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Box, ButtonText, ChevronLeftIcon, ChevronRightIcon, Icon, Button } from "@/src/components/ui";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { RootStackParamList } from "@/src/navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "expo-router";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { View, Pressable, ActivityIndicator, ScrollView, FlatList } from "react-native";
import { ReturnOrderReportParams, TicketReturnCounting2stOrderReportRes } from "../../hooks/domain/ticket-return-counting-2st-order/types";
import { useTicketReturnCounting2stOrder } from "../../hooks/domain/ticket-return-counting-2st-order/useTicketReturnCounting2stOrder";
import { useTicketReturnCounting1StOrder } from "@/src/hooks/domain/ticket-return-counting-1st-order/useTicketReturnCounting1stOrder";
import { TicketReturnQuickReportByZoneRes } from "@/src/hooks/domain/ticket-return-counting-1st-order/types";
import { set } from "lodash";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import { useCommonCode } from "@/src/hooks/domain/common-code/use-common-code";
import { RefreshControl } from "react-native-gesture-handler";
import { FilterIcon } from "lucide-react-native";
import { useTicketDistributionPlan } from "@/src/hooks/domain/ticket-distribution-plan/use-ticket-distribution-plan";
import CustomSegmentedControl from "@/src/components/ui/CustomSegmentedControl/CustomerSegmentedControl";
import { TicketDistributionPlanReportRes } from "@/src/hooks/domain/ticket-distribution-plan/types";
import { toDotNumberUnit } from "@/src/common/util/util";
import { setParams } from "expo-router/build/global-state/routing";
import moment from "moment";
import { useAddress } from "@/src/hooks/domain/address/use-address";

export interface Totals {
    totalCurrentQuantity: number;
    totalPreviousQuantity: number;
    totalIncreaseDecreaseQuantity: number;
    totalDistributedTicketIncreaseDecreaseQuantity?: number;
    numberTicketsCurrentSold?: number;
    numberTicketsPreviousSold?: number;
    totalNumberTicketsIncreaseDecreasePreviousSold?: number;
    consumptionCurrentRevenue?: number;
    consumptionPreviousRevenue?: number;
    totalConsumptionIncreaseDecreaseRevenue?: number;
}
interface TicketDistributionPlanReportParams {
    ticketPeriodId?: string;
    zoneId?: string;
    agencyId?: string;
}
const TicketDistributionPlanReportScreen = () => {
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods } = userGetAllTicketPeriod({ ticketPeriodStatusId: "TICKET_PERIOD_STATUS_CONFIRMED" });
    const { useGetAllAgencyQuery } = useAgency();
    const { data: agencies } = useGetAllAgencyQuery({ isUsed: true });
    const { useGetProvinceCitiesQuery } = useAddress();
    const { data: zones, refetch: getZone } = useGetProvinceCitiesQuery()
    const [localParams, setLocalParams] = useState<TicketDistributionPlanReportParams>({
        ticketPeriodId: null,
        zoneId: null,
        agencyId: null,
    });
    const [showActionSheet, setShowActionSheet] = useState(false)
    const [showDetails, setShowDetails] = useState(false)



    const { useGetReportTicketDistributionPlanQuery } = useTicketDistributionPlan();
    const { data: res, error, isLoading, isError, refetch } = useGetReportTicketDistributionPlanQuery(localParams);
    const [detailData, setDetailData] = useState<TicketDistributionPlanReportRes[]>();
    const [refreshing, setRefreshing] = React.useState(false);

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);

    useEffect(() => {
        let closet = ticketPeriods?.find((e) => moment(e.rewardDate).isBefore(moment()));
        setLocalParams((prevParams) => ({
            ...prevParams,
            ticketPeriodId: closet?.ticketPeriodId ?? null,
        }));
    }, [ticketPeriods])
    const handleFilter = () => {
        setLocalParams(localParams);
        setShowActionSheet(false);
    };
    const handleClose = () => {
        setShowActionSheet(false);
        setShowDetails(false);
    };
    const handleShowDetails = (details: TicketDistributionPlanReportRes[]) => {
        setShowDetails(true);
        setDetailData(details);
    }
    const renderItem = ({ item }: { item: TicketDistributionPlanReportRes }) => (

        <Pressable className="mt-4">
            <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3 " space="sm">
                <Text
                    className="text-typography-900 text-base font-medium"
                    numberOfLines={2}
                    ellipsizeMode="tail"
                >
                    {t('lottery.agency')}: {item.businessAgencyName}
                </Text>
                <HStack className="items-center gap-2">
                    <Text className="text-md text-black font-semibold">
                        {t('lottery.batchAmount')}
                    </Text>
                    <Text className=" text-black">
                        {t('lottery.prevPeriod')}: {toDotNumberUnit(item.ticketTreeQuantityPrevious)}
                    </Text>
                    <Text className=" text-black">
                        {t('lottery.thisPeriod')}:  {toDotNumberUnit(item.ticketTreeQuantity)}
                    </Text>

                </HStack>
                <HStack className="items-center gap-2">
                    <Text className="text-md text-black font-semibold">
                        {t('lottery.ticketAmount')}
                    </Text>
                    <Text className=" text-black">
                        {t('lottery.prevPeriod')}: {toDotNumberUnit(item.ticketQuantityPrevious)}
                    </Text>
                    <Text className=" text-black">
                        {t('lottery.thisPeriod')}:  {toDotNumberUnit(item.ticketQuantity)}
                    </Text>
                </HStack>
                <HStack space="md">
                    <Text className="text-md text-black font-semibold">
                        {t('lottery.increaseDecrease')}: {toDotNumberUnit(item.differenceQuantity)}
                    </Text>
                </HStack>
            </VStack>
        </Pressable>
    );
    const renderSummaryItem = ({ item }: { item: TicketDistributionPlanReportRes }) => (

        < VStack className="gap-5  mt-4" >

            <Pressable onPress={() => { handleShowDetails(item.details) }}>
                <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                    <Text
                        className="text-typography-900 text-base font-medium"
                        numberOfLines={2}
                        ellipsizeMode="tail"
                    >
                        {item.businessAgencyProvince}
                    </Text>
                    <HStack className="items-center gap-2">
                        <Text className="text-md text-black font-semibold">
                            {t('lottery.batchAmount')}
                        </Text>
                        <Text className=" text-black">
                            {t('lottery.prevPeriod')}: {toDotNumberUnit(item.totalTicketTreeQuantityPrevious)}
                        </Text>
                        <Text className=" text-black">
                            {t('lottery.thisPeriod')}:  {toDotNumberUnit(item.totalTicketTreeQuantity)}
                        </Text>

                    </HStack>
                    <HStack className="items-center gap-2">
                        <Text className="text-md text-black font-semibold">
                            {t('lottery.ticketAmount')}
                        </Text>
                        <Text className=" text-black">
                            {t('lottery.prevPeriod')}: {toDotNumberUnit(item.totalTicketQuantityPrevious)}
                        </Text>
                        <Text className=" text-black">
                            {t('lottery.thisPeriod')}:  {toDotNumberUnit(item.totalTicketQuantity)}
                        </Text>
                    </HStack>
                    <HStack space="md">
                        <Text className="text-md text-black font-semibold">
                            {t('lottery.increaseDecrease')}: {toDotNumberUnit(item.totalDifferenceQuantity)}
                        </Text>
                    </HStack>
                    <HStack space="md">
                        <Button className="" onPress={() => { handleShowDetails(item.details) }}>
                            <ButtonText>{t('lottery.detail')}</ButtonText>
                        </Button>
                    </HStack>
                </VStack>
            </Pressable>
        </VStack >)
    const totalTreePreviousQuantity = () => {
        return res?.map(e => e.totalTicketTreeQuantityPrevious).reduce((a, b) => a + b, 0)
    }
    const totalTicketPreviousQuantity = () => {
        return res?.map(e => e.totalTicketQuantityPrevious).reduce((a, b) => a + b, 0);
    }
    const totalTreeQuantity = () => {
        return res?.map(e => e.totalTicketTreeQuantity).reduce((a, b) => a + b, 0);
    }
    const totalTicketQuantity = () => {
        return res?.map(e => e.totalTicketQuantity).reduce((a, b) => a + b, 0);
    }
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 w-full flex-1 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.ticketDistributionPlanReport')} rightComponent={
                    <Pressable onPress={() => setShowActionSheet(true)
                    }>
                        <Icon as={FilterIcon} className="text-primary" size='xl' />
                    </Pressable>
                } />
                {isLoading ? (
                    <ActivityIndicator className="items-center" size="small" />
                ) : isError ? (
                    <Refresh onPress={refetch} />
                ) : (

                    <FlatList
                        data={res}
                        renderItem={renderSummaryItem}
                        keyExtractor={(item, index) => index.toString()}
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        className="flex flex-1 gap-2 px-4 -mt-4"
                    />

                )}
                <HStack className="justify-between items-center px-4 bg-slate-50 " space="md" reversed={false} >
                    <Text className="text-md text-black font-semibold">
                        {t('lottery.total')}
                    </Text>
                    <VStack>
                        <HStack space="md">
                            <Text className="text-md text-black font-semibold">
                                {t('lottery.batchAmount')}
                            </Text>
                            <Text className=" text-black">
                                {t('lottery.prevPeriod')}:  {toDotNumberUnit(totalTreePreviousQuantity())}
                            </Text>
                            <Text className=" text-black">
                                {t('lottery.thisPeriod')}:  {toDotNumberUnit(totalTreeQuantity())}
                            </Text>
                        </HStack>
                        <HStack space="md">
                            <Text className="text-md text-black font-semibold">
                                {t('lottery.ticketAmount')}
                            </Text>
                            <Text className=" text-black ">
                                {t('lottery.prevPeriod')}:  {toDotNumberUnit(totalTicketPreviousQuantity())}
                            </Text>
                            <Text className=" text-black ">
                                {t('lottery.thisPeriod')}:  {toDotNumberUnit(totalTicketQuantity())}
                            </Text>
                        </HStack>

                    </VStack>
                </HStack>
            </VStack>

            {showActionSheet && <Actionsheet isOpen={showActionSheet} onClose={handleClose}>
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

                                        setShowActionSheet(false)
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
                                    ticketPeriodId: null,
                                    zoneId: null,
                                    agencyId: null,

                                }));
                            }}>{t("lottery.reset")}</Text>
                        </HStack>
                    </Box>
                    <VStack className="py-5 gap-3">
                        <CmInput
                            isReadOnly={isLoading}
                            className="w-full ios:pb-20 android:pb-10"
                            type="select"
                            placeholder={t("lottery.chooseTicketPeriod")}
                            isRequired={true}
                            onInputChange={function (value: string): void {
                                localParams.ticketPeriodId = value;
                                setLocalParams((prev) => ({ ...prev, ticketPeriodId: value }));
                            }}
                            options={ticketPeriods?.map((e) => ({
                                label: e.ticketPeriodId.toString(),
                                value: e.ticketPeriodId ?? "",
                            }))}
                            inputText={localParams.ticketPeriodId ?? ''}
                        />

                        <CmInput
                            isReadOnly={isLoading}
                            className="w-full ios:pb-20 android:pb-10"
                            type="select"
                            placeholder={t("lottery.chooseZone")}
                            isRequired={true}
                            inputText={zones.find(e => e.provinceCityId === localParams.zoneId)?.name}
                            onInputChange={function (value: string): void {
                                localParams.zoneId = value;
                                setLocalParams((prev) => ({ ...prev, zoneId: value }));
                            }}
                            options={zones?.map((e) => ({
                                label: e.name.toString(),
                                value: e.provinceCityId ?? "",
                            }))}
                        />

                        <CmInput
                            isReadOnly={isLoading}
                            className="w-full ios:pb-20 android:pb-10"
                            type="select"
                            placeholder={t("lottery.chooseAgency")}
                            isRequired={true}
                            inputText={agencies.find(e => e.businessAgencyId === localParams.agencyId)?.name}

                            onInputChange={function (value: string): void {
                                localParams.agencyId = value;
                                setLocalParams((prev) => ({ ...prev, agencyId: value }));
                            }}
                            options={agencies?.map((e) => ({
                                label: e.name.toString(),
                                value: e.businessAgencyId ?? "",
                            }))}
                        />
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
            {showDetails && <Actionsheet isOpen={showDetails} onClose={handleClose}>
                <ActionsheetBackdrop />
                <ActionsheetContent className="h-screen-80">
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <View className="h-screen-80 w-full ">
                        <FlatList
                            data={detailData}
                            renderItem={renderItem}
                            keyExtractor={(item, index) => index.toString()}
                            className="flex gap-4 -mt-4"
                        >
                        </FlatList>
                    </View>
                </ActionsheetContent>
            </Actionsheet>}



        </View>

    );

};



export default TicketDistributionPlanReportScreen;