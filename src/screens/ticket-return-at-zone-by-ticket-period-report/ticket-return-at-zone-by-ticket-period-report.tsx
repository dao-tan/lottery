import { VStack, HStack, Text, Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicatorWrapper, ActionsheetDragIndicator, Divider, Button, Icon } from "@/src/components/ui";
import CmInput from "@/src/components/ui/cm-input/cm-input";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { useTicketPeriod } from "@/src/hooks/domain/ticket-period/use-ticket-period";
import { RootStackParamList } from "@/src/navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { useNavigation } from "expo-router";
import { t } from "i18next";
import React, { useCallback, useEffect, useState } from "react";
import { View, Pressable, ActivityIndicator, RefreshControl, FlatList } from "react-native";
import { useAgency } from "@/src/hooks/domain/agency/use-agency";
import { useAddress } from "@/src/hooks/domain/address/use-address";
import { useTicketReturnOrderCompany } from "@/src/hooks/domain/ticket-return-order-company/use-ticket-return-order-company";
import { TicketReturnAtZoneByPeriodReportRes } from "@/src/hooks/domain/ticket-return-order-company/types";
import { chain, sumBy } from "lodash";
import { FileIcon } from "lucide-react-native";
import { toDotNumberUnit } from "../../common/util/util";
import { Paths } from "@/src/navigation/paths";
import { Footer } from "@expo/html-elements";
import moment from "moment";
interface TicketReturnAtZoneByPeriodReportGroup extends TicketReturnAtZoneByPeriodReportRes {
    isHeader: boolean;
    child?: TicketReturnAtZoneByPeriodReportRes[];
}
const TicketReturnAtZoneByTicketPeriodReportScreen = () => {
    const { userGetAllTicketPeriod } = useTicketPeriod();
    const { data: ticketPeriods, isSuccess: isGetAllTicketPeriodSuccess, isLoading: isTicketPeriodLoading } = userGetAllTicketPeriod({ ticketPeriodStatusId: "TICKET_PERIOD_STATUS_CONFIRMED" });
    const [localParams, setLocalParams] = useState<{ ticketPeriodId?: string, provinceId?: string, agencyId?: string }>({
        ticketPeriodId: null,
        provinceId: null,
        agencyId: null,
    });
    const [tableData, setTableData] = useState<TicketReturnAtZoneByPeriodReportGroup[]>([]);
    const { useGetReturnAtZoneReportReturnAtZoneReport, useExportExcelReturnAtZoneReportQuery } = useTicketReturnOrderCompany();
    const { refetch: exportExcel, isLoading: isExportLoading, isSuccess: isExportSuccess, isError: isExportError } = useExportExcelReturnAtZoneReportQuery(
        localParams,
    );
    const { data: res, error, isLoading, isError, refetch } = useGetReturnAtZoneReportReturnAtZoneReport(
        localParams,
    );
    const { useGetAllAgencyQuery } = useAgency();
    const { useGetProvinceCitiesQuery } = useAddress();

    const { data: agencies, isSuccess: isGetAllAgencySuccess, isLoading: isAgencyLoading } = useGetAllAgencyQuery({ isUsed: true });
    const { data: zones, isSuccess: isGetAllZoneSuccess, isLoading: isZoneLoading } = useGetProvinceCitiesQuery();

    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [refreshing, setRefreshing] = useState(false);
    const [childDatas, setChildData] = useState<TicketReturnAtZoneByPeriodReportRes[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [modalTotal, setModalTotal] = useState(false);


    const handleSearch = async () => {
        await refetch();
    };
    useEffect(() => {
        if (res) {
            transformData(res)
        }
    }, [res])
    useEffect(() => {
        if (ticketPeriods && isGetAllTicketPeriodSuccess) {
            const now = moment();
            const closestTicketPeriod = ticketPeriods.reduce((prev, curr) => {
                return Math.abs(moment(curr.rewardDate).diff(now)) < Math.abs(moment(prev.rewardDate).diff(now))
                    ? curr
                    : prev;
            });
            setLocalParams((prev) => ({ ...prev, ticketPeriodId: closestTicketPeriod.ticketPeriodId }));
        }
    }, [isGetAllTicketPeriodSuccess, ticketPeriods])
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);
    const transformData = (data: TicketReturnAtZoneByPeriodReportRes[]): void => {
        let grouped = chain(data).groupBy(d => d.zoneId).map<TicketReturnAtZoneByPeriodReportGroup>((platform, id) => ({
            zoneId: id,
            zoneName: platform[0].zoneName,
            isHeader: true,
            agencyId: null,
            agencyName: null,
            child: platform,
            newRewardedOrderReturnAmount: sumBy(platform, e => e.newRewardedOrderReturnAmount),
            newTicketReturnAmount: sumBy(platform, e => e.newTicketReturnAmount),
            newTicketPeriodId: platform[0].newTicketPeriodId,
            oldRewardedOrderReturnAmount: sumBy(platform, e => e.oldRewardedOrderReturnAmount),
            oldTicketReturnAmount: sumBy(platform, e => e.oldTicketReturnAmount),
            oldTTicketPeriodId: platform[0].oldTTicketPeriodId,
            rewardedOrderReturnDifference: sumBy(platform, e => e.rewardedOrderReturnDifference),
            ticketReturnDifference: sumBy(platform, e => e.ticketReturnDifference),
        })).orderBy(d => d.orderIndex)
            .value();
        setTableData(grouped)
    }
    const showAgencies = (childDatas: TicketReturnAtZoneByPeriodReportRes[]) => {
        setChildData(childDatas)
        setModalVisible(true);
    }
    const navigateToFile = async () => {
        const res = await exportExcel();
        if (res.data) {
            navigation.navigate(Paths.FileView, {
                url: res.data,
                title: t('lottery.ticketReturnAtZoneByTicketPeriodReport')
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
    const renderSummaryItem = ({ item, index }: { item: TicketReturnAtZoneByPeriodReportGroup; index: number }) => (
        <VStack key={index} className="border border-border-300 rounded-lg m-2 justify-between gap-2" space="sm">
            <VStack key={index} className="p-4 justify-between gap-2" space="sm">
                <Text
                    className="font-medium text-typography-900 italic text-lg"
                >
                    {index + 1}. {item?.zoneName}
                </Text>
                <Text
                    className="font-medium text-typography-900"
                >
                    {t('lottery.thisPeriod')}
                </Text>
                <HStack className="gap-2">
                    <VStack className="flex-1 gap-2">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.rewardedOrderReturnAmount')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {item?.newRewardedOrderReturnAmount ? toDotNumberUnit(item?.newRewardedOrderReturnAmount) : '_'}
                        </Text>
                    </VStack>
                    <VStack className="flex-1 gap-2">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.ticketReturnAmount')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {item?.newTicketReturnAmount ? toDotNumberUnit(item?.newTicketReturnAmount) : '_'}
                        </Text>
                    </VStack>
                </HStack>
                <Text
                    className="font-medium text-typography-900"
                >
                    {t('lottery.prevPeriod')}
                </Text>
                <HStack className="gap-2">
                    <VStack className="flex-1 gap-2">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.rewardedOrderReturnAmount')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {item?.oldRewardedOrderReturnAmount ? toDotNumberUnit(item?.oldRewardedOrderReturnAmount) : '_'}
                        </Text>
                    </VStack>
                    <VStack className="flex-1 gap-2">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.increase/decrease')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {item?.rewardedOrderReturnDifference ? toDotNumberUnit(item?.rewardedOrderReturnDifference) : '_'}
                        </Text>
                    </VStack>
                </HStack>
                <HStack className="gap-2">
                    <VStack className="flex-1 gap-2">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.ticketReturnByNumberAmount')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {item?.oldTicketReturnAmount ? toDotNumberUnit(item?.oldTicketReturnAmount) : '_'}
                        </Text>
                    </VStack>
                    <VStack className="flex-1 gap-2">
                        <Text
                            className="font-medium text-slate-800"
                        >
                            {t('lottery.increase/decrease')}
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {item?.ticketReturnDifference ? toDotNumberUnit(item?.ticketReturnDifference) : '_'}
                        </Text>
                    </VStack>
                </HStack>
                <Text onPress={() => showAgencies(item.child)} className="font-medium text-primary underline text-sm"
                >
                    {t('lottery.detailView')}
                </Text>
            </VStack>

        </VStack>
    )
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
                            label: e.ticketPeriodId,
                            value: e.ticketPeriodId ?? "",
                        }))}
                        inputText={localParams.ticketPeriodId ?? ""}
                    />
                    <CmInput
                        isReadOnly={isLoading}
                        className="flex-1"
                        type="select"
                        onInputChange={function (value: string): void {
                            localParams.provinceId = value;
                            setLocalParams((prev) => ({ ...prev, provinceId: value }));
                            //handleSearch();
                        }}
                        defaultValue={localParams.provinceId}
                        placeholder={t("lottery.selectZone")}
                        options={zones?.map((e) => ({
                            label: e.name.toString(),
                            value: e.provinceCityId ?? "",
                        }))}
                    />
                </HStack>

                <HStack space="md" className="items-center w-full px-4">
                    <CmInput
                        className="flex-1"
                        inputText={localParams.agencyId ?? ''}
                        type="select"
                        defaultValue={localParams.agencyId}
                        placeholder={t("lottery.selectAgency")}
                        onInputChange={function (value: string): void {
                            localParams.agencyId = value;
                            setLocalParams((prev) => ({ ...prev, agencyId: value }));
                            //handleSearch();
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
                    (Array.isArray(tableData)) && <FlatList
                        data={tableData}
                        renderItem={renderSummaryItem}
                        keyExtractor={(item, index) => `${index}`}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    >
                    </FlatList>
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
                                        {t('lottery.rewardedOrderReturnAmount')}: {new Intl.NumberFormat('de-DE').format(totalNewRewardedOrderReturnAmount()) ?? 0}
                                    </Text>
                                </HStack>
                                <HStack className="mx-4 items-center">
                                    <Text
                                        className="text-typography-900 text-base font-medium"
                                        numberOfLines={2}
                                        ellipsizeMode="tail"
                                    >
                                        {t('lottery.ticketReturnByNumberAmount')}: {new Intl.NumberFormat('de-DE').format(totalNewTicketReturnAmount()) ?? 0}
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
                                        {t('lottery.rewardedOrderReturnAmount')}: {new Intl.NumberFormat('de-DE').format(totalOldRewardedOrderReturnAmount()) ?? 0}
                                    </Text>
                                </HStack>
                                <HStack className="justify-between" space="md" reversed={false} >
                                    <Text className="mx-4 text-typography-900 text-base font-medium">
                                        {t('lottery.increase/decrease')}: {new Intl.NumberFormat('de-DE').format(totalRewardedOrderReturnDifference()) ?? 0}
                                    </Text>
                                </HStack>

                                <HStack className="justify-between" space="md" reversed={false} >
                                    <Text className="mx-4 text-md text-black font-medium">
                                        {t('lottery.ticketReturnByNumberAmount')}: {new Intl.NumberFormat('de-DE').format(totalOldTicketReturnAmount()) ?? 0}
                                    </Text>
                                </HStack>

                                <HStack className="justify-between" space="md" reversed={false} >
                                    <Text className="mx-4 text-md text-black font-medium">
                                        {t('lottery.increase/decrease')}: {new Intl.NumberFormat('de-DE').format(totalTicketReturnDifference()) ?? 0}
                                    </Text>
                                </HStack>
                            </VStack>
                        </View>
                    </ActionsheetContent>
                </Actionsheet>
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
                        <View className="bg-white rounded-lg w-full h-[80vh]">
                            <Text className="mx-auto font-semibold text-base">{childDatas.length > 0 ? childDatas[0]?.zoneName : ""}</Text>
                            <FlatList
                                data={childDatas}
                                keyExtractor={(item, index) => index.toString()}
                                renderItem={({ item, index }) => (
                                    <VStack key={index} className="p-4 border border-border-300 rounded-lg justify-between my-2" space="sm">
                                        <Text
                                            className="font-medium text-typography-900 italic text-lg"
                                        >
                                            {index + 1}. {item?.agencyName}({item.agencyId})
                                        </Text>
                                        <Text
                                            className="font-medium text-typography-900"
                                        >
                                            {t('lottery.thisPeriod')}
                                        </Text>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-800"
                                                >
                                                    {t('lottery.rewardedOrderReturnAmount')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {item?.newRewardedOrderReturnAmount ? toDotNumberUnit(item?.newRewardedOrderReturnAmount) : '_'}
                                                </Text>
                                            </VStack>
                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-800"
                                                >
                                                    {t('lottery.ticketReturnAmount')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {item?.newTicketReturnAmount ? toDotNumberUnit(item?.newTicketReturnAmount) : '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <Text
                                            className="font-medium text-typography-900"
                                        >
                                            {t('lottery.prevPeriod')}
                                        </Text>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-800"
                                                >
                                                    {t('lottery.rewardedOrderReturnAmount')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {item?.oldRewardedOrderReturnAmount ? toDotNumberUnit(item?.oldRewardedOrderReturnAmount) : '_'}
                                                </Text>
                                            </VStack>
                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-800"
                                                >
                                                    {t('lottery.increase/decrease')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {item?.rewardedOrderReturnDifference ? toDotNumberUnit(item?.rewardedOrderReturnDifference) : '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>
                                        <HStack className="gap-2">
                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-800"
                                                >
                                                    {t('lottery.ticketReturnByNumberAmount')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {item?.oldTicketReturnAmount ? toDotNumberUnit(item?.oldTicketReturnAmount) : '_'}
                                                </Text>
                                            </VStack>
                                            <VStack className="flex-1 gap-2">
                                                <Text
                                                    className="font-medium text-slate-800"
                                                >
                                                    {t('lottery.increase/decrease')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {item?.ticketReturnDifference ? toDotNumberUnit(item?.ticketReturnDifference) : '_'}
                                                </Text>
                                            </VStack>
                                        </HStack>

                                    </VStack>

                                )}
                            />
                            <Button className="mt-2" onPress={() => setModalVisible(false)}>
                                <Text className="text-white">Close</Text>
                            </Button>
                        </View>

                    </ActionsheetContent>
                </Actionsheet>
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
        </View>

    );

};



export default TicketReturnAtZoneByTicketPeriodReportScreen;