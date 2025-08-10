import { UserRes } from './../hooks/domain/user/types';
import type { StackScreenProps } from '@react-navigation/stack';
import { Paths } from './paths';
import { ProcessLogRes } from '../hooks/domain/request/types';

export type RootStackParamList = {
  [Paths.SignIn]: undefined;
  [Paths.Feedback]: undefined;
  [Paths.SignUp]: undefined;
  [Paths.Home]: undefined;
  [Paths.Dashboard]: undefined;
  [Paths.OtpScreen]: { phoneNumber: string };
  [Paths.ProfileDetailScreen]: { userDetailRes: UserRes }
  [Paths.DetailPrizeStructure]: { id: string }
  [Paths.TabLog]: { logs: ProcessLogRes[] };
  [Paths.CustomerCreateScreen]: undefined;
  [Paths.TicketRewardOrderScreen]: undefined;
  [Paths.CreateTicketRewardOrderScreen]: { action: Actions, id?: string };
  [Paths.DetailTicketRewardOrderScreen]: { id: string };
  [Paths.TicketRewardOrderAgencyScreen]: undefined;
  [Paths.CreateTicketRewardOrderAgencyScreen]: { action: Actions, id?: string };
  [Paths.DetailTicketRewardOrderAgencyScreen]: { id: string }
  [Paths.TicketReturnOrderAgencyScreen]: undefined;
  [Paths.DetailTicketReturnOrderAgencyScreen]: { id: string }
  [Paths.CreateTicketReturnOrderAgencyScreen]: { action: Actions, id?: string };
  [Paths.TicketReturnOrderCompanyScreen]: undefined;
  [Paths.DetailTicketReturnOrderCompanyScreen]: { id: string }
  [Paths.CreateTicketReturnOrderCompanyScreen]: { action: Actions, id?: string };
  [Paths.TicketRewardOrderDeliverScreen]: undefined;
  [Paths.DetailTicketRewardOrderDeliveryScreen]: { id: string };
  [Paths.CreateTicketRewardOrderDeliverScreen]: { action: Actions, id?: string };
  [Paths.PaymentOrderScreen]: undefined;
  [Paths.DetailPaymentOrderScreen]: { id: string };
  [Paths.CreatePaymentOrderScreen]: { action: Actions, id?: string };
  [Paths.BankTransferRequestScreen]: undefined;
  [Paths.BankTransferRequestDetailScreen]: { id: string };
  [Paths.BankTransferRequestCreateScreen]: { action: Actions, id?: string };
  [Paths.AgencyInfoScreen]: { id: string };//get by id
  [Paths.CreateAgencyInfoScreen]: { action: Actions, id?: string, parentId?: string };//edit create
  [Paths.BankTransferRequestCreateScreen]: { action: Actions, id?: string };

  // Phiếu bàn giao vé trúng nhập kho lưu trữ
  [Paths.TicketTransferStorageOrderScreen]: undefined;
  [Paths.DetailTicketTransferStorageOrderScreen]: { id: string };
  [Paths.CreateTicketTransferStorageOrderScreen]: { action: Actions, id?: string };
  [Paths.TicketTransferExpertiseOrderScreen]: undefined;
  [Paths.TicketTransferExpertiseOrderDetailScreen]: { id: string };
  [Paths.TicketTransferExpertiseOrderCreateScreen]: { action: Actions, id?: string };
  //BANG LIET KE
  [Paths.TicketRewardWordOrderScreen]: undefined;
  [Paths.DetailTicketRewardWordOrderScreen]: { id: string };
  [Paths.CreateTicketRewardWordOrderScreen]: { action: Actions, id?: string };


  // VE E
  [Paths.ReturnTicketCountingScreenAccounting]: undefined;
  [Paths.TicketReturnCounting2stOrderScreen]: undefined;
  [Paths.CreateTicketReturnCounting2stOrderScreen]: { action: Actions, id?: string };
  [Paths.DetailTicketReturnCounting2stOrderScreen]: { id: string };

  [Paths.ReturnCountingTicketResultScreen]: undefined //Phiếu tổng hợp kiểm đếm lần 2 vé không tiêu thụ hết (vé ế)
  [Paths.DetailReturnCountingTicketResultScreen]: { id: string };
  [Paths.CreateReturnCountingTicketResultScreen]: { id?: string, action: Actions };


  [Paths.ReturnTicketCountingScreen]: {codeNumber?: string, tabIndex?:number}; //Màn hình kiểm đếm vé trả lại

  //Báo cáo kết quả kiểm đếm vé xổ số truyền thống không tiêu thụ hết
  [Paths.TicketNonConsumedResultReport]: undefined;

  [Paths.TicketReturnCounting1stOrder]: undefined;
  [Paths.DetailTicketReturnCounting1stOrder]: { id: string };
  [Paths.CreateTicketReturnCounting1stOrder]: { action: Actions, id?: string };
  // Kế hoạch in vé xổ số truyền thống
  [Paths.TicketPrintingPlanScreen]: undefined;
  [Paths.DetailTicketPrintingPlanScreen]: { id: string };
  [Paths.CreateTicketPrintingPlanScreen]: { action: Actions, id?: string };
  //Phiếu đề nghị trả thưởng vé trúng có yếu tố bất thường
  [Paths.CreatePaymentProposalTicketUnusualScreen]: { action: Actions, id?: string };
  [Paths.PaymentProposalTicketUnusualScreen]: undefined;
  [Paths.PaymentProposalTicketUnusualDetailScreen]: { id: string };


  // Phiếu giao nhận
  [Paths.TicketPrintingStockOut]: undefined;
  [Paths.DetailTicketPrintingStockOut]: { id: string };
  [Paths.CreateTicketPrintingStockOut]: { action: Actions, id?: string };
  // Phiếu giao nhận đại lý
  [Paths.AgencyTicketPrintingStockOut]: undefined;
  [Paths.DetailAgencyTicketPrintingStockOut]: { id: string };
  // Kế hoạch phân phối vé xổ số truyền thống
  [Paths.TicketDistributionPlanScreen]: undefined;
  [Paths.DetailTicketDistributionPlanScreen]: { id: string };
  [Paths.CreateTicketDistributionPlanScreen]: { action: Actions, id?: string };
  // Phiếu nhập kho vé
  [Paths.TicketPrintingStockInScreen]: undefined;
  [Paths.DetailTicketPrintingStockInScreen]: { id: string };
  [Paths.CreateTicketPrintingStockInScreen]: { action: Actions, id?: string };
  //Báo cáo so cùi
  [Paths.TicketStubCompareReportScreen]: undefined;
  [Paths.TicketStubCompareReportCreatedByUserScreen]: undefined;
  //Bảng kê vé không đủ điều kiện lĩnh thưởng
  [Paths.TicketsNotEligiblePrizeOrderScreen]: undefined;
  [Paths.TicketsNotEligiblePrizeOrderDetailScreen]: { id: string };
  [Paths.TicketsNotEligiblePrizeOrderCreateScreen]: { action: Actions, id?: string };


  // Báo cáo Bảng kê chi tiết vé trả lại (đại lý)
  [Paths.TicketReturnCountingCurrentAgencyReportScreen]: undefined

  // Phiếu bàn giao vé trả lại nhập kho lưu trữ
  [Paths.CreateTicketReturnDeliveryScreen]: { action: Actions, id?: string };
  [Paths.TicketReturnDeliveryScreen]: undefined;
  [Paths.TicketReturnDeliveryDetailScreen]: { id: string };
  // Báo cáo kết quả kiểm đếm vé xổ số truyền thống không tiêu thụ hết (đại lý)
  [Paths.TicketNonConsumedResultByTicketPeriodReportScreen]: undefined;

  [Paths.TicketRewardCountingDetailScreen]: { id: string };
  [Paths.EditTicketRewardCountingDetailScreen]: { id: string };
  [Paths.TicketRewardCountingScreen]: undefined;

  // Báo cáo kiểm đếm theo người thực hiện
  [Paths.TicketCountingScreenReportScreen]: undefined
  //Báo cáo nhanh vé trả lại thu hồi tại các khu vực
  [Paths.TicketReturnAtZoneReportScreen]: undefined;
  // Báo cáo kế hoạch phân phối vé xổ số truyền thống
  [Paths.TicketDistributionPlanReportScreen]: undefined;
  // Kiểm tra kết quả
  [Paths.TicketChecking]: { id: string };

  //Báo cáo tổng hợp kết quả tiêu thụ vé
  [Paths.TicketConsumptionResultSummaryReportScreen]: { id: string };

  //Báo cáo chi tiết trả thưởng
  [Paths.TicketRewardDetailReportScreen]: { id: string };
  //
  [Paths.RewardAuthorizationReport]: undefined;
  //Báo cáo Bảng kê chi tiết vé trả lại
  [Paths.TicketReturnCountingByAgencyReportScreen]: undefined;
  //Báo cáo chi tiết Kiểm đếm vé trả lại
  [Paths.DetailedReportTallyingReturnedTickets]: undefined;
  //Báo cáo tiêu thụ kỳ vé
  [Paths.TicketPeriodReport]: undefined;

  // Phiếu tổng hợp vé trúng đã kiểm đếm
  [Paths.AggregateCountedTicketOrderScreen]: undefined;
  [Paths.DetailAggregateCountedTicketOrderScreen]: { id: string };
  //Báo cáo tiêu thụ kỳ vé
  [Paths.TicketPeriodReport]: undefined;
  //Báo cáo tổng hợp trả thưởng
  [Paths.TotalRewardReport]: undefined;
  //Báo cáo vé trúng thưởng bàn giao thẩm định
  [Paths.TicketRewardTransferAppriseReport]: undefined;
  //Báo cáo tổng hợp vé trúng thưởng nhập kho
  [Paths.TotalTicketStockInReport]: undefined;
  //File view
  [Paths.FileView]: { url: string, title: string };
  //Danh mục loại tiền
  [Paths.MoneyType]: undefined;
  //Bảng kê nộp tiền
  [Paths.CashDepositOrder]: undefined;
  [Paths.DetailCashDepositOrder]: { id: string };
  [Paths.CreateCashDepositOrder]: { action: Actions, id?: string, type?: string, cashTransferFundOrderId?: string };
  //Bảng kê nộp tiền Lô tô
  [Paths.CashDepositOrderLoto]: undefined;
  [Paths.DetailCashDepositOrderLoto]: { id: string };
  [Paths.CreateCashDepositOrderLoto]: { action: Actions, id?: string, type?: string, cashDepositOrderId?: string };
  //Biên bản tổng hợp bàn giao tiền mặt vào quỹ
  [Paths.CashTransferFundOrder]: undefined;
  [Paths.DetailCashTransferFundOrder]: { id: string };
  [Paths.CreateCashTransferFundOrder]: { action: Actions, id?: string };
  //Biên bản tổng hợp bàn giao tiền mặt vào quỹ
  [Paths.CashCountingOrder]: undefined;
  [Paths.DetailCashCountingOrder]: { id: string };
  [Paths.CreateCashCountingOrder]: { action: Actions, id?: string };
  [Paths.DetailCashCountingOrderAgency]: { id: string };
  //Báo cáo tổng hợp chênh lệch tiền mặt thực kiểm so bảng kê
  [Paths.CashDifferenceSummaryReport]: undefined;
  //Báo cáo xác nhận kiểm đếm tiền mặt
  [Paths.CashCountConfirmationReport]: undefined;
  //Bảng kê nộp tiền - Nội bộ
  [Paths.SummaryCashDepositOrderInternal]: undefined;
  [Paths.DetailSummaryCashDepositOrderInternal]: { id: string };
  [Paths.CreateSummaryCashDepositOrderInternal]: { action: Actions, id?: string };
  [Paths.CreateSummaryCashDepositOrderInternalDetail]: { action: Actions, id?: string, summaryCashDepositOrderInternalId: string };

  [Paths.CashDepositOrderInternalScreen]: undefined;
  [Paths.DetailCashDepositOrderInternalScreen]: { id: string };
  [Paths.CreateCashDepositOrderInternalScreen]: { action: Actions, id?: string };
  //Bảng kê Chi tiền - Nội bộ
  [Paths.SummaryCashPaymentOrderInternal]: undefined;
  [Paths.DetailSummaryCashPaymentOrderInternal]: { id: string };
  [Paths.CreateSummaryCashPaymentOrderInternal]: { action: Actions, id?: string };
  [Paths.CreateSummaryCashPaymentOrderInternalDetail]: { action: Actions, id?: string, summaryCashPaymentOrderInternalId: string };

  [Paths.CashPaymentOrderInternalScreen]: undefined;
  [Paths.DetailCashPaymentOrderInternalScreen]: { id: string };
  [Paths.CreateCashPaymentOrderInternalScreen]: { action: Actions, id?: string };
  //Biên bản tổng hợp bàn giao tiền mặt vào quỹ
  [Paths.CashTransferFundOrder]: undefined;
  [Paths.DetailCashTransferFundOrder]: { id: string };
  [Paths.CreateCashTransferFundOrder]: { action: Actions, id?: string };
  //Biên bản tổng hợp bàn giao tiền mặt vào quỹ
  [Paths.CashCountingOrder]: undefined;
  [Paths.DetailCashCountingOrder]: { id: string };
  [Paths.CreateCashCountingOrder]: { action: Actions, id?: string };
  [Paths.DetailCashCountingOrderAgency]: { id: string };
  [Paths.CreateCashTransferFundOrder]: { action: Actions, id?: string };
  //Phiếu tổng hợp bảng kê tiền mặt
  [Paths.CashSummaryOrder]: undefined;
  [Paths.DetailCashSummaryOrder]: { id: string };
  [Paths.CreateCashSummaryOrder]: { action: Actions, id?: string };
  [Paths.ConsumedReportAgency]: undefined;
  [Paths.TicketDistributionPlanReportAgency]: undefined;
  [Paths.AgencyTicketReturnAtZoneReport]: undefined;
  [Paths.TotalRewardReportAgency]: undefined;
  [Paths.TicketReturnAtZoneAfterCountingCurrentAgencyReport]: undefined;
  [Paths.PaymentReductionAdjustmentReportAgency]: undefined;
  //Báo cáo vé trúng thưởng nhập kho
  [Paths.TicketRewardStockInReport]: undefined;
  //Bảng tổng hợp lưu trữ vé trúng thưởng đã thẩm định
  [Paths.TicketRewardInventory]: undefined;
  //Tờ trình tiêu hủy vé xổ số đã hết thời hạn lưu trữ
  [Paths.TicketReturnLiquidatorRequestOrder]: undefined;
  [Paths.DetailTicketReturnLiquidatorRequestOrder]: { id: string };
  [Paths.CreateTicketReturnLiquidatorRequestOrder]: { action: Actions, id?: string };
  //Tờ trình tiêu hủy vé xổ số đã hết thời hạn lưu trữ
  [Paths.RequestDestroyTicketOrder]: undefined;
  [Paths.DetailRequestDestroyTicketOrder]: { id: string };
  [Paths.CreateRequestDestroyTicketOrder]: { action: Actions, id?: string };
  //ket qua mo thuong
  [Paths.TicketRewardScreen]: undefined;
  //Thong bao
  [Paths.NotificationScreen]: undefined;
  //Hr
  [Paths.EmployeeProfileScreen]: undefined;
  [Paths.EditEmployeeProfileScreen]: { action: Actions, id?: string };

  //Contract
  [Paths.ContractScreen]: undefined;
  [Paths.DetailContractScreen]: { id: string };
};


export type RootScreenProps<
  S extends keyof RootStackParamList = keyof RootStackParamList,
> = StackScreenProps<RootStackParamList, S>;
export const enum Actions {
  New = 'New',
  Edit = 'Edit',
  View = 'View'
}
