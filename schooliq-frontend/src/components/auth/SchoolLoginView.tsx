"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  Lock,
  Mail,
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  ScanLine,
  CheckCircle2,
  AlertCircle,
  KeyRound,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  authenticateSchoolLogin,
  getMasterSchools,
} from "@/services/masterAdminStore";
import { SchoolTenant } from "@/types/masterAdmin";

export const SchoolLoginView: React.FC = () => {
  const router = useRouter();
  const [schools] = useState<SchoolTenant[]>(() => {
    return typeof window !== "undefined" ? getMasterSchools() : [];
  });

  // Form state
  const [schoolCode, setSchoolCode] = useState("ANVAYROBO-01");
  const [username, setUsername] = useState("principal@anvayrobo.edu.in");
  const [password, setPassword] = useState("Anvay@2026");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberCode, setRememberCode] = useState(true);

  // Status
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setIsLoading(true);

    setTimeout(() => {
      const res = authenticateSchoolLogin(schoolCode, username, password);
      setIsLoading(false);

      if (res.success) {
        setSuccessMsg(res.message);
        setTimeout(() => {
          router.push("/");
        }, 600);
      } else {
        setErrorMsg(res.message);
      }
    }, 400);
  };

  // 1-Click quick fill
  const handleQuickFill = (code: string, user: string, pass: string) => {
    setSchoolCode(code);
    setUsername(user);
    setPassword(pass);
    setErrorMsg("");
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex flex-col justify-between">
      {/* Top Navbar */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-[#081B4B] text-white flex items-center justify-center font-black text-sm tracking-wider shadow-sm">
            IQ
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-base tracking-tight text-[#081B4B]">
                School<span className="text-[#00CFE8]">IQ</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-[#00BFA6] border border-teal-200">
                Cloud SaaS
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium">by ANVAYROBO Systems</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/master-admin"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
          >
            <KeyRound className="w-3.5 h-3.5 text-blue-600" />
            <span>Master Admin Console</span>
          </Link>
          <Link
            href="/attendance/kiosk"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-bold transition-colors"
          >
            <ScanLine className="w-3.5 h-3.5 text-teal-600" />
            <span>Gate Kiosk</span>
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex items-center justify-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl border border-slate-200 bg-white">
          {/* Left Column: Brand & Hero Showcase (5 cols) */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#051336] via-[#081B4B] to-[#0A2E80] p-6 sm:p-8 text-white flex flex-col justify-between relative overflow-hidden">
            {/* Background decorative glow */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-[#00CFE8]/10 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 rounded-full bg-[#2563EB]/20 blur-3xl pointer-events-none" />

            <div className="space-y-6 relative z-10">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-teal-300 text-xs font-bold backdrop-blur-xs">
                  <Sparkles className="w-3.5 h-3.5" />
                  AI-Native School ERP &amp; CRM
                </span>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-3 leading-snug">
                  The Complete Operating System for Future-Ready Schools
                </h1>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  Unified institutional workflows from admissions inquiry to graduation, backed by live biometric gate synchronization.
                </p>
              </div>

              {/* 3 Value Pillars */}
              <div className="space-y-3 pt-2">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0 mt-0.5">
                    <ScanLine className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-white">Hybrid Headcount Telemetry</h4>
                    <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                      Posiflow T-6900 QR scanner + Realtime Pro 304 Mini face terminal hardware sync.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-300 flex items-center justify-center shrink-0 mt-0.5">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-white">Multi-Tenant School Isolation</h4>
                    <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                      Zero data leakage with dedicated campus code and role-based permissions.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-white">CBSE SARAS &amp; ICSE Compliant</h4>
                    <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                      Automated 75% attendance alerts, digital fee vouchers, and audit trails.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom trust footer */}
            <div className="pt-6 border-t border-white/10 text-[11px] text-slate-300 relative z-10 flex items-center justify-between">
              <span>Security: 256-Bit TLS Encrypted</span>
              <span className="font-mono text-teal-300">v2.5 Release</span>
            </div>
          </div>

          {/* Right Column: Interactive School Login Form (7 cols) */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
            <div className="space-y-5">
              <div>
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                  School Staff &amp; Leadership Sign In
                </span>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
                  Access Your Campus Portal
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Enter your unique School Code and credentials assigned by your institution administrator.
                </p>
              </div>

              {/* Error / Success Alerts */}
              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
              {successMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{successMsg} Redirecting to workspace...</span>
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                {/* School Code Input */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700">
                      School Code (Tenant ID) *
                    </label>
                    <span className="text-[10px] text-slate-400">e.g. ANVAYROBO-01, DPS-RKP</span>
                  </div>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. ANVAYROBO-01"
                      value={schoolCode}
                      onChange={(e) => setSchoolCode(e.target.value.toUpperCase())}
                      className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-300 text-xs font-mono font-bold text-slate-900 uppercase focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                {/* Email / Username */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Official Email / Staff Username *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="principal@yourschool.edu"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-300 text-xs text-slate-900 font-medium focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700">Password *</label>
                    <button
                      type="button"
                      onClick={() => alert("Please contact your Master Administrator or ANVAYROBO Support at support@anvayrobo.com to reset credentials.")}
                      className="text-[11px] text-blue-600 hover:underline font-semibold"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-10 pl-9 pr-10 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember & Submit */}
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberCode}
                      onChange={(e) => setRememberCode(e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                    />
                    <span>Remember School Code</span>
                  </label>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={isLoading}
                  className="w-full h-11 text-sm font-bold bg-blue-600 hover:bg-blue-700 shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isLoading ? (
                    <span>Authenticating Campus...</span>
                  ) : (
                    <>
                      <span>Sign In to Dashboard</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </form>

              {/* 1-Click Demo Quick Switcher */}
              <div className="pt-4 border-t border-slate-100 space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  1-Click Demo Credentials (Instant Access):
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {schools.slice(0, 3).map((sch) => (
                    <button
                      key={sch.id}
                      type="button"
                      onClick={() =>
                        handleQuickFill(
                          sch.schoolCode,
                          sch.adminUsername,
                          sch.adminPasswordPreview
                        )
                      }
                      className="p-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition-all"
                    >
                      <div className="font-bold text-[11px] text-slate-900 truncate">
                        {sch.name.split(" ")[0]} {sch.name.split(" ")[1] || ""}
                      </div>
                      <div className="text-[10px] text-blue-700 font-mono">
                        Code: {sch.schoolCode}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Help Notice */}
            <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2">
              <span>Need your school registered on SchoolIQ?</span>
              <Link
                href="/master-admin"
                className="font-bold text-blue-600 hover:underline flex items-center gap-1"
              >
                <span>Register School in Master Admin</span>
                &rarr;
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-4 border-t border-slate-200/80 text-center text-xs text-slate-500">
        SchoolIQ Multi-Tenant School ERP &bull; Licensed by ANVAYROBO Systems Private Limited &bull; All rights reserved.
      </footer>
    </div>
  );
};
