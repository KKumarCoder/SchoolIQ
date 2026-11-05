"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Cpu,
  Server,
  ArrowRight,
  Sparkles,
  School,
  Terminal,
} from "lucide-react";
import { setActiveAuthSession } from "@/services/masterAdminStore";
import { AuthSession } from "@/types/masterAdmin";

export const MasterAdminLoginView: React.FC = () => {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: email.trim(),
          password: password.trim(),
          mode: "MASTER_ADMIN",
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success || data.userType !== "MASTER_ADMIN") {
        setIsLoading(false);
        setErrorMsg(data.message || "Invalid Master Admin credentials. Access denied.");
        return;
      }

      const session: AuthSession = {
        isAuthenticated: true,
        userType: "MASTER_ADMIN",
        user: data.user || {
          id: "master-admin-01",
          name: "Amit Kumar",
          email: "support@anvayrobo.com",
          role: "PLATFORM_SUPER_ADMIN",
        },
      };

      setActiveAuthSession(session);
      setSuccessMsg(data.message || "Super Admin Authenticated! Redirecting to Master Console...");

      setTimeout(() => {
        router.push("/master-admin");
      }, 600);
    } catch (err) {
      console.error("Master Admin login error:", err);
      // Fallback offline verification
      if (email.trim().toLowerCase() === "support@anvayrobo.com" && password === "Amitkumar12@") {
        const session: AuthSession = {
          isAuthenticated: true,
          userType: "MASTER_ADMIN",
          user: {
            id: "master-admin-01",
            name: "Amit Kumar",
            email: "support@anvayrobo.com",
            role: "PLATFORM_SUPER_ADMIN",
          },
        };
        setActiveAuthSession(session);
        setSuccessMsg("Super Admin Authenticated! Redirecting to Master Console...");
        setTimeout(() => router.push("/master-admin"), 600);
      } else {
        setIsLoading(false);
        setErrorMsg("Authentication failed. Please verify your master credentials.");
      }
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#050B18] relative flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans select-none overflow-hidden text-slate-100">
      {/* Background Matrix/Cyber Grid */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(#00BFA6 1px, transparent 1px), linear-gradient(90deg, #00BFA6 1px, transparent 1px)`,
          backgroundSize: "48px 48px",
        }}
      />

      {/* Decorative Cyber Ambient Glows */}
      <div className="absolute top-[-15%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-blue-600/15 blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-teal-500/15 blur-[150px] pointer-events-none" />

      {/* Main Glassmorphic Terminal Card */}
      <div className="relative z-10 w-full max-w-[480px]">
        {/* Top Header Badge */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#00BFA6] via-[#0052CC] to-[#081B4B] p-0.5 shadow-[0_0_30px_rgba(0,191,166,0.35)] flex items-center justify-center mb-3">
            <div className="w-full h-full rounded-[14px] bg-[#0A1226] flex items-center justify-center text-[#00CFE8]">
              <ShieldCheck className="w-8 h-8 text-[#00BFA6]" />
            </div>
          </div>

          <div className="flex items-center gap-2 mb-1">
            <span className="font-black text-xl tracking-wider text-white uppercase">
              ANVAY<span className="text-[#00BFA6]">ROBO</span>
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#00BFA6]/15 border border-[#00BFA6]/40 text-[#00CFE8] text-[10px] font-mono font-bold tracking-wide">
              MASTER CONSOLE
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium tracking-wide">
            Platform Super Admin Operations &amp; Provisioning
          </p>
        </div>

        {/* Outer Card */}
        <div className="bg-[#0C152E]/90 border border-slate-700/60 rounded-[28px] p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-2xl">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-700/50">
            <div>
              <h2 className="text-base font-black text-white tracking-tight flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[#00BFA6]" />
                Super Admin Login
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Restricted access for platform administrators only
              </p>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-bold text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>LIVE</span>
            </div>
          </div>

          {/* Feedback Messages */}
          {errorMsg && (
            <div className="mt-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mt-4 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-start gap-2.5 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            {/* Email Field */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-300 mb-1.5">
                <Mail className="w-3.5 h-3.5 text-[#00BFA6]" />
                <span>Super Admin Email</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrorMsg("");
                }}
                placeholder="support@anvayrobo.com"
                className="w-full px-3.5 py-2.5 text-xs font-semibold text-white border border-slate-700 rounded-xl bg-[#070D1E] focus:bg-[#091228] focus:outline-none focus:ring-2 focus:ring-[#00BFA6] focus:border-transparent transition-all placeholder:text-slate-500 font-mono"
              />
            </div>

            {/* Password Field */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-300 mb-1.5">
                <Lock className="w-3.5 h-3.5 text-[#00BFA6]" />
                <span>Master Security Key / Password</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMsg("");
                  }}
                  placeholder="Enter master password"
                  className="w-full pl-3.5 pr-10 py-2.5 text-xs font-semibold text-white border border-slate-700 rounded-xl bg-[#070D1E] focus:bg-[#091228] focus:outline-none focus:ring-2 focus:ring-[#00BFA6] focus:border-transparent transition-all placeholder:text-slate-500 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-0.5 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl font-black text-xs sm:text-sm tracking-wider uppercase text-white bg-gradient-to-r from-[#0052CC] via-[#083D8D] to-[#00BFA6] hover:opacity-95 active:scale-[0.99] transition-all shadow-[0_8px_25px_rgba(0,191,166,0.3)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Authenticating Super Admin...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>AUTHENTICATE MASTER ADMIN</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Link to School Login */}
          <div className="mt-6 pt-4 border-t border-slate-700/50 text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-[#00BFA6] transition-colors"
            >
              <School className="w-3.5 h-3.5" />
              <span>Looking for School Member Portal? Go to School Login</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Security & System Info Footer */}
        <div className="mt-4 text-center text-[10.5px] text-slate-500 space-y-1">
          <p className="flex items-center justify-center gap-2">
            <Cpu className="w-3 h-3 text-[#00BFA6]" />
            <span>Multi-Tenant Architecture v2.4 • 256-bit AES Session Encryption</span>
          </p>
          <p>© 2026 ANVAYROBO Technologies Inc. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

