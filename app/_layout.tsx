import { GluestackUIProvider } from "@/src/components/ui/gluestack-ui-provider";
import '@/src/translations';
import { CommonActions, createNavigationContainerRef, DefaultTheme, NavigationContainer, NavigationIndependentTree } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import "@/global.css";
import { SafeAreaView } from "@/src/components/ui/safe-area-view";
import { Paths } from "@/src/navigation/paths";
import OtpScreen from "@/src/screens/auth/signin/otp-screen";
import { SignIn } from "@/src/screens/auth/signin/sign-in";
import CustomerCreateScreen from "@/src/screens/customer/create-customer";
import BottomTab from "@/src/screens/home/bottom-tab";
import ProfileDetailScreen from "@/src/screens/home/profile-detail-screen";
import DetailPrizeStructure from "@/src/screens/prize-structure/detail-prize-structure";
import { CreateTicketRewardOrderScreen, } from "@/src/screens/ticket-reward-order/create-ticket-reward-order";
import DetailTicketRewardOrderScreen from "@/src/screens/ticket-reward-order/detail-ticket-reward-order";
import TicketRewardOrderScreen from "@/src/screens/ticket-reward-order/ticket-reward-order";
import TicketRewardOrderAgencyScreen from "@/src/screens/ticket-reward-order-agency/ticket-reward-order-agency";
import DetailTicketRewardOrderAgencyScreen
    from "@/src/screens/ticket-reward-order-agency/detail-ticket-reward-order-agency";
import {
    CreateTicketRewardOrderAgencyScreen
} from "@/src/screens/ticket-reward-order-agency/create-ticket-reward-order-agency";
import TicketReturnOrderAgencyScreen from "@/src/screens/ticket-return-agency/ticket-return-agency";
import DetailTicketReturnOrderAgencyScreen from "@/src/screens/ticket-return-agency/detail-ticket-return-order-agency";
import {
    CreateTicketReturnOrderAgencyScreen
} from "@/src/screens/ticket-return-agency/create-ticket-return-order-agency";
import TicketReturnOrderCompanyScreen from "@/src/screens/ticket-return-company/ticket-return-company";
import {
    CreateTicketReturnOrderCompanyScreen
} from "@/src/screens/ticket-return-company/create-ticket-return-order-company";
import DetailTicketReturnOrderCompanyScreen
    from "@/src/screens/ticket-return-company/detail-ticket-return-order-company";
import TicketRewardOrderDeliverScreen from "@/src/screens/ticket-reward-order-delivery/ticket-reward-order-delivery";
import DetailTicketRewardOrderDeliveryScreen
    from "@/src/screens/ticket-reward-order-delivery/detail-ticket-reward-order-delivery";
import {
    CreateTicketRewardOrderDeliverScreen
} from "@/src/screens/ticket-reward-order-delivery/create-ticket-reward-order-delivery";
import PaymentOrderScreen from "@/src/screens/payment-order/payment-order";
import DetailPaymentOrderScreen from "@/src/screens/payment-order/payment-order-detail";
import { CreatePaymentOrderScreen } from "@/src/screens/payment-order/create-payment-order";
import BankTransferRequestScreen from "@/src/screens/bank-transfer-request/bank-transfer-request";
import BankTransferRequestDetailScreen from "@/src/screens/bank-transfer-request/bank-transfer-request-detail";
import { BankTransferRequestCreateScreen } from "@/src/screens/bank-transfer-request/create-bank-transfer-request";
import AgencyInfoScreen from "@/src/screens/agency-info/agency-info-screen";
import { CreateAgencyInfoScreen } from "@/src/screens/agency-info/create-agency-info";
import TicketTransferStorageOrderScreen
    from "@/src/screens/ticket-transfer-storage-order/ticket-transfer-storage-order";
import DetailTicketTransferStorageOrderScreen
    from "@/src/screens/ticket-transfer-storage-order/detail-ticket-transfer-storage-order";

import TicketTransferExpertiseOrderScreen
    from "@/src/screens/ticket-transfer-expertise-order/ticket-transfer-expertise-order";
import TicketTransferExpertiseOrderDetailScreen
    from "@/src/screens/ticket-transfer-expertise-order/ticket-transfer-expertise-order-detail";
import {
    TicketTransferExpertiseOrderCreateScreen
} from "@/src/screens/ticket-transfer-expertise-order/create-ticket-transfer-expertise-order";
import TicketRewardWordOrderScreen from "@/src/screens/ticket-reward-work-order/ticket-reward-work-order";
import DetailTicketRewardWordOrderScreen from "@/src/screens/ticket-reward-work-order/ticket-reward-work-order-detail";
import {
    CreateTicketRewardWordOrderScreen
} from "@/src/screens/ticket-reward-work-order/create-ticket-reward-work-order";
import ReturnTicketCountingScreenAccounting
    from "@/src/screens/return-ticket-counting-screen-accounting/return-ticket-counting-screen-accounting";
import TicketNonConsumedResultReport
    from "@/src/screens/ticket-non-consumed-result-report/ticket-non-consumed-result-report";
import TicketReturnCounting1StOrder from "@/src/screens/ticket-return-counting-1st-order/ticketReturnCounting1StOrder";
import DetailTicketReturnCounting1StOrder
    from "@/src/screens/ticket-return-counting-1st-order/detailTicketReturnCounting1StOrder";
import CreateTicketReturnCounting1StOrder
    from "@/src/screens/ticket-return-counting-1st-order/createTicketReturnCounting1StOrder";
import TicketPrintingPlanScreen from "@/src/screens/ticket-printing-plan/ticket-printing-plan";
import CreateTicketPrintingPlanScreen from "@/src/screens/ticket-printing-plan/create-ticket-printing-plan";
import DetailTicketPrintingPlanScreen from "@/src/screens/ticket-printing-plan/detail-ticket-printing-plan";
import PaymentProposalTicketUnusualScreen
    from "../src/screens/payment-proposal-ticket-unusual/paymentProposalTicketUnusual";
import PaymentProposalTicketUnusualDetailScreen
    from "../src/screens/payment-proposal-ticket-unusual/paymentProposalTicketUnusualDetail";
import TicketReturnCounting2ndOrderScreen
    from "@/src/screens/ticket-return-counting-order-report/ticket-return-counting-order-report";
import TicketPrintingStockOutScreen from "@/src/screens/ticket-printing-stock-out/ticketPrintingStockOutScreen";
import DetailTicketPrintingStockOutScreen
    from "@/src/screens/ticket-printing-stock-out/detailTicketPrintingStockOutScreen";
import * as Sentry from '@sentry/react-native';
import TicketDistributionPlanScreen from "@/src/screens/ticket-distribution-plan/ticket-distribution-plan";
import DetailTicketDistributionPlanScreen from "@/src/screens/ticket-distribution-plan/detail-ticket-distribution-plan";
import TicketPrintingStockInScreen from "@/src/screens/ticket-printing-stock-in/ticket-printing-stock-in";
import DetailTicketPrintingStockInScreen from "@/src/screens/ticket-printing-stock-in/detail-ticket-printing-stock-in";
import TicketStubCompareReportScreen from "@/src/screens/ticket-stub-compare-report/ticketStubCompareReportScreen";
import TicketStubCompareReportCreatedByUserScreen
    from "@/src/screens/ticket-stub-compare-report-created-by-user/ticketStubCompareReportCreatedByUserScreen";
import TicketsNotEligiblePrizeOrderScreen from "../src/screens/tickets-not-eligible-prize-order/tickets-not-eligible-prize-order";
import TicketsNotEligiblePrizeOrderDetailScreen from "@/src/screens/tickets-not-eligible-prize-order/ticket-transfer-expertise-order-detail";
import TicketReturnCountingCurrentAgencyReportScreen
    from "@/src/screens/ticket-return-counting-current-agency-report/TicketReturnCountingCurrentAgencyReportScreen";
import ReturnCountingTicketResultScreen from "@/src/screens/return-counting-ticket-result/return-couting-ticket-result";
import DetailReturnCountingTicketResult from "@/src/screens/return-counting-ticket-result/detail-return-couting-ticket-result";
import TicketReturnCounting2stOrderScreen from "@/src/screens/ticket-return-counting-2st-order/ticketReturnCounting2stOrder";
import DetailTicketReturnCounting2StOrder from "@/src/screens/ticket-return-counting-2st-order/detailTicketReturnCounting2stOrder";
import TicketReturnDeliveryScreen from "@/src/screens/ticket-return-delivery/ticket-return-delivery";
import TicketReturnDeliveryDetailScreen from "@/src/screens/ticket-return-delivery/ticket-return-delivery-detail";
import ReturnTicketCountingScreen from "@/src/screens/return-ticket-counting-screen/return-ticket-counting-screen";
import TicketNonConsumedResultByTicketPeriodReportScreen
    from "@/src/screens/ticket-non-consumed-result-by-ticket-period-report-screen/TicketNonConsumedResultByTicketPeriodReportScreen";
import TicketRewardCountingScreen from "@/src/screens/ticket-reward-counting-screen/TicketRewardCountingScreen";
import EditTicketRewardCountingScreen from "@/src/screens/ticket-reward-counting-screen/EditTicketRewardCountingScreen";
import { SignUp } from "../src/screens/auth/signup";
import TicketReturnAtZoneReportScreen from "@/src/screens/ticket-at-zone-report/ticket-at-zone-report-screen";
import TicketDistributionPlanReportScreen from "@/src/screens/ticket-distribution-plan-report/ticket-distribution-plan-report-screen";
import TicketReturnByZoneReportScreen from "@/src/screens/ticket-return-by-zone-report/ticket-return-by-zone-report";
import TicketReturnAtZoneByTicketPeriodReportScreen from "@/src/screens/ticket-return-at-zone-by-ticket-period-report/ticket-return-at-zone-by-ticket-period-report";
import { Feedback } from "@/src/screens/auth/signin/feedback";
import { TicketChecking } from "@/src/screens/ticket-checking/ticket-checking";
import TicketConsumptionResultSummaryReportScreen from "@/src/screens/ticket-consumption-result-summary-report/ticket-consumption-result-summary-report";
import TicketRewardDetailReportScreen from "@/src/screens/ticket-reward-detail-report/ticket-reward-detail-report";
import RewardAuthorizationReport from "../src/screens/reward-authorization-report/reward-authorization-report";
import TicketReturnCountingByAgencyReportScreen from "../src/screens/ticket-return-counting-by-agency-report/TicketReturnCountingByAgencyReport";
import DetailedReportTallyingReturnedTickets from "../src/screens/detailed-report-tallying-returned-tickets/DetailedReportTallyingReturnedTickets";
import TicketPeriodReport from "../src/screens/ticket-period-report/TicketPeriodReport";
import AggregateCountedTicketOrderScreen
    from "@/src/screens/aggregate-counted-ticket-order/aggregateCountedTicketOrderScreen";
import TicketPeriodConsumedReport from "../src/screens/ticket-period-consumed-report/TicketPeriodConsumedReport";
import TotalRewardReport from "../src/screens/total-reward-report/TotalRewardReport";
import TicketRewardTransferAppriseReport from "../src/screens/ticket-reward-transfer-apprise-report/TicketRewardTransferAppriseReport";
import CreateTicketDistributionPlanScreen from "@/src/screens/ticket-distribution-plan/create-ticket-distribution-plan";
import TotalTicketStockInReport from "../src/screens/total-ticket-stock-in-report/TotalTicketStockInReport";
import { CreatePaymentProposalTicketUnusualScreen } from "@/src/screens/payment-proposal-ticket-unusual/create-payment-proposal-ticket-unusual";
import { CreateTicketReturnDeliveryScreen } from "@/src/screens/ticket-return-delivery/create-ticket-return-delivery";
import CreateTicketPrintingStockInScreen from "@/src/screens/ticket-printing-stock-in/create-ticket-printing-stock-in";
import CreateReturnCountingTicketResult
    from "@/src/screens/return-counting-ticket-result/create-return-counting-ticket-result";
import CreateTicketReturnCounting2StOrder from "../src/screens/ticket-return-counting-2st-order/createTicketReturnCounting2stOrder";
import { TicketsNotEligiblePrizeOrderCreateScreen } from "@/src/screens/tickets-not-eligible-prize-order/create-ticket-transfer-expertise-order";
import CreateTicketPrintingStockOut from "@/src/screens/ticket-printing-stock-out/createTicketPrintingStockOutScreen";
import { FileView } from "../src/components/system/web-view/file-view";
import TicketCountingScreenReportScreen from "../src/screens/ticket-counting-screen-report/ticketCountingScreenReportScreen";
import MoneyType from "../src/screens/money-type/MoneyType";
import CashDepositOrder from "../src/screens/cash-deposit-order/cashDepositOrder";
import DetailCashDepositOrder from "../src/screens/cash-deposit-order/cashDepositOrderDetail";
import CashTransferFundOrder from "../src/screens/cash-transfer-fund-order/cashTransferFundOrder";
import DetailCashTransferFundOrder from "../src/screens/cash-transfer-fund-order/cashTransferFundOrderDetail";
import CreateCashTransferFundOrder from "../src/screens/cash-transfer-fund-order/createCashTransferFundOrder";
import CreateCashDepositOrder from "../src/screens/cash-deposit-order/createCashDepositOrder";
import CashCountingOrder from "../src/screens/cash-counting-order/cashCountingOrder";
import DetailCashCountingOrder from "../src/screens/cash-counting-order/cashCountingOrderDetail";
import DetailCashCountingOrderAgency from "../src/screens/cash-counting-order/cashCountingOrderDetailAgency";
import CashDifferenceSummaryReport from "../src/screens/cash-difference-summary-report/cash-difference-summary-report";
import CashCountConfirmationReport from "../src/screens/cash-count-confirmation-report/cash-count-confirmation-report";
import CreateCashCountingOrder from "../src/screens/cash-counting-order/createCashCountingOrder";
import SummaryCashDepositOrderInternal from "../src/screens/summary-cash-deposit-order-internal/summaryCashDepositOrderInternal";
import CreateSummaryCashDepositOrderInternal from "../src/screens/summary-cash-deposit-order-internal/createSummaryCashDepositOrderInternal";
import CreateCashDepositOrderInternalDetail from "../src/screens/summary-cash-deposit-order-internal/createSummaryCashDepositOrderInternalDetail";
import CashSummaryOrder from "@/src/screens/cash-summary-order/cashSummaryOrder";
import DetailCashSummaryOrder from "../src/screens/cash-summary-order/cashSummaryOrderDetail";
import DetailSummaryCashPaymentOrderInternal from "../src/screens/summary-cash-payment-order-internal/detailSummaryCashPaymentOrderInternal";
import SummaryCashPaymentOrderInternal from "../src/screens/summary-cash-payment-order-internal/summaryCashDepositOrderInternal";
import CreateSummaryCashPaymentOrderInternal from "../src/screens/summary-cash-payment-order-internal/createSummaryCashPaymentOrderInternal";
import CreateSummaryCashPaymentOrderInternalDetail from "../src/screens/summary-cash-payment-order-internal/createSummaryCashPaymentOrderInternalDetail";
import DetailSummaryCashDepositOrderInternal from "../src/screens/summary-cash-deposit-order-internal/detailSummaryCashDepositOrderInternal";
import ConsumedReportAgency from "../src/screens/consumed-report-agency/consumed-report-agency";
import TicketDistributionPlanReportAgency from "../src/screens/ticket-distribution-plan-report-agency/ticket-distribution-plan-report-agency";
import AgencyTicketReturnAtZoneReport from "../src/screens/agency-ticket-return-at-zone-report/agency-ticket-return-at-zone-report";
import TotalRewardReportAgency from "@/src/screens/total-reward-report-agency/TotalRewardReportAgency";
import TicketReturnAtZoneAfterCountingCurrentAgencyReport from "../src/screens/agency-ticket-return-at-zone-after-counting-report-current/agency-ticket-return-at-zone-after-counting-report-current";
import PaymentReductionAdjustmentReportAgency from "@/src/screens/payment-reduction-adjustment-order-report-agency/payment-reduction-adjustment-order-report-agency";
import TicketRewardStockInReport from "../src/screens/ticket-reward-stock-in-report/TicketRewardStockInReport";
import TicketRewardInventory from "../src/screens/ticket-rewarded-inventory/ticket-rewarded-inventory";
import TicketReturnLiquidatorRequestOrder from "../src/screens/ticket-return-liquidator-request-order/ticketReturnLiquidatorRequestOrder";
import DetailTicketReturnLiquidatorRequestOrder from "../src/screens/ticket-return-liquidator-request-order/detailTicketReturnLiquidatorRequestOrder";
import CreateTicketReturnLiquidatorRequestOrder from "../src/screens/ticket-return-liquidator-request-order/createTicketReturnLiquidatorRequestOrder";
import RequestDestroyTicketOrder from "../src/screens/request-destroy-ticket-order/ticketRequestDestroyTicketOrder";
import DetailRequestDestroyTicketOrder from "../src/screens/request-destroy-ticket-order/detailRequestDestroyTicketOrder";
import CreateRequestDestroyTicketOrder from "../src/screens/request-destroy-ticket-order/createRequestDestroyTicketOrder";
import { CreateTicketTransferStorageOrderScreen } from "../src/screens/ticket-transfer-expertise-order/create-ticket-transfer-storage-order";
import AgencyTicketPrintingStockOutScreen from "@/src/screens/agency-ticket-printing-stock-out/agencyTicketPrintingStockOutScreen";
import DetailAgencyTicketPrintingStockOutScreen from "@/src/screens/agency-ticket-printing-stock-out/detailAgencyTicketPrintingStockOutScreen";
import HomeScreen from "../src/screens/home/home-screen";
import CashDepositOrderInternalScreen from "@/src/screens/cash-deposit-order-internal/cashDepositOrderInternal";
import DetailCashDepositOrderInternalScreen from "@/src/screens/cash-deposit-order-internal/cashDepositOrderInternalDetail";
import { CreateCashDepositOrderInternalScreen } from "@/src/screens/cash-deposit-order-internal/createCashDepositOrderInternal";
import CashPaymentOrderInternalScreen from "@/src/screens/cash-payment-order-internal/cashPaymentOrderInternal";
import DetailCashPaymentOrderInternalScreen from "@/src/screens/cash-payment-order-internal/cashPaymentOrderInternalDetail";
import { CreateCashPaymentOrderInternalScreen } from "@/src/screens/cash-payment-order-internal/createCashPaymentOrderInternal";
import TicketRewardScreen from "../src/screens/ticket-reward/ticket-reward";
import CashDepositOrderLoto from "@/src/screens/cash-deposit-order-loto/cashDepositOrderLoto";
import DetailCashDepositOrderLoto from "@/src/screens/cash-deposit-order-loto/cashDepositOrderLotoDetail";
import CreateCashDepositOrderLoto from "@/src/screens/cash-deposit-order-loto/createCashDepositOrderLoto";
import { Buffer } from 'buffer';
import messaging from '@react-native-firebase/messaging';

global.Buffer = Buffer;
import process from 'process';
import NotificationScreen from "../src/screens/notification/notification";
import EmployeeProfileScreen from "../src/screens/employee-profile/employee-profile";
import ContractScreen from "../src/screens/contract/contract";
import DetailContractScreen from "../src/screens/contract/detail-contract";
import EditEmployeeProfileScreen from "../src/screens/employee-profile/edit-employee-profile";
global.process = process;
messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('Message handled in the background!', remoteMessage);
});
export const navigationRef = createNavigationContainerRef();
export function resetToSignIn() {
    if (navigationRef.isReady()) {
        navigationRef.dispatch(
            CommonActions.reset({
                index: 0,
                routes: [{ name: 'SignIn' }], // Đảm bảo tên route đúng với navigation của bạn
            })
        );
    }
}
export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: false,
        },
        mutations: {
            retry: false,
        },
    },
});
const Stack = createStackNavigator();

let defaultTheme: "dark" | "light" = "light";

type ThemeContextType = {
    colorMode?: "dark" | "light";
    toggleColorMode?: () => void;
};
export const ThemeContext = React.createContext<ThemeContextType>({
    colorMode: "light",
    toggleColorMode: () => { },
});
// export default MainAppComponent;
if (!__DEV__) {
    Sentry.init({
        dsn: "https://288ee0afb1a0bbcbe260d9ac91824952@o4507099450572800.ingest.us.sentry.io/4508646962888704",
        tracesSampleRate: 1.0,
        profilesSampleRate: 1.0,
    });
}
export default Sentry.wrap(MainAppComponent);
function MainAppComponent() {
    //throw new Error("My first Sentry error!");

    const [colorMode, setColorMode] = React.useState<"dark" | "light">(
        defaultTheme
    );
    const toggleColorMode = async () => {
        setColorMode((prev) => (prev === "light" ? "dark" : "light"));
    };
    const MyTheme = {
        ...DefaultTheme,
        colors: {
            ...DefaultTheme.colors,
            background: '#FFFFFF',
            primary: '#FFFFFF',
        },
    };

    return (
        <QueryClientProvider client={queryClient}>
            <ThemeContext.Provider value={{ colorMode, toggleColorMode }}>
                <GluestackUIProvider mode={colorMode}>
                    <SafeAreaView
                        style={{
                            flex: 1,
                            backgroundColor: colorMode === "light" ? "#FFFFFF" : "#171717",
                        }}
                    >
                        {
                            <NavigationIndependentTree>
                                <NavigationContainer theme={MyTheme} i18nIsDynamicList={true} ref={navigationRef}>
                                    <Stack.Navigator screenOptions={{ headerShown: false }}>
                                        <Stack.Screen component={SignIn} name={Paths.SignIn} />
                                        <Stack.Screen component={Feedback} name={Paths.Feedback} />
                                        <Stack.Screen component={SignUp} name={Paths.SignUp} />
                                        <Stack.Screen component={BottomTab} name={Paths.Home} />
                                        <Stack.Screen component={HomeScreen} name={Paths.Dashboard} />
                                        <Stack.Screen component={OtpScreen} name={Paths.OtpScreen} />
                                        <Stack.Screen component={ProfileDetailScreen} name={Paths.ProfileDetailScreen} />
                                        <Stack.Screen component={DetailPrizeStructure} name={Paths.DetailPrizeStructure} />
                                        <Stack.Screen component={TicketRewardOrderScreen} name={Paths.TicketRewardOrderScreen} />
                                        <Stack.Screen component={CreateTicketRewardOrderScreen} name={Paths.CreateTicketRewardOrderScreen} />
                                        <Stack.Screen component={CreateTicketRewardOrderAgencyScreen} name={Paths.CreateTicketRewardOrderAgencyScreen} />
                                        <Stack.Screen component={CustomerCreateScreen} name={Paths.CustomerCreateScreen} />
                                        <Stack.Screen component={DetailTicketRewardOrderScreen} name={Paths.DetailTicketRewardOrderScreen} />
                                        <Stack.Screen component={TicketRewardOrderAgencyScreen} name={Paths.TicketRewardOrderAgencyScreen} />
                                        <Stack.Screen component={DetailTicketRewardOrderAgencyScreen} name={Paths.DetailTicketRewardOrderAgencyScreen} />
                                        <Stack.Screen component={TicketReturnOrderAgencyScreen} name={Paths.TicketReturnOrderAgencyScreen} />
                                        <Stack.Screen component={DetailTicketReturnOrderAgencyScreen} name={Paths.DetailTicketReturnOrderAgencyScreen} />
                                        <Stack.Screen component={CreateTicketReturnOrderAgencyScreen} name={Paths.CreateTicketReturnOrderAgencyScreen} />
                                        <Stack.Screen component={TicketReturnOrderCompanyScreen} name={Paths.TicketReturnOrderCompanyScreen} />
                                        <Stack.Screen component={DetailTicketReturnOrderCompanyScreen} name={Paths.DetailTicketReturnOrderCompanyScreen} />
                                        <Stack.Screen component={CreateTicketReturnOrderCompanyScreen} name={Paths.CreateTicketReturnOrderCompanyScreen} />
                                        <Stack.Screen component={TicketRewardOrderDeliverScreen} name={Paths.TicketRewardOrderDeliverScreen} />
                                        <Stack.Screen component={DetailTicketRewardOrderDeliveryScreen} name={Paths.DetailTicketRewardOrderDeliveryScreen} />
                                        <Stack.Screen component={CreateTicketRewardOrderDeliverScreen} name={Paths.CreateTicketRewardOrderDeliverScreen} />
                                        <Stack.Screen component={PaymentOrderScreen} name={Paths.PaymentOrderScreen} />
                                        <Stack.Screen component={DetailPaymentOrderScreen} name={Paths.DetailPaymentOrderScreen} />
                                        <Stack.Screen component={CreatePaymentOrderScreen} name={Paths.CreatePaymentOrderScreen} />
                                        {/*PHIEU DE NGHI CK */}
                                        <Stack.Screen component={BankTransferRequestScreen} name={Paths.BankTransferRequestScreen} />
                                        <Stack.Screen component={BankTransferRequestDetailScreen} name={Paths.BankTransferRequestDetailScreen} />
                                        <Stack.Screen component={BankTransferRequestCreateScreen} name={Paths.BankTransferRequestCreateScreen} />
                                        {/*PHIẾU BÀN GIAO VÉ TRÚNG NHẬP KHO LƯU TRỮ */}
                                        <Stack.Screen component={TicketTransferStorageOrderScreen} name={Paths.TicketTransferStorageOrderScreen} />
                                        <Stack.Screen component={DetailTicketTransferStorageOrderScreen} name={Paths.DetailTicketTransferStorageOrderScreen} />
                                        <Stack.Screen component={CreateTicketTransferStorageOrderScreen} name={Paths.CreateTicketTransferStorageOrderScreen} />

                                        <Stack.Screen component={AgencyInfoScreen} name={Paths.AgencyInfoScreen} />
                                        <Stack.Screen component={CreateAgencyInfoScreen} name={Paths.CreateAgencyInfoScreen} />
                                        <Stack.Screen component={TicketTransferExpertiseOrderScreen} name={Paths.TicketTransferExpertiseOrderScreen} />
                                        <Stack.Screen component={TicketTransferExpertiseOrderDetailScreen} name={Paths.TicketTransferExpertiseOrderDetailScreen} />
                                        <Stack.Screen component={TicketTransferExpertiseOrderCreateScreen} name={Paths.TicketTransferExpertiseOrderCreateScreen} />
                                        {/*BANG LIET KE */}
                                        <Stack.Screen component={TicketRewardWordOrderScreen} name={Paths.TicketRewardWordOrderScreen} />
                                        <Stack.Screen component={DetailTicketRewardWordOrderScreen} name={Paths.DetailTicketRewardWordOrderScreen} />
                                        <Stack.Screen component={CreateTicketRewardWordOrderScreen} name={Paths.CreateTicketRewardWordOrderScreen} />

                                        {/* VE E */}
                                        <Stack.Screen name={Paths.ReturnTicketCountingScreenAccounting} component={ReturnTicketCountingScreenAccounting} />
                                        { /*Biên bản mã hoá vé trả lại thu hồi */}
                                        <Stack.Screen name={Paths.TicketReturnCounting2stOrderScreen} component={TicketReturnCounting2stOrderScreen} />
                                        <Stack.Screen name={Paths.CreateTicketReturnCounting2stOrderScreen} component={CreateTicketReturnCounting2StOrder} />
                                        <Stack.Screen name={Paths.DetailTicketReturnCounting2stOrderScreen} component={DetailTicketReturnCounting2StOrder} />
                                        {/* Phiếu tổng hợp kiểm đếm lần 2 vé không tiêu thụ hết (vé ế) */}
                                        <Stack.Screen name={Paths.ReturnCountingTicketResultScreen} component={ReturnCountingTicketResultScreen} />
                                        <Stack.Screen name={Paths.DetailReturnCountingTicketResultScreen} component={DetailReturnCountingTicketResult} />
                                        <Stack.Screen name={Paths.CreateReturnCountingTicketResultScreen} component={CreateReturnCountingTicketResult} />
                                        {/* Màn hình kiểm đếm vé trả lại* */}
                                        <Stack.Screen name={Paths.ReturnTicketCountingScreen} component={ReturnTicketCountingScreen} />
                                        {/* Báo cáo kết quả kiểm đếm vé xổ số truyền thống không tiêu thụ hết */}
                                        <Stack.Screen name={Paths.TicketNonConsumedResultReport} component={TicketNonConsumedResultReport} />
                                        <Stack.Screen name={Paths.TicketReturnCounting1stOrder} component={TicketReturnCounting1StOrder} />
                                        <Stack.Screen name={Paths.DetailTicketReturnCounting1stOrder} component={DetailTicketReturnCounting1StOrder} />
                                        <Stack.Screen name={Paths.CreateTicketReturnCounting1stOrder} component={CreateTicketReturnCounting1StOrder} />

                                        {/* Báo cáo tổng hợp kiểm đếm vé không tiêu thụ hết */}
                                        <Stack.Screen component={TicketReturnCounting2ndOrderScreen} name={Paths.TicketReturnCounting2ndOrderReportScreen} />

                                        {/* Kế hoạch in vé xổ số truyền thống */}
                                        <Stack.Screen component={TicketPrintingPlanScreen} name={Paths.TicketPrintingPlanScreen} />
                                        <Stack.Screen component={DetailTicketPrintingPlanScreen} name={Paths.DetailTicketPrintingPlanScreen} />
                                        <Stack.Screen component={CreateTicketPrintingPlanScreen} name={Paths.CreateTicketPrintingPlanScreen} />
                                        {/*Phiếu đề nghị trả thưởng vé trúng có yếu tố bất thường*/}
                                        <Stack.Screen component={CreatePaymentProposalTicketUnusualScreen} name={Paths.CreatePaymentProposalTicketUnusualScreen} />
                                        <Stack.Screen component={PaymentProposalTicketUnusualScreen} name={Paths.PaymentProposalTicketUnusualScreen} />
                                        <Stack.Screen component={PaymentProposalTicketUnusualDetailScreen} name={Paths.PaymentProposalTicketUnusualDetailScreen} />

                                        {/* Phiếu giao nhận */}
                                        <Stack.Screen component={TicketPrintingStockOutScreen} name={Paths.TicketPrintingStockOut} />
                                        <Stack.Screen component={DetailTicketPrintingStockOutScreen} name={Paths.DetailTicketPrintingStockOut} />
                                        <Stack.Screen component={CreateTicketPrintingStockOut} name={Paths.CreateTicketPrintingStockOut} />

                                        {/* Phiếu giao nhận đại lý */}
                                        <Stack.Screen component={AgencyTicketPrintingStockOutScreen} name={Paths.AgencyTicketPrintingStockOut} />
                                        <Stack.Screen component={DetailAgencyTicketPrintingStockOutScreen} name={Paths.DetailAgencyTicketPrintingStockOut} />

                                        {/* Kế hoạch phân phối vé xổ số truyền thống */}
                                        <Stack.Screen component={CreateTicketDistributionPlanScreen} name={Paths.CreateTicketDistributionPlanScreen} />
                                        <Stack.Screen component={TicketDistributionPlanScreen} name={Paths.TicketDistributionPlanScreen} />
                                        <Stack.Screen component={DetailTicketDistributionPlanScreen} name={Paths.DetailTicketDistributionPlanScreen} />

                                        {/* Kế hoạch nhập kho vé */}
                                        <Stack.Screen component={TicketPrintingStockInScreen} name={Paths.TicketPrintingStockInScreen} />
                                        <Stack.Screen component={DetailTicketPrintingStockInScreen} name={Paths.DetailTicketPrintingStockInScreen} />
                                        <Stack.Screen component={CreateTicketPrintingStockInScreen} name={Paths.CreateTicketPrintingStockInScreen} />

                                        {/* Báo cáo so cùi */}
                                        <Stack.Screen component={TicketStubCompareReportScreen} name={Paths.TicketStubCompareReportScreen} />
                                        <Stack.Screen component={TicketStubCompareReportCreatedByUserScreen} name={Paths.TicketStubCompareReportCreatedByUserScreen} />
                                        {/* Bảng kê vé không đủ điều kiện lĩnh thưởng */}
                                        <Stack.Screen component={TicketsNotEligiblePrizeOrderScreen} name={Paths.TicketsNotEligiblePrizeOrderScreen} />
                                        <Stack.Screen component={TicketsNotEligiblePrizeOrderDetailScreen} name={Paths.TicketsNotEligiblePrizeOrderDetailScreen} />
                                        <Stack.Screen component={TicketsNotEligiblePrizeOrderCreateScreen} name={Paths.TicketsNotEligiblePrizeOrderCreateScreen} />


                                        {/* Báo cáo Bảng kê chi tiết vé trả lại (đại lý) */}
                                        <Stack.Screen name={Paths.TicketReturnCountingCurrentAgencyReportScreen} component={TicketReturnCountingCurrentAgencyReportScreen} />

                                        {/* Phiếu bàn giao vé trả lại nhập kho lưu trữ */}
                                        <Stack.Screen component={CreateTicketReturnDeliveryScreen} name={Paths.CreateTicketReturnDeliveryScreen} />
                                        <Stack.Screen component={TicketReturnDeliveryScreen} name={Paths.TicketReturnDeliveryScreen} />
                                        <Stack.Screen component={TicketReturnDeliveryDetailScreen} name={Paths.TicketReturnDeliveryDetailScreen} />

                                        {/* Ticket Reward Counting Screen */}
                                        <Stack.Screen name={Paths.TicketRewardCountingScreen} component={TicketRewardCountingScreen} />
                                        <Stack.Screen name={Paths.EditTicketRewardCountingDetailScreen} component={EditTicketRewardCountingScreen} />
                                        <Stack.Screen name={Paths.TicketNonConsumedResultByTicketPeriodReportScreen} component={TicketNonConsumedResultByTicketPeriodReportScreen} />

                                        {/*  Báo cáo tổng hợp kết quả tiêu thụ vé */}
                                        <Stack.Screen name={Paths.TicketConsumptionResultSummaryReportScreen} component={TicketConsumptionResultSummaryReportScreen} />
                                        {/* Báo cáo chi tiết trả thưởng */}
                                        <Stack.Screen name={Paths.TicketRewardDetailReportScreen} component={TicketRewardDetailReportScreen} />

                                        {/* Báo cáo kiểm đếm theo người thực hiện */}
                                        <Stack.Screen name={Paths.TicketCountingScreenReportScreen} component={TicketCountingScreenReportScreen} />
                                        {/* Báo cáo nhanh vé trả lại thu hồi tại các khu vực */}
                                        <Stack.Screen name={Paths.TicketReturnAtZoneReportScreen} component={TicketReturnAtZoneReportScreen} />
                                        {/* Báo cáo kế hoạch phân phối vé xổ số truyền thống */}
                                        <Stack.Screen name={Paths.TicketDistributionPlanReportScreen} component={TicketDistributionPlanReportScreen} />


                                        {/* Báo cáo số liệu vé trả lại theo khu vực */}
                                        <Stack.Screen name={Paths.TicketReturnByZoneReportScreen} component={TicketReturnByZoneReportScreen} />
                                        {/* Báo cáo theo dõi vé trả lại các khu vực theo kỳ vé */}
                                        <Stack.Screen name={Paths.TicketReturnAtZoneByTicketPeriodReportScreen} component={TicketReturnAtZoneByTicketPeriodReportScreen} />
                                        {/* Kiểm tra kết quả */}
                                        <Stack.Screen name={Paths.TicketChecking} component={TicketChecking} />
                                        {/* Báo cáo ủy quyền trả thưởng */}
                                        <Stack.Screen name={Paths.RewardAuthorizationReport} component={RewardAuthorizationReport} />
                                        {/* Báo cáo ủy quyền trả thưởng */}
                                        <Stack.Screen name={Paths.TicketReturnCountingByAgencyReportScreen} component={TicketReturnCountingByAgencyReportScreen} />
                                        {/* Báo cáo chi tiết Kiểm đếm vé trả lại */}
                                        <Stack.Screen name={Paths.DetailedReportTallyingReturnedTickets} component={DetailedReportTallyingReturnedTickets} />
                                        {/* Báo cáo nhanh kỳ vé */}
                                        <Stack.Screen name={Paths.TicketPeriodReport} component={TicketPeriodReport} />
                                        {/* Phiếu tổng hợp vé trúng đã kiểm đếm */}
                                        <Stack.Screen component={AggregateCountedTicketOrderScreen} name={Paths.AggregateCountedTicketOrderScreen} />
                                        {/* Báo cáo tiêu thụ kỳ vé */}
                                        <Stack.Screen name={Paths.TicketPeriodConsumedReport} component={TicketPeriodConsumedReport} />
                                        {/* Báo cáo tổng hợp trả thưởng */}
                                        <Stack.Screen name={Paths.TotalRewardReport} component={TotalRewardReport} />
                                        <Stack.Screen name={Paths.TotalRewardReportAgency} component={TotalRewardReportAgency} />
                                        <Stack.Screen name={Paths.PaymentReductionAdjustmentReportAgency} component={PaymentReductionAdjustmentReportAgency} />
                                        {/*Báo cáo vé trúng thưởng bàn giao thẩm định */}
                                        <Stack.Screen name={Paths.TicketRewardTransferAppriseReport} component={TicketRewardTransferAppriseReport} />
                                        {/*Báo cáo tổng hợp vé trúng thưởng nhập kho */}
                                        <Stack.Screen name={Paths.TotalTicketStockInReport} component={TotalTicketStockInReport} />
                                        {/*File View*/}
                                        <Stack.Screen name={Paths.FileView} component={FileView} />
                                        {/*Danh mục loại tiền*/}
                                        <Stack.Screen name={Paths.MoneyType} component={MoneyType} />
                                        {/*Bảng kê nộp tiền*/}
                                        <Stack.Screen name={Paths.CashDepositOrder} component={CashDepositOrder} />
                                        <Stack.Screen name={Paths.DetailCashDepositOrder} component={DetailCashDepositOrder} />
                                        <Stack.Screen name={Paths.CreateCashDepositOrder} component={CreateCashDepositOrder} />
                                        {/*Bảng kê nộp tiền lô tô*/}
                                        <Stack.Screen name={Paths.CashDepositOrderLoto} component={CashDepositOrderLoto} />
                                        <Stack.Screen name={Paths.DetailCashDepositOrderLoto} component={DetailCashDepositOrderLoto} />
                                        <Stack.Screen name={Paths.CreateCashDepositOrderLoto} component={CreateCashDepositOrderLoto} />

                                        { /*Biên bản tổng hợp bàn giao tiền mặt vào quỹ*/}
                                        <Stack.Screen name={Paths.CashTransferFundOrder} component={CashTransferFundOrder} />
                                        <Stack.Screen name={Paths.DetailCashTransferFundOrder} component={DetailCashTransferFundOrder} />
                                        <Stack.Screen name={Paths.CreateCashTransferFundOrder} component={CreateCashTransferFundOrder} />

                                        {/* Biên bản kiểm đếm tiền mặt */}
                                        <Stack.Screen name={Paths.CashCountingOrder} component={CashCountingOrder} />
                                        <Stack.Screen name={Paths.DetailCashCountingOrder} component={DetailCashCountingOrder} />
                                        <Stack.Screen name={Paths.CreateCashCountingOrder} component={CreateCashCountingOrder} />
                                        <Stack.Screen name={Paths.DetailCashCountingOrderAgency} component={DetailCashCountingOrderAgency} />
                                        {/* Báo cáo tổng hợp chênh lệch tiền mặt thực kiểm so bảng kê */}
                                        <Stack.Screen name={Paths.CashDifferenceSummaryReport} component={CashDifferenceSummaryReport} />
                                        {/* Báo cáo xác nhận kiểm đếm tiền mặt*/}
                                        <Stack.Screen name={Paths.CashCountConfirmationReport} component={CashCountConfirmationReport} />
                                        { /*Bảng kê nộp tiền - Nội bộ*/}
                                        <Stack.Screen name={Paths.SummaryCashDepositOrderInternal} component={SummaryCashDepositOrderInternal} />
                                        <Stack.Screen name={Paths.DetailSummaryCashDepositOrderInternal} component={DetailSummaryCashDepositOrderInternal} />
                                        <Stack.Screen name={Paths.CreateSummaryCashDepositOrderInternal} component={CreateSummaryCashDepositOrderInternal} />
                                        <Stack.Screen name={Paths.CreateSummaryCashDepositOrderInternalDetail} component={CreateCashDepositOrderInternalDetail} />

                                        <Stack.Screen name={Paths.CashDepositOrderInternalScreen} component={CashDepositOrderInternalScreen} />
                                        <Stack.Screen name={Paths.DetailCashDepositOrderInternalScreen} component={DetailCashDepositOrderInternalScreen} />
                                        <Stack.Screen name={Paths.CreateCashDepositOrderInternalScreen} component={CreateCashDepositOrderInternalScreen} />
                                        { /*Bảng kê chi tiền - Nội bộ*/}
                                        <Stack.Screen name={Paths.SummaryCashPaymentOrderInternal} component={SummaryCashPaymentOrderInternal} />
                                        <Stack.Screen name={Paths.DetailSummaryCashPaymentOrderInternal} component={DetailSummaryCashPaymentOrderInternal} />
                                        <Stack.Screen name={Paths.CreateSummaryCashPaymentOrderInternal} component={CreateSummaryCashPaymentOrderInternal} />
                                        <Stack.Screen name={Paths.CreateSummaryCashPaymentOrderInternalDetail} component={CreateSummaryCashPaymentOrderInternalDetail} />

                                        <Stack.Screen name={Paths.CashPaymentOrderInternalScreen} component={CashPaymentOrderInternalScreen} />
                                        <Stack.Screen name={Paths.DetailCashPaymentOrderInternalScreen} component={DetailCashPaymentOrderInternalScreen} />
                                        <Stack.Screen name={Paths.CreateCashPaymentOrderInternalScreen} component={CreateCashPaymentOrderInternalScreen} />
                                        {/* Bảng kê chi tiền - Nội bộ */}
                                        {/* <Stack.Screen name={Paths.CashTransferFundOrder} component={CashTransferFundOrder} />
                                        <Stack.Screen name={Paths.DetailCashTransferFundOrder} component={DetailCashTransferFundOrder} />
                                        <Stack.Screen name={Paths.CreateCashTransferFundOrder} component={CreateCashTransferFundOrder} /> */}

                                        { /*Phiếu tổng hợp bảng kê tiền mặt*/}
                                        <Stack.Screen name={Paths.CashSummaryOrder} component={CashSummaryOrder} />
                                        <Stack.Screen name={Paths.DetailCashSummaryOrder} component={DetailCashSummaryOrder} />
                                        <Stack.Screen name={Paths.ConsumedReportAgency} component={ConsumedReportAgency} />

                                        <Stack.Screen name={Paths.TicketDistributionPlanReportAgency} component={TicketDistributionPlanReportAgency} />
                                        {/* Báo cáo nhanh vé trả lại thu hồi */}
                                        <Stack.Screen name={Paths.AgencyTicketReturnAtZoneReport} component={AgencyTicketReturnAtZoneReport} />
                                        {/* Báo cáo vé trả lại thu hồi tại các khu vực (sau kiểm đếm) - Đại lý */}
                                        <Stack.Screen name={Paths.TicketReturnAtZoneAfterCountingCurrentAgencyReport} component={TicketReturnAtZoneAfterCountingCurrentAgencyReport} />
                                        {/* Báo cáo vé trúng thưởng nhập kho */}
                                        <Stack.Screen name={Paths.TicketRewardStockInReport} component={TicketRewardStockInReport} />
                                        {/* Bảng tổng hợp lưu trữ vé trúng thưởng đã thẩm định */}
                                        <Stack.Screen name={Paths.TicketRewardInventory} component={TicketRewardInventory} />
                                        {/* Tờ trình tiêu hủy vé xổ số đã hết thời hạn lưu trữ */}
                                        <Stack.Screen name={Paths.TicketReturnLiquidatorRequestOrder} component={TicketReturnLiquidatorRequestOrder} />
                                        <Stack.Screen name={Paths.DetailTicketReturnLiquidatorRequestOrder} component={DetailTicketReturnLiquidatorRequestOrder} />
                                        <Stack.Screen name={Paths.CreateTicketReturnLiquidatorRequestOrder} component={CreateTicketReturnLiquidatorRequestOrder} />
                                        {/* Tờ trình tiêu hủy vé xổ số đã hết thời hạn lưu trữ */}
                                        <Stack.Screen name={Paths.RequestDestroyTicketOrder} component={RequestDestroyTicketOrder} />
                                        <Stack.Screen name={Paths.DetailRequestDestroyTicketOrder} component={DetailRequestDestroyTicketOrder} />
                                        <Stack.Screen name={Paths.CreateRequestDestroyTicketOrder} component={CreateRequestDestroyTicketOrder} />
                                        {/* Ket qua mo thuong */}
                                        <Stack.Screen name={Paths.TicketRewardScreen} component={TicketRewardScreen} />
                                        <Stack.Screen name={Paths.NotificationScreen} component={NotificationScreen} />
                                        {/* Hr */}
                                        <Stack.Screen name={Paths.EmployeeProfileScreen} component={EmployeeProfileScreen} />
                                        <Stack.Screen name={Paths.EditEmployeeProfileScreen} component={EditEmployeeProfileScreen} />
                                        {/* Contract */}
                                        <Stack.Screen name={Paths.ContractScreen} component={ContractScreen} />
                                        <Stack.Screen name={Paths.DetailContractScreen} component={DetailContractScreen} />
                                    </Stack.Navigator >
                                </NavigationContainer >
                            </NavigationIndependentTree >
                        }
                    </SafeAreaView >
                </GluestackUIProvider >
            </ThemeContext.Provider >
        </QueryClientProvider >
    );
}