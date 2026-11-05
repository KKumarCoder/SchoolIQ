"use client";

import React, { useState } from "react";
import {
  Save,
  CheckCircle2,
  DollarSign,
  ShieldCheck,
  CreditCard,
  Receipt,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { FinanceNav } from "@/components/finance/FinanceNav";
import { MOCK_FINANCE_SETTINGS } from "@/data/finance/mockData";
import { FinanceSettingsConfig, PaymentMode } from "@/types/finance";

const ALL_MODES: PaymentMode[] = [
  "Cash",
  "UPI",
  "Card",
  "Bank Transfer",
  "Online Payment",
  "Cheque",
];

export const FinanceSettingsView: React.FC = () => {
  const [settings, setSettings] = useState<FinanceSettingsConfig>(MOCK_FINANCE_SETTINGS);
  const [isSaved, setIsSaved] = useState(false);

  const togglePaymentMode = (mode: PaymentMode) => {
    setSettings((prev) => {
      const exists = prev.enabledPaymentModes.includes(mode);
      return {
        ...prev,
        enabledPaymentModes: exists
          ? prev.enabledPaymentModes.filter((m) => m !== mode)
          : [...prev.enabledPaymentModes, mode],
      };
    });
    setIsSaved(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finance Rules & Policy Settings"
        subtitle="Receipt numbering conventions, payment gateway credentials, late fee calculation rules, and approval workflows."
        breadcrumbs={[
          { label: "Finance", href: "/finance" },
          { label: "Rules & Settings" },
        ]}
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={handleSave}
            leftIcon={
              isSaved ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              ) : (
                <Save className="w-4 h-4" />
              )
            }
          >
            {isSaved ? "Saved Successfully!" : "Save Policy"}
          </Button>
        }
      />

      <FinanceNav />

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* Section 1: Receipt Numbering & Session */}
        <Card className="border border-slate-200/80 bg-white shadow-xs">
          <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center gap-2">
            <Receipt className="w-4 h-4 text-blue-600" />
            <CardTitle className="text-sm font-bold text-slate-900">
              Receipt Numbering & Financial Session
            </CardTitle>
          </CardHeader>

          <CardContent className="p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Active Financial Session
                </label>
                <input
                  type="text"
                  value={settings.academicSession}
                  onChange={(e) => {
                    setSettings({ ...settings, academicSession: e.target.value });
                    setIsSaved(false);
                  }}
                  className="w-full h-8 px-2.5 border border-slate-300 rounded text-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Currency Symbol
                </label>
                <input
                  type="text"
                  value={settings.currencySymbol}
                  onChange={(e) => {
                    setSettings({ ...settings, currencySymbol: e.target.value });
                    setIsSaved(false);
                  }}
                  className="w-full h-8 px-2.5 border border-slate-300 rounded text-slate-800 text-xs font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Receipt Number Prefix
                </label>
                <input
                  type="text"
                  value={settings.receiptNumberPrefix}
                  onChange={(e) => {
                    setSettings({ ...settings, receiptNumberPrefix: e.target.value });
                    setIsSaved(false);
                  }}
                  className="w-full h-8 px-2.5 border border-slate-300 rounded text-slate-800 text-xs font-mono uppercase"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Next Receipt Sequence Number
                </label>
                <input
                  type="number"
                  value={settings.nextReceiptSequence}
                  onChange={(e) => {
                    setSettings({
                      ...settings,
                      nextReceiptSequence: Number(e.target.value),
                    });
                    setIsSaved(false);
                  }}
                  className="w-full h-8 px-2.5 border border-slate-300 rounded text-slate-800 text-xs font-mono font-bold"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 2: Late Fee Penalty & Grace Periods */}
        <Card className="border border-slate-200/80 bg-white shadow-xs">
          <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-600" />
            <CardTitle className="text-sm font-bold text-slate-900">
              Late Payment Penalties & Grace Periods
            </CardTitle>
          </CardHeader>

          <CardContent className="p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Default Late Fee Fine (₹/Day)
                </label>
                <input
                  type="number"
                  min="0"
                  value={settings.defaultLateFeeDailyRate}
                  onChange={(e) => {
                    setSettings({
                      ...settings,
                      defaultLateFeeDailyRate: Number(e.target.value),
                    });
                    setIsSaved(false);
                  }}
                  className="w-full h-8 px-2.5 border border-slate-300 rounded text-slate-800 text-xs font-mono font-bold"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Applied automatically per day after the grace period expires.
                </p>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Default Grace Period (Days)
                </label>
                <input
                  type="number"
                  min="0"
                  value={settings.defaultGracePeriodDays}
                  onChange={(e) => {
                    setSettings({
                      ...settings,
                      defaultGracePeriodDays: Number(e.target.value),
                    });
                    setIsSaved(false);
                  }}
                  className="w-full h-8 px-2.5 border border-slate-300 rounded text-slate-800 text-xs font-mono font-bold"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Days after due date before fines accrue.
                </p>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Defaulter Notice Grace Days
                </label>
                <input
                  type="number"
                  min="0"
                  value={settings.defaulterAlertGraceDays}
                  onChange={(e) => {
                    setSettings({
                      ...settings,
                      defaulterAlertGraceDays: Number(e.target.value),
                    });
                    setIsSaved(false);
                  }}
                  className="w-full h-8 px-2.5 border border-slate-300 rounded text-slate-800 text-xs font-mono font-bold"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Auto-flags student into Defaulter Watchlist after this delay.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 3: Enabled Payment Instruments */}
        <Card className="border border-slate-200/80 bg-white shadow-xs">
          <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center gap-2">
            <CreditCard className="w-4 h-4 text-purple-600" />
            <CardTitle className="text-sm font-bold text-slate-900">
              Enabled Payment Instruments on Counter
            </CardTitle>
          </CardHeader>

          <CardContent className="p-5">
            <div className="flex flex-wrap gap-2">
              {ALL_MODES.map((mode) => {
                const isSelected = settings.enabledPaymentModes.includes(mode);
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => togglePaymentMode(mode)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-all ${
                      isSelected
                        ? "border-blue-600 bg-blue-50 text-blue-700 shadow-2xs"
                        : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                    }`}
                  >
                    {mode}
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-slate-400 mt-2">
              Unchecked instruments are hidden from the fee collection cashier window.
            </p>
          </CardContent>
        </Card>

        {/* Section 4: Governance & Audit Authorization */}
        <Card className="border border-slate-200/80 bg-white shadow-xs">
          <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-600" />
            <CardTitle className="text-sm font-bold text-slate-900">
              Governance & Statutory Authorization Rules
            </CardTitle>
          </CardHeader>

          <CardContent className="p-5 space-y-3">
            <label className="flex items-start gap-3 cursor-pointer p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors">
              <input
                type="checkbox"
                checked={settings.requireApprovalForScholarships}
                onChange={(e) => {
                  setSettings({
                    ...settings,
                    requireApprovalForScholarships: e.target.checked,
                  });
                  setIsSaved(false);
                }}
                className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 mt-0.5"
              />
              <div>
                <span className="font-semibold text-slate-900 block">
                  Require Bursar / Principal Sign-off for Fee Concessions
                </span>
                <span className="text-slate-500 text-[11px]">
                  All merit and discretion fee deductions mandate administrative digital approval before ledger credit.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors">
              <input
                type="checkbox"
                checked={settings.requirePrincipalApprovalForRefunds}
                onChange={(e) => {
                  setSettings({
                    ...settings,
                    requirePrincipalApprovalForRefunds: e.target.checked,
                  });
                  setIsSaved(false);
                }}
                className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 mt-0.5"
              />
              <div>
                <span className="font-semibold text-slate-900 block">
                  Mandatory Principal Counter-Signature for Caution Money Refunds
                </span>
                <span className="text-slate-500 text-[11px]">
                  Prevents security deposit payout until lab, library, and sports clearances are digitally attached.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors">
              <input
                type="checkbox"
                checked={settings.autoSendPaymentReceiptSMS}
                onChange={(e) => {
                  setSettings({
                    ...settings,
                    autoSendPaymentReceiptSMS: e.target.checked,
                  });
                  setIsSaved(false);
                }}
                className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 mt-0.5"
              />
              <div>
                <span className="font-semibold text-slate-900 block">
                  Automatic SMS / WhatsApp Receipt Link Notification to Parents
                </span>
                <span className="text-slate-500 text-[11px]">
                  Instantly transmits an authorized receipt PDF link to parent mobile number upon counter payment.
                </span>
              </div>
            </label>
          </CardContent>
        </Card>

        {/* Save Bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {isSaved && (
            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Finance settings updated successfully.
            </span>
          )}
          <Button
            type="submit"
            variant="primary"
            size="md"
            leftIcon={<Save className="w-4 h-4" />}
          >
            Save Finance Configuration
          </Button>
        </div>
      </form>
    </div>
  );
};
