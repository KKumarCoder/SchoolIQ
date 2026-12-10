"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  User,
  Lock,
  Building2,
  Calendar,
  Eye,
  EyeOff,
  LogIn,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Phone,
  Mail,
  Globe,
} from "lucide-react";
import { setActiveAuthSession } from "@/services/masterAdminStore";
import { AuthSession, ModuleKey, SchoolTenant } from "@/types/masterAdmin";
import { RoboticsBackdrop } from "./RoboticsBackdrop";

const RESERVED_PLATFORM_SUBDOMAINS = new Set([
  "www",
  "schooliq",
  "schooliqcrm",
  "app",
  "crm",
  "portal",
  "login",
  "master",
  "admin",
  "api",
  "staging",
  "dev",
]);

interface PublicTenantBranding {
  id: string;
  schoolCode: string;
  name: string;
  logoUrl?: string | null;
  crestUrl?: string | null;
  primaryColor?: string;
  secondaryColor?: string;
  affiliationBoard?: string;
  city?: string;
  state?: string;
  academicSession?: string;
}

interface SchoolLoginViewProps {
  initialSchoolCode?: string;
}

export const SchoolLoginView: React.FC<SchoolLoginViewProps> = ({
  initialSchoolCode,
}) => {
  const [tenantBranding, setTenantBranding] =
    useState<PublicTenantBranding | null>(null);
  const [brandingNotice, setBrandingNotice] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [schoolCode, setSchoolCode] = useState(
    initialSchoolCode?.trim().toUpperCase() || ""
  );
  const [showPassword, setShowPassword] = useState(false);

  // Status feedback
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const fetchBranding = async (codeOrHost: string, showMissingNotice = false) => {
    const clean = codeOrHost.trim();
    if (!clean) {
      setTenantBranding(null);
      setBrandingNotice("");
      return;
    }
    try {
      const res = await fetch(
        `/api/auth/tenant-branding?code=${encodeURIComponent(clean)}`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        setTenantBranding(null);
        setSchoolCode("");
        if (showMissingNotice) {
          setBrandingNotice(
            `No active customized school portal found for "${clean.toUpperCase()}". Showing ANVAYROBO SchoolIQ default portal.`
          );
        }
        return;
      }
      const data = await res.json();
      if (data?.success && data.tenant) {
        setTenantBranding(data.tenant as PublicTenantBranding);
        setBrandingNotice("");
        setSchoolCode(data.tenant.schoolCode);
      } else {
        setTenantBranding(null);
        setSchoolCode("");
        if (showMissingNotice) {
          setBrandingNotice(
            `No active customized school portal found for "${clean.toUpperCase()}". Showing ANVAYROBO SchoolIQ default portal.`
          );
        }
      }
    } catch {
      setTenantBranding(null);
      setSchoolCode("");
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (initialSchoolCode && initialSchoolCode.trim()) {
      const cleanInit = initialSchoolCode.trim().toUpperCase();
      const t = setTimeout(() => {
        setSchoolCode(cleanInit);
        void fetchBranding(cleanInit, true);
      }, 0);
      return () => clearTimeout(t);
    }

    const params = new URLSearchParams(window.location.search);
    const querySchool = params.get("school") || params.get("code");
    if (querySchool && querySchool.trim()) {
      const cleanQuery = querySchool.trim().toUpperCase();
      const t = setTimeout(() => {
        setSchoolCode(cleanQuery);
        void fetchBranding(cleanQuery, true);
      }, 0);
      return () => clearTimeout(t);
    }

    const host = window.location.hostname.toLowerCase();
    if (
      host.includes(".") &&
      !host.startsWith("localhost") &&
      !host.startsWith("127.0.0.1") &&
      !host.endsWith(".vercel.app")
    ) {
      const sub = host.split(".")[0];
      if (sub && !RESERVED_PLATFORM_SUBDOMAINS.has(sub)) {
        const t = setTimeout(() => {
          void fetchBranding(sub, false);
        }, 0);
        return () => clearTimeout(t);
      }
    }

    const defaultEnvSchool = (
      process.env.NEXT_PUBLIC_DEFAULT_SCHOOL_CODE || ""
    ).trim();
    if (defaultEnvSchool) {
      const t = setTimeout(() => {
        void fetchBranding(defaultEnvSchool, false);
      }, 0);
      return () => clearTimeout(t);
    }
  }, [initialSchoolCode]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!email.trim() || !password.trim()) {
      setErrorMsg("Please enter your User Id / Email and Password.");
      return;
    }

    const cleanCode = schoolCode.trim().toUpperCase();
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: email.trim(),
          password: password.trim(),
          ...(cleanCode ? { schoolCode: cleanCode } : {}),
          mode: "SCHOOL",
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success || data.userType !== "SCHOOL_USER") {
        setIsLoading(false);
        setErrorMsg(
          data.message || "Invalid User Id / Email or Password. Please try again."
        );
        return;
      }

      const resolvedSession =
        data.academicSession || tenantBranding?.academicSession || "2026 - 2027";

      const tenantSummary: SchoolTenant | undefined = data.tenant
        ? {
          id: data.tenant.id,
          schoolCode: data.tenant.schoolCode,
          name: data.tenant.name,
          board: data.tenant.affiliationBoard || "CBSE",
          schoolCategory: "Co-Educational",
          schoolType: "Day School",
          mediumOfInstruction: "English",
          campusAddress: "",
          city: data.tenant.city || "",
          state: data.tenant.state || "",
          postalCode: "",
          totalClassrooms: 0,
          studentCapacity: 0,
          currentStudentCount: 0,
          staffCapacity: 0,
          currentStaffCount: 0,
          principalName: data.user?.name || "",
          principalEmail: data.user?.email || "",
          principalPhone: "",
          contactEmail: data.user?.email || "",
          contactPhone: "",
          status: "Active",
          plan: "Standard",
          academicSession: resolvedSession,
          sessionStartMonth: "April",
          subscriptionStartDate: "",
          subscriptionEndDate: "",
          enabledModules: (data.tenant.enabledModules || []) as ModuleKey[],
          hardwareEntitlements: {
            posiflowScannerEnabled: false,
            realtimeBiometricsEnabled: false,
            rfidGateBoomBarrier: false,
            gpsTrackingEnabled: false,
          },
          branding: {
            logoUrl: data.tenant.logoUrl || undefined,
            crestUrl: data.tenant.crestUrl || undefined,
            primaryColor: data.tenant.primaryColor || "#081B4B",
            secondaryColor: data.tenant.secondaryColor || "#00BFA6",
          },
          adminUsername: data.user?.email || "",
          adminPasswordPreview: "",
          createdAt: "",
        }
        : undefined;

      const session: AuthSession = {
        isAuthenticated: true,
        userType: "SCHOOL_USER",
        tenant: tenantSummary,
        user: data.user,
      };

      setActiveAuthSession(session);
      setSuccessMsg(
        data.message || `Welcome to ${data.tenant?.name || "SchoolIQ"}!`
      );
      setTimeout(() => {
        window.location.assign("/");
      }, 300);
    } catch (err) {
      console.error("Login submission error:", err);
      setIsLoading(false);
      setErrorMsg(
        "Authentication service is unreachable. Please verify your network connection and try again."
      );
    }
  };

  const displaySchoolName = tenantBranding?.name || "ANVAYROBO SchoolIQ";
  const displaySession = tenantBranding?.academicSession
    ? tenantBranding.academicSession.replace(/\s*[–-]\s*/g, "-")
    : "2026-2027";
  const schoolInitials = tenantBranding?.schoolCode || "ANVAYROBO";

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#F0F7FF] via-[#FFFFFF] to-[#ECFDFB] relative flex items-center justify-center p-4 sm:p-8 lg:p-12 overflow-hidden font-sans select-none">
      {/* Subtle Blueprint Dot Grid */}
      <div
        className="absolute inset-0 opacity-[0.5] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#BAE6FD 1.25px, transparent 1.25px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Animated Robotics & Hardware Icons in White Outer Background */}
      <RoboticsBackdrop variant="backdrop" tone="light" />

      {/* ========================================================= */}
      {/* OVERLAPPING TWO-CARD LOGIN STAGE                          */}
      {/* ========================================================= */}
      <div className="relative z-10 w-full max-w-[1060px] flex flex-col lg:flex-row items-center justify-center">

        {/* LEFT CARD: SCHOOL BRANDING TOP WHITE WAVE + DEEP BLUE NEED HELP */}
        <div className="w-full lg:w-[58%] rounded-[22px] bg-[#045B9E] shadow-[0_18px_50px_rgba(15,23,42,0.14)] border border-slate-200/90 overflow-hidden relative flex flex-col justify-between min-h-[500px] sm:min-h-[560px]">

          {/* Top White Curved Header Area (School Logo + School Name) */}
          <div className="relative bg-white pt-9 pb-4 px-6 sm:px-10 text-center z-10">
            {/* School Uploaded Logo or Crest (Default: ANVAYROBO Logo) */}
            <div className="flex justify-center mb-3.5">
              {tenantBranding && (tenantBranding.logoUrl || tenantBranding.crestUrl) ? (
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white p-2 flex items-center justify-center border border-slate-100 shadow-xs overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={tenantBranding.logoUrl || tenantBranding.crestUrl || undefined}
                    alt={`${tenantBranding.name} Logo`}
                    className="max-w-full max-h-full object-contain"
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (target.src.includes("schooliqcrm.anvayrobo.com/")) {
                        const pathPart = target.src.split("schooliqcrm.anvayrobo.com/")[1];
                        if (pathPart) {
                          target.src = `/api/media?key=${encodeURIComponent(pathPart)}`;
                        }
                      }
                    }}
                  />
                </div>
              ) : tenantBranding ? (
                <svg
                  viewBox="0 0 100 108"
                  className="w-24 h-26 sm:w-26 sm:h-28 drop-shadow-sm"
                >
                  <path
                    d="M20 90 C10 65 15 35 32 18 C30 28 32 40 40 50 C28 65 24 78 20 90 Z"
                    fill="#D4AF37"
                    opacity="0.9"
                  />
                  <path
                    d="M80 90 C90 65 85 35 68 18 C70 28 68 40 60 50 C72 65 76 78 80 90 Z"
                    fill="#D4AF37"
                    opacity="0.9"
                  />
                  <path
                    d="M26 22 L74 22 C74 22 76 65 50 88 C24 65 26 22 26 22 Z"
                    fill="#08245B"
                    stroke="#0284C7"
                    strokeWidth="2.5"
                  />
                  <circle cx="50" cy="40" r="8" fill="#F4B400" />
                  <path d="M38 58 Q50 52 62 58 Q50 64 38 58 Z" fill="#FFFFFF" />
                  <path d="M50 54 L50 64" stroke="#08245B" strokeWidth="1.5" />
                  <text
                    x="50"
                    y="32"
                    fontSize="6"
                    fontWeight="900"
                    textAnchor="middle"
                    fill="#FFFFFF"
                  >
                    {schoolInitials.slice(0, 10)}
                  </text>
                  <path
                    d="M24 88 L50 84 L76 88 L70 96 L50 92 L30 96 Z"
                    fill="#0284C7"
                  />
                  <text
                    x="50"
                    y="91"
                    fontSize="4.5"
                    fontWeight="bold"
                    textAnchor="middle"
                    fill="#FFFFFF"
                  >
                    {tenantBranding.affiliationBoard || "CBSE"}
                  </text>
                </svg>
              ) : (
                <div className="w-28 h-24 sm:w-32 sm:h-24 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/anvayrobo-logo.png"
                    alt="ANVAYROBO SchoolIQ Logo"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              )}
            </div>

            {/* Official School Name (Automatic) */}
            <h1 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#064579] leading-snug">
              {displaySchoolName}
            </h1>

            <p className="mt-1 text-xs font-semibold text-slate-500">
              {tenantBranding
                ? `${tenantBranding.city ? `${tenantBranding.city}${tenantBranding.state ? `, ${tenantBranding.state}` : ""} • ` : ""}${tenantBranding.affiliationBoard || "Verified"} Campus Portal`
                : "School CRM & AI Operating System • Principal, Teachers & Staff"}
            </p>
          </div>

          {/* Flowing Curved White-to-Blue Wave Transition */}
          <div className="relative bg-gradient-to-br from-[#0264A5] via-[#044982] to-[#042856] flex-1 flex flex-col justify-between px-6 sm:px-10 pt-14 sm:pt-16 pb-6 text-white">
            {/* Curved Wave SVG Overlapping Top of Blue Section */}
            <div className="absolute top-0 left-0 right-0 w-full overflow-hidden leading-none pointer-events-none z-10">
              <svg
                viewBox="0 0 1200 120"
                preserveAspectRatio="none"
                className="w-full h-12 sm:h-16 block"
              >
                <path
                  d="M0,0 L1200,0 L1200,22 C950,92 720,96 490,54 C270,12 110,36 0,92 Z"
                  fill="#FFFFFF"
                />
              </svg>
            </div>

            {/* White Robotics & Hardware Nodes inside the Blue Wave Area */}
            <RoboticsBackdrop variant="panel" />

            {/* Subtle Geometric Ring Graphics */}
            <div className="absolute -left-16 bottom-6 w-56 h-56 rounded-full border-[22px] border-white/[0.05] pointer-events-none" />
            <div className="absolute right-8 -bottom-16 w-48 h-48 rounded-full border-[18px] border-white/[0.05] pointer-events-none" />

            {/* Center Need Help Block */}
            <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center pt-6 pb-4">
              <div className="inline-flex items-center justify-center px-6 py-1.5 rounded-full bg-white text-[#044982] text-xs font-extrabold shadow-md mb-5">
                Need Help?
              </div>

              <div className="space-y-2.5 text-xs text-white/95 font-medium">
                <p className="flex items-center justify-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#00CFE8]" />
                  <span>ANVAYROBO 24/7 Campus &amp; CRM Support Desk</span>
                </p>
                <p className="flex items-center justify-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-[#00CFE8]" />
                  <span>schooliqcrm.anvayrobo.com</span>
                </p>
                <p className="flex items-center justify-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#00CFE8]" />
                  <span className="font-mono">support@anvayrobo.com</span>
                </p>
              </div>
            </div>

            {/* Footer Copyright */}
            <div className="relative z-10 text-center text-[11px] text-white/75 font-medium pt-2">
              Powered by <strong className="text-white">SchoolIQ</strong> &bull; Copyright &copy; {new Date().getFullYear()} ANVAYROBO Technologies Pvt. Ltd.
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT OVERLAPPING WHITE CREDENTIALS CARD (COMPANY LOGO)   */}
        {/* ========================================================= */}
        <div className="w-full max-w-[440px] lg:w-[46%] lg:-ml-12 -mt-6 lg:mt-0 z-20 relative">
          <div className="relative bg-white rounded-[20px] shadow-[0_20px_50px_rgba(15,23,42,0.16)] border border-slate-200/90 px-6 sm:px-8 pt-12 pb-7">

            {/* Floating Top Circular Badge with Company Logo (ANVAYROBO) */}
            <div className="absolute -top-10 left-1/2 -translate-x-1/2">
              <div className="w-20 h-20 rounded-full bg-white shadow-[0_10px_25px_rgba(4,91,158,0.2)] border-2 border-sky-200 flex items-center justify-center p-2 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/anvayrobo-logo.png"
                  alt="ANVAYROBO Company Logo"
                  className="max-w-full max-h-full object-contain scale-110"
                />
              </div>
            </div>

            {/* Feedback Banners */}
            {brandingNotice && !errorMsg && (
              <div className="mb-4 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{brandingNotice}</span>
              </div>
            )}

            {errorMsg && (
              <div className="mb-4 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              {/* FIELD 1: USER ID / EMAIL */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  User Id
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrorMsg("");
                    }}
                    placeholder="Enter your User Id / Email"
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs font-semibold text-slate-900 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0264A5] focus:border-transparent transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* FIELD 2: PASSWORD */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMsg("");
                    }}
                    placeholder="Enter your Password"
                    className="w-full pl-10 pr-10 py-2.5 text-xs font-semibold text-slate-900 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0264A5] focus:border-transparent transition-all placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* FIELD 3: SCHOOL NAME (AUTOMATIC READ-ONLY — NO DROPDOWN) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  School Name
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    readOnly
                    tabIndex={-1}
                    value={displaySchoolName}
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg bg-slate-50 cursor-default focus:outline-none select-none"
                  />
                </div>
              </div>

              {/* FIELD 4: ACADEMIC SESSION (AUTOMATIC READ-ONLY — NO DROPDOWN) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Academic Session
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    readOnly
                    tabIndex={-1}
                    value={displaySession}
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg bg-slate-50 cursor-default focus:outline-none select-none"
                  />
                </div>
              </div>

              {/* SUBMIT BUTTON */}
              <div className="pt-1.5">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="group relative overflow-hidden w-full py-2.5 px-4 rounded-lg font-extrabold text-xs sm:text-sm tracking-wider uppercase text-white bg-gradient-to-r from-[#0264A5] via-[#0374B8] to-[#0284C7] hover:from-[#035B99] hover:via-[#0284C7] hover:to-[#00BFA6] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(2,132,199,0.42)] active:translate-y-0 active:scale-[0.98] transition-all duration-300 shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:hover:translate-y-0"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[260%]"
                  />
                  {isLoading ? (
                    <>
                      <Loader2 className="relative z-10 w-4 h-4 animate-spin" />
                      <span className="relative z-10">Signing In...</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="relative z-10 w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                      <span className="relative z-10">LOGIN</span>
                    </>
                  )}
                </button>
              </div>

              <div className="pt-1 text-center text-[11px] font-semibold text-[#0264A5] flex items-center justify-center gap-2">
                <Link href="#" className="hover:underline">
                  Terms of Service
                </Link>
                <span className="text-slate-300">|</span>
                <Link href="#" className="hover:underline">
                  Privacy Policy
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
