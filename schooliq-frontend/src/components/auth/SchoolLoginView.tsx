"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  MessageCircle,
  Mail,
  ShieldCheck,
  Cpu,
  Bot,
  FlaskConical,
  GraduationCap,
  Sparkles,
  ChevronDown,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import {
  getMasterSchools,
  authenticateSchoolLogin,
  setActiveAuthSession,
} from "@/services/masterAdminStore";
import { SchoolTenant, AuthSession } from "@/types/masterAdmin";

export const SchoolLoginView: React.FC = () => {
  const router = useRouter();

  // Registered Schools
  const [schools, setSchools] = useState<SchoolTenant[]>([]);
  const [selectedSchool, setSelectedSchool] = useState<SchoolTenant | null>(null);

  // Form inputs (Left completely blank for user to input from their dispatch email)
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [schoolCode, setSchoolCode] = useState("ANVAYROBO-01");
  const [academicSession, setAcademicSession] = useState("2026 – 2027");
  const [showPassword, setShowPassword] = useState(false);

  // Status feedback
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Load schools from store on mount
  useEffect(() => {
    const list = getMasterSchools();
    setSchools(list);

    if (typeof window !== "undefined") {
      const host = window.location.hostname.toLowerCase();
      const params = new URLSearchParams(window.location.search);
      const querySchool = params.get("school") || params.get("code");

      let matched: SchoolTenant | undefined;
      if (querySchool) {
        matched = list.find(
          (s) =>
            s.schoolCode.toLowerCase() === querySchool.toLowerCase() ||
            s.id.toLowerCase() === querySchool.toLowerCase()
        );
      } else if (host.includes(".") && !host.startsWith("localhost") && !host.startsWith("127.0.0.1")) {
        const sub = host.split(".")[0];
        matched = list.find(
          (s) =>
            s.branding?.subdomain?.toLowerCase().includes(sub) ||
            s.schoolCode.toLowerCase() === sub
        );
      }

      if (matched) {
        setSelectedSchool(matched);
        setSchoolCode(matched.schoolCode);
        if (matched.academicSession) {
          setAcademicSession(matched.academicSession.includes("–") ? matched.academicSession : `${matched.academicSession.replace("-", " – ")} (Current Active)`);
        }
      } else if (list.length > 0) {
        setSelectedSchool(list[0]);
        setSchoolCode(list[0].schoolCode);
      }
    }
  }, []);

  // When user types userId
  const handleUserIdChange = (val: string) => {
    setUserId(val);
    setErrorMsg("");
  };

  // When school is selected from dropdown
  const handleSchoolSelectChange = (schId: string) => {
    const found = schools.find((s) => s.id === schId || s.schoolCode === schId);
    if (found) {
      setSelectedSchool(found);
      setSchoolCode(found.schoolCode);
      setErrorMsg("");
    }
  };

  // Submit Handler (Pure School User Login)
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setIsLoading(true);

    try {
      // 1. Call Secure Authentication API
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: userId,
          password: password,
          schoolCode: schoolCode,
          academicSession: academicSession,
          mode: "SCHOOL",
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setIsLoading(false);
        setErrorMsg(data.message || "Invalid credentials. Please verify your User ID and password.");
        return;
      }

      // 2. Handle School User Authentication
      const schoolTarget =
        selectedSchool ||
        schools.find((s) => s.schoolCode === schoolCode || s.id === schoolCode) ||
        schools[0];

      const authResult = authenticateSchoolLogin(
        schoolTarget ? schoolTarget.schoolCode : schoolCode,
        userId,
        password
      );

      if (authResult.success) {
        setSuccessMsg(authResult.message || `Welcome to ${schoolTarget?.name || "School"} Portal!`);
        setTimeout(() => {
          router.push("/");
        }, 600);
      } else {
        setIsLoading(false);
        setErrorMsg(authResult.message);
      }
    } catch (err) {
      console.error("Login submission error:", err);
      // Client-side fallback check
      const schoolTarget =
        selectedSchool ||
        schools.find((s) => s.schoolCode === schoolCode || s.id === schoolCode) ||
        schools[0];

      if (schoolTarget) {
        const authResult = authenticateSchoolLogin(
          schoolTarget.schoolCode,
          userId,
          password
        );
        if (authResult.success) {
          setSuccessMsg(authResult.message);
          setTimeout(() => router.push("/"), 600);
          return;
        }
      }

      setIsLoading(false);
      setErrorMsg("Authentication failed. Please verify your credentials or network connection.");
    }
  };

  // Derive acronym or initials from school code or name
  const schoolInitials =
    selectedSchool?.schoolCode ||
    selectedSchool?.name
      ?.split(" ")
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 4)
      .join("")
      .toUpperCase() ||
    "SRPS";

  return (
    <div className="min-h-screen w-full bg-[#EBF2FA] relative flex items-center justify-center p-3 sm:p-6 lg:p-10 overflow-hidden font-sans select-none">
      {/* Background Subtle Educational/Robotics Pattern Grid */}
      <div
        className="absolute inset-0 opacity-[0.045] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(#081B4B 1.5px, transparent 1.5px), radial-gradient(#00BFA6 1.5px, #EBF2FA 1.5px)`,
          backgroundSize: "40px 40px",
          backgroundPosition: "0 0, 20px 20px",
        }}
      />

      {/* Decorative Gradient Glows in Background */}
      <div className="absolute top-[-10%] left-[-5%] w-[45vw] h-[45vw] rounded-full bg-blue-300/30 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[45vw] h-[45vw] rounded-full bg-teal-200/30 blur-[130px] pointer-events-none" />

      {/* MAIN CONTAINER (Glassmorphic Outer Card with 3D Depth) */}
      <div className="relative z-10 w-full max-w-[1140px] bg-white/95 rounded-[32px] sm:rounded-[36px] shadow-[0_25px_70px_rgba(8,27,75,0.18)] border border-white/80 backdrop-blur-xl overflow-hidden p-3 sm:p-5 lg:p-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch">
          
          {/* ========================================================= */}
          {/* LEFT PANEL: SCHOOL BRANDING, UPLOADED LOGO & ECOSYSTEM    */}
          {/* ========================================================= */}
          <div className="lg:col-span-7 rounded-[26px] sm:rounded-[28px] bg-gradient-to-br from-[#06163D] via-[#081B4B] to-[#030E26] text-white p-5 sm:p-7 relative overflow-hidden flex flex-col justify-between shadow-inner">
            
            {/* Flowing Cyber Waves Graphic in Background */}
            <div className="absolute inset-0 pointer-events-none opacity-40">
              <svg className="w-full h-full object-cover" viewBox="0 0 700 700" fill="none" preserveAspectRatio="none">
                <path
                  d="M0,320 C180,240 320,440 700,280 L700,700 L0,700 Z"
                  fill="url(#waveGradient1)"
                  opacity="0.3"
                />
                <path
                  d="M0,420 C220,320 400,520 700,380 L700,700 L0,700 Z"
                  fill="url(#waveGradient2)"
                  opacity="0.4"
                />
                <defs>
                  <linearGradient id="waveGradient1" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#00BFA6" />
                    <stop offset="100%" stopColor="#0052CC" />
                  </linearGradient>
                  <linearGradient id="waveGradient2" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#00CFE8" />
                    <stop offset="100%" stopColor="#081B4B" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            {/* Top Bar: ANVAYROBO Brand Logo & Portal Badge */}
            <div className="relative z-10 flex items-center justify-between pb-3">
              <div className="flex items-center gap-2.5">
                {/* ANVAYROBO Stylized Dual-Triangle Logo */}
                <div className="w-8 h-8 rounded-lg bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center p-1 shadow-sm">
                  <svg viewBox="0 0 40 40" className="w-full h-full" fill="none">
                    <path d="M8 32 L20 8 L32 32 Z" stroke="#00BFA6" strokeWidth="4" strokeLinejoin="round" />
                    <path d="M14 26 L26 26" stroke="#00CFE8" strokeWidth="4" strokeLinecap="round" />
                    <circle cx="20" cy="18" r="3" fill="#00BFA6" />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-black text-sm tracking-widest text-white uppercase">
                      ANVAY<span className="text-[#00BFA6]">ROBO</span>
                    </span>
                  </div>
                  <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#00CFE8] font-bold">
                    AI • Robotics • STEM • Automation
                  </p>
                </div>
              </div>

              {/* Portal Mode Indicator Badge */}
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[10.5px] font-bold text-white/90">
                <span className="w-2 h-2 rounded-full bg-[#00BFA6] animate-pulse" />
                <span>Live School Portal</span>
                {selectedSchool && (
                  <span className="ml-1 px-1.5 py-0.2 rounded bg-[#00CFE8]/20 text-[#00CFE8] text-[9.5px] font-mono">
                    {selectedSchool.schoolCode}
                  </span>
                )}
              </div>
            </div>

            {/* School Crest / Uploaded R2 Logo, Name & Address */}
            <div className="relative z-10 text-center my-3 sm:my-4 flex flex-col items-center">
              {/* Dynamic Logo Container */}
              <div className="mb-3">
                {selectedSchool?.branding?.logoUrl ? (
                  <div className="relative w-22 h-22 sm:w-26 sm:h-26 rounded-2xl bg-white p-2.5 flex items-center justify-center shadow-[0_10px_35px_rgba(0,191,166,0.35)] border-2 border-white/95 ring-4 ring-[#00BFA6]/20 transition-all hover:scale-105">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedSchool.branding.logoUrl}
                      alt={`${selectedSchool.name} Official Logo`}
                      className="max-h-full max-w-full object-contain drop-shadow-sm"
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
                    <span className="absolute -bottom-2 px-2 py-0.5 rounded-full bg-gradient-to-r from-[#0052CC] to-[#00BFA6] text-white text-[8px] font-bold uppercase tracking-wider shadow-sm">
                      Official Emblem
                    </span>
                  </div>
                ) : (
                  /* Elegant Fallback Shield Crest with Real School Code / Initials */
                  <div className="relative w-20 h-22 sm:w-24 sm:h-26 rounded-2xl p-1 flex items-center justify-center">
                    <svg viewBox="0 0 100 110" className="w-22 h-24 drop-shadow-[0_6px_18px_rgba(0,191,166,0.4)]">
                      {/* Golden Laurel branches */}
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
                      {/* Inner Shield */}
                      <path
                        d="M26 22 L74 22 C74 22 76 65 50 88 C24 65 26 22 26 22 Z"
                        fill="#0C2B68"
                        stroke="#00CFE8"
                        strokeWidth="2.5"
                      />
                      {/* Sun & Book inside Shield */}
                      <circle cx="50" cy="40" r="8" fill="#F4B400" />
                      <path d="M38 58 Q50 52 62 58 Q50 64 38 58 Z" fill="#FFFFFF" />
                      <path d="M50 54 L50 64" stroke="#0C2B68" strokeWidth="1.5" />
                      <text x="50" y="32" fontSize="6.5" fontWeight="900" textAnchor="middle" fill="#FFFFFF">
                        {schoolInitials}
                      </text>
                      {/* Ribbon at bottom */}
                      <path
                        d="M24 88 L50 84 L76 88 L70 96 L50 92 L30 96 Z"
                        fill="#00BFA6"
                        stroke="#FFFFFF"
                        strokeWidth="0.8"
                      />
                      <text x="50" y="91" fontSize="4.5" fontWeight="bold" textAnchor="middle" fill="#081B4B">
                        {selectedSchool?.board ? `${selectedSchool.board} BOARD` : "ज्ञानं परमं भूषणम्"}
                      </text>
                    </svg>
                  </div>
                )}
              </div>

              {/* School Official Name */}
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white drop-shadow-sm max-w-md">
                {selectedSchool?.name || "Shree Ram Public School"}
              </h1>

              {/* Campus Address & Board Details */}
              <p className="text-xs sm:text-[13px] text-teal-200/90 font-medium mt-1 tracking-wide max-w-sm">
                {selectedSchool?.campusAddress
                  ? `${selectedSchool.campusAddress}${selectedSchool.city ? `, ${selectedSchool.city}` : ""}`
                  : "Chachri Dadri, Haryana"}
              </p>

              {/* Affiliation / Tagline Pill */}
              <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10.5px] text-teal-100 font-semibold">
                <span>{selectedSchool?.board || "CBSE"} Affiliated Institution</span>
                {selectedSchool?.affiliationNumber && (
                  <span className="font-mono text-cyan-300">({selectedSchool.affiliationNumber})</span>
                )}
              </div>

              {selectedSchool?.branding?.tagline && (
                <p className="text-[11px] text-teal-300/80 italic mt-1 font-serif">
                  &ldquo;{selectedSchool.branding.tagline}&rdquo;
                </p>
              )}
            </div>

            {/* 4 Feature Circular Badges */}
            <div className="relative z-10 grid grid-cols-4 gap-2 my-3 text-center">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/10 border border-[#00BFA6]/40 flex items-center justify-center text-[#00CFE8] shadow-[0_0_15px_rgba(0,191,166,0.2)] hover:scale-105 transition-transform">
                  <Bot className="w-5 h-5 text-[#00BFA6]" />
                </div>
                <span className="text-[10px] sm:text-[11px] font-bold text-white/90 mt-1.5 leading-tight">
                  Robotics<br />Lab
                </span>
              </div>

              <div className="flex flex-col items-center">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/10 border border-[#00BFA6]/40 flex items-center justify-center text-[#00CFE8] shadow-[0_0_15px_rgba(0,191,166,0.2)] hover:scale-105 transition-transform">
                  <Cpu className="w-5 h-5 text-[#00CFE8]" />
                </div>
                <span className="text-[10px] sm:text-[11px] font-bold text-white/90 mt-1.5 leading-tight">
                  AI &amp; Coding<br />Programs
                </span>
              </div>

              <div className="flex flex-col items-center">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/10 border border-[#00BFA6]/40 flex items-center justify-center text-[#00CFE8] shadow-[0_0_15px_rgba(0,191,166,0.2)] hover:scale-105 transition-transform">
                  <FlaskConical className="w-5 h-5 text-[#00BFA6]" />
                </div>
                <span className="text-[10px] sm:text-[11px] font-bold text-white/90 mt-1.5 leading-tight">
                  STEM<br />Learning
                </span>
              </div>

              <div className="flex flex-col items-center">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/10 border border-[#00BFA6]/40 flex items-center justify-center text-[#00CFE8] shadow-[0_0_15px_rgba(0,191,166,0.2)] hover:scale-105 transition-transform">
                  <GraduationCap className="w-5 h-5 text-[#00CFE8]" />
                </div>
                <span className="text-[10px] sm:text-[11px] font-bold text-white/90 mt-1.5 leading-tight">
                  Holistic<br />Education
                </span>
              </div>
            </div>

            {/* Bottom Row: AI Mascot Robot + Need Help Desk Contacts */}
            <div className="relative z-10 pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Cute 3D AI Robot Mascot SVG with glowing orbital ring */}
              <div className="flex items-center gap-3 shrink-0">
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-2 border-[#00CFE8]/60 blur-[1px] rotate-45 scale-105 animate-pulse" />
                  <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-18 sm:h-18 drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)]">
                    <rect x="25" y="20" width="50" height="36" rx="14" fill="#FFFFFF" />
                    <line x1="50" y1="12" x2="50" y2="20" stroke="#00BFA6" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="50" cy="10" r="3.5" fill="#00CFE8" />
                    <rect x="30" y="26" width="40" height="24" rx="8" fill="#081B4B" />
                    <ellipse cx="40" cy="38" rx="4.5" ry="5.5" fill="#00CFE8" />
                    <ellipse cx="60" cy="38" rx="4.5" ry="5.5" fill="#00CFE8" />
                    <rect x="32" y="58" width="36" height="32" rx="10" fill="#FFFFFF" />
                    <rect x="40" y="66" width="20" height="15" rx="5" fill="#E8F9F7" />
                    <path d="M45 78 L50 69 L55 78 Z" fill="#00BFA6" />
                    <path d="M68 64 C76 64 82 56 80 50 C78 46 72 48 70 54" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" />
                    <circle cx="79" cy="48" r="4" fill="#00BFA6" />
                    <path d="M32 64 C24 64 20 72 22 78" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" />
                  </svg>
                </div>

                <div className="hidden sm:block">
                  <span className="text-[10px] uppercase tracking-wider text-[#00CFE8] font-bold block">
                    AI Campus Copilot
                  </span>
                  <p className="text-xs font-bold text-white">Smart Cloud ERP</p>
                </div>
              </div>

              {/* Need Help Contacts Card */}
              <div className="flex-1 w-full sm:w-auto text-left sm:text-right bg-white/5 sm:bg-transparent p-3 sm:p-0 rounded-2xl border border-white/10 sm:border-0">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#081B4B] text-[10.5px] font-black shadow-xs mb-1.5">
                  <span>🎧</span>
                  <span>Need Help?</span>
                </div>

                <div className="space-y-0.5 text-[10.5px] text-white/80 font-medium">
                  <p className="flex items-center justify-start sm:justify-end gap-1.5">
                    <Phone className="w-3 h-3 text-[#00BFA6]" />
                    <span>+91-9599773499 &nbsp; +91-9891009943/44</span>
                  </p>
                  <p className="flex items-center justify-start sm:justify-end gap-1.5">
                    <MessageCircle className="w-3 h-3 text-[#00CFE8]" />
                    <span>+91-9220400364 &nbsp; +91-9220400906</span>
                  </p>
                  <p className="flex items-center justify-start sm:justify-end gap-1.5">
                    <Mail className="w-3 h-3 text-teal-300" />
                    <span className="font-mono text-teal-200">helpdesk@campuspro.in</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Copyright Text */}
            <div className="relative z-10 pt-2 text-center text-[10.5px] text-white/60 font-medium">
              Powered by <strong className="text-white font-bold">SchoolIQ</strong> | An <strong className="text-[#00BFA6] font-bold">ANVAYROBO</strong> Product
            </div>
          </div>

          {/* ========================================================= */}
          {/* RIGHT PANEL: DEDICATED SCHOOL MEMBER LOGIN CARD          */}
          {/* ========================================================= */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="relative bg-white rounded-[26px] sm:rounded-[28px] border border-slate-200/90 shadow-[0_15px_40px_rgba(8,27,75,0.08)] p-6 sm:p-8">
              
              {/* Floating Top Badge with Cyan Glow (Graduation Cap Icon) */}
              <div className="absolute -top-7 left-1/2 -translate-x-1/2">
                <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#00BFA6] to-[#00CFE8] p-1 shadow-[0_8px_20px_rgba(0,191,166,0.4)] flex items-center justify-center">
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-[#00BFA6]">
                    <GraduationCap className="w-7 h-7 text-[#00BFA6]" />
                  </div>
                </div>
              </div>

              {/* Title & Subtitle */}
              <div className="pt-3 text-center">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                  School Member Login
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Enter your registered credentials to access your school portal
                </p>
              </div>

              {/* Alert Feedback Messages */}
              {errorMsg && (
                <div className="mt-3.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="mt-3.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-start gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleLogin} className="mt-4 space-y-3.5">
                
                {/* FIELD 1: USER ID */}
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1">
                    <User className="w-3.5 h-3.5 text-[#00BFA6]" />
                    <span>User Id / Email</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={userId}
                      onChange={(e) => handleUserIdChange(e.target.value)}
                      placeholder="e.g. principal@school.edu.in"
                      className="w-full px-3.5 py-2.5 text-xs font-semibold text-slate-900 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00BFA6] focus:border-transparent transition-all placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {/* FIELD 2: PASSWORD */}
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1">
                    <Lock className="w-3.5 h-3.5 text-[#00BFA6]" />
                    <span>Password</span>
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
                      placeholder="Enter your Password"
                      className="w-full pl-3.5 pr-10 py-2.5 text-xs font-semibold text-slate-900 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00BFA6] focus:border-transparent transition-all placeholder:text-slate-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* FIELD 3: SCHOOL NAME (DROPDOWN OR DISPLAY) */}
                <div>
                  <label className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1">
                    <span className="flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#00BFA6]" />
                      <span>School Name</span>
                    </span>
                    {selectedSchool && (
                      <span className="text-[10px] text-blue-600 font-mono font-bold">
                        Code: {selectedSchool.schoolCode}
                      </span>
                    )}
                  </label>

                  {schools.length > 1 ? (
                    <div className="relative">
                      <select
                        value={selectedSchool?.id || ""}
                        onChange={(e) => handleSchoolSelectChange(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs font-bold text-slate-900 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00BFA6] appearance-none cursor-pointer pr-8"
                      >
                        {schools.map((sch) => (
                          <option key={sch.id} value={sch.id}>
                            {sch.name} ({sch.schoolCode})
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  ) : (
                    <input
                      type="text"
                      readOnly
                      value={selectedSchool?.name || "Shree Ram Public School"}
                      className="w-full px-3.5 py-2.5 text-xs font-bold text-slate-800 border border-slate-200 rounded-xl bg-slate-50/60"
                    />
                  )}
                </div>

                {/* FIELD 4: ACADEMIC SESSION */}
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1">
                    <Calendar className="w-3.5 h-3.5 text-[#00BFA6]" />
                    <span>Academic Session</span>
                  </label>
                  <div className="relative">
                    <select
                      value={academicSession}
                      onChange={(e) => setAcademicSession(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs font-bold text-slate-900 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00BFA6] appearance-none cursor-pointer pr-8"
                    >
                      <option value="2026 – 2027">2026 – 2027 (Current Active)</option>
                      <option value="2025 – 2026">2025 – 2026 (Archived)</option>
                      <option value="2027 – 2028">2027 – 2028 (Upcoming)</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                {/* SUBMIT BUTTON */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 px-4 rounded-xl font-black text-xs sm:text-sm tracking-wider uppercase text-white bg-gradient-to-r from-[#0052CC] via-[#083D8D] to-[#00BFA6] hover:opacity-95 active:scale-[0.99] transition-all shadow-[0_8px_20px_rgba(0,191,166,0.35)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Verifying Credentials...</span>
                      </>
                    ) : (
                      <>
                        <LogIn className="w-4 h-4" />
                        <span>LOGIN TO SCHOOL PORTAL</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Footer Links: Terms of Service & Privacy Policy */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-3 text-[11px] font-semibold text-slate-500">
                  <Link href="#" className="hover:text-[#00BFA6] transition-colors">
                    Terms of Service
                  </Link>
                  <span className="text-slate-300">|</span>
                  <Link href="#" className="hover:text-[#00BFA6] transition-colors">
                    Privacy Policy
                  </Link>
                </div>
              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
