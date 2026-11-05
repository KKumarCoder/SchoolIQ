"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  CreditCard,
  QrCode,
  Printer,
  User,
  CheckCircle2,
  DollarSign,
  Bus,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { ErpQuickNav } from "@/components/common/ErpQuickNav";

interface FeeHead {
  id: string;
  name: string;
  amount: number;
  discount: number;
  fine: number;
  selected: boolean;
}

const SAMPLE_STUDENTS = [
  {
    admNo: "ADM-2026-0042",
    numericAdmNo: "25028",
    name: "Aarav Sharma",
    class: "Class 4",
    section: "A",
    rollNo: "04",
    fatherName: "Rajesh Sharma",
    motherName: "Priya Sharma",
    phone: "+91 98111 22334",
    address: "H.No 42, Sector 14, Charkhi Dadri",
    transport: "Route 03 - ₹1,800/mo",
    concession: "General (No Concession)",
    pocketMoney: "₹450",
    feeHeads: [
      { id: "1", name: "Tuition Fee (Q3 Oct-Dec)", amount: 12000, discount: 0, fine: 0, selected: true },
      { id: "2", name: "Annual Development Charges", amount: 4500, discount: 0, fine: 0, selected: true },
      { id: "3", name: "Transport Fee (Oct-Nov)", amount: 3600, discount: 0, fine: 0, selected: true },
      { id: "4", name: "Computer & Robotics Lab Fee", amount: 1500, discount: 0, fine: 0, selected: true },
      { id: "5", name: "Term Examination Fee", amount: 800, discount: 0, fine: 0, selected: true },
    ],
  },
  {
    admNo: "ADM-2026-0079",
    numericAdmNo: "25029",
    name: "Ananya Patel",
    class: "Class 1",
    section: "B",
    rollNo: "12",
    fatherName: "Ketan Patel",
    motherName: "Bhavna Patel",
    phone: "+91 98222 33445",
    address: "B-12, Greenfield Enclave",
    transport: "Self / Private Van",
    concession: "Staff Ward (15%)",
    pocketMoney: "₹0",
    feeHeads: [
      { id: "1", name: "Tuition Fee (Q3 Oct-Dec)", amount: 10500, discount: 1575, fine: 0, selected: true },
      { id: "2", name: "Activity & Sports Fee", amount: 2000, discount: 300, fine: 0, selected: true },
    ],
  },
];

export const FeeCollectionFormView: React.FC = () => {
  const [activeStudent, setActiveStudent] = useState(SAMPLE_STUDENTS[0]);
  const [searchAdmInput, setSearchAdmInput] = useState("");
  const [receiptNo] = useState("500001");
  const [receiptDate, setReceiptDate] = useState(new Date().toISOString().split("T")[0]);
  const [session, setSession] = useState("2026-2027");
  const [depositUpto, setDepositUpto] = useState("Q3 (Oct-Dec 2026)");
  const [feeCategory, setFeeCategory] = useState("Regular Tuition & Term Dues");

  // Payment controls
  const [payMode, setPayMode] = useState<"Cash" | "UPI" | "Card" | "Cheque" | "NetBanking">("UPI");
  const [chequeNo, setChequeNo] = useState("");
  const [bankDetail, setBankDetail] = useState("HDFC Bank");
  const [discountGivenBy, setDiscountGivenBy] = useState("--Select--");
  const [remarks, setRemarks] = useState("Term fee deposited at school cashier counter.");
  const [receivedAmount, setReceivedAmount] = useState<number | null>(null);

  // Fee items state
  const [feeHeads, setFeeHeads] = useState<FeeHead[]>(SAMPLE_STUDENTS[0].feeHeads);

  // Modals
  const [showQrModal, setShowQrModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptGenerated, setReceiptGenerated] = useState<{
    receiptNo: string;
    studentName: string;
    amount: number;
    mode: string;
    date: string;
  } | null>(null);

  // Calculations
  const calculatedTotals = useMemo(() => {
    let total = 0;
    let discount = 0;
    let fine = 0;

    feeHeads.forEach((h) => {
      if (h.selected) {
        total += h.amount;
        discount += h.discount;
        fine += h.fine;
      }
    });

    const payable = total - discount + fine;
    return { total, discount, fine, payable };
  }, [feeHeads]);

  const effectiveReceived = receivedAmount !== null ? receivedAmount : calculatedTotals.payable;
  const balanceRemaining = calculatedTotals.payable - effectiveReceived;

  // Toggle fee item
  const toggleFeeHead = (id: string) => {
    setFeeHeads((prev) =>
      prev.map((h) => (h.id === id ? { ...h, selected: !h.selected } : h))
    );
  };

  // Search student
  const handleSearchStudent = () => {
    const q = searchAdmInput.trim().toLowerCase();
    if (!q) return;

    const found = SAMPLE_STUDENTS.find(
      (s) =>
        s.admNo.toLowerCase().includes(q) ||
        s.numericAdmNo.includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.phone.includes(q)
    );

    if (found) {
      setActiveStudent(found);
      setFeeHeads(found.feeHeads);
      setReceivedAmount(null);
    } else {
      alert("No student found with that Admission No or Name. Try ADM-2026-0042 or Aarav.");
    }
  };

  // Save payment
  const handleSavePayment = () => {
    const receipt = {
      receiptNo: `REC-${receiptNo}`,
      studentName: activeStudent.name,
      amount: effectiveReceived,
      mode: payMode,
      date: receiptDate,
    };
    setReceiptGenerated(receipt);
    setShowReceiptModal(true);
  };

  return (
    <div className="space-y-3 pb-12 font-sans select-none" suppressHydrationWarning>
      {/* 1. TOP QUICK ACTION PILL BAR */}
      <ErpQuickNav activeModule="fee-collection" />

      {/* 2. TOP STRIP: School, Session, Receipt No, Student Search Omnibar */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs" suppressHydrationWarning>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs items-center">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
              School / Campus
            </label>
            <select className="w-full h-8 px-2 rounded-md border border-slate-300 text-slate-800 font-medium focus:outline-hidden">
              <option>Shree Ram Public School Kanhra</option>
              <option>ANVAYROBO Model International School</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
              Session
            </label>
            <select
              value={session}
              onChange={(e) => setSession(e.target.value)}
              className="w-full h-8 px-2 rounded-md border border-slate-300 text-slate-800 font-medium focus:outline-hidden"
            >
              <option>2026-2027</option>
              <option>2025-2026</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
              Receipt Date
            </label>
            <input
              type="date"
              value={receiptDate}
              onChange={(e) => setReceiptDate(e.target.value)}
              className="w-full h-8 px-2 rounded-md border border-slate-300 text-slate-800 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
              Receipt No
            </label>
            <input
              type="text"
              value={receiptNo}
              readOnly
              className="w-full h-8 px-2 rounded-md bg-slate-50 border border-slate-300 font-bold text-slate-900"
            />
          </div>

          {/* Quick Search Omnibar */}
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
              Search Adm No / Student / Mobile
            </label>
            <div className="flex items-center gap-1">
              <div className="relative w-full">
                <input
                  type="text"
                  placeholder="Enter Adm No (e.g. 25028 or Aarav)..."
                  value={searchAdmInput}
                  onChange={(e) => setSearchAdmInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearchStudent()}
                  className="w-full h-8 pl-2 pr-7 rounded-md border border-slate-300 text-slate-900 focus:outline-hidden focus:border-teal-500 font-medium text-xs"
                />
                <Search className="h-3.5 w-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSearchStudent}
                className="bg-[#00897B] hover:bg-[#00796B] shrink-0 h-8 px-3"
              >
                Fetch
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. STUDENT METRICS & DEMOGRAPHIC PROFILE CARD */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs">
        <div className="flex flex-col md:flex-row items-start justify-between gap-4">
          {/* Left: Avatar & Key Demographics */}
          <div className="flex items-center gap-3.5">
            <div className="h-14 w-14 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0">
              <User className="h-7 w-7 text-teal-700" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">{activeStudent.name}</h3>
                <StatusBadge variant="teal" size="sm">
                  {activeStudent.admNo}
                </StatusBadge>
                <span className="text-xs font-semibold text-slate-500">
                  Numeric No: {activeStudent.numericAdmNo}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 mt-1">
                <span>
                  <strong>Class:</strong> {activeStudent.class}-{activeStudent.section} (Roll: {activeStudent.rollNo})
                </span>
                <span>
                  <strong>Father:</strong> {activeStudent.fatherName}
                </span>
                <span>
                  <strong>Mobile:</strong> {activeStudent.phone}
                </span>
                <span className="flex items-center gap-1 text-teal-700 font-medium">
                  <Bus className="h-3 w-3" /> {activeStudent.transport}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Balance Dues & Quick Profile Link */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Total Outstanding Dues
              </span>
              <span className="text-lg font-black text-rose-600">
                ₹{calculatedTotals.payable.toLocaleString("en-IN")}
              </span>
            </div>

            <Button href="/academics/students/stu-001" variant="outline" size="sm">
              Student Profile
            </Button>
          </div>
        </div>
      </div>

      {/* 4. MAIN FEE BREAKDOWN & PAYMENT CASHIER CONTROLS */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-3 items-start">
        {/* Left 2 Cols: Fee Heads Breakdown Matrix */}
        <div className="xl:col-span-2 bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#00897B]" />
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Fee Heads Matrix
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <div>
                <select
                  value={depositUpto}
                  onChange={(e) => setDepositUpto(e.target.value)}
                  className="h-7.5 px-2 rounded-md border border-slate-300 text-slate-800 font-semibold focus:outline-hidden"
                >
                  <option>Q3 (Oct-Dec 2026)</option>
                  <option>Q4 (Jan-Mar 2027)</option>
                  <option>Full Year 2026-2027</option>
                  <option>Monthly (November 2026)</option>
                </select>
              </div>

              <div>
                <select
                  value={feeCategory}
                  onChange={(e) => setFeeCategory(e.target.value)}
                  className="h-7.5 px-2 rounded-md border border-slate-300 text-slate-800 focus:outline-hidden"
                >
                  <option>Regular Tuition &amp; Term Dues</option>
                  <option>Transport Only</option>
                  <option>Admission &amp; Caution Money</option>
                </select>
              </div>
            </div>
          </div>

          {/* Fee Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-600">
                  <th className="py-2 px-3">Select</th>
                  <th className="py-2 px-3">Fee Head Name</th>
                  <th className="py-2 px-3 text-right">Actual Fee</th>
                  <th className="py-2 px-3 text-right">Discount</th>
                  <th className="py-2 px-3 text-right">Fine / Late</th>
                  <th className="py-2 px-3 text-right">Net Head Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {feeHeads.map((head) => (
                  <tr
                    key={head.id}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      head.selected ? "bg-white" : "bg-slate-50/50 text-slate-400"
                    }`}
                  >
                    <td className="py-2.5 px-3">
                      <input
                        type="checkbox"
                        checked={head.selected}
                        onChange={() => toggleFeeHead(head.id)}
                        className="rounded-xs text-teal-600 focus:ring-0 cursor-pointer"
                      />
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">
                      {head.name}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-medium">
                      ₹{head.amount.toLocaleString("en-IN")}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-emerald-600 font-medium">
                      {head.discount > 0 ? `-₹${head.discount}` : "—"}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-rose-600 font-medium">
                      {head.fine > 0 ? `+₹${head.fine}` : "—"}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                      ₹{(head.amount - head.discount + head.fine).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-300 bg-slate-100 font-bold text-xs">
                  <td colSpan={2} className="py-2.5 px-3 uppercase text-slate-700">
                    Grand Total
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">
                    ₹{calculatedTotals.total.toLocaleString("en-IN")}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-emerald-700">
                    -₹{calculatedTotals.discount.toLocaleString("en-IN")}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-rose-700">
                    +₹{calculatedTotals.fine.toLocaleString("en-IN")}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-base font-black text-[#00897B]">
                    ₹{calculatedTotals.payable.toLocaleString("en-IN")}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Right 1 Col: Cashier Terminal & Payment Collection */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <DollarSign className="h-4 w-4 text-emerald-600" />
              Cashier Payment Counter
            </span>
            <span className="text-[10px] text-slate-400 font-mono">POS Terminal #1</span>
          </div>

          {/* Payment Mode Pills */}
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Select Pay Mode <span className="text-rose-500 font-bold">*</span>
            </label>
            <div className="grid grid-cols-3 gap-1 text-xs">
              {(["Cash", "UPI", "Card", "Cheque", "NetBanking"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPayMode(mode)}
                  className={`py-1.5 px-2 rounded-md font-semibold text-xs transition-all cursor-pointer ${
                    payMode === mode
                      ? "bg-[#00897B] text-white shadow-xs font-bold"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200/70"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Mode Fields */}
          {payMode === "UPI" && (
            <div className="p-2.5 bg-teal-50/70 border border-teal-200 rounded-lg flex items-center justify-between text-xs">
              <div>
                <span className="font-bold text-teal-900 block">Instant Dynamic QR Code</span>
                <span className="text-[10px] text-teal-700">Parent can scan with any UPI app</span>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setShowQrModal(true)}
                leftIcon={<QrCode className="h-3.5 w-3.5" />}
                className="bg-[#00897B] hover:bg-[#00796B] text-white text-xs h-7"
              >
                Show QR
              </Button>
            </div>
          )}

          {payMode === "Cheque" && (
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="text-[11px] text-slate-600">Cheque / DD No</label>
                <input
                  type="text"
                  placeholder="e.g. 000491"
                  value={chequeNo}
                  onChange={(e) => setChequeNo(e.target.value)}
                  className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-600">Bank Name</label>
                <input
                  type="text"
                  value={bankDetail}
                  onChange={(e) => setBankDetail(e.target.value)}
                  className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                />
              </div>
            </div>
          )}

          {/* Amount Summary Cards */}
          <div className="space-y-2 pt-1 border-t border-slate-100 text-xs">
            <div className="flex justify-between items-baseline">
              <span className="text-slate-600">Net Payable Amount:</span>
              <span className="text-base font-bold text-slate-900">
                ₹{calculatedTotals.payable.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <label className="text-slate-700 font-bold">Received Amount:</label>
              <div className="w-32">
                <input
                  type="number"
                  value={effectiveReceived}
                  onChange={(e) => setReceivedAmount(Number(e.target.value))}
                  className="w-full h-8 px-2 rounded-md border-2 border-emerald-500 text-right font-black text-slate-900 focus:outline-hidden text-sm"
                />
              </div>
            </div>

            <div className="flex justify-between items-baseline pt-1">
              <span className="text-slate-600">Remaining Balance:</span>
              <span
                className={`font-bold font-mono ${
                  balanceRemaining > 0 ? "text-rose-600" : "text-emerald-600"
                }`}
              >
                ₹{balanceRemaining.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {/* Remarks & Discount Authority */}
          <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
            <div>
              <label className="block text-[11px] text-slate-600 mb-0.5">Discount Given By</label>
              <select
                value={discountGivenBy}
                onChange={(e) => setDiscountGivenBy(e.target.value)}
                className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
              >
                <option>--Select--</option>
                <option>Principal Sir</option>
                <option>Director / Management</option>
                <option>SchoolIQ Automatic Sibling Policy</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-slate-600 mb-0.5">Remarks</label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
              />
            </div>
          </div>

          {/* Cashier Buttons */}
          <div className="pt-2 space-y-2">
            <Button
              variant="primary"
              size="md"
              onClick={handleSavePayment}
              leftIcon={<Printer className="h-4 w-4" />}
              className="w-full bg-[#00897B] hover:bg-[#00796B] border-none text-white font-bold shadow-md"
            >
              Save &amp; Print Receipt (F7)
            </Button>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setReceivedAmount(calculatedTotals.payable)}
                className="w-full"
              >
                Exact Cash
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setReceivedAmount(0)}
                className="w-full text-slate-500"
              >
                Clear (F9)
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* DYNAMIC QR CODE MODAL FOR UPI */}
      <Modal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        title="UPI Dynamic Payment QR Code"
        size="sm"
      >
        <div className="text-center space-y-3 py-2 text-xs">
          <div className="mx-auto h-48 w-48 rounded-xl bg-slate-50 border-2 border-slate-300 p-2 flex flex-col items-center justify-center relative shadow-xs">
            {/* Interactive QR Simulation */}
            <div className="grid grid-cols-6 gap-1.5 p-2 bg-white rounded-lg border border-slate-200">
              {Array.from({ length: 36 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-5 w-5 rounded-xs ${
                    i % 2 === 0 || i % 7 === 0 ? "bg-slate-900" : "bg-teal-500"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-900">
              ₹{calculatedTotals.payable.toLocaleString("en-IN")}
            </p>
            <p className="text-[11px] text-slate-500 font-mono">
              VPA: anvayrobo.fees@hdfcbank
            </p>
            <p className="text-[10px] text-emerald-600 font-semibold">
              Supports Google Pay, PhonePe, Paytm, BHIM UPI
            </p>
          </div>

          <Button
            size="sm"
            onClick={() => {
              setShowQrModal(false);
              setPayMode("UPI");
              handleSavePayment();
            }}
            className="w-full bg-[#00897B] hover:bg-[#00796B] text-white font-bold"
          >
            Mark Paid via UPI
          </Button>
        </div>
      </Modal>

      {/* RECEIPT CONFIRMATION MODAL */}
      {receiptGenerated && (
        <Modal
          isOpen={showReceiptModal}
          onClose={() => setShowReceiptModal(false)}
          title="Fee Receipt Generated"
          size="md"
        >
          <div className="space-y-4 py-2 text-xs">
            <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 flex items-center gap-3">
              <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />
              <div>
                <h4 className="font-bold text-sm">Payment Recorded Successfully</h4>
                <p className="text-xs text-emerald-700">
                  Official school receipt has been generated and ledger updated.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-500">Receipt Number:</span>
                <span className="font-bold text-slate-900">{receiptGenerated.receiptNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Student Name:</span>
                <span className="font-bold text-slate-900">{receiptGenerated.studentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount Paid:</span>
                <span className="font-black text-slate-900">
                  ₹{receiptGenerated.amount.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Mode:</span>
                <span className="font-bold text-teal-700">{receiptGenerated.mode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date:</span>
                <span>{receiptGenerated.date}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowReceiptModal(false);
                  window.print();
                }}
                leftIcon={<Printer className="h-4 w-4" />}
              >
                Print Receipt
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setShowReceiptModal(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
