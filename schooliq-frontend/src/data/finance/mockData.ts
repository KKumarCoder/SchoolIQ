import {
  FinanceKPIs,
  FeeStructure,
  StudentFeeAssignment,
  FeeTransaction,
  FeeReceipt,
  PendingDueItem,
  Scholarship,
  RefundRequest,
  FinanceSettingsConfig,
} from "@/types/finance";

export const MOCK_FINANCE_KPIS: FinanceKPIs = {
  totalFeeExpected: 0,
  totalFeeCollected: 0,
  pendingDues: 0,
  overdueAmount: 0,
  collectionThisMonth: 0,
  todayCollection: 0,
  studentsWithPendingFees: 0,
  collectionRatePercentage: 0,
};

export const MOCK_FEE_STRUCTURES: FeeStructure[] = [];
export const MOCK_STUDENT_FEE_ASSIGNMENTS: StudentFeeAssignment[] = [];
export const MOCK_TRANSACTIONS: FeeTransaction[] = [];
export const MOCK_RECEIPTS: FeeReceipt[] = [];
export const MOCK_PENDING_DUES: PendingDueItem[] = [];
export const MOCK_SCHOLARSHIPS: Scholarship[] = [];
export const MOCK_REFUND_REQUESTS: RefundRequest[] = [];
export const MOCK_MONTHLY_COLLECTION_TREND: Array<{
  month: string;
  collected: number;
  expected: number;
}> = [];
export const MOCK_CLASSWISE_COLLECTION_DATA: Array<{
  className: string;
  collected: number;
  pending: number;
}> = [];
export const MOCK_PAYMENT_MODE_DISTRIBUTION: Array<{
  name: string;
  value: number;
  color: string;
}> = [];

export const MOCK_FINANCE_SETTINGS: FinanceSettingsConfig = {
  academicSession: "2026-2027",
  currencySymbol: "₹",
  receiptNumberPrefix: "REC-",
  nextReceiptSequence: 1,
  defaultLateFeeDailyRate: 0,
  defaultGracePeriodDays: 0,
  enabledPaymentModes: ["Cash", "UPI", "Bank Transfer", "Card", "Online Payment", "Cheque"],
  requireApprovalForScholarships: true,
  requirePrincipalApprovalForRefunds: true,
  autoSendPaymentReceiptSMS: false,
  defaulterAlertGraceDays: 7,
};
