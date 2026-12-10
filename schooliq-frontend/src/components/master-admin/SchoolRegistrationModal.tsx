"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import {
  PLATFORM_MODULES,
  ModuleKey,
  BoardAffiliation,
  SubscriptionPlan,
  SchoolTenant,
} from "@/types/masterAdmin";
import { syncSchoolsFromDb } from "@/services/masterAdminStore";
import { getAppBaseUrl } from "@/lib/utils";

interface SchoolRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSchoolRegistered: (school: SchoolTenant) => void;
}

export const SchoolRegistrationModal: React.FC<SchoolRegistrationModalProps> = ({
  isOpen,
  onClose,
  onSchoolRegistered,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Form Fields
  const [schoolName, setSchoolName] = useState("");
  const [schoolCode, setSchoolCode] = useState("");
  const [tagline, setTagline] = useState("");
  const [board, setBoard] = useState<BoardAffiliation>("CBSE");
  const [udiseNumber, setUdiseNumber] = useState("");

  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [principalName, setPrincipalName] = useState("");

  const [adminUsername, setAdminUsername] = useState("");
  const [adminPasswordPreview, setAdminPasswordPreview] = useState(() => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789#@";
    let pwd = "SIQ-";
    for (let i = 0; i < 8; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pwd;
  });
  const [plan, setPlan] = useState<SubscriptionPlan>("Enterprise");
  const [studentCapacity, setStudentCapacity] = useState(2500);
  const [staffCapacity, setStaffCapacity] = useState(150);

  // Selected Modules (default: all core)
  const [selectedModules, setSelectedModules] = useState<ModuleKey[]>([
    "admissions",
    "academics",
    "attendance",
    "staff",
    "finance",
    "reports",
  ]);

  // Hardware Entitlements
  const [posiflowScanner, setPosiflowScanner] = useState(true);
  const [realtimeBiometrics, setRealtimeBiometrics] = useState(true);
  const [rfidGate, setRfidGate] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredSchool, setRegisteredSchool] = useState<SchoolTenant | null>(null);

  // Auto-generate schoolCode when schoolName changes if empty
  const handleNameChange = (val: string) => {
    setSchoolName(val);
    if (!schoolCode) {
      const generated = val
        .replace(/[^a-zA-Z0-9\s]/g, "")
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 6);
      if (generated.length >= 2) {
        setSchoolCode(`${generated}-01`);
      }
    }
  };

  const toggleModule = (modKey: ModuleKey) => {
    setSelectedModules((prev) =>
      prev.includes(modKey) ? prev.filter((m) => m !== modKey) : [...prev, modKey]
    );
  };

  const handleSelectAllModules = () => {
    setSelectedModules(PLATFORM_MODULES.map((m) => m.key));
  };

  const handleDeselectAllModules = () => {
    setSelectedModules(["admissions"]); // Keep minimum
  };

  const handleGeneratePassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789#@";
    let pwd = "SIQ-";
    for (let i = 0; i < 6; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setAdminPasswordPreview(pwd);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolName || !schoolCode || !adminUsername) return;

    setIsSubmitting(true);
    const today = new Date().toISOString().split("T")[0];
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);

    const payload = {
      schoolCode: schoolCode.trim().toUpperCase(),
      name: schoolName.trim(),
      board,
      udiseNumber: udiseNumber.trim() || undefined,
      schoolCategory: "Co-Educational" as const,
      schoolType: "Day School" as const,
      mediumOfInstruction: "English" as const,

      campusAddress: address.trim() || "Institutional Area",
      city: city.trim() || "New Delhi",
      state: state.trim() || "Delhi",
      postalCode: postalCode.trim() || "110001",

      totalClassrooms: 30,
      studentCapacity: Number(studentCapacity) || 1000,
      currentStudentCount: 0,
      staffCapacity: Number(staffCapacity) || 80,
      currentStaffCount: 0,

      principalName: principalName.trim() || "Principal",
      principalEmail: adminUsername.trim().toLowerCase(),
      principalPhone: contactPhone.trim() || "",
      contactEmail: (contactEmail.trim() || adminUsername.trim()).toLowerCase(),
      contactPhone: contactPhone.trim() || "",

      status: "Active" as const,
      plan,
      academicSession: "2026-2027",
      sessionStartMonth: "April" as const,
      subscriptionStartDate: today,
      subscriptionEndDate: nextYear.toISOString().split("T")[0],
      enabledModules: selectedModules,
      hardwareEntitlements: {
        posiflowScannerEnabled: posiflowScanner,
        realtimeBiometricsEnabled: realtimeBiometrics,
        rfidGateBoomBarrier: rfidGate,
        gpsTrackingEnabled: true,
      },
      adminUsername: adminUsername.trim().toLowerCase(),
      adminPasswordPreview: adminPasswordPreview.trim(),
    };

    try {
      const dbRes = await fetch("/api/master/schools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, sendOnboardingEmail: false }),
      });

      const dbData = await dbRes.json().catch(() => ({}));
      if (!dbRes.ok || !dbData.success) {
        throw new Error(
          dbData.message || dbData.error || "Failed to save school in database."
        );
      }

      await syncSchoolsFromDb();

      const newTenant: SchoolTenant = {
        ...payload,
        id: dbData.tenant?.id || `db-${Date.now()}`,
        enabledModules: (dbData.tenant?.enabledModules ||
          payload.enabledModules) as ModuleKey[],
        createdAt: new Date().toISOString().split("T")[0],
      };

      // Dispatch single onboarding email via Resend
      try {
        await fetch("/api/master/send-onboarding-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            schoolName: newTenant.name,
            schoolCode: newTenant.schoolCode,
            principalName: newTenant.principalName,
            adminUsername: newTenant.adminUsername,
            adminPasswordPreview: newTenant.adminPasswordPreview,
            plan: newTenant.plan,
            enabledModules: newTenant.enabledModules,
            contactEmail: newTenant.contactEmail || newTenant.adminUsername,
            loginUrl: `${getAppBaseUrl()}/portal/${encodeURIComponent(
              newTenant.schoolCode
            )}`,
          }),
        });
      } catch (emailErr) {
        console.warn("Resend onboarding email warning:", emailErr);
      }

      setIsSubmitting(false);
      setRegisteredSchool(newTenant);
      onSchoolRegistered(newTenant);
    } catch (err: unknown) {
      setIsSubmitting(false);
      alert(
        err instanceof Error
          ? err.message
          : "Database error while onboarding school."
      );
    }
  };

  const resetForm = () => {
    setStep(1);
    setSchoolName("");
    setSchoolCode("");
    setTagline("");
    setCity("");
    setContactEmail("");
    setAdminUsername("");
    setRegisteredSchool(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={resetForm}
      title="Provision & Onboard New School Tenant"
      size="xl"
    >
      {registeredSchool ? (
        /* SUCCESS CONFIRMATION STEP */
        <div className="p-6 text-center space-y-6">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <h3 className="text-xl font-bold text-slate-900">
              {registeredSchool.name} Successfully Provisioned!
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Multi-tenant workspace initialized. School credentials and module entitlements are active.
            </p>
          </div>

          {/* Credentials Card for Sharing with Principal */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-left max-w-lg mx-auto shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Official School Credentials
              </span>
              <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Tenant Active
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-3 text-xs">
              <div>
                <span className="text-slate-400 block font-medium">Tenant School Code</span>
                <span className="font-mono font-bold text-blue-700 text-sm">
                  {registeredSchool.schoolCode}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Board Affiliation</span>
                <span className="font-semibold text-slate-800">
                  {registeredSchool.board}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Admin Login Username</span>
                <span className="font-mono font-medium text-slate-800">
                  {registeredSchool.adminUsername}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Temporary Password</span>
                <span className="font-mono font-bold text-amber-600 text-sm">
                  {registeredSchool.adminPasswordPreview}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200">
              <span className="text-[11px] font-bold text-slate-600 block mb-1">
                Dedicated Customized School Login URL (Principal, Teachers &amp; Staff)
              </span>
              <div className="font-mono text-[11px] text-blue-700 bg-white border border-blue-200 px-2.5 py-1.5 rounded-lg break-all select-all">
                {`${getAppBaseUrl()}/portal/${encodeURIComponent(registeredSchool.schoolCode)}`}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200">
              <span className="text-[11px] font-bold text-slate-500 block mb-1">
                Active Modules ({registeredSchool.enabledModules.length})
              </span>
              <div className="flex flex-wrap gap-1">
                {registeredSchool.enabledModules.map((m) => (
                  <span
                    key={m}
                    className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-3">
            <Button
              variant="outline"
              onClick={() => {
                const creds = `SchoolIQ Login Details:\nSchool: ${registeredSchool.name}\nSchool Code: ${registeredSchool.schoolCode}\nLogin: ${registeredSchool.adminUsername}\nPassword: ${registeredSchool.adminPasswordPreview}\nLogin URL: ${getAppBaseUrl()}/portal/${encodeURIComponent(registeredSchool.schoolCode)}`;
                navigator.clipboard.writeText(creds);
                alert("Credentials copied to clipboard!");
              }}
            >
              Copy Credentials to Clipboard
            </Button>
            <Button onClick={resetForm}>
              Done & Return to Directory
            </Button>
          </div>
        </div>
      ) : (
        /* WIZARD STEPS */
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Step Indicator */}
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            {[
              { num: 1 as const, label: "School Identity" },
              { num: 2 as const, label: "Campus & Contact" },
              { num: 3 as const, label: "Admin Credentials" },
              { num: 4 as const, label: "Module Entitlements" },
            ].map((s) => (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                className={`flex items-center gap-2 text-xs font-bold transition-colors ${step === s.num
                    ? "text-blue-600"
                    : step > s.num
                      ? "text-emerald-600"
                      : "text-slate-400"
                  }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step === s.num
                      ? "bg-blue-600 text-white shadow-xs"
                      : step > s.num
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                >
                  {s.num}
                </div>
                <span className="hidden sm:inline">{s.label}</span>
              </button>
            ))}
          </div>

          {/* STEP 1: Basic Identity */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    School / Institution Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Modern Cambridge International School"
                    value={schoolName}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Unique Tenant Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MCIS-01 or DPS-VK"
                    value={schoolCode}
                    onChange={(e) => setSchoolCode(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono font-bold tracking-wider uppercase text-blue-700"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Used by teachers, staff, and students during login.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Board Affiliation
                  </label>
                  <select
                    value={board}
                    onChange={(e) => setBoard(e.target.value as BoardAffiliation)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  >
                    <option value="CBSE">CBSE (Central Board)</option>
                    <option value="ICSE">ICSE / ISC</option>
                    <option value="IB">IB (International Baccalaureate)</option>
                    <option value="Cambridge">Cambridge International (CIE)</option>
                    <option value="State Board">State Board</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    UDISE+ Number (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 09100405201"
                    value={udiseNumber}
                    onChange={(e) => setUdiseNumber(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tagline / Motto
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Inspiring Future Leaders"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Campus & Contact */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Principal / Head of School
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Anjali Mehta"
                    value={principalName}
                    onChange={(e) => setPrincipalName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Official Contact Phone <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    placeholder="+91 98112 34567"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Official Communication Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. info@mcischool.edu.in"
                    value={contactEmail}
                    onChange={(e) => {
                      setContactEmail(e.target.value);
                      if (!adminUsername) setAdminUsername(e.target.value);
                    }}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Campus Address
                  </label>
                  <input
                    type="text"
                    placeholder="Plot No. 12, Institutional Area"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    placeholder="e.g. Noida / Mumbai / Bengaluru"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    placeholder="e.g. Delhi / Maharashtra / Karnataka"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Postal / PIN Code</label>
                  <input
                    type="text"
                    placeholder="e.g. 110001"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Admin Credentials & Plan */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Master School Admin Username / Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="principal@yourschool.edu.in"
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono font-medium"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    The principal or primary system administrator will use this to sign in.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Initial Password
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={adminPasswordPreview}
                      onChange={(e) => setAdminPasswordPreview(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono font-bold text-slate-800"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleGeneratePassword}
                      className="shrink-0 text-xs"
                    >
                      Regenerate
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    SaaS Subscription Tier
                  </label>
                  <select
                    value={plan}
                    onChange={(e) => setPlan(e.target.value as SubscriptionPlan)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  >
                    <option value="Enterprise">Enterprise (Full Suite + Priority Support)</option>
                    <option value="Standard">Standard (Core Academic + Attendance)</option>
                    <option value="Starter">Starter (Basic Admissions & Students)</option>
                    <option value="Custom">Custom Enterprise Contract</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Licensed Student Capacity
                  </label>
                  <input
                    type="number"
                    min="50"
                    max="20000"
                    value={studentCapacity}
                    onChange={(e) => setStudentCapacity(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Licensed Staff / Faculty Capacity
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="1000"
                    value={staffCapacity}
                    onChange={(e) => setStaffCapacity(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Module Entitlements & Hardware */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">
                      Select Permitted Modules for this School
                    </h4>
                    <p className="text-xs text-slate-500">
                      Unselected modules will be locked / hidden in the school&apos;s navigation bar.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleSelectAllModules}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Select All
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={handleDeselectAllModules}
                      className="text-xs font-semibold text-slate-500 hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
                  {PLATFORM_MODULES.map((mod) => {
                    const isChecked = selectedModules.includes(mod.key);
                    return (
                      <label
                        key={mod.key}
                        onClick={() => toggleModule(mod.key)}
                        className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${isChecked
                            ? "bg-blue-50/60 border-blue-300 shadow-2xs"
                            : "bg-white border-slate-200 hover:border-slate-300 opacity-70"
                          }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => { }} // Handled by label click
                          className="mt-1 w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">
                              {mod.name}
                            </span>
                            {mod.isPopular && (
                              <span className="px-1.5 py-0.2 text-[9px] font-bold rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                                Core
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                            {mod.description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Hardware Entitlements */}
              <div className="pt-4 border-t border-slate-200">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                  Hardware & Biometric Devices Permitted
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={posiflowScanner}
                      onChange={(e) => setPosiflowScanner(e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                    />
                    <span>Posiflow T-6900 USB Scanner</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={realtimeBiometrics}
                      onChange={(e) => setRealtimeBiometrics(e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                    />
                    <span>Realtime Pro 304 Mini Face</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rfidGate}
                      onChange={(e) => setRfidGate(e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                    />
                    <span>RFID Gate & Boom Barrier</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <div>
              {step > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
                >
                  Previous
                </Button>
              )}
            </div>

            <div className="flex gap-2">
              <Button type="button" variant="ghost" onClick={resetForm}>
                Cancel
              </Button>

              {step < 4 ? (
                <Button
                  type="button"
                  onClick={() => setStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)}
                >
                  Next Step
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={isSubmitting || !schoolName || !schoolCode || !adminUsername}
                >
                  {isSubmitting ? "Provisioning Tenant..." : "Complete Registration & Launch"}
                </Button>
              )}
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
};
