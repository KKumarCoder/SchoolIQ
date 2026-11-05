"use client";

import React from "react";
import Link from "next/link";
import {
  CreditCard,
  Plus,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface PlanTier {
  id: string;
  name: string;
  tierTag: string;
  pricePerYearInr: number;
  priceFormatted: string;
  billingBasis: string;
  activeSchoolsCount: number;
  highlight?: boolean;
  moduleQuota: string;
  features: string[];
}

const PLANS_DATA: PlanTier[] = [
  {
    id: "plan-free",
    name: "Free Trial",
    tierTag: "Evaluation",
    pricePerYearInr: 0,
    priceFormatted: "₹0",
    billingBasis: "14-Day Full Sandbox Trial",
    activeSchoolsCount: 30,
    moduleQuota: "Up to 5 Modules",
    features: [
      "Admissions CRM Lead Pipeline",
      "Student Demographic Master (SIS)",
      "Daily Manual Attendance",
      "Fee Counter Demo Receipts",
      "Standard Community Support",
      "Single Campus Support",
    ],
  },
  {
    id: "plan-basic",
    name: "Basic Tier",
    tierTag: "Standard",
    pricePerYearInr: 120000,
    priceFormatted: "₹1,20,000",
    billingBasis: "Per School / Year",
    activeSchoolsCount: 38,
    moduleQuota: "8 Core Modules",
    features: [
      "All Free Trial Modules",
      "Posiflow T-6900 USB Attendance Integration",
      "Full Finance & Fee Management",
      "Staff & Faculty Attendance",
      "WhatsApp & SMS Gateway Alerts",
      "CBSE Compliance Report Exporter",
    ],
  },
  {
    id: "plan-pro",
    name: "Pro Institutional Tier",
    tierTag: "Popular",
    pricePerYearInr: 280000,
    priceFormatted: "₹2,80,000",
    billingBasis: "Per School / Year",
    activeSchoolsCount: 46,
    highlight: true,
    moduleQuota: "10 Advanced Modules",
    features: [
      "All Basic Tier Features",
      "Realtime Pro 304 Mini Face Biometrics Push",
      "Live Gate Kiosk Realtime Stream",
      "CBSE Automated Report Card Generator",
      "Teacher Workload & Substitution",
      "Bus Fleet Master & Transport GPS Mapping",
      "Priority SLA Support (4 Hours)",
    ],
  },
  {
    id: "plan-enterprise",
    name: "Enterprise Multi-Campus",
    tierTag: "Flagship",
    pricePerYearInr: 480000,
    priceFormatted: "₹4,80,000",
    billingBasis: "Per Society / Year",
    activeSchoolsCount: 28,
    moduleQuota: "All 13 Platform Modules",
    features: [
      "Complete 13-Module Suite Unrestricted",
      "Multi-Branch Society Master Console",
      "Gemini AI Dropout Risk Early Warning Radar",
      "RFID Gate Boom Barrier & GPS Live Bus",
      "Custom Subdomain (school.schooliq.in)",
      "Dedicated Technical Account Manager",
      "Custom Data Migration & Onboarding",
    ],
  },
];

export const SubscriptionPlansView: React.FC = () => {
  return (
    <div className="space-y-5 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200/60 text-amber-600 flex items-center justify-center font-bold">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                Subscription Tiers &amp; Pricing Plans
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                116 Active Subscriptions
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage platform billing packages, module entitlements, renewal cycles, and enterprise contracts.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/master-admin/allocation">
            <Button size="sm" className="text-xs h-8.5 bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs">
              <Plus className="w-3.5 h-3.5 mr-1" />
              Allocate Modules by Plan
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {PLANS_DATA.map((plan) => (
          <Card
            key={plan.id}
            className={`border rounded-2xl p-5 flex flex-col justify-between transition-all relative overflow-hidden ${
              plan.highlight
                ? "bg-gradient-to-b from-blue-50/70 via-white to-white border-blue-300 shadow-md ring-2 ring-blue-500/20"
                : "bg-white border-slate-200/80 shadow-xs"
            }`}
          >
            {plan.highlight && (
              <div className="absolute top-0 right-0 bg-blue-600 text-white text-[9.5px] font-bold px-3 py-0.5 rounded-bl-xl uppercase tracking-wider">
                Most Popular
              </div>
            )}

            <div>
              <div className="mb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {plan.tierTag}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-2xl font-black text-slate-900">{plan.priceFormatted}</span>
                  <span className="text-[10px] text-slate-400 font-medium">/{plan.billingBasis}</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 mb-4 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">Active Tenants:</span>
                <span className="font-bold text-slate-800">{plan.activeSchoolsCount} Schools</span>
              </div>

              <div className="space-y-2 text-xs">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-blue-700">
                  {plan.moduleQuota}
                </p>
                {plan.features.map((feat, i) => (
                  <div key={i} className="flex items-start gap-2 text-slate-700">
                    <Check className="w-3.5 h-3.5 text-teal-500 shrink-0 mt-0.5" />
                    <span className="text-[11.5px] leading-tight">{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-5 mt-4 border-t border-slate-100">
              <Button
                variant={plan.highlight ? "primary" : "outline"}
                size="sm"
                className={`w-full text-xs h-8 font-bold ${
                  plan.highlight
                    ? "bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                Configure {plan.name}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};