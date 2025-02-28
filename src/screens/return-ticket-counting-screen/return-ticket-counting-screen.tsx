import MobileHeader from '@/src/components/ui/header/header';
import { Box, HStack, Icon, Pressable, Text, View, VStack } from '../../components/ui'
import React, { useEffect, useState } from "react";
import { Edit } from 'lucide-react-native';
import { useTicketReturnCountingScreen } from '@/src/hooks/domain/return-ticket-counting-screen/useTicketReturnCountingScreen';
import { t } from 'i18next';
import CustomSegmentedControl from '@/src/components/ui/CustomSegmentedControl/CustomSegmentedControl';
import { ActivityIndicator } from 'react-native';
import Refresh from '@/src/components/ui/error/error';
import { ScrollView } from 'react-native-gesture-handler';
import { TicketReturnCounting2stOrderDetailReturnCountingScreenRes } from '@/src/hooks/domain/return-ticket-counting-screen/types';
import { useUser } from '@/src/hooks';
import { UserRes } from '@/src/hooks/domain/user/types';
import { debounce, set } from 'lodash';
import moment from 'moment';
import { toDotNumberUnit } from '@/src/common/util/util';
import CmInput from '@/src/components/ui/cm-input/cm-input';
interface ReturnTicketCountingScreenParams {
    codeNumber?: string;
    exceptStatusId?: string;
    startDate?: string;
    endDate?: string;
    statusId?: string;
    performerId?: string;
    isCompleted?: boolean;
}
const ReturnTicketCountingScreen = () => {
    const {
        useGetCurrentUserQuery
    } = useUser();
    const {
        useGetDetails,
    } = useTicketReturnCountingScreen();
    const [currentTab, setCurrentTab] = useState<'processing' | 'reject' | 'completed'>('processing')


    const [tabIndex, setTabIndex] = useState(0);
    const { data: currentUser } = useGetCurrentUserQuery();
    const [params, setParams] = useState<ReturnTicketCountingScreenParams>({
        exceptStatusId: null,
        codeNumber: null,
        startDate: null,
        endDate: null,
        isCompleted: null,
        performerId: currentUser?.id,
        statusId: 'CODE_NUMBER_STATUS_NEW'
    });
    const handleSearch = (params: ReturnTicketCountingScreenParams) => {

        const debouncedSearch = debounce((params) => {
            setParams(params);
        }, 1000)
        debouncedSearch(params);
    }
    const { data: detailsData, isLoading: isLoading, refetch: refetch, isError: isError } = useGetDetails(params ?? null);
    useEffect(() => {


        if (tabIndex == 0) {
            setParams({
                codeNumber: params.codeNumber,
                startDate: null,
                endDate: null,
                exceptStatusId: null,
                isCompleted: null,
                performerId: currentUser?.id,
                statusId: 'CODE_NUMBER_STATUS_NEW'
            })
        }
        if (tabIndex == 1) {
            setParams({
                codeNumber: params.codeNumber,
                exceptStatusId: null,
                isCompleted: null,
                statusId: 'CODE_NUMBER_STATUS_REJECTED',
                performerId: currentUser?.id,
                startDate: null,
                endDate: null
            })
        }
        if (tabIndex == 2) {
            setParams({
                codeNumber: params.codeNumber,
                exceptStatusId: null,
                isCompleted: null,
                statusId: 'CODE_NUMBER_STATUS_APPROVED',
                performerId: currentUser?.id,
                startDate: params.startDate ?? moment().startOf('day').toISOString(),
                endDate: params.endDate ?? moment().endOf('day').toISOString()
            })
        }
        refetch();
    }, [tabIndex])

    // const [newOrRejectedData, setNewOrRejectedData] = useState<TicketReturnCounting2stOrderDetailReturnCountingScreenRes[]>();
    // const [completedData, setCompletedData] = useState<TicketReturnCounting2stOrderDetailReturnCountingScreenRes[]>();
    return (
        <View className='h-full w-full bg-background-0'>
            <VStack className="flex-1 gap-3">
                <Box className="">
                    <MobileHeader
                        title={t('lottery.returnTicketCountingScreen')}
                    />
                </Box>
                <CustomSegmentedControl
                    values={[t('com.processing'), t('com.reject'), t('com.completed')]}
                    onChange={setTabIndex}
                    selectedIndex={tabIndex}
                />
                {isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ?
                    <Refresh onPress={refetch} /> :
                    <ScrollView>
                        {tabIndex == 0 && (<TabScreen currentTab={'processing'} data={detailsData} />)}
                        {tabIndex == 1 && (<TabScreen currentTab={'rejected'} data={detailsData} />)}
                        {tabIndex == 2 && (
                            <VStack className='flex gap-3'>
                                <HStack className="w-full justify-between gap-3 px-3">
                                    <CmInput
                                        className="flex-1"
                                        label={t("lottery.fromDate")}
                                        type="datepicker"
                                        inputText={params.startDate ?? ''}
                                        onInputChange={function (value: string): void {
                                            handleSearch({ ...params, startDate: moment(value).startOf('day').toISOString() });
                                        }}
                                    />
                                    <CmInput
                                        className="flex-1"
                                        inputText={params.endDate ?? ''}
                                        label={t("lottery.toDate")}
                                        type="datepicker"
                                        onInputChange={function (value: string): void {
                                            handleSearch({ ...params, endDate: moment(value).endOf('day').toISOString() });
                                        }}
                                    />

                                </HStack>
                                <CmInput
                                    className='flex-1 px-3  w-full'
                                    type='text'
                                    // label={t("lottery.encodeTicketOrder")}
                                    placeholder={t("placeholder.enterEncodeTicket")}
                                    inputText={params.codeNumber ?? ''}
                                    onInputChange={function (value: string): void {
                                        handleSearch({ ...params, codeNumber: value });
                                    }}
                                >

                                </CmInput>
                                <TabScreen currentTab={'completed'} data={detailsData} />
                            </VStack>
                        )}
                    </ScrollView>
                }
            </VStack>
        </View>
    );
}
const TabScreen = ({ currentTab, data }: { currentTab: string, data: TicketReturnCounting2stOrderDetailReturnCountingScreenRes[] }) => {
    return (
        <VStack className='flex-1  '>
            {data?.map((item, index) => {
                return (
                    <Pressable key={index} className="flex-row justify-between items-center p-3 rounded-md border border-border-300  m-3">
                        <VStack className="flex-1 gap-4">
                            <HStack >
                                <Text className="text-md font-medium">{t('lottery.encodeTicketOrder')}</Text>
                                <Text className="text-md ">: {item.codeNumber}</Text>
                            </HStack>
                            <HStack  >
                                <Text className="text-md font-medium">{t('lottery.performDate')}: </Text>
                                <Text className="text-md ">{moment(item.performDate).format('DD/MM/YYYY HH:mm')}</Text>
                            </HStack>
                            <HStack >
                                <Text className="text-md font-medium">{t('lottery.envelopeCode')}: </Text>
                                <Text className="text-md ">{item.packageCodes}</Text>
                            </HStack>
                            <VStack >
                                <Text className='font-medium'>
                                    {t('lottery.currentHandoverState')}:
                                </Text>
                                <HStack className='px-4 flex justify-evenly'>
                                    <Text className="text-md">{t('lottery.pile')}: {item.bigBundle}</Text>
                                    <Text className="text-md">{t('lottery.tep')}: {item.smallBundle}</Text>
                                </HStack>
                            </VStack>
                            <VStack className='flex gap-4'>
                                <Text className='font-medium'>
                                    {t('lottery.realityQuantity')} (Lần 1)
                                </Text>
                                <HStack className='px-4 flex justify-evenly'>
                                    <Text className="text-md">{t('lottery.amountHasChecked')}: {toDotNumberUnit(item.returnTicketCountingScreens.countedQuantity1nd)}</Text>
                                    <Text className="text-md">{t('lottery.redundant')}: {toDotNumberUnit(item.returnTicketCountingScreens.surplusQuantity1nd)}</Text>
                                    <Text className="text-md">{t('lottery.lack')}: {toDotNumberUnit(item.returnTicketCountingScreens.missingQuantity1nd)}</Text>
                                </HStack>
                            </VStack>
                            <VStack className='flex gap-4'>
                                <Text className='font-medium'>
                                    {t('lottery.realityQuantity')} (Lần 2)
                                </Text>
                                <HStack className='px-4 flex justify-evenly'>
                                    <Text className="text-md">{t('lottery.amountHasChecked')}: {toDotNumberUnit(item.returnTicketCountingScreens.countedQuantity2nd)}</Text>
                                    <Text className="text-md">{t('lottery.redundant')}: {toDotNumberUnit(item.returnTicketCountingScreens.surplusQuantity2nd)}</Text>
                                    <Text className="text-md">{t('lottery.lack')}: {toDotNumberUnit(item.returnTicketCountingScreens.missingQuantity2nd)}</Text>
                                </HStack>
                            </VStack>
                            <VStack className='flex gap-4'>
                                <Text className='font-medium'>
                                    {t('lottery.realityQuantity')} (Lần 3)
                                </Text>
                                <HStack className='px-4 flex justify-evenly'>
                                    <Text className="text-md">{t('lottery.amountHasChecked')}: {toDotNumberUnit(item.returnTicketCountingScreens.countedQuantity3st)}</Text>
                                    <Text className="text-md">{t('lottery.redundant')}: {toDotNumberUnit(item.returnTicketCountingScreens.surplusQuantity3nd)}</Text>
                                    <Text className="text-md">{t('lottery.lack')}: {toDotNumberUnit(item.returnTicketCountingScreens.missingQuantity3nd)}</Text>
                                </HStack>
                            </VStack>
                            <HStack space="md" reversed={false}>
                                <Box
                                    className={`border border-border-300 rounded-lg  py-2 px-5 ${item?.statusId === 'CODE_NUMBER_STATUS_NEW'
                                        ? "bg-gray-700" : item?.statusId === 'CODE_NUMBER_STATUS_APPROVED' ? "bg-green-600" : item?.statusId === 'CODE_NUMBER_STATUS_REJECTED' ? "bg-red-600"
                                            : ""
                                        }`}
                                >
                                    <Text className='text-typography-0'>
                                        {
                                            item?.statusId === 'CODE_NUMBER_STATUS_NEW' ? t('lottery.new') : item?.statusId === 'CODE_NUMBER_STATUS_APPROVED' ? t('lottery.done') : item?.statusId === 'CODE_NUMBER_STATUS_REJECTED' ? t('com.reject') : ''
                                        }
                                    </Text>
                                </Box>
                            </HStack>
                        </VStack>
                    </Pressable>
                )
            })}
        </VStack>)
}
export default ReturnTicketCountingScreen;