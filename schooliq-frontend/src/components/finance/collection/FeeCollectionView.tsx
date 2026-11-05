"use client";

import React, { useState, useMemo } from "react";
import {
  Coins,
  Search,
  Printer,
  User,
  CheckCircle2,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { FinanceNav } from "@/components/finance/FinanceNav";
import { MOCK_STUDENT_FEE_ASSIGNMENTS } from "@/data/finance/mockData";
import { PaymentMode, StudentFeeAssignment } from "@/types/finance";

const PAYMENT_MODES: { mode: PaymentMode; desc: string }[] = [
  { mode: "Cash", desc: "Physical Currency at Counter" },
  { mode: "UPI", desc: "GooglePay, PhonePe, BHIM QR" },
  { mode: "Card", desc: "POS Terminal Swipe (Debit/Credit)" },
  { mode: "Bank Transfer", desc: "NEFT / RTGS / IMPS Direct" },
  { mode: "Online Payment", desc: "Parent Portal Gateway" },
  { mode: "Cheque", desc: "Bank Draft / Cheque Clearance" },
];

export const FeeCollectionView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("ADM-2026-0114"); // Pre-select Kabir Mehta (Overdue)
  const [selectedStudent, setSelectedStudent] = useState<StudentFeeAssignment>(
    MOCK_STUDENT_FEE_ASSIGNMENTS[2] // Kabir Mehta
  );

  // Selected installments to pay
  const [selectedInstallments, setSelectedInstallments] = useState<number[]>([3]); // Q3
  const [customAmount, setCustomAmount] = useState<number | "">("");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("UPI");
  const [paymentRef, setPaymentRef] = useState("UPI-HDFC-9928172");
  const [cashierNotes, setCashierNotes] = useState("");

  // Receipt Modal
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [generatedReceiptNo, setGeneratedReceiptNo] = useState("REC-2026-1121");

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  // Student search results
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return MOCK_STUDENT_FEE_ASSIGNMENTS.filter(
      (s) =>
        s.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.admissionNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.rollNumber.includes(searchQuery)
    );
  }, [searchQuery]);

  const handleSelectStudent = (stu: StudentFeeAssignment) => {
    setSelectedStudent(stu);
    // Auto-select first unpaid installment
    const firstUnpaid = stu.installments.find(
      (i) => i.status === "Pending" || i.status === "Overdue"
    );
    setSelectedInstallments(firstUnpaid ? [firstUnpaid.installmentNumber] : []);
    setCustomAmount("");
  };

  const toggleInstallment = (num: number) => {
    if (selectedInstallments.includes(num)) {
      setSelectedInstallments(selectedInstallments.filter((n) => n !== num));
    } else {
      setSelectedInstallments([...selectedInstallments, num]);
    }
  };

  // Computed dues for selected installments
  const computedDues = useMemo(() => {
    if (!selectedStudent) return { subtotal: 0, lateFee: 0, total: 0 };
    const items = selectedStudent.installments.filter((i) =>
      selectedInstallments.includes(i.installmentNumber)
    );
    const subtotal = items.reduce((sum, i) => sum + (i.amount - i.paidAmount), 0);
    const lateFee = items.reduce((sum, i) => sum + i.lateFee, 0);
    return { subtotal, lateFee, total: subtotal + lateFee };
  }, [selectedStudent, selectedInstallments]);

  const finalPayAmount =
    customAmount !== "" ? Number(customAmount) : computedDues.total;

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (finalPayAmount <= 0) return;
    setGeneratedReceiptNo(`REC-2026-${Math.floor(1120 + Math.random() * 800)}`);
    setShowReceiptModal(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fee Collection Counter"
        subtitle="Real-time multi-instrument fee counter, student ledger search, partial installment clearance, and instant receipt issuing."
        breadcrumbs={[
          { label: "Finance", href: "/finance" },
          { label: "Fee Collection" },
        ]}
      />

      <FinanceNav />

      {/* Student Lookup Search Header */}
      <Card className="border border-slate-200/80 bg-white shadow-xs">
        <CardContent className="p-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5 text-blue-600" />
              Quick Student Search (Admission No / Name / Roll No)
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Type 'Kabir', 'ADM-2026-0042', or roll number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>

            {/* Live Search Quick Results Drops */}
            {searchResults.length > 0 && searchQuery !== selectedStudent?.admissionNo && (
              <div className="mt-2 border border-slate-200 rounded-lg p-1.5 bg-slate-50 flex flex-wrap gap-2 text-xs">
                {searchResults.map((stu) => (
                  <button
                    key={stu.id}
                    type="button"
                    onClick={() => handleSelectStudent(stu)}
                    className="px-2.5 py-1 rounded bg-white border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 text-slate-800 flex items-center gap-1.5 font-medium transition-colors"
                  >
                    <User className="w-3.5 h-3.5 text-blue-600" />
                    <span>{stu.studentName}</span>
                    <span className="text-[10px] font-mono text-slate-400">
                      ({stu.admissionNo} • {stu.className}-{stu.sectionName})
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Main Two-Column Layout */}
      {selectedStudent && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Student Profile & Installment Selector (2 Cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Student Card Banner */}
            <Card className="border border-slate-200/80 bg-white shadow-xs p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg font-mono">
                    {selectedStudent.studentName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900">
                      {selectedStudent.studentName}
                    </h3>
                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3 mt-0.5">
                      <span className="font-mono font-semibold text-slate-700">
                        {selectedStudent.admissionNo}
                      </span>
                      <span>•</span>
                      <span>
                        {selectedStudent.className}-{selectedStudent.sectionName} (Roll #{selectedStudent.rollNumber})
                      </span>
                      <span>•</span>
                      <span>Parent: {selectedStudent.parentName}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right sm:border-l sm:border-slate-200 sm:pl-4">
                  <div className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold">
                    Total Balance Due
                  </div>
                  <div className="text-2xl font-extrabold text-rose-700 font-mono mt-0.5">
                    {formatINR(selectedStudent.balanceDue)}
                  </div>
                </div>
              </div>
            </Card>

            {/* Installments Checklist */}
            <Card className="border border-slate-200/80 bg-white shadow-xs">
              <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-bold text-slate-900">
                    Select Installments for Deposit
                  </CardTitle>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Click checkboxes to select single or multiple quarters to settle
                  </p>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  Plan: {selectedStudent.feeStructureName}
                </span>
              </CardHeader>

              <CardContent className="p-4 space-y-2.5">
                {selectedStudent.installments.map((inst) => {
                  const isSelected = selectedInstallments.includes(
                    inst.installmentNumber
                  );
                  const isPaid = inst.status === "Paid";
                  const isOverdue = inst.status === "Overdue";

                  return (
                    <div
                      key={inst.installmentNumber}
                      onClick={() => !isPaid && toggleInstallment(inst.installmentNumber)}
                      className={`p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 text-xs ${
                        isPaid
                          ? "bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed"
                          : isSelected
                          ? "bg-blue-50/70 border-blue-500 shadow-2xs ring-1 ring-blue-500 cursor-pointer"
                          : "bg-white border-slate-200 hover:border-slate-300 cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          disabled={isPaid}
                          checked={isSelected || isPaid}
                          onChange={() => {}}
                          className="h-4 w-4 rounded text-blue-600 focus:ring-blue-500"
                        />
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-2">
                            <span>{inst.title}</span>
                            {isOverdue && (
                              <span className="text-[10px] font-bold text-rose-700 bg-rose-100 px-1.5 py-0.2 rounded">
                                Overdue
                              </span>
                            )}
                            {isPaid && (
                              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                                Paid (Receipt #{inst.receiptNo})
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            Due Date: <span className="font-mono">{inst.dueDate}</span>
                            {inst.lateFee > 0 && (
                              <span className="text-rose-600 font-semibold ml-2">
                                (+{formatINR(inst.lateFee)} late fine applied)
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-bold text-sm text-slate-900 font-mono">
                          {formatINR(inst.amount + inst.lateFee)}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {isPaid ? "Settled" : "Payable Amount"}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Payment Counter & Checkout Panel (1 Col) */}
          <div className="space-y-4">
            <Card className="border border-slate-200/80 bg-white shadow-xs">
              <CardHeader className="p-4 border-b border-slate-100 bg-slate-50/60">
                <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Coins className="w-4 h-4 text-emerald-600" />
                  Collection Checkout
                </CardTitle>
              </CardHeader>

              <form onSubmit={handleProcessPayment} className="p-4 space-y-4 text-xs">
                {/* Computed Breakdown */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex justify-between text-slate-600">
                    <span>Base Fee Installment:</span>
                    <span className="font-mono font-semibold text-slate-800">
                      {formatINR(computedDues.subtotal)}
                    </span>
                  </div>
                  {computedDues.lateFee > 0 && (
                    <div className="flex justify-between text-rose-600">
                      <span>Late Payment Fine:</span>
                      <span className="font-mono font-bold">
                        +{formatINR(computedDues.lateFee)}
                      </span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-900 text-sm">
                    <span>Total Amount Payable:</span>
                    <span className="font-mono text-emerald-700">
                      {formatINR(computedDues.total)}
                    </span>
                  </div>
                </div>

                {/* Partial Payment Option */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Custom / Partial Payment Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder={`Leave blank to pay full ${formatINR(computedDues.total)}`}
                    value={customAmount}
                    onChange={(e) =>
                      setCustomAmount(e.target.value ? Number(e.target.value) : "")
                    }
                    className="w-full h-8 px-2.5 border border-slate-300 rounded text-slate-800 font-mono font-bold text-xs"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Enter custom value if accepting partial fee installment.
                  </p>
                </div>

                {/* Payment Mode Selector */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Select Payment Mode *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {PAYMENT_MODES.map((item) => (
                      <button
                        key={item.mode}
                        type="button"
                        onClick={() => setPaymentMode(item.mode)}
                        className={`p-2 rounded-lg border text-left transition-all ${
                          paymentMode === item.mode
                            ? "border-blue-600 bg-blue-50/70 text-blue-700 font-bold shadow-2xs"
                            : "border-slate-200 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <div className="text-xs">{item.mode}</div>
                        <div className="text-[9px] text-slate-400 truncate">
                          {item.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Payment Reference ID / Cheque Number */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {paymentMode === "Cheque"
                      ? "Cheque / Demand Draft Number *"
                      : paymentMode === "UPI"
                      ? "UPI Transaction ID / Ref *"
                      : "Reference / Transaction Note"}
                  </label>
                  <input
                    type="text"
                    required={paymentMode === "Cheque" || paymentMode === "UPI"}
                    value={paymentRef}
                    onChange={(e) => setPaymentRef(e.target.value)}
                    placeholder="e.g. UPI-998231 / Cheque 00412"
                    className="w-full h-8 px-2.5 border border-slate-300 rounded text-slate-800 font-mono text-xs"
                  />
                </div>

                {/* Cashier Remarks */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Cashier Remarks
                  </label>
                  <input
                    type="text"
                    value={cashierNotes}
                    onChange={(e) => setCashierNotes(e.target.value)}
                    placeholder="Optional cashier notes for receipt audit..."
                    className="w-full h-8 px-2.5 border border-slate-300 rounded text-slate-800 text-xs"
                  />
                </div>

                {/* Big Collect Button */}
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={finalPayAmount <= 0}
                  className="w-full justify-center"
                  leftIcon={<CheckCircle2 className="w-4 h-4" />}
                >
                  Confirm & Issue Receipt ({formatINR(finalPayAmount)})
                </Button>
              </form>
            </Card>
          </div>
        </div>
      )}

      {/* Instant Printable Receipt Modal */}
      <Modal
        isOpen={showReceiptModal}
        onClose={() => setShowReceiptModal(false)}
        title="Payment Successful — Official Fee Receipt"
        size="md"
      >
        <div className="space-y-4 text-xs">
          {/* Printable Receipt Paper Card */}
          <div className="p-5 border border-slate-300 rounded-xl bg-slate-50/50 space-y-4 text-slate-800">
            {/* Header */}
            <div className="text-center border-b border-slate-200 pb-3">
              <div className="font-extrabold text-sm uppercase tracking-wide text-slate-900">
                DELHI PUBLIC ACADEMY
              </div>
              <div className="text-[11px] text-slate-500">
                ANVAYROBO Affiliated Campus • Fee Collection Receipt
              </div>
              <div className="text-xs font-mono font-bold text-blue-700 mt-1">
                Receipt No: {generatedReceiptNo}
              </div>
            </div>

            {/* Student & Date Info */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-500 block">Student Name:</span>
                <span className="font-bold text-slate-900">{selectedStudent.studentName}</span>
              </div>
              <div className="text-right">
                <span className="text-slate-500 block">Admission No:</span>
                <span className="font-mono font-bold text-slate-900">
                  {selectedStudent.admissionNo}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Class & Section:</span>
                <span className="font-semibold text-slate-800">
                  {selectedStudent.className}-{selectedStudent.sectionName}
                </span>
              </div>
              <div className="text-right">
                <span className="text-slate-500 block">Date & Time:</span>
                <span className="font-mono text-slate-700">05 Nov 2026, 10:45 AM</span>
              </div>
            </div>

            {/* Settle Details */}
            <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-semibold text-[11px]">
                  <tr>
                    <th className="p-2">Description</th>
                    <th className="p-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="p-2 font-medium">Q3 Tuition & Standard Charges</td>
                    <td className="p-2 text-right font-mono font-bold">
                      {formatINR(finalPayAmount)}
                    </td>
                  </tr>
                </tbody>
                <tfoot className="bg-slate-50 border-t border-slate-200 font-bold">
                  <tr>
                    <td className="p-2">Amount Paid ({paymentMode}):</td>
                    <td className="p-2 text-right font-mono text-emerald-700">
                      {formatINR(finalPayAmount)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="flex justify-between items-center text-[11px] text-slate-500 pt-1">
              <span>Transaction Ref: {paymentRef}</span>
              <span>Cashier: Counter 01 (S. K. Gupta)</span>
            </div>
          </div>

          <div className="flex justify-between items-center pt-2 border-t border-slate-100">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                alert("Printing official receipt on connected POS thermal / laser printer...");
              }}
              leftIcon={<Printer className="w-4 h-4" />}
            >
              Print Receipt
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowReceiptModal(false)}
            >
              Done & Next Student
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
