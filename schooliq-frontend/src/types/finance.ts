export type PaymentMode =
  | "Cash"
  | "UPI"
  | "Bank Transfer"
  | "Card"
  | "Online Payment"
  | "Cheque";

export type PaymentStatus = "Successful" | "Pending" | "Failed" | "Refunded";

export type FeeFrequency = "One-time" | "Monthly" | "Quarterly" | "Half-Yearly" | "Annually";

export type FeeCategory =
  | "Tuition Fee"
  | "Admission Fee"
  | "Registration Fee"
  | "Examination Fee"
  | "Transport Fee"
  | "Library Fee"
  | "Laboratory Fee"
  | "Activity Fee"
  | "Other Charges";

export type RefundStatus = "Pending" | "Approved" | "Rejected" | "Processed";

export type ScholarshipStatus = "Active" | "Expired" | "Under Review" | "Revoked";

export interface FeeHeadItem {
  id: string;
  name: string;
  category: FeeCategory;
  amount: number;
  isMandatory: boolean;
  frequency: FeeFrequency;
}

export interface FeeStructure {
  id: string;
  name: string;
  code: string;
  session: string;
  classId: string;
  className: string;
  totalAnnualAmount: number;
  heads: FeeHeadItem[];
  installmentsCount: number;
  lateFeeDailyRate: number;
  gracePeriodDays: number;
  status: "Active" | "Draft" | "Archived";
  assignedStudentsCount: number;
}

export interface StudentFeeAssignment {
  id: string;
  studentId: string;
  admissionNo: string;
  studentName: string;
  rollNumber: string;
  className: string;
  sectionName: string;
  parentName: string;
  parentContact: string;
  feeStructureId: string;
  feeStructureName: string;
  totalPayable: number;
  scholarshipDiscount: number;
  netPayable: number;
  totalPaid: number;
  balanceDue: number;
  status: "Paid" | "Partial" | "Unpaid" | "Overdue";
  installments: FeeInstallmentSchedule[];
}

export interface FeeInstallmentSchedule {
  installmentNumber: number;
  title: string; // e.g. "Term 1 (April - June)"
  dueDate: string; // YYYY-MM-DD
  amount: number;
  paidAmount: number;
  lateFee: number;
  status: "Paid" | "Partial" | "Pending" | "Overdue";
  receiptNo?: string;
  paidDate?: string;
}

export interface FeeTransaction {
  id: string;
  receiptNumber: string;
  transactionRef: string;
  studentId: string;
  studentName: string;
  admissionNo: string;
  className: string;
  sectionName: string;
  amountPaid: number;
  paymentMode: PaymentMode;
  paymentDate: string; // YYYY-MM-DD
  paymentTime: string; // HH:mm AM/PM
  collectedBy: string; // Cashier / Admin name
  status: PaymentStatus;
  chequeNumber?: string;
  bankName?: string;
  upiRef?: string;
  notes?: string;
  breakdown: { headName: string; amount: number }[];
}

export interface FeeReceipt {
  receiptNumber: string;
  transactionId: string;
  date: string;
  time: string;
  studentId: string;
  studentName: string;
  admissionNo: string;
  rollNumber: string;
  className: string;
  sectionName: string;
  fatherName: string;
  contactNumber: string;
  academicSession: string;
  feePeriod: string;
  paymentMode: PaymentMode;
  transactionRef: string;
  paidAmount: number;
  previousBalance: number;
  currentBalance: number;
  breakdown: {
    headName: string;
    amount: number;
  }[];
  fineAmount: number;
  discountAmount: number;
  cashierName: string;
}

export interface PendingDueItem {
  id: string;
  studentId: string;
  studentName: string;
  admissionNo: string;
  rollNumber: string;
  className: string;
  sectionName: string;
  parentName: string;
  parentPhone: string;
  installmentTitle: string;
  dueDate: string;
  daysOverdue: number;
  originalAmount: number;
  lateFeeApplied: number;
  totalDue: number;
  defaulterSeverity: "High" | "Medium" | "Low";
  lastReminderSentDate?: string;
}

export interface Scholarship {
  id: string;
  name: string;
  code: string;
  category: "Merit-based" | "Sibling Concession" | "Staff Child" | "Sports / Talent" | "EWS / RTE" | "Special Discretion";
  discountType: "Percentage" | "Fixed Amount";
  discountValue: number; // e.g. 25 (%) or 15000 (INR)
  eligibilityCriteria: string;
  applicableFeeCategories: FeeCategory[];
  totalAwardees: number;
  totalSanctionedAmount: number;
  status: ScholarshipStatus;
  academicSession: string;
}

export interface RefundRequest {
  id: string;
  requestNumber: string;
  studentId: string;
  studentName: string;
  admissionNo: string;
  className: string;
  parentName: string;
  parentContact: string;
  originalReceiptNo: string;
  originalAmountPaid: number;
  requestedRefundAmount: number;
  refundableHead: "Caution Money" | "Security Deposit" | "Tuition Fee Overpayment" | "Admission Cancellation";
  reason: string;
  requestDate: string;
  status: RefundStatus;
  reviewedBy?: string;
  approvalRemarks?: string;
  processedDate?: string;
  payoutMode?: "Bank Transfer (NEFT)" | "Cheque" | "Cash";
}

export interface FinanceKPIs {
  totalFeeExpected: number;
  totalFeeCollected: number;
  pendingDues: number;
  overdueAmount: number;
  collectionThisMonth: number;
  todayCollection: number;
  studentsWithPendingFees: number;
  collectionRatePercentage: number;
}

export interface FinanceSettingsConfig {
  academicSession: string;
  currencySymbol: string;
  receiptNumberPrefix: string;
  nextReceiptSequence: number;
  defaultLateFeeDailyRate: number;
  defaultGracePeriodDays: number;
  enabledPaymentModes: PaymentMode[];
  requireApprovalForScholarships: boolean;
  requirePrincipalApprovalForRefunds: boolean;
  autoSendPaymentReceiptSMS: boolean;
  defaulterAlertGraceDays: number;
}

