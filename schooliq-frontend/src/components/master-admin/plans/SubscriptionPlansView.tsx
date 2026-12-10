"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { CreditCard, Plus, Check, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface DbPlanItem {
  id: string;
  code: string;
  name: string;
  annualPriceInr: number;
  maxStudents: number;
  maxStaff: number;
  features: string[];
  isActive: boolean;
  subscribersCount: number;
}

export const SubscriptionPlansView: React.FC = () => {
  const [plans, setPlans] = useState<DbPlanItem[]>([]);
  const [activeSubs, setActiveSubs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchPlansData = useCallback(async () => {
    const res = await fetch("/api/master/plans", { cache: "no-store" });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.success) {
      throw new Error(
        data?.message ||
          data?.error ||
          `Failed to load plans (HTTP ${res.status}).`
      );
    }
    return data;
  }, []);

  const loadPlans = useCallback(async () => {
    setErrorMsg(null);
    try {
      const data = await fetchPlansData();
      setPlans(data.plans || []);
      setActiveSubs(Number(data.activeSubscriptionsCount || 0));
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unable to reach plans API."
      );
    } finally {
      setLoading(false);
    }
  }, [fetchPlansData]);

  useEffect(() => {
    let active = true;
    fetchPlansData()
      .then((data) => {
        if (!active) return;
        setPlans(data.plans || []);
        setActiveSubs(Number(data.activeSubscriptionsCount || 0));
        setErrorMsg(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setErrorMsg(
          err instanceof Error ? err.message : "Unable to reach plans API."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchPlansData]);

  return (
    <div className="space-y-5 pb-16">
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
                {loading ? "Loading..." : `${activeSubs} Active Subscriptions`}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Live subscription tiers stored in Neon PostgreSQL SubscriptionPlan table.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setLoading(true);
              void loadPlans();
            }}
            className="text-xs h-8.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Link href="/master-admin/allocation">
            <Button
              size="sm"
              className="text-xs h-8.5 bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Allocate Modules by School
            </Button>
          </Link>
        </div>
      </div>

      {errorMsg ? (
        <Card className="p-4 border border-rose-200 bg-rose-50 text-xs text-rose-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span className="font-semibold">{errorMsg}</span>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              setLoading(true);
              void loadPlans();
            }}
            className="text-xs h-8 border-rose-300 text-rose-700"
          >
            Retry
          </Button>
        </Card>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Card key={idx} className="p-6 h-64 bg-white border border-slate-200/80 animate-pulse" />
          ))}
        </div>
      ) : plans.length === 0 ? (
        <Card className="p-10 bg-white border border-slate-200/80 rounded-2xl text-center space-y-2">
          <p className="text-sm font-bold text-slate-800">
            No Subscription Plans in Database Yet
          </p>
          <p className="text-xs text-slate-500">
            Run <code className="bg-slate-100 px-1.5 py-0.5 rounded">npx prisma db seed</code> in{" "}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded">schooliq-backend</code> or insert plans into{" "}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded">subscription_plans</code>.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className="border rounded-2xl p-5 flex flex-col justify-between bg-white border-slate-200/80 shadow-xs"
            >
              <div>
                <div className="mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {plan.code}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">
                    {plan.name}
                  </h3>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-2xl font-black text-slate-900">
                      ₹{plan.annualPriceInr.toLocaleString("en-IN")}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      /year
                    </span>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 mb-4 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Subscribers:</span>
                    <span className="font-bold text-slate-800">
                      {plan.subscribersCount} Schools
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Max Limits:</span>
                    <span className="font-semibold text-slate-700">
                      {plan.maxStudents} Students · {plan.maxStaff} Staff
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-blue-700">
                    {plan.features.length} Included Modules
                  </p>
                  {plan.features.map((feat, i) => (
                    <div key={i} className="flex items-start gap-2 text-slate-700">
                      <Check className="w-3.5 h-3.5 text-teal-500 shrink-0 mt-0.5" />
                      <span className="text-[11.5px] leading-tight uppercase">
                        {feat}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
