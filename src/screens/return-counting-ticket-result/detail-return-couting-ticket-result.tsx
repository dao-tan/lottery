import * as SunmiPrinterLibrary from "@/src";
import { CmActivity } from "@/src/components/system/activity/activity";
import { CmDocument } from "@/src/components/system/document/document";
import CustomAlertDialog from "@/src/components/ui/custom_dialog/custom_dialog";
import Refresh from "@/src/components/ui/error/error";
import MobileHeader from "@/src/components/ui/header/header";
import { useUser } from "@/src/hooks";
import { ReturnTicketCountingResultApproveReq, ReturnTicketCountingResultCreateReq, ReturnTicketCountingResultMemberRes } from "@/src/hooks/domain/return-counting-ticket-result/types";
import { useReturnCountingTicket } from "@/src/hooks/domain/return-counting-ticket-result/useReturnCountingTicketResult";
import { Paths } from "@/src/navigation/paths";
import { RootStackParamList } from "@/src/navigation/types";
import {
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    ActionsheetItem,
    ActionsheetItemText,
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogBody,
    AlertDialogCloseButton,
    AlertDialogContent,
    AlertDialogFooter,
    AlertDialogHeader,
    Box,
    Button,
    ButtonText,
    Center,
    CheckIcon,
    CloseIcon,
    Divider,
    Heading,
    HStack,
    Icon,
    Pressable,
    ScrollView,
    Text,
    Toast,
    ToastTitle,
    TrashIcon,
    useToast,
    View,
    VStack
} from "@common-ui";
import SegmentedControl from "@react-native-segmented-control/segmented-control";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { t } from "i18next";
import { CheckCircle2 } from "lucide-react-native";
import moment from "moment";
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl } from "react-native";

const DetailReturnCountingTicketResult = ({ route }: {
    route: RouteProp<RootStackParamList, Paths.DetailReturnCountingTicketResultScreen>
}) => {

    const {
        useGetByIdReturnCountingTicket,
        useDeleteReturnCountingTicket,
        useApproveReturnCountingTicket,
    } = useReturnCountingTicket();

    const {
        data: res,
        error,
        isLoading,
        isError,
        refetch
    } = useGetByIdReturnCountingTicket(route.params.id);
    const { useGetCurrentUserQuery } = useUser();
    const { data: userRes } = useGetCurrentUserQuery();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [isRecall, setIsRecall] = React.useState(false);
    const [isDelete, setIsDelete] = React.useState(false);

    const { mutateAsync: deleteMutateAsync } = useDeleteReturnCountingTicket();
    const { mutateAsync: confirmAsync } = useApproveReturnCountingTicket();
    const [tabIndex, setTabIndex] = React.useState(0);
    // const navigateToEdit = (id: string) => {
    //     navigation.navigate(Paths.CreateReturnTicketCountingResultScreen, { action: Actions.Edit, id: id });
    // };
    const [isLoadingPrint, setIsLoadingPrint] = useState(false);
    const handleCloseSuccessDialog = () => {
        setIsDialogOpen(false);
    }
    const handleCloseApproveDialog = () => {
        setIsApproveDialogOpen(false);
    }
    const handleOpenApproveDialog = (id: string) => {
        console.log(id);

        setMemberId(id);
        setIsApproveDialogOpen(true);
    }
    const [refreshing, setRefreshing] = React.useState(false);
    const toast = useToast()
    const [showActionsheet, setShowActionsheet] = React.useState(false)
    const handleClose = () => setShowActionsheet(false)


    const handleDelete = async () => {
        const req = res as ReturnTicketCountingResultCreateReq;
        req.isUsed = false;
        if (!req.returnTicketCountingResultId) {
            alert('Lỗi dữ liệu, vui lòng thử lại sau');
        }

        await deleteMutateAsync({ id: req.returnTicketCountingResultId! });
        navigation.goBack();
    }
    const [isSuccessDialogOpen, setIsDialogOpen] = useState(false);
    const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false);
    const [memberId, setMemberId] = useState('');

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(async () => {
            setRefreshing(false);
            await refetch();
        }, 2000);
    }, []);


    const onPressPrepare = useCallback(async () => {
        try {
            toast.show({
                placement: "top right",
                render: ({ id }) => {
                    return (
                        <Toast nativeID={id}>
                            <ToastTitle>{`Vui lòng chờ!`}</ToastTitle>
                        </Toast>
                    );
                },
            });
            const isPrepared: boolean = await SunmiPrinterLibrary.prepare()
            // console.log(`isPrepared is ${isPrepared}`)
            // const {
            //     serialNumber,
            //     printerVersion,
            //     serviceVersion,
            //     printerModal,
            //     paperWidth,
            //     pixelWidth,
            // } = await SunmiPrinterLibrary.getPrinterInfo()
            // console.log(`serialNumber is ${serialNumber}`)
            // console.log(`printerVersion is ${printerVersion}`)
            // console.log(`serviceVersion is ${serviceVersion}`)
            // console.log(`printerModal is ${printerModal}`)
            // console.log(`paperWidth is ${paperWidth}`)
            // console.log(`pixelWidth is ${pixelWidth}`)

            // const printedLength = await SunmiPrinterLibrary.getPrintedLength()
            // console.log(`printedLength is ${printedLength}`)

            // const { value, description } = await SunmiPrinterLibrary.getPrinterState()
            // console.log(`getPrinterState is (${value}, ${description}).`)
        } catch (error) {
            console.warn(error)
            toast.show({
                placement: "top right",
                render: ({ id }) => {
                    return (
                        <Toast nativeID={id} action="error">
                            <ToastTitle>{`Vui lòng thử lại`}</ToastTitle>
                        </Toast>
                    );
                },
            });
        }
    }, [toast])
    // const handleUpdateStatus = async (status: string) => {
    //     const req = res as ReturnTicketCountingResultReq;
    //     req.statusId = status ?? 'RETURN_TICKET_COUNTING_RESULT_STATUS_NEW';
    //     console.log(req);
    //     if (!req.returnTicketCountingResultId) {
    //         alert('Mã bảng kê chưa có');
    //     }
    //     try {

    //         await updateStatus({ returnTicketCountingResultDetailId: req.returnTicketCountingResultId!, body: req });
    //         setIsDialogOpen(false);
    //         if (isRecall) setIsRecall(false)
    //     } catch (e) {
    //         alert('Vui lòng thử lại sau');
    //         refetch();

    //     }
    // }

    // const totalQuantity = () => {
    //     return res.details.map(e => e.ticketReturnQuantity).reduce((a, b) => a + b, 0);
    // }
    const handleConfirm = async (returnTicketCountingResultMemberId: string) => {
        let req: ReturnTicketCountingResultApproveReq = {
            returnTicketCountingResultId: res.returnTicketCountingResultId!,
            userId: userRes.id!,
            approvedDate: new Date().toISOString(),
            returnTicketCountingResultMemberId: returnTicketCountingResultMemberId
        }
        await confirmAsync({ body: req });
        setMemberId('');
    }
    const getMemberByType = (type: string) => {
        return res?.returnTicketCountingResultMembers?.find(member => member.type === type);
    }

    return (
        <View className="flex-1 h-full w-full bg-background-0">
            <VStack className="gap-3 h-full w-full">
                <Box className="">
                    <MobileHeader
                        title={t('lottery.returnTicketCountingResult') + ' #' + res?.returnTicketCountingResultId}
                        rightComponent={
                            res?.statusId === "RETURN_TICKET_COUNTING_RESULT_STATUS_DONE"
                                ? null
                                : null
                            // res?.returnTicketCountingResultId != null ? (
                            //     <Pressable onPress={() => navigateToEdit(res.returnTicketCountingResultId)}>
                            //         <Icon as={Edit} className="text-primary" size='xl'/>
                            //     </Pressable>
                            // ) : null
                        }
                    />

                </Box>
                <SegmentedControl
                    className='w-full'
                    values={[t('lottery.detail'), t('lottery.resultOfReturnTicketCountingss'), t('lottery.document'), t('lottery.diary')]}
                    selectedIndex={tabIndex}
                    onChange={(event) => {
                        setTabIndex(event.nativeEvent.selectedSegmentIndex)
                    }}
                />
                {tabIndex == 0 && (
                    <VStack className="w-full h-full flex-1">
                        {isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ?
                            <Refresh onPress={refetch} /> : (
                                <VStack className="h-full w-full flex-1">
                                    <ScrollView refreshControl={
                                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                    }>
                                        <VStack
                                            className="border border-border-300 rounded-lg px-4 py-4 justify-between gap-5 m-3"
                                            space="sm">
                                            <HStack className="justify-between">
                                                <Text className="text-slate-800 font-semibold text-lg"
                                                >
                                                    {t('lottery.general')}
                                                </Text>
                                                {/* {
                                                    res ?
                                                        <Pressable disabled={isLoadingPrint} onPress={null}>
                                                            {isLoadingPrint ? (
                                                                <ActivityIndicator className="items-center"
                                                                    size="small" />
                                                            ) : (
                                                                <Icon as={PrinterIcon} size="xl" />
                                                            )}
                                                        </Pressable> : null
                                                } */}
                                            </HStack>
                                            <Divider />
                                            {/* {
                                                res?.requestId != null ?
                                                    <CmProcess requestId={res?.requestId!}
                                                        modelChange={function (value: string): void {
                                                            if (value == 'DONE') {
                                                                handleUpdateStatus('RETURN_TICKET_COUNTING_RESULT_STATUS_DONE');
                                                                return;
                                                            }
                                                            if (value == 'RETURN') {
                                                                handleUpdateStatus('RETURN_TICKET_COUNTING_RESULT_STATUS_NEW');
                                                                return;
                                                            }
                                                            console.log(value, 'QUY TRINH');

                                                        }} /> : null} */}
                                            <HStack className="gap-3">
                                                <VStack className="flex-1 gap-3">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.applicationNumber')}
                                                    </Text>
                                                    <Text
                                                        numberOfLines={1} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {res?.returnTicketCountingResultId}
                                                    </Text>
                                                </VStack>

                                                <VStack className="flex-1 gap-3">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.countingDate')}
                                                    </Text>
                                                    <Text
                                                        numberOfLines={1} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {res.countingDateStart ? moment(res.countingDateStart).format('DD/MM/yyyy') : '_'} - {res.countingDateEnd ? moment(res.countingDateEnd).format('DD/MM/yyyy') : '_'}
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                            <HStack className="gap-3">

                                                <VStack className="flex-1 gap-3">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.status')}
                                                    </Text>
                                                    <HStack space="md" reversed={false}>
                                                        <Box
                                                            className={`border border-border-300 rounded-lg  py-2 px-5 ${res?.statusId === 'RETURN_TICKET_COUNTING_RESULT_STATUS_NEW'
                                                                ? "bg-gray-700" : res?.statusId === 'RETURN_TICKET_COUNTING_RESULT_STATUS_DONE' ? "bg-green-600"
                                                                    : ""
                                                                }`}
                                                        >
                                                            <Text className='text-typography-0'>
                                                                {
                                                                    res?.statusId === 'RETURN_TICKET_COUNTING_RESULT_STATUS_NEW' ? t('lottery.new') : res?.statusId === 'RETURN_TICKET_COUNTING_RESULT_STATUS_DONE' ? t('lottery.done') : ''
                                                                }
                                                            </Text>
                                                        </Box>
                                                    </HStack>
                                                </VStack>
                                            </HStack>
                                            <HStack className="gap-3">
                                                <VStack className="flex-1 gap-3">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.ticketType')}
                                                    </Text>
                                                    <Text
                                                        numberOfLines={1}
                                                        ellipsizeMode="tail"
                                                    >
                                                        {res.ticketTypeName}
                                                    </Text>
                                                </VStack>

                                                <VStack className="flex-1 gap-3">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.faceValue')}
                                                    </Text>
                                                    <Text
                                                        numberOfLines={1} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {res?.ticketTypePriceName ?? '_'}
                                                    </Text>
                                                </VStack>
                                            </HStack>

                                            <HStack className="gap-3">
                                                <VStack className="flex-1 gap-3">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.ticketPeriod')}
                                                    </Text>
                                                    <Text
                                                        numberOfLines={1} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {res?.ticketPeriodId ?? '_'}
                                                    </Text>
                                                </VStack>

                                                <VStack className="flex-1 gap-3">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.rewardDate')}
                                                    </Text>
                                                    <Text
                                                        numberOfLines={1} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {res?.rewardDate ? new Date(res?.rewardDate!).toLocaleDateString('vi-VN') : null}
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                            <HStack className="gap-3">
                                                <VStack className="flex-1 gap-3">
                                                    <Text
                                                        className="font-medium text-slate-500"
                                                    >
                                                        {t('lottery.description')}
                                                    </Text>
                                                    <Text
                                                        numberOfLines={1} // Limit to 2 lines
                                                        ellipsizeMode="tail" // Add "..." at the end if truncated
                                                    >
                                                        {res?.remark ?? '_'}
                                                    </Text>
                                                </VStack>

                                            </HStack>

                                            <VStack className="gap-3">
                                                <Text
                                                    className="font-medium text-slate-500"
                                                >
                                                    {t('lottery.note')}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                >
                                                    {res.remark ? res.remark : '_'}
                                                </Text>
                                            </VStack>
                                            <Button onPress={() => {
                                                console.log('kjakakak');

                                            }} size="md" variant="solid" action="primary" >
                                                <ButtonText>Hello World!</ButtonText>
                                            </Button>
                                            <VStack className="flex-1 gap-3">
                                                <Text
                                                    numberOfLines={1} // Limit to 2 lines
                                                    ellipsizeMode="tail" // Add "..." at the end if truncated
                                                >
                                                    <VStack className="flex flex-1 gap-3 flex-wrap">
                                                        <RenderMemberSection
                                                            type={'STT'}
                                                            label={'lottery.departmentOfFinance'}
                                                            onOpenConfirmDialog={() => handleOpenApproveDialog}
                                                            getMemberByType={getMemberByType}
                                                            currentUserId={userRes.id!}
                                                        >
                                                        </RenderMemberSection>
                                                        <RenderMemberSection
                                                            type={'STP'}
                                                            label={'lottery.departmentOfFinance'}
                                                            onOpenConfirmDialog={() => handleOpenApproveDialog}
                                                            getMemberByType={getMemberByType}
                                                            currentUserId={userRes.id!}
                                                        >
                                                        </RenderMemberSection>
                                                        <RenderMemberSection
                                                            type={'TTT'}
                                                            label={'lottery.departmentOfFinance'}
                                                            onOpenConfirmDialog={() => handleOpenApproveDialog}
                                                            getMemberByType={getMemberByType}
                                                            currentUserId={userRes.id!}
                                                        >
                                                        </RenderMemberSection>
                                                        <RenderMemberSection
                                                            type={'MTTQT'}
                                                            label={'lottery.departmentOfFinance'}
                                                            onOpenConfirmDialog={() => handleOpenApproveDialog}
                                                            getMemberByType={getMemberByType}
                                                            currentUserId={userRes.id!}

                                                        >
                                                        </RenderMemberSection>

                                                    </VStack>



                                                </Text>
                                            </VStack>
                                        </VStack>
                                    </ScrollView>
                                    {
                                        res?.statusId === "RETURN_TICKET_COUNTING_RESULT_STATUS_DONE"
                                            ? null
                                            : <View className="pt-4  bg-white border-t border-border-300">

                                                <HStack className="justify-evenly items-center flex">
                                                    {/* Nút Delete */}
                                                    {
                                                        (
                                                            <Pressable onPress={() => setIsDelete(true)} className='flex-1'>
                                                                <VStack className="gap-2 items-center" >

                                                                    <Pressable >
                                                                        <Icon as={TrashIcon} className="text-red-600"
                                                                            size='md' />
                                                                    </Pressable>
                                                                    <Text onPress={() => setIsDelete(true)} className="text-sm text-red-600">
                                                                        {t('lottery.delete')}
                                                                    </Text>

                                                                </VStack>
                                                            </Pressable>
                                                        )
                                                    }
                                                </HStack>

                                            </View>
                                    }
                                </VStack>
                            )}

                    </VStack>
                )
                }
                {/* {
                    tabIndex == 1 && (
                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ?
                            <Refresh onPress={refetch} /> : (
                                res?.returnTicketCountingResultId ?
                                    <VStack>
                                        <Text className="text-slate-800  px-2 font-semibold text-lg">
                                            {t('lottery.total')}: {totalQuantity()}
                                        </Text>
                                        {res.details?.map((r, index) => (
                                            <VStack
                                                key={index}
                                                className="border border-border-300 rounded-md p-3 justify-between m-3"
                                                space="sm">
                                                <HStack className="justify-between flex-wrap flex">
                                                    <Text className="text-slate-800 "
                                                    >{t('lottery.encodeTicketOrder')}: {r.codeNumber}</Text>
                                                    <Text className="text-slate-800 "
                                                    >
                                                        {t('lottery.rewardedOrderId')}: {r.ticketReturnOrderId}
                                                    </Text>
                                                </HStack>
                                                <HStack className="justify-between flex-wrap flex">
                                                    <Text className="text-slate-800 "
                                                    >
                                                        {t('lottery.customer')}: {r.businessAgencyName}
                                                    </Text>
                                                </HStack>
                                                <HStack className="justify-between flex-wrap flex">
                                                    <Text className="text-slate-800 "
                                                    >{t('lottery.quantityForRewardOrder')}: {r.ticketReturnQuantity}</Text>
                                                    <Text className="text-slate-800 "
                                                    >
                                                        {t('lottery.pile')}: {r.bigBundle}
                                                    </Text>
                                                    <Text className="text-slate-800 "
                                                    >
                                                        {t('lottery.tep')}: {r.smallBundle}
                                                    </Text>
                                                    <Text className="text-slate-800 "
                                                    >
                                                        {t('lottery.odd')}: {r.odd > 0 ? 'x' : null}
                                                    </Text>
                                                </HStack>
                                            </VStack>
                                        ))}
                                    </VStack>
                                    : null
                            )
                    )
                } */}

                {
                    tabIndex == 2 && (

                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ?
                            <Refresh onPress={refetch} /> : (
                                res?.returnTicketCountingResultId ?
                                    <CmDocument pageId='PAGE_COLUMN_CONFIG_TICKET_RETURN_COUNTING_2ST'
                                        pageKey={res?.returnTicketCountingResultId ?? ''} />
                                    : null
                            )
                    )
                }
                {
                    tabIndex == 3 && (
                        isLoading ? <ActivityIndicator className="items-center" size="small" /> : isError ?
                            <Refresh onPress={refetch} /> : (
                                res?.returnTicketCountingResultId ?
                                    <CmActivity pageId={"PAGE_COLUMN_CONFIG_TICKET_RETURN_COUNTING_2ST"}
                                        pageKey={res?.returnTicketCountingResultId ?? ''} />
                                    : null
                            )

                    )
                }
            </VStack >
            <CustomAlertDialog
                isOpen={isSuccessDialogOpen}
                onClose={handleCloseSuccessDialog}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
                cancelText={t('lottery.close')}
                onCancel={() => handleCloseSuccessDialog}
            />
            <CustomAlertDialog
                isOpen={isApproveDialogOpen}
                onClose={handleCloseApproveDialog}
                title={t('lottery.confirmApproveReturnTicketCountingResult')}
                description={t('lottery.confirmApproveReturnTicketCountingResultDescription')}
                cancelText={t('lottery.close')}
                onCancel={() => handleCloseApproveDialog}
                onConfirm={() => handleConfirm}
            >
            </CustomAlertDialog>

            <AlertDialog isOpen={isDelete} onClose={() => setIsDelete(false)}>
                <AlertDialogBackdrop />
                <AlertDialogContent className="p-4">
                    <AlertDialogHeader>
                        <Heading>{t('lottery.deleteRecord')}</Heading>
                        <AlertDialogCloseButton>
                            <Icon as={CloseIcon} />
                        </AlertDialogCloseButton>
                    </AlertDialogHeader>
                    <AlertDialogBody className="" contentContainerClassName="">
                        <Text className="mb-6">{t('lottery.doYouWantToSaveChange')}</Text>
                    </AlertDialogBody>
                    <AlertDialogFooter>
                        <Button variant="outline" action="secondary" onPress={() => setIsDelete(false)}>
                            <ButtonText>{t('lottery.cancel')}</ButtonText>
                        </Button>
                        <Button action="negative" onPress={() => handleDelete()}>
                            <ButtonText className="text-white">{t('lottery.save')}</ButtonText>
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            <Actionsheet isOpen={showActionsheet} onClose={handleClose}>
                <ActionsheetBackdrop />
                <ActionsheetContent>
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <ActionsheetItem onPress={handleClose}>
                        <ActionsheetItemText>Tải xuống</ActionsheetItemText>
                    </ActionsheetItem>
                    <ActionsheetItem onPress={handleClose}>
                        <ActionsheetItemText>Chia sẻ</ActionsheetItemText>
                    </ActionsheetItem>
                </ActionsheetContent>
            </Actionsheet>
        </View >

    );
};
const RenderMemberSection = ({ type, label, getMemberByType, onOpenConfirmDialog, currentUserId }: { type: string, label: string, getMemberByType(type: string): ReturnTicketCountingResultMemberRes, onOpenConfirmDialog: (id: string) => void, currentUserId: string }) => {
    const member = getMemberByType(type);
    return (
        // <HStack className="w-full flex justify-center items-center" >
        //     <Text className="flex flex-1 font-semibold text-slate-500 ">
        //         {t(label)}
        //     </Text>
        //     <HStack className="flex gap-3 items-center">

        //         <Text >{member.userName}</Text>
        //         {!member.isApproved && member?.userId === currentUserId && (
        //             <Button className="w-24"
        //                 onPress={() => {
        //                     onOpenConfirmDialog(member.returnTicketCountingResultMemberId)
        //                         ;
        //                 }}
        //             >
        //                 <Icon
        //                     as={CheckIcon}

        //                     className="bg-primary text-white rounded-full"
        //                 >
        //                 </Icon>
        //             </Button>
        //         )}
        //         {member?.isApproved && (
        //             <Icon
        //                 as={CheckCircle2}
        //                 className="bg-green-600 text-white rounded-full"
        //                 color="#16a34a"
        //                 size={24}
        //                 containerStyle={{ marginRight: 8 }}
        //                 tooltip={`${t('lottery.approveAt')} ${new Date(member?.approvedDate).toLocaleString()}`}
        //             />
        //         )}
        //     </HStack>
        // </HStack>

        <>
            <Button onPress={() => {
                console.log('kjakakak');

            }} size="md" variant="solid" action="primary" >
                <ButtonText>Hello World!</ButtonText>
            </Button></>

    );

};

export default DetailReturnCountingTicketResult;