export const enum Paths {
  BottomTab = 'BottomTab',
  SignIn = 'SignIn',
  Feedback = 'Feedback',
  SignUp = 'SignUp',
  Home = 'Home',
  Dashboard = 'Dashboard',
  OtpScreen = 'OtpScreen',
  ProfileDetailScreen = 'ProfileDetailScreen',
  DetailPrizeStructure = 'DetailPrizeStructure',
  TabLog = 'TabLog',
  CustomerCreateScreen = 'CustomerCreateScreen',
  TicketRewardOrderScreen = 'TicketRewardOrderScreen',
  CreateTicketRewardOrderScreen = 'CreateTicketRewardOrderScreen',
  DetailTicketRewardOrderScreen = "DetailTicketRewardOrderScreen",
  TicketChecking = "TicketChecking",
  TicketRewardOrderAgencyScreen = 'TicketRewardOrderAgencyScreen',
  CreateTicketRewardOrderAgencyScreen = 'CreateTicketRewardOrderAgencyScreen',
  DetailTicketRewardOrderAgencyScreen = "DetailTicketRewardOrderAgencyScreen",
  TicketReturnOrderAgencyScreen = "TicketReturnOrderAgencyScreen",
  DetailTicketReturnOrderAgencyScreen = "DetailTicketReturnOrderAgencyScreen",
  CreateTicketReturnOrderAgencyScreen = "CreateTicketReturnOrderAgencyScreen",
  TicketReturnOrderCompanyScreen = "TicketReturnOrderCompanyScreen",
  DetailTicketReturnOrderCompanyScreen = "DetailTicketReturnOrderCompanyScreen",
  CreateTicketReturnOrderCompanyScreen = "CreateTicketReturnOrderCompanyScreen",
  TicketRewardOrderDeliverScreen = "TicketRewardOrderDeliverScreen",
  DetailTicketRewardOrderDeliveryScreen = "DetailTicketRewardOrderDeliveryScreen",
  CreateTicketRewardOrderDeliverScreen = "CreateTicketRewardOrderDeliverScreen",
  PaymentOrderScreen = "PaymentOrderScreen",
  DetailPaymentOrderScreen = "DetailPaymentOrderScreen",
  CreatePaymentOrderScreen = "CreatePaymentOrderScreen",
  BankTransferRequestScreen = "BankTransferRequestScreen",
  BankTransferRequestDetailScreen = "BankTransferRequestDetailScreen",
  AgencyInfoScreen = "AgencyInfoScreen",
  CreateAgencyInfoScreen = "CreateAgencyInfo",
  BankTransferRequestCreateScreen = "BankTransferRequestCreateScreen",

  // Phiếu bàn giao vé trúng nhập kho lưu trữ
  TicketTransferStorageOrderScreen = "TicketTransferStorageOrderScreen",
  DetailTicketTransferStorageOrderScreen = "DetailTicketTransferStorageOrderScreen",
  CreateTicketTransferStorageOrderScreen = "CreateTicketTransferStorageOrderScreen",

  TicketTransferExpertiseOrderScreen = "TicketTransferExpertiseScreen",
  TicketTransferExpertiseOrderDetailScreen = "TicketTransferExpertiseDetailScreen",
  TicketTransferExpertiseOrderCreateScreen = "TicketTransferExpertiseCreateScreen",
  TicketRewardWordOrderScreen = "TicketRewardWordOrderScreen",
  DetailTicketRewardWordOrderScreen = "DetailTicketRewardWordOrderScreen",
  CreateTicketRewardWordOrderScreen = "CreateTicketRewardWordOrderScreen",

  // Vé ế
  ReturnTicketCountingScreenAccounting = "ReturnTicketCountingScreenAccounting",
  //Biên bản mã hoá vé trả lại thu hồi
  TicketReturnCounting2stOrderScreen = "TicketReturnCounting2stOrderScreen",
  CreateTicketReturnCounting2stOrderScreen = "CreateTicketReturnCounting2stOrderScreen",
  DetailTicketReturnCounting2stOrderScreen = "DetailTicketReturnCounting2stOrderScreen",
  //Phiếu tổng hợp kiểm đếm lần 2 vé không tiêu thụ hết (vé ế)
  ReturnCountingTicketResultScreen = "ReturnCountingTicketResultScreen",
  DetailReturnCountingTicketResultScreen = "DetailReturnCountingTicketResultScreen",
  CreateReturnCountingTicketResultScreen = "CreateReturnCountingTicketResultScreen",

  ReturnTicketCountingScreen = "ReturnTicketCountingScreen",

  //Báo cáo kết quả kiểm đếm vé xổ số truyền thống không tiêu thụ hết
  TicketNonConsumedResultReport = 'TicketNonConsumedResultReport',

  TicketReturnCounting1stOrder = "TicketReturnCounting1stOrder",
  DetailTicketReturnCounting1stOrder = "DetailTicketReturnCounting1stOrder",
  CreateTicketReturnCounting1stOrder = "CreateTicketReturnCounting1stOrder",
  // Kế hoạch in vé xổ số truyền thống
  TicketPrintingPlanScreen = 'TicketPrintingPlanScreen',
  DetailTicketPrintingPlanScreen = 'DetailTicketPrintingPlanScreen',
  CreateTicketPrintingPlanScreen = 'CreateTicketPrintingPlanScreen',
  // Phiếu giao nhận
  TicketPrintingStockOut = "TicketPrintingStockOut",
  DetailTicketPrintingStockOut = "DetailTicketPrintingStockOut",
  CreateTicketPrintingStockOut = "CreateTicketPrintingStockOut",

  // Phiếu giao nhận đại lý
  AgencyTicketPrintingStockOut = "AgencyTicketPrintingStockOut",
  DetailAgencyTicketPrintingStockOut = "DetailAgencyTicketPrintingStockOut",

  //Báo cáo tổng hợp kiểm đếm vé không tiêu thụ hết
  TicketReturnCounting2ndOrderReportScreen = "TicketReturnCounting2ndOrderReportScreen",
  PaymentProposalTicketUnusualScreen = "PaymentProposalTicketUnusualScreen",
  CreatePaymentProposalTicketUnusualScreen = "CreatePaymentProposalTicketUnusualScreen",
  // Kế hoạch phân phối vé xổ số truyền thống
  CreateTicketDistributionPlanScreen = 'CreateTicketDistributionPlanScreen',
  TicketDistributionPlanScreen = 'TicketDistributionPlanScreen',
  DetailTicketDistributionPlanScreen = 'DetailTicketDistributionPlanScreen',
  // Phiếu nhập kho vé
  TicketPrintingStockInScreen = 'TicketPrintingStockInScreen',
  CreateTicketPrintingStockInScreen = "CreateTicketPrintingStockInScreen",

  // Báo cáo so cùi
  TicketStubCompareReportScreen = "TicketStubCompareReportScreen",
  TicketStubCompareReportCreatedByUserScreen = "TicketStubCompareReportCreatedByUserScreen",
  //Bảng kê vé không đủ điều kiện lĩnh thưởng
  TicketsNotEligiblePrizeOrderScreen = "TicketsNotEligiblePrizeOrderScreen",
  TicketsNotEligiblePrizeOrderDetailScreen = "TicketsNotEligiblePrizeOrderDetailScreen",
  TicketsNotEligiblePrizeOrderCreateScreen = "TicketsNotEligiblePrizeOrderCreateScreen",

  // Báo cáo Bảng kê chi tiết vé trả lại (đại lý)
  TicketReturnCountingCurrentAgencyReportScreen = "TicketReturnCountingCurrentAgencyReportScreen",

  // Phiếu bàn giao vé trả lại nhập kho lưu trữ
  CreateTicketReturnDeliveryScreen = "CreateTicketReturnDeliveryScreen",
  TicketReturnDeliveryScreen = "TicketReturnDeliveryScreen",
  TicketReturnDeliveryDetailScreen = "TicketReturnDeliveryDetailScreen",

  // Báo cáo kết quả kiểm đếm vé xổ số truyền thống không tiêu thụ hết (đại lý)
  TicketNonConsumedResultByTicketPeriodReportScreen = "TicketNonConsumedResultByTicketPeriodReportScreen",

  TicketRewardCountingScreen = "TicketRewardCountingScreen",
  TicketRewardCountingDetailScreen = "TicketRewardCountingDetailScreen",
  EditTicketRewardCountingDetailScreen = "EditTicketRewardCountingDetailScreen",

  // Báo cáo kiểm đếm theo người thực hiện
  TicketCountingScreenReportScreen = "TicketCountingScreenReportScreen",
  //Báo cáo nhanh vé trả lại thu hồi tại các khu vực
  TicketReturnAtZoneReportScreen = "TicketReturnAtZoneReportScreen",
  // Báo cáo kế hoạch phân phối vé xổ số truyền thống
  TicketDistributionPlanReportScreen = 'TicketDistributionPlanReportScreen',
  // Báo cáo số liệu vé trả lại theo khu vực
  TicketReturnByZoneReportScreen = "TicketReturnByZoneReportScreen",
  // Báo cáo theo dõi vé trả lại các khu vực theo kỳ vé
  TicketReturnAtZoneByTicketPeriodReportScreen = "TicketReturnAtZoneByTicketPeriodReportScreen",
  //Báo cáo tổng hợp kết quả tiêu thụ vé
  TicketConsumptionResultSummaryReportScreen = "TicketConsumptionResultSummaryReportScreen",

  //Báo cáo chi tiết trả thưởng
  TicketRewardDetailReportScreen = "TicketRewardDetailReportScreen",
  RewardAuthorizationReport = "RewardAuthorizationReport",
  //Báo cáo Bảng kê chi tiết vé trả lại
  TicketReturnCountingByAgencyReportScreen = "TicketReturnCountingByAgencyReportScreen",
  //Báo cáo chi tiết Kiểm đếm vé trả lại
  DetailedReportTallyingReturnedTickets = "DetailedReportTallyingReturnedTickets",
  //Báo cáo nhanh kỳ vé
  TicketPeriodReport = "TicketPeriodReport",
  DetailTicketPrintingStockInScreen = 'DetailTicketPrintingStockInScreen',
  PaymentProposalTicketUnusualDetailScreen = "PaymentProposalTicketUnusualDetailScreen",

  // Phiếu tổng hợp vé trúng đã kiểm đếm
  AggregateCountedTicketOrderScreen = "AggregateCountedTicketOrderScreen",
  DetailAggregateCountedTicketOrderScreen = "DetailAggregateCountedTicketOrderScreen",
  //Báo cáo tiêu thụ kỳ vé
  TicketPeriodConsumedReport = "TicketPeriodConsumedReport",
  //Báo cáo tổng hợp trả thưởng
  TotalRewardReport = "TotalRewardReport",
  //Báo cáo vé trúng thưởng bàn giao thẩm định
  TicketRewardTransferAppriseReport = "TicketRewardTransferAppriseReport",
  //Báo cáo tổng hợp vé trúng thưởng nhập kho
  TotalTicketStockInReport = "TotalTicketStockInReport",
  //View File
  FileView = "FileView",
  //Danh mục loại tiền
  MoneyType = "MoneyType",
  //Bảng kê nộp tiền
  CashDepositOrder = "CashDepositOrder",
  DetailCashDepositOrder = "DetailCashDepositOrder",
  CreateCashDepositOrder = "CreateCashDepositOrder",
  //Bảng kê nộp tiền Lô tô
  CashDepositOrderLoto = "CashDepositOrderLoto",
  DetailCashDepositOrderLoto = "DetailCashDepositOrderLoto",
  CreateCashDepositOrderLoto = "CreateCashDepositOrderLoto",
  //Biên bản tổng hợp bàn giao tiền mặt vào quỹ
  CashTransferFundOrder = "CashTransferFundOrder",
  DetailCashTransferFundOrder = "DetailCashTransferFundOrder",
  CreateCashTransferFundOrder = "CreateCashTransferFundOrder",
  //Biên bản kiểm đếm tiền mặt
  CashCountingOrder = "CashCountingOrder",
  DetailCashCountingOrder = "DetailCashCountingOrder",
  DetailCashCountingOrderAgency = "DetailCashCountingOrderAgency",
  CreateCashCountingOrder = "CreateCashCountingOrder",
  //Báo cáo tổng hợp chênh lệch tiền mặt thực kiểm so bảng kê
  CashDifferenceSummaryReport = "CashDifferenceSummaryReport",
  CashCountConfirmationReport = "CashCountConfirmationReport",
  //Bảng kê nộp tiền - Nội bộ
  SummaryCashDepositOrderInternal = "SummaryCashDepositOrderInternal",
  DetailSummaryCashDepositOrderInternal = "DetailSummaryCashDepositOrderInternal",
  CreateSummaryCashDepositOrderInternal = "CreateSummaryCashDepositOrderInternal",
  CreateSummaryCashDepositOrderInternalDetail = "CreateCashDepositOrderInternalDetail",

  CashDepositOrderInternalScreen = "CashDepositOrderInternalScreen",
  DetailCashDepositOrderInternalScreen = "DetailCashDepositOrderInternalScreen",
  CreateCashDepositOrderInternalScreen = "CreateCashDepositOrderInternalScreen",
  //Bảng kê chi tiền - Nội bộ
  SummaryCashPaymentOrderInternal = "SummaryCashPaymentOrderInternal",
  DetailSummaryCashPaymentOrderInternal = "DetailSummaryCashPaymentOrderInternal",
  CreateSummaryCashPaymentOrderInternal = "CreateSummaryCashPaymentOrderInternal",
  CreateSummaryCashPaymentOrderInternalDetail = "CreateSummaryCashPaymentOrderInternalDetail",

  CashPaymentOrderInternalScreen = "CashPaymentOrderInternalScreen",
  DetailCashPaymentOrderInternalScreen = "DetailCashPaymentOrderInternalScreen",
  CreateCashPaymentOrderInternalScreen = "CreateCashPaymentOrderInternalScreen",
  //Bảng kê chi tiền - Nội bộ
  CashPaymentOrderInternal = "CashPaymentOrderInternal",
  //Phiếu tổng hợp bảng kê tiền mặt
  CashSummaryOrder = "CashSummaryOrder",
  DetailCashSummaryOrder = "DetailCashSummaryOrder",
  CreateCashSummaryOrder = "CreateCashSummaryOrder",
  //Báo cáo tiêu thụ
  ConsumedReportAgency = "ConsumedReportAgency",
  //Báo cáo phân phối vé xổ số truyền thống
  TicketDistributionPlanReportAgency = "TicketDistributionPlanReportAgency",
  AgencyTicketReturnAtZoneReport = "AgencyTicketReturnAtZoneReport",
  TicketReturnAtZoneAfterCountingCurrentAgencyReport = "TicketReturnAtZoneAfterCountingCurrentAgencyReport",
  TotalRewardReportAgency = "TotalRewardReportAgency",
  PaymentReductionAdjustmentReportAgency = "PaymentReductionAdjustmentReportAgency",
  //Báo cáo vé trúng thưởng nhập kho
  TicketRewardStockInReport = "TicketRewardStockInReport",
  //Bảng tổng hợp lưu trữ vé trúng thưởng đã thẩm định
  TicketRewardInventory = "TicketRewardInventory",
  //Tờ trình tiêu hủy vé xổ số đã hết thời hạn lưu trữ
  TicketReturnLiquidatorRequestOrder = "TicketReturnLiquidatorRequestOrder",
  DetailTicketReturnLiquidatorRequestOrder = "DetailTicketReturnLiquidatorRequestOrder",
  CreateTicketReturnLiquidatorRequestOrder = "CreateTicketReturnLiquidatorRequestOrder",
  //Tờ trình tiêu hủy vé xổ số đã hết thời hạn lưu trữ
  RequestDestroyTicketOrder = "RequestDestroyTicketOrder",
  DetailRequestDestroyTicketOrder = "DetailRequestDestroyTicketOrder",
  CreateRequestDestroyTicketOrder = "CreateRequestDestroyTicketOrder",
  //Ket qua mo thuong
  TicketRewardScreen = "TicketRewardScreen",
  //Thong bao
  NotificationScreen = "NotificationScreen",
  //
  EmployeeProfileScreen = "EmployeeProfileScreen",
  EditEmployeeProfileScreen= "EditEmployeeProfileScreen",
  ContractScreen = "ContractScreen",
  DetailContractScreen = "DetailContractScreen",
}
