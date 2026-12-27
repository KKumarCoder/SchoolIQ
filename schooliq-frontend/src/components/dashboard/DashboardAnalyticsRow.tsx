"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Plus,
  QrCode,
  Receipt,
  ShieldCheck,
  Ticket,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface AdmissionPoint {
  date?: string;
  label?: string;
  enquiries?: number;
  admissions?: number;
}

interface FeePoint {
  label?: string;
  month?: string;
  collected?: number;
  pending?: number;
}

const DEMO_FEE_DATA: FeePoint[] = [
  { label: "Aug", collected: 4.2, pending: 1.1 },
  { label: "Sep", collected: 5.1, pending: 0.9 },
  { label: "Oct", collected: 4.8, pending: 1.3 },
  { label: "Nov", collected: 6.0, pending: 0.8 },
  { label: "Dec", collected: 5.4, pending: 1.0 },
];

export const DashboardAnalyticsRow: React.FC<{
  admissionTrend?: AdmissionPoint[];
  feeCollectionData?: FeePoint[];
}> = ({ admissionTrend = [], feeCollectionData = [] }) => {
  const [chartType, setChartType] = useState<"line" | "bar" | "area">("line");
  const [period, setPeriod] = useState("month");
  const [previewFeeDemo, setPreviewFeeDemo] = useState(false);

  const normalizedAdmissions = useMemo(() => {
    if (admissionTrend.length > 0) {
      return admissionTrend.map((p) => ({
        name: p.label || p.date || "",
        enquiries: Number(p.enquiries || 0),
        admissions: Number(p.admissions || 0),
      }));
    }
    return [
      { name: "Day 1", enquiries: 0, admissions: 0 },
      { name: "Today", enquiries: 0, admissions: 0 },
    ];
  }, [admissionTrend]);

  const hasLiveFee = feeCollectionData.length > 0;
  const activeFeeData = (hasLiveFee ? feeCollectionData : previewFeeDemo ? DEMO_FEE_DATA : []).map(
    (f) => ({
      name: f.label || f.month || "",
      collected: Number(f.collected || 0),
      pending: Number(f.pending || 0),
    })
  );

  return (
    <section className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
      {/* Left: Admission & Enquiry Overview */}
      <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700/70 dark:bg-[#112240]">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1F74C9]/10 text-[#1F74C9]">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-[15px] font-bold leading-tight text-[#0F294A] dark:text-white">
                Admission &amp; Enquiry Overview
              </h3>
              <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                Conversion funnel &amp; daily enquiry velocity
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-[#F4F7FA] p-0.5 dark:border-slate-700 dark:bg-[#0A192F]">
              {(["line", "bar", "area"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setChartType(t)}
                  className={`no-btn-anim rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize transition-all ${
                    chartType === t
                      ? "bg-white text-[#0F294A] shadow-xs dark:bg-[#112240] dark:text-white"
                      : "text-slate-500 hover:text-[#0F294A] dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="h-8 rounded-lg border border-slate-200 bg-[#F4F7FA] px-2.5 text-[11.5px] font-semibold text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-[#0A192F] dark:text-slate-200"
            >
              <option value="month">This Month</option>
              <option value="quarter">Quarter</option>
              <option value="year">This Year</option>
            </select>
          </div>
        </div>

        <div className="mb-3 flex items-center gap-4 text-[11.5px] font-semibold">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="h-2.5 w-2.5 rounded-full bg-[#1F74C9]" /> Enquiries
          </span>
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0FA990]" /> Admissions
          </span>
        </div>

        <div className="h-[240px] min-h-[240px] w-full shrink-0">
          <ResponsiveContainer width="100%" height={240}>
            {chartType === "bar" ? (
              <BarChart data={normalizedAdmissions}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.12)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 12 }} />
                <Bar dataKey="enquiries" fill="#1F74C9" radius={[6, 6, 0, 0]} />
                <Bar dataKey="admissions" fill="#0FA990" radius={[6, 6, 0, 0]} />
              </BarChart>
            ) : chartType === "area" ? (
              <AreaChart data={normalizedAdmissions}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.12)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 12 }} />
                <Area type="monotone" dataKey="enquiries" stroke="#1F74C9" fill="rgba(31,116,201,0.18)" strokeWidth={2.5} />
                <Area type="monotone" dataKey="admissions" stroke="#0FA990" fill="rgba(15,169,144,0.18)" strokeWidth={2.5} />
              </AreaChart>
            ) : (
              <LineChart data={normalizedAdmissions}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.12)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 12 }} />
                <Line type="monotone" dataKey="enquiries" stroke="#1F74C9" strokeWidth={2.5} dot={{ r: 4, fill: "#fff", strokeWidth: 2.5 }} />
                <Line type="monotone" dataKey="admissions" stroke="#0FA990" strokeWidth={2.5} dot={{ r: 4, fill: "#fff", strokeWidth: 2.5 }} />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Right: Fee Collection Trend */}
      <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700/70 dark:bg-[#112240]">
        <div className="mb-4 flex items-start justify-between gap-3 sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0FA990]/10 text-[#0FA990]">
              <Receipt className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-[15px] font-bold leading-tight text-[#0F294A] dark:text-white">
                Fee Collection Trend
              </h3>
              <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                Real-time installment receipts &amp; dues curve
              </p>
            </div>
          </div>

          {!hasLiveFee && (
            <label className="inline-flex shrink-0 cursor-pointer select-none items-center gap-2">
              <span className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                Preview Demo Data
              </span>
              <input
                type="checkbox"
                checked={previewFeeDemo}
                onChange={(e) => setPreviewFeeDemo(e.target.checked)}
                className="peer sr-only"
              />
              <div className="relative h-5 w-9 rounded-full bg-slate-200 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-[#0FA990] peer-checked:after:translate-x-4 dark:bg-slate-700" />
            </label>
          )}
        </div>

        {activeFeeData.length === 0 ? (
          <div className="flex min-h-[240px] flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-[#F4F7FA]/60 p-6 text-center dark:border-slate-700 dark:bg-[#0A192F]/50">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Wallet className="h-5 w-5" />
            </div>
            <h4 className="text-[14px] font-bold text-[#0F294A] dark:text-white">
              No Fee Transactions Recorded Yet
            </h4>
            <p className="mt-1 max-w-[300px] text-[11.5px] text-slate-500 dark:text-slate-400">
              Start collecting tuition or transport installments to unlock live revenue analytics, or flip{" "}
              <strong className="text-[#0F294A] dark:text-slate-200">Preview Demo Data</strong> above.
            </p>
            <Link
              href="/finance/collection"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#1F74C9] px-4 py-2 text-[12px] font-semibold text-white shadow-xs transition-colors hover:bg-[#185EA4]"
            >
              <Plus className="h-3.5 w-3.5" /> Record First Receipt
            </Link>
          </div>
        ) : (
          <div className="flex flex-1 flex-col">
            <div className="mb-3 flex items-center gap-4 text-[11.5px] font-semibold">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-[#1F74C9]" /> Collected
              </span>
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0FA990]" /> Pending
              </span>
            </div>
            <div className="h-[220px] min-h-[220px] w-full shrink-0">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={activeFeeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.12)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 12 }} />
                  <Bar dataKey="collected" fill="#1F74C9" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="pending" fill="#0FA990" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export const LiveGatePassWidget: React.FC<{
  summary?: {
    issuedToday?: number;
    activeToday?: number;
    exitedToday?: number;
    pendingApproval?: number;
  };
}> = ({ summary }) => {
  const issued = summary?.issuedToday ?? 0;
  const active = summary?.activeToday ?? 0;
  const exited = summary?.exitedToday ?? 0;
  const pending = summary?.pendingApproval ?? 0;

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700/70 dark:bg-[#112240]">
      <div>
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0FA990]/10 text-[#0FA990]">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-[15px] font-bold leading-tight text-[#0F294A] dark:text-white">
                Live Gate Pass Monitor
              </h3>
              <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                Today&apos;s campus passes &amp; verified exits
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/gatepass/guard-scan"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1F74C9] text-white shadow-xs transition-colors hover:bg-[#185EA4]"
              title="QR Scanner"
            >
              <QrCode className="h-4 w-4" />
            </Link>
            <Link
              href="/gatepass/new"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0FA990] text-white shadow-xs transition-colors hover:bg-[#0B8A75]"
              title="Issue New Pass"
            >
              <Plus className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200/80 bg-[#F4F7FA] py-3.5 text-center dark:border-slate-700 dark:bg-[#0A192F]">
            <p className="font-mono text-[20px] font-bold text-[#0F294A] tabular-nums dark:text-white">
              {issued}
            </p>
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Issued
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 py-3.5 text-center dark:border-emerald-500/20 dark:bg-emerald-500/10">
            <p className="font-mono text-[20px] font-bold text-emerald-700 tabular-nums dark:text-emerald-300">
              {active}
            </p>
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-600/80 dark:text-emerald-300/80">
              Active
            </p>
          </div>
          <div className="rounded-xl border border-[#1F74C9]/20 bg-[#1F74C9]/8 py-3.5 text-center dark:bg-[#1F74C9]/15">
            <p className="font-mono text-[20px] font-bold text-[#1F74C9] tabular-nums dark:text-sky-300">
              {exited}
            </p>
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1F74C9]/80 dark:text-sky-300/80">
              Exited
            </p>
          </div>
          <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 py-3.5 text-center dark:border-amber-500/20 dark:bg-amber-500/10">
            <p className="font-mono text-[20px] font-bold text-amber-700 tabular-nums dark:text-amber-300">
              {pending}
            </p>
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-600/80 dark:text-amber-300/80">
              Pending
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-[#F4F7FA]/60 px-4 py-8 text-center dark:border-slate-700 dark:bg-[#0A192F]/50">
          <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#0FA990]/10 text-[#0FA990]">
            <Ticket className="h-5 w-5" />
          </div>
          <h4 className="text-[13.5px] font-bold text-[#0F294A] dark:text-white">
            {issued === 0 ? "No Gate Passes Issued Today" : `${issued} Passes Issued Today`}
          </h4>
          <p className="mt-1 max-w-[290px] text-[11.5px] text-slate-500 dark:text-slate-400">
            Student &amp; staff OTP/QR exit passes generated today will appear here in real time.
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-[12px] dark:border-slate-700/60">
        <span className="flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400">
          <span className="h-2 w-2 rounded-full bg-[#0FA990]" />
          All gates synchronized
        </span>
        <Link
          href="/gatepass"
          className="inline-flex items-center gap-1 font-bold text-[#0FA990] hover:underline"
        >
          Gate Pass Console <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
};
