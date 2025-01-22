import { getDefaultDates } from "@/src/common/time/time";
import { VStack, HStack, Text, Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicatorWrapper, ActionsheetDragIndicator, Divider, Button, Icon } from "@/src/components/ui";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { RootStackParamList } from "@/src/navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "expo-router";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { View, Pressable, ActivityIndicator, ScrollView, RefreshControl, FlatList } from "react-native";
import { ReturnOrderReportParams, TicketReturnCounting2stOrderReportRes } from "../../hooks/domain/ticket-return-counting-2st-order/types";
import { useTicketReturnCounting2stOrder } from "../../hooks/domain/ticket-return-counting-2st-order/useTicketReturnCounting2stOrder";
import { useTicketReturnCounting1StOrder } from "@/src/hooks/domain/ticket-return-counting-1st-order/useTicketReturnCounting1stOrder";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import { useCommonCode } from "@/src/hooks/domain/common-code/use-common-code";
import { useAddress } from "@/src/hooks/domain/address/use-address";
import { TicketReturnReportByZoneRes } from "@/src/hooks/domain/ticket-return-counting-1st-order/types";
import { useTicketReturnOrderCompany } from "@/src/hooks/domain/ticket-return-order-company/use-ticket-return-order-company";
import { TicketReturnAtZoneByPeriodReportRes } from "@/src/hooks/domain/ticket-return-order-company/types";
import { chain, sumBy } from "lodash";
import { ArrowBigLeft, ArrowRight, ArrowRightCircle, ArrowRightCircleIcon, ArrowRightIcon, ArrowRightToLine, ChevronRight, LucideSquareArrowUpRight } from "lucide-react-native";
interface TicketReturnAtZoneByPeriodReportGroup extends TicketReturnAtZoneByPeriodReportRes {
    isHeader: boolean;
    child ?: TicketReturnAtZoneByPeriodReportRes[];
}
const TicketReturnAtZoneByTicketPeriodReportScreen = () => {
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isSuccess: isGetAllTicketPeriodSuccess, isLoading: isTicketPeriodLoading } = userGetAllTicketPeriod({ ticketPeriodStatusId: "TICKET_PERIOD_STATUS_CONFIRMED"});
    const [localParams, setLocalParams] = useState<{ ticketPeriodId?: string, provinceId?: string, agencyId?: string }>({
        ticketPeriodId: null,
        provinceId: null,
        agencyId: null,
    });
    const [tableData, setTableData] = useState<TicketReturnAtZoneByPeriodReportGroup[]>([]);
    const { useGetReturnAtZoneReportReturnAtZoneReport } = useTicketReturnOrderCompany();
    const { data: res, error, isLoading, isError, refetch } = useGetReturnAtZoneReportReturnAtZoneReport(
        localParams,
    );
    const [selectedPeriod, setSelectedPeriod] = useState<string | null>(null);
    const { useGetAllAgencyQuery } = useAgency();
    const { useGetProvinceCitiesQuery } = useAddress();

    const {data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading} = useGetAllAgencyQuery({ isUsed: true });
    const {data: zones, isSuccess: isGetAllZoneSuccess, isLoading: isZoneLoading} = useGetProvinceCitiesQuery();
    
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [refreshing, setRefreshing] = React.useState(false);
    const [childDatas, setChildData] = useState<TicketReturnAtZoneByPeriodReportRes[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [modalTotal, setModalTotal] = useState(false);

    
    const handleSearch = async () => {
        await refetch();
    };
    useEffect(() => {
        if(res){
            transformData(res)
        }
    }, [res])

    useEffect(() => {
        if(ticketPeriods){
            setSelectedPeriod(ticketPeriods[0]?.ticketPeriodId)
            setLocalParams((prev) => ({ ...prev, ticketPeriodId: ticketPeriods[0]?.ticketPeriodId }));
            handleSearch();
        }
    }, [ticketPeriods])

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    const transformData =(data: TicketReturnAtZoneByPeriodReportRes[]): void =>{
        let grouped = chain(data).groupBy(d => d.zoneId).map<TicketReturnAtZoneByPeriodReportGroup>((platform, id) => ({
            zoneId: id,
            zoneName: platform[0].zoneName,
            isHeader: true,
            agencyId : null,
            agencyName : null,
            child: platform,
            newRewardedOrderReturnAmount: sumBy(platform, e => e.newRewardedOrderReturnAmount),
            newTicketReturnAmount: sumBy(platform, e => e.newTicketReturnAmount),
            newTicketPeriodId   : platform[0].newTicketPeriodId,
            oldRewardedOrderReturnAmount: sumBy(platform, e => e.oldRewardedOrderReturnAmount),
            oldTicketReturnAmount: sumBy(platform, e => e.oldTicketReturnAmount),
            oldTTicketPeriodId: platform[0].oldTTicketPeriodId,
            rewardedOrderReturnDifference: sumBy(platform, e => e.rewardedOrderReturnDifference),
            ticketReturnDifference: sumBy(platform, e => e.ticketReturnDifference),
          }))
          .value();
          setTableData(grouped)
    }
    const showAgencies = (childDatas: TicketReturnAtZoneByPeriodReportRes[]) => {
        setChildData(childDatas)
        setModalVisible(true);
    }
    const totalNewRewardedOrderReturnAmount = () => {
        return tableData.map(e => e.newRewardedOrderReturnAmount).reduce((a, b) => a + b, 0)
    }
    const totalNewTicketReturnAmount = () => {
        return tableData.map(e => e.newTicketReturnAmount).reduce((a, b) => a + b, 0);
    }
    const totalOldRewardedOrderReturnAmount = () => {
        return tableData.map(e => e.oldRewardedOrderReturnAmount).reduce((a, b) => a + b, 0);
    }
    const totalOldTicketReturnAmount = () => {
        return tableData.map(e => e.oldTicketReturnAmount).reduce((a, b) => a + b, 0);
    }
    const totalRewardedOrderReturnDifference = () => {
        return tableData.map(e => e.rewardedOrderReturnDifference).reduce((a, b) => a + b, 0);
    }
    const totalTicketReturnDifference = () => {
        return tableData.map(e => e.ticketReturnDifference).reduce((a, b) => a + b, 0);
    }
    return (
        <View className="h-full w-full bg-background-0">
            <VStack className="pb-2 self-center mb-2 md:mb-2"
                space="xl">
                <MobileHeader title={t('lottery.ticketReturnAtZoneByTicketPeriodReport')} />

                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        isReadOnly={isLoading}
                        className="flex-1"
                        type="select"
                        placeholder={t("lottery.chooseTicketPeriod")}
                        isRequired={true}
                        onInputChange={function (value: string): void {
                            // localParams.ticketPeriodId = value;
                            setLocalParams((prev) => ({ ...prev, ticketPeriodId: value }));
                            handleSearch();
                        }}
                        options={ticketPeriods?.map((e) => ({
                            label:e.ticketPeriodId,
                            value:e.ticketPeriodId?? "",
                        }))}
                        inputText={selectedPeriod?? ""}
                    />
                    <CmInput
                        isReadOnly={isLoading}
                        className="flex-1"
                        type="select"
                        onInputChange={function (value: string): void {
                            localParams.provinceId = value;
                            setLocalParams((prev) => ({ ...prev, provinceId: value }));
                            handleSearch();
                        }}
                        placeholder={t("lottery.selectZone")}
                        options={zones?.map((e) => ({
                            label: e.name.toString(),
                            value: e.provinceCityId?? "",
                        }))}
                    />
                </HStack>

                <HStack space="md" className="items-center w-full px-4">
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
                    <Button className="" onPress={() => setModalTotal(true)}>
                        <Text className="text-white">{t('lottery.viewTotal')}</Text>
                    </Button>
                </HStack>


                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : (isError) ? <Refresh onPress={refetch} /> : (
                    tableData && <ScrollView refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>
                        <VStack className="gap-5 px-4">
                            {tableData.map((data, index) => {
                                return (
                                    <Pressable key={index} onPress={() => showAgencies(data.child)}>
                                        <VStack className="border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                            <Text
                                                className="text-typography-900 text-base font-bold"
                                                numberOfLines={2}
                                                ellipsizeMode="tail"
                                            >
                                                {t('lottery.zone')}: {data.zoneName?? "_"}
                                            </Text>

                                            <VStack>
                                                <Text
                                                    className="text-typography-900 text-base font-bold"
                                                    numberOfLines={2}
                                                    ellipsizeMode="tail"
                                                >
                                                    {t('lottery.thisPeriod')}:
                                                </Text>
                                                <HStack className="mx-4 items-center">
                                                    <Text
                                                        className="text-typography-900 text-base font-medium"
                                                        numberOfLines={2}
                                                        ellipsizeMode="tail"
                                                    >
                                                        {t('lottery.rewardedOrderReturnAmount')}: {new Intl.NumberFormat('de-DE').format(data.newRewardedOrderReturnAmount)?? 0}
                                                    </Text>
                                                </HStack>
                                                <HStack className="mx-4 items-center">
                                                    <Text
                                                        className="text-typography-900 text-base font-medium"
                                                        numberOfLines={2}
                                                        ellipsizeMode="tail"
                                                    >
                                                        {t('lottery.ticketReturnByNumberAmount')}: {new Intl.NumberFormat('de-DE').format(data.newTicketReturnAmount)?? 0}
                                                    </Text>
                                                </HStack>
                                            </VStack>
                                            <HStack className="flex justify-between items-center">
                                                <Divider className="w-screen-60"></Divider>
                                                <Icon className="h-30 w-30" as={ChevronRight}></Icon>  
                                            </HStack>
                                            <VStack>
                                                <Text className="text-typography-900 text-base font-bold">
                                                        {t('lottery.prevPeriod')}:
                                                </Text>
                                                
                                                <HStack className="justify-between" space="md" reversed={false} >
                                                    <Text className="mx-4 text-md text-black font-medium">
                                                        {t('lottery.rewardedOrderReturnAmount')}: {new Intl.NumberFormat('de-DE').format(data.oldRewardedOrderReturnAmount)?? 0}
                                                    </Text>
                                                </HStack>
                                                <HStack className="justify-between" space="md" reversed={false} >
                                                    <Text className="mx-4 text-typography-900 text-base font-medium">
                                                        {t('lottery.increase/decrease')}: {new Intl.NumberFormat('de-DE').format(data.rewardedOrderReturnDifference)?? 0}
                                                    </Text>
                                                </HStack>

                                                <HStack className="justify-between" space="md" reversed={false} >
                                                    <Text className="mx-4 text-md text-black font-medium">
                                                        {t('lottery.ticketReturnByNumberAmount')}: {new Intl.NumberFormat('de-DE').format(data.oldTicketReturnAmount)?? 0}
                                                    </Text>
                                                </HStack>

                                                <HStack className="justify-between" space="md" reversed={false} >
                                                    <Text className="mx-4 text-md text-black font-medium">
                                                        {t('lottery.increase/decrease')}: {new Intl.NumberFormat('de-DE').format(data.ticketReturnDifference)?? 0}
                                                    </Text>
                                                </HStack>
                                            </VStack>
                                        </VStack>
                                    </Pressable>
                                );
                            })}
                        </VStack>
                        <Actionsheet
                            isOpen={modalVisible}
                            onClose={() => setModalVisible(false)}
                            className="flex justify-end"
                        >
                            <ActionsheetBackdrop></ActionsheetBackdrop>
                            <ActionsheetContent >
                                <ActionsheetDragIndicatorWrapper>
                                    <ActionsheetDragIndicator />
                                </ActionsheetDragIndicatorWrapper>
                                <View className="bg-white  p-2 rounded-lg w-full h-[80vh]">
                                    <Text className="mx-auto font-semibold text-base">{childDatas[0]?.zoneName??""}</Text>
                                    <FlatList
                                        data={childDatas}
                                        keyExtractor={(item, index) =>index.toString()}
                                        renderItem={({ item, index }) => (
                                            <Pressable key={index}>
                                                <VStack className="my-4 border border-border-300 rounded-lg px-4 py-2 justify-between gap-3" space="sm">
                                                    <Text
                                                        className="text-typography-900 text-base font-bold"
                                                        numberOfLines={2}
                                                        ellipsizeMode="tail"
                                                    >
                                                        {t('lottery.agency')}: {item.agencyName?? "_"}
                                                    </Text>
                                                    <Text
                                                        className="text-typography-900 text-base font-bold"
                                                        numberOfLines={2}
                                                        ellipsizeMode="tail"
                                                    >
                                                        {t('lottery.agencyCode')}: {item.agencyId?? "_"}
                                                    </Text>
                                                    <Divider></Divider>

                                                    <VStack>
                                                        <Text
                                                            className="text-typography-900 text-base font-bold"
                                                            numberOfLines={2}
                                                            ellipsizeMode="tail"
                                                        >
                                                            {t('lottery.thisPeriod')}:
                                                        </Text>
                                                        <HStack className="mx-4 items-center">
                                                            <Text
                                                                className="text-typography-900 text-base font-medium"
                                                                numberOfLines={2}
                                                                ellipsizeMode="tail"
                                                            >
                                                                {t('lottery.rewardedOrderReturnAmount')}: {new Intl.NumberFormat('de-DE').format(item.newRewardedOrderReturnAmount)?? 0}
                                                            </Text>
                                                        </HStack>
                                                        <HStack className="mx-4 items-center">
                                                            <Text
                                                                className="text-typography-900 text-base font-medium"
                                                                numberOfLines={2}
                                                                ellipsizeMode="tail"
                                                            >
                                                                {t('lottery.ticketReturnByNumberAmount')}: {new Intl.NumberFormat('de-DE').format(item.newTicketReturnAmount)?? 0}
                                                            </Text>
                                                        </HStack>
                                                    </VStack>
                                                    <Divider></Divider>
                                                    <VStack>
                                                        <Text className="text-typography-900 text-base font-bold">
                                                                {t('lottery.prevPeriod')}:
                                                        </Text>
                                                        
                                                        <HStack className="justify-between" space="md" reversed={false} >
                                                            <Text className="mx-4 text-md text-black font-medium">
                                                                {t('lottery.rewardedOrderReturnAmount')}: {new Intl.NumberFormat('de-DE').format(item.oldRewardedOrderReturnAmount)?? 0}
                                                            </Text>
                                                        </HStack>
                                                        <HStack className="justify-between" space="md" reversed={false} >
                                                            <Text className="mx-4 text-typography-900 text-base font-medium">
                                                                {t('lottery.increase/decrease')}: {new Intl.NumberFormat('de-DE').format(item.rewardedOrderReturnDifference)?? 0}
                                                            </Text>
                                                        </HStack>

                                                        <HStack className="justify-between" space="md" reversed={false} >
                                                            <Text className="mx-4 text-md text-black font-medium">
                                                                {t('lottery.ticketReturnByNumberAmount')}: {new Intl.NumberFormat('de-DE').format(item.oldTicketReturnAmount)?? 0}
                                                            </Text>
                                                        </HStack>

                                                        <HStack className="justify-between" space="md" reversed={false} >
                                                            <Text className="mx-4 text-md text-black font-medium">
                                                                {t('lottery.increase/decrease')}: {new Intl.NumberFormat('de-DE').format(item.ticketReturnDifference)?? 0}
                                                            </Text>
                                                        </HStack>
                                                    </VStack>
                                                </VStack>
                                            </Pressable>
                                        )}
                                    />
                                    <Button className="mt-2" onPress={() => setModalVisible(false)}>
                                        <Text className="text-white">Close</Text>
                                    </Button>
                                </View>

                            </ActionsheetContent>
                        </Actionsheet>
                    </ScrollView>
                )
                }
                {/* Tổng cộng */}
                <Actionsheet
                    isOpen={modalTotal}
                    onClose={() => setModalTotal(false)}
                    className="flex justify-end"
                >
                    <ActionsheetBackdrop></ActionsheetBackdrop>
                    <ActionsheetContent >
                        <ActionsheetDragIndicatorWrapper>
                            <ActionsheetDragIndicator />
                        </ActionsheetDragIndicatorWrapper>
                        <View className="bg-white  p-2 rounded-lg w-full ">
                            <VStack>
                                <Text
                                    className="text-typography-900 text-base font-bold"
                                    numberOfLines={2}
                                    ellipsizeMode="tail"
                                >
                                    {t('lottery.thisPeriod')}:
                                </Text>
                                <HStack className="mx-4 items-center">
                                    <Text
                                        className="text-typography-900 text-base font-medium"
                                        numberOfLines={2}
                                        ellipsizeMode="tail"
                                    >
                                        {t('lottery.rewardedOrderReturnAmount')}: {new Intl.NumberFormat('de-DE').format(totalNewRewardedOrderReturnAmount())?? 0}
                                    </Text>
                                </HStack>
                                <HStack className="mx-4 items-center">
                                    <Text
                                        className="text-typography-900 text-base font-medium"
                                        numberOfLines={2}
                                        ellipsizeMode="tail"
                                    >
                                        {t('lottery.ticketReturnByNumberAmount')}: {new Intl.NumberFormat('de-DE').format(totalNewTicketReturnAmount())?? 0}
                                    </Text>
                                </HStack>
                            </VStack>
                            <Divider className="my-4"></Divider>
                            <VStack>
                                <Text className="text-typography-900 text-base font-bold">
                                        {t('lottery.prevPeriod')}:
                                </Text>
                                
                                <HStack className="justify-between" space="md" reversed={false} >
                                    <Text className="mx-4 text-md text-black font-medium">
                                        {t('lottery.rewardedOrderReturnAmount')}: {new Intl.NumberFormat('de-DE').format(totalOldRewardedOrderReturnAmount())?? 0}
                                    </Text>
                                </HStack>
                                <HStack className="justify-between" space="md" reversed={false} >
                                    <Text className="mx-4 text-typography-900 text-base font-medium">
                                        {t('lottery.increase/decrease')}: {new Intl.NumberFormat('de-DE').format(totalRewardedOrderReturnDifference())?? 0}
                                    </Text>
                                </HStack>

                                <HStack className="justify-between" space="md" reversed={false} >
                                    <Text className="mx-4 text-md text-black font-medium">
                                        {t('lottery.ticketReturnByNumberAmount')}: {new Intl.NumberFormat('de-DE').format(totalOldTicketReturnAmount())?? 0}
                                    </Text>
                                </HStack>

                                <HStack className="justify-between" space="md" reversed={false} >
                                    <Text className="mx-4 text-md text-black font-medium">
                                        {t('lottery.increase/decrease')}: {new Intl.NumberFormat('de-DE').format(totalTicketReturnDifference())?? 0}
                                    </Text>
                                </HStack>
                            </VStack>
                        </View>
                    </ActionsheetContent>
                </Actionsheet>
            </VStack>
        </View>

    );

};



export default TicketReturnAtZoneByTicketPeriodReportScreen;