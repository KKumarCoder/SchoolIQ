"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  Save,
  RotateCcw,
  CheckCircle2,
  Copy,
  ExternalLink,
  Search,
  Camera,
  Trash2,
  KeyRound,
  Eye,
  EyeOff,
  Sparkles,
  Layers,
  Cpu,
  MapPin,
  Landmark,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { QRCodeImage } from "@/components/common/QRCodeImage";
import {
  PLATFORM_MODULES,
  ModuleKey,
  BoardAffiliation,
  SubscriptionPlan,
  SchoolCategory,
  SchoolType,
  SchoolTenant,
} from "@/types/masterAdmin";
import { registerNewSchoolTenant } from "@/services/masterAdminStore";

type RegistrationTab =
  | "identity"
  | "campus"
  | "contacts"
  | "modules"
  | "hardware"
  | "bank"
  | "credentials";

export const SchoolRegistrationFormView: React.FC = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<RegistrationTab>("identity");

  // Header Master Card Fields
  const [session, setSession] = useState("2026-2027");
  const [sessionStartMonth, setSessionStartMonth] = useState<"April" | "June">("April");
  const [regDate, setRegDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [regType, setRegType] = useState("Enterprise Annual Contract");
  const [leadSearch, setLeadSearch] = useState("");
  const [hasLogo, setHasLogo] = useState(false);

  // Tab 1: Institutional Identity
  const [schoolName, setSchoolName] = useState("");
  const [schoolCode, setSchoolCode] = useState("");
  const [legalName, setLegalName] = useState("");
  const [trustSocietyName, setTrustSocietyName] = useState("");
  const [board, setBoard] = useState<BoardAffiliation>("CBSE");
  const [affiliationNo, setAffiliationNo] = useState("");
  const [udiseNumber, setUdiseNumber] = useState("");
  const [schoolCategory, setSchoolCategory] = useState<SchoolCategory>("Co-Educational");
  const [schoolType, setSchoolType] = useState<SchoolType>("Day School");
  const [mediumOfInstruction, setMediumOfInstruction] = useState<"English" | "Hindi" | "Bilingual">("English");

  // Tab 2: Campus & Infrastructure
  const [campusAddress, setCampusAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [villageOrSector, setVillageOrSector] = useState("");
  const [city, setCity] = useState("New Delhi");
  const [district, setDistrict] = useState("South Delhi");
  const [state, setState] = useState("Delhi");
  const [postalCode, setPostalCode] = useState("110001");
  const [latitude, setLatitude] = useState("28.6139");
  const [longitude, setLongitude] = useState("77.2090");
  const [totalClassrooms, setTotalClassrooms] = useState(45);
  const [studentCapacity, setStudentCapacity] = useState(2500);
  const [staffCapacity, setStaffCapacity] = useState(150);
  const [totalBusFleet, setTotalBusFleet] = useState(16);

  // Tab 3: Key Stakeholders & Contacts
  const [principalName, setPrincipalName] = useState("");
  const [principalEmail, setPrincipalEmail] = useState("");
  const [principalPhone, setPrincipalPhone] = useState("+91 98110 12345");
  const [chairmanName, setChairmanName] = useState("");
  const [chairmanContact, setChairmanContact] = useState("");
  const [chiefAccountantName, setChiefAccountantName] = useState("");
  const [chiefAccountantContact, setChiefAccountantContact] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("+91 11 26001122");
  const [schoolWebsite, setSchoolWebsite] = useState("");

  // Tab 4: All 12 Platform Modules Entitlements
  const [selectedModules, setSelectedModules] = useState<ModuleKey[]>([
    "admissions",
    "sis",
    "academics",
    "timetable",
    "attendance",
    "staff",
    "finance",
    "reports",
  ]);

  // Tab 5: Hardware & Biometric IoT
  const [posiflowScanner, setPosiflowScanner] = useState(true);
  const [realtimeBiometrics, setRealtimeBiometrics] = useState(true);
  const [realtimeTerminalSerial, setRealtimeTerminalSerial] = useState("RSS20240475119");
  const [rfidGate, setRfidGate] = useState(false);
  const [gpsTracking, setGpsTracking] = useState(true);

  // Tab 6: Bank & Custom Branding
  const [accountName, setAccountName] = useState("");
  const [bankName, setBankName] = useState("HDFC Bank");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [branch, setBranch] = useState("");
  const [upiVpa, setUpiVpa] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#081B4B");
  const [secondaryColor, setSecondaryColor] = useState("#00BFA6");
  const [tagline, setTagline] = useState("");
  const [subdomain, setSubdomain] = useState("");

  // Tab 7: Super Admin Credentials
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPasswordPreview, setAdminPasswordPreview] = useState("SchoolIQ@2026!");
  const [showPassword, setShowPassword] = useState(true);
  const [plan, setPlan] = useState<SubscriptionPlan>("Enterprise");
  const [contractValueInr, setContractValueInr] = useState(350000);
  const [sendWhatsAppOnCreate, setSendWhatsAppOnCreate] = useState(true);

  // Status & Modal
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredTenant, setRegisteredTenant] = useState<SchoolTenant | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [copiedStatus, setCopiedStatus] = useState(false);

  // Auto-generate school code and username when school name changes
  const handleSchoolNameChange = (val: string) => {
    setSchoolName(val);
    if (!schoolCode) {
      const initials = val
        .replace(/[^a-zA-Z0-9\s]/g, "")
        .split(" ")
        .filter(Boolean)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 6);
      if (initials.length >= 2) {
        const genCode = `${initials}-01`;
        setSchoolCode(genCode);
        if (!subdomain) {
          setSubdomain(`${initials.toLowerCase()}.schooliq.in`);
        }
      }
    }
  };

  const handlePrincipalEmailChange = (val: string) => {
    setPrincipalEmail(val);
    if (!adminUsername) {
      setAdminUsername(val);
    }
    if (!contactEmail) {
      setContactEmail(val);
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
    setSelectedModules(["admissions", "sis", "attendance"]);
  };

  const handleRegeneratePassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$";
    let pwd = "SIQ-";
    for (let i = 0; i < 7; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setAdminPasswordPreview(pwd);
  };

  // Form Submit Handler
  const handleSaveSchool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolName.trim() || !schoolCode.trim() || !adminUsername.trim()) {
      alert("Please fill in mandatory fields: School Name, Tenant Code, and Admin Login Username.");
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const today = new Date().toISOString().split("T")[0];
      const nextYear = new Date();
      nextYear.setFullYear(nextYear.getFullYear() + 1);

      const newTenant = registerNewSchoolTenant({
        schoolCode: schoolCode.trim().toUpperCase(),
        name: schoolName.trim(),
        legalName: legalName.trim() || schoolName.trim(),
        trustSocietyName: trustSocietyName.trim() || `${schoolName.trim()} Educational Trust`,
        board,
        affiliationNumber: affiliationNo.trim() || undefined,
        udiseNumber: udiseNumber.trim() || undefined,
        schoolCategory,
        schoolType,
        mediumOfInstruction,

        campusAddress: campusAddress.trim() || "Institutional Area",
        landmark: landmark.trim() || undefined,
        villageOrSector: villageOrSector.trim() || undefined,
        city: city.trim() || "New Delhi",
        district: district.trim() || undefined,
        state: state.trim() || "Delhi",
        postalCode: postalCode.trim() || "110001",
        latitude: latitude.trim() || undefined,
        longitude: longitude.trim() || undefined,

        totalClassrooms: Number(totalClassrooms) || 30,
        studentCapacity: Number(studentCapacity) || 2000,
        currentStudentCount: 0,
        staffCapacity: Number(staffCapacity) || 100,
        currentStaffCount: 0,
        totalBusFleet: Number(totalBusFleet) || 10,

        principalName: principalName.trim() || "Principal",
        principalEmail: principalEmail.trim() || adminUsername.trim(),
        principalPhone: principalPhone.trim(),
        chairmanName: chairmanName.trim() || undefined,
        chairmanContact: chairmanContact.trim() || undefined,
        chiefAccountantName: chiefAccountantName.trim() || undefined,
        chiefAccountantContact: chiefAccountantContact.trim() || undefined,
        contactEmail: contactEmail.trim() || adminUsername.trim(),
        contactPhone: contactPhone.trim(),
        schoolWebsite: schoolWebsite.trim() || undefined,

        status: "Active",
        plan,
        academicSession: session,
        sessionStartMonth,
        subscriptionStartDate: today,
        subscriptionEndDate: nextYear.toISOString().split("T")[0],
        contractValueInr: Number(contractValueInr) || 250000,

        enabledModules: selectedModules,
        hardwareEntitlements: {
          posiflowScannerEnabled: posiflowScanner,
          realtimeBiometricsEnabled: realtimeBiometrics,
          realtimeTerminalSerial: realtimeTerminalSerial.trim() || undefined,
          rfidGateBoomBarrier: rfidGate,
          gpsTrackingEnabled: gpsTracking,
        },
        bankDetails: {
          accountName: accountName.trim() || `${schoolName.trim()} Fee Account`,
          bankName: bankName.trim(),
          accountNumber: accountNumber.trim() || "123456789012",
          ifscCode: ifscCode.trim() || "HDFC0001234",
          branch: branch.trim() || city.trim(),
          upiVpa: upiVpa.trim() || `${schoolCode.toLowerCase()}@hdfcbank`,
        },
        branding: {
          primaryColor,
          secondaryColor,
          tagline: tagline.trim() || undefined,
          subdomain: subdomain.trim() || undefined,
        },
        adminUsername: adminUsername.trim(),
        adminPasswordPreview: adminPasswordPreview.trim(),
      });

      setIsSubmitting(false);
      setRegisteredTenant(newTenant);
      setIsSuccessModalOpen(true);
    }, 700);
  };

  const copyCredentials = () => {
    if (!registeredTenant) return;
    const creds = `*Official SchoolIQ ERP Credentials:*\n🏫 School: ${registeredTenant.name}\n🔑 School Code: ${registeredTenant.schoolCode}\n🌐 Portal Login URL: http://localhost:3000/login\n👤 Admin Username: ${registeredTenant.adminUsername}\n🔒 Password: ${registeredTenant.adminPasswordPreview}\n📦 Active Modules: ${registeredTenant.enabledModules.length} Modules`;
    navigator.clipboard.writeText(creds);
    setCopiedStatus(true);
    setTimeout(() => setCopiedStatus(false), 2000);
  };

  const handleReset = () => {
    if (confirm("Reset all form fields? Any unsaved entries will be cleared.")) {
      setSchoolName("");
      setSchoolCode("");
      setPrincipalName("");
      setPrincipalEmail("");
      setAdminUsername("");
      setActiveTab("identity");
    }
  };

  return (
    <div className="space-y-4 pb-20">
      {/* 1. TOP HEADER WITH ACTION BUTTONS */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/master-admin"
              className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors"
            >
              &larr; Back to Master Console
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-xs font-semibold text-slate-500">School Onboarding</span>
          </div>
          <h1 className="text-lg font-bold text-slate-900 mt-1 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            <span>School Tenant Onboarding &amp; Module Provisioning</span>
          </h1>
          <p className="text-xs text-slate-500">
            Multi-tenant ERP institutional registration, module licensing &amp; administrator credential generation.
          </p>
        </div>

        {/* Action Buttons Top Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReset}
            className="text-xs h-8 border-slate-200 text-slate-700"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1" />
            Reset Form
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setActiveTab("credentials")}
            className="text-xs h-8 border-slate-200 text-slate-700"
          >
            <KeyRound className="w-3.5 h-3.5 mr-1" />
            Jump to Credentials
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleSaveSchool}
            disabled={isSubmitting}
            className="text-xs h-8 bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs"
          >
            <Save className="w-3.5 h-3.5 mr-1" />
            {isSubmitting ? "Provisioning..." : "Save & Launch School"}
          </Button>
        </div>
      </div>

      {/* 2. INSTITUTION MASTER CARD (STUDENT REGISTRATION FORMAT) */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
        <div className="flex flex-col xl:flex-row items-start justify-between gap-4">
          <div className="flex-1 w-full space-y-3">
            {/* Row 1: Session, Code, Date, Board */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Academic Session <span className="text-rose-500">*</span>
                </label>
                <select
                  value={session}
                  onChange={(e) => setSession(e.target.value)}
                  className="w-full h-8 px-2 rounded-md bg-white border border-slate-300 text-slate-800 font-bold focus:outline-hidden focus:border-blue-500"
                >
                  <option>2026-2027</option>
                  <option>2025-2026</option>
                  <option>2027-2028</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Unique Tenant Code <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DPS-RKP or ANVAYROBO-02"
                  value={schoolCode}
                  onChange={(e) => setSchoolCode(e.target.value.toUpperCase())}
                  className="w-full h-8 px-2 rounded-md bg-white border border-slate-300 text-blue-700 font-mono font-bold tracking-wider uppercase focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Onboarding Date
                </label>
                <input
                  type="date"
                  value={regDate}
                  onChange={(e) => setRegDate(e.target.value)}
                  className="w-full h-8 px-2 rounded-md bg-white border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Affiliation Board
                </label>
                <select
                  value={board}
                  onChange={(e) => setBoard(e.target.value as BoardAffiliation)}
                  className="w-full h-8 px-2 rounded-md bg-white border border-slate-300 text-slate-800 font-medium focus:outline-hidden focus:border-blue-500"
                >
                  <option value="CBSE">CBSE (Central Board)</option>
                  <option value="ICSE">ICSE / ISC</option>
                  <option value="IB">IB (International Baccalaureate)</option>
                  <option value="Cambridge">Cambridge International</option>
                  <option value="State Board">State Board</option>
                </select>
              </div>
            </div>

            {/* Row 2: Contract Type, CRM Search, School Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5 text-xs">
              <div className="md:col-span-2">
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Subscription &amp; Contract Tier
                </label>
                <select
                  value={regType}
                  onChange={(e) => setRegType(e.target.value)}
                  className="w-full h-8 px-2 rounded-md bg-white border border-slate-300 text-slate-800 font-medium focus:outline-hidden focus:border-blue-500"
                >
                  <option>Enterprise Annual Contract (All 12 Modules)</option>
                  <option>Standard Academic &amp; Attendance Tier</option>
                  <option>Starter CRM &amp; Student SIS Tier</option>
                  <option>60-Day Full Evaluation Trial</option>
                  <option>Custom Multi-Branch Educational Trust</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Pull Lead from Admissions CRM / Pipeline
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search prospect school name, city or lead ID..."
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                    className="w-full h-8 pl-2 pr-7 rounded-md bg-slate-50 border border-slate-300 text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:border-blue-500"
                  />
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute right-2 top-2.5 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Gender Category
                </label>
                <select
                  value={schoolCategory}
                  onChange={(e) => setSchoolCategory(e.target.value as SchoolCategory)}
                  className="w-full h-8 px-2 rounded-md bg-white border border-slate-300 text-slate-800 font-medium focus:outline-hidden focus:border-blue-500"
                >
                  <option value="Co-Educational">Co-Educational</option>
                  <option value="Boys Only">Boys Only</option>
                  <option value="Girls Only">Girls Only</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Top: School Logo & Crest Card */}
          <div className="shrink-0 flex items-start gap-2 pt-1 border-t xl:border-t-0 xl:border-l border-slate-200 xl:pl-4">
            <div className="text-center">
              <span className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                School Emblem / Logo
              </span>
              <div className="h-24 w-22 rounded-md border border-slate-300 bg-slate-100 flex flex-col items-center justify-center overflow-hidden relative shadow-2xs">
                {hasLogo ? (
                  <div className="flex flex-col items-center justify-center text-blue-600 p-2">
                    <Building2 className="h-10 w-10 text-blue-600" />
                    <span className="text-[9px] text-slate-600 font-bold mt-1">Uploaded</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-400 p-2">
                    <Building2 className="h-8 w-8 text-slate-300" />
                    <span className="text-[9px] text-slate-400 font-semibold mt-1">No Logo</span>
                  </div>
                )}
              </div>
            </div>

            {/* Logo Actions */}
            <div className="flex flex-col gap-1.5 pt-4">
              <button
                type="button"
                onClick={() => setHasLogo(true)}
                title="Upload School Crest / Logo PNG"
                className="h-6.5 w-6.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setHasLogo(false)}
                title="Remove Logo"
                className="h-6.5 w-6.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. SUB-TABS STRIP (STUDENT REGISTRATION BLUE TABS FORMAT) */}
      <div className="flex items-center gap-1 border-b-2 border-blue-600 px-1 overflow-x-auto">
        {[
          { key: "identity", label: "1. Institutional Identity & Board", icon: Building2 },
          { key: "campus", label: "2. Campus & Capacity", icon: MapPin },
          { key: "contacts", label: "3. Key Stakeholders & Contacts", icon: User },
          {
            key: "modules",
            label: `4. Module Access (${selectedModules.length}/12)`,
            icon: Layers,
          },
          { key: "hardware", label: "5. Biometrics & Hardware", icon: Cpu },
          { key: "bank", label: "6. Bank & Branding", icon: Landmark },
          { key: "credentials", label: "7. Admin Credentials Provisioning", icon: KeyRound },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as RegistrationTab)}
              className={`px-3 py-1.5 text-xs font-bold rounded-t-lg transition-all cursor-pointer flex items-center gap-1.5 border-t border-x shrink-0 whitespace-nowrap ${
                isActive
                  ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                  : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/80"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 4. TAB CONTENTS CONTAINER */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        {/* TAB 1: INSTITUTIONAL IDENTITY */}
        {activeTab === "identity" && (
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Institutional Legal Identity &amp; Statutory Affiliations
              </h3>
              <p className="text-[11px] text-slate-500">
                Official institution details registered with Education Department &amp; Examination Board.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
              <div className="md:col-span-2">
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  School / Institution Display Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Modern Cambridge International School"
                  value={schoolName}
                  onChange={(e) => handleSchoolNameChange(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-slate-900 font-semibold focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  UDISE+ School Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. 09100405201"
                  value={udiseNumber}
                  onChange={(e) => setUdiseNumber(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-mono text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  School Legal / Registered Corporate Entity Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Modern Cambridge Education Private Limited / Society"
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Registered Trust / Society Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Modern Cambridge Educational & Welfare Trust"
                  value={trustSocietyName}
                  onChange={(e) => setTrustSocietyName(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Board Affiliation Registration No.
                </label>
                <input
                  type="text"
                  placeholder="e.g. CBSE/AFF/2130849"
                  value={affiliationNo}
                  onChange={(e) => setAffiliationNo(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-mono text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Institution Type
                </label>
                <select
                  value={schoolType}
                  onChange={(e) => setSchoolType(e.target.value as SchoolType)}
                  className="w-full h-8 px-2 rounded-md border border-slate-300 text-slate-800 font-medium focus:outline-hidden focus:border-blue-500"
                >
                  <option value="Day School">Day School</option>
                  <option value="Day-Boarding">Day-Boarding</option>
                  <option value="Boarding">Full Residential Boarding</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Primary Medium of Instruction
                </label>
                <select
                  value={mediumOfInstruction}
                  onChange={(e) => setMediumOfInstruction(e.target.value as "English" | "Hindi" | "Bilingual")}
                  className="w-full h-8 px-2 rounded-md border border-slate-300 text-slate-800 font-medium focus:outline-hidden focus:border-blue-500"
                >
                  <option value="English">English Medium</option>
                  <option value="Hindi">Hindi Medium</option>
                  <option value="Bilingual">Bilingual (English &amp; Regional)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Academic Cycle Start Month
                </label>
                <select
                  value={sessionStartMonth}
                  onChange={(e) => setSessionStartMonth(e.target.value as "April" | "June")}
                  className="w-full h-8 px-2 rounded-md border border-slate-300 text-slate-800 font-medium focus:outline-hidden focus:border-blue-500"
                >
                  <option value="April">April (CBSE / ICSE standard)</option>
                  <option value="June">June (State Board standard)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CAMPUS & INFRASTRUCTURE */}
        {activeTab === "campus" && (
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Campus Location &amp; Licensed Operational Capacity
              </h3>
              <p className="text-[11px] text-slate-500">
                Physical campus address and maximum licensed capacity for server provisioning.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
              <div className="md:col-span-2">
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Complete Campus Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Plot No. 12, Institutional Area, Knowledge Park III"
                  value={campusAddress}
                  onChange={(e) => setCampusAddress(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Landmark / Sector
                </label>
                <input
                  type="text"
                  placeholder="e.g. Near Metro Station"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Village / Sector / Block
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sector 78"
                  value={villageOrSector}
                  onChange={(e) => setVillageOrSector(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  City / Town <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Noida / New Delhi"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  District
                </label>
                <input
                  type="text"
                  placeholder="e.g. Gautam Buddha Nagar"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  State / Province <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Uttar Pradesh / Delhi"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Postal PIN Code <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. 201301"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-mono text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Total Classrooms
                </label>
                <input
                  type="number"
                  min="5"
                  max="200"
                  value={totalClassrooms}
                  onChange={(e) => setTotalClassrooms(Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-mono text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Licensed Student Capacity
                </label>
                <input
                  type="number"
                  min="50"
                  max="10000"
                  value={studentCapacity}
                  onChange={(e) => setStudentCapacity(Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-mono font-bold text-blue-700 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Licensed Faculty &amp; Staff Capacity
                </label>
                <input
                  type="number"
                  min="10"
                  max="1000"
                  value={staffCapacity}
                  onChange={(e) => setStaffCapacity(Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-mono font-bold text-indigo-700 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Bus Fleet Size (GPS Vehicles)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={totalBusFleet}
                  onChange={(e) => setTotalBusFleet(Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-mono text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Campus Geo-Latitude
                </label>
                <input
                  type="text"
                  placeholder="e.g. 28.5355"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-mono text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Campus Geo-Longitude
                </label>
                <input
                  type="text"
                  placeholder="e.g. 77.3910"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-mono text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: KEY STAKEHOLDERS & CONTACTS */}
        {activeTab === "contacts" && (
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Principal &amp; Management Key Stakeholders
              </h3>
              <p className="text-[11px] text-slate-500">
                Primary points of contact for official school communications and urgent escalations.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Principal / Head of School Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Rameshwar Sharma"
                  value={principalName}
                  onChange={(e) => setPrincipalName(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-slate-900 font-medium focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Principal Official Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="principal@yourschool.edu.in"
                  value={principalEmail}
                  onChange={(e) => handlePrincipalEmailChange(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-mono text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Principal Direct Mobile No. <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  placeholder="+91 98112 44331"
                  value={principalPhone}
                  onChange={(e) => setPrincipalPhone(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-mono text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Chairman / Trustee Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Er. Amitav Roy"
                  value={chairmanName}
                  onChange={(e) => setChairmanName(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Chairman Phone / Contact
                </label>
                <input
                  type="tel"
                  placeholder="+91 98110 00111"
                  value={chairmanContact}
                  onChange={(e) => setChairmanContact(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-mono text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Chief Accountant / Bursar Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sanjay Singhal"
                  value={chiefAccountantName}
                  onChange={(e) => setChiefAccountantName(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Accountant Phone / Contact
                </label>
                <input
                  type="tel"
                  placeholder="+91 98112 77889"
                  value={chiefAccountantContact}
                  onChange={(e) => setChiefAccountantContact(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-mono text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Official School Landline / Helpdesk
                </label>
                <input
                  type="tel"
                  placeholder="+91 11 26001122"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-mono text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Official School Website URL
                </label>
                <input
                  type="url"
                  placeholder="https://yourschool.edu.in"
                  value={schoolWebsite}
                  onChange={(e) => setSchoolWebsite(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: ALL 12 MODULES ENTITLEMENTS */}
        {activeTab === "modules" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  SchoolIQ Platform Module Entitlements ({selectedModules.length} of {PLATFORM_MODULES.length} Permitted)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Selectively activate modules for this school tenant. Disabled modules will stay hidden from navigation.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSelectAllModules}
                  className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                >
                  Select All 12 Modules
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={handleDeselectAllModules}
                  className="text-xs font-medium text-slate-500 hover:underline cursor-pointer"
                >
                  Core Only
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {PLATFORM_MODULES.map((mod) => {
                const isSelected = selectedModules.includes(mod.key);
                return (
                  <div
                    key={mod.key}
                    onClick={() => toggleModule(mod.key)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer select-none flex items-start gap-3 ${
                      isSelected
                        ? "bg-blue-50/70 border-blue-400 shadow-2xs"
                        : "bg-slate-50/50 border-slate-200 hover:border-slate-300 opacity-60"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {}}
                      className="mt-0.5 rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {mod.name}
                        </span>
                        <span
                          className={`text-[9px] font-mono px-1 py-0.2 rounded font-bold shrink-0 ${
                            isSelected
                              ? "bg-blue-100 text-blue-800"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {mod.shortCode}
                        </span>
                      </div>
                      <p className="text-[10.5px] text-slate-500 line-clamp-2 mt-0.5">
                        {mod.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 5: HARDWARE & BIOMETRICS */}
        {activeTab === "hardware" && (
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Gate Scanner Hardware &amp; Biometric IoT Provisioning
              </h3>
              <p className="text-[11px] text-slate-500">
                Configure physical device support: Posiflow T-6900 USB scanners, Realtime Pro 304 Mini face terminal, and GPS bus trackers.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
              <div
                onClick={() => setPosiflowScanner((p) => !p)}
                className={`p-3.5 rounded-xl border cursor-pointer select-none transition-all ${
                  posiflowScanner ? "bg-blue-50 border-blue-400" : "bg-slate-50 border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-slate-900">Posiflow T-6900 USB Scanner</span>
                  <input
                    type="checkbox"
                    checked={posiflowScanner}
                    onChange={() => {}}
                    className="rounded text-blue-600"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Instant QR code scan on Student ID Cards at Gate Kiosks via keystroke HID emulation.
                </p>
              </div>

              <div
                onClick={() => setRealtimeBiometrics((p) => !p)}
                className={`p-3.5 rounded-xl border cursor-pointer select-none transition-all ${
                  realtimeBiometrics ? "bg-blue-50 border-blue-400" : "bg-slate-50 border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-slate-900">Realtime Pro 304 Mini Face Terminal</span>
                  <input
                    type="checkbox"
                    checked={realtimeBiometrics}
                    onChange={() => {}}
                    className="rounded text-blue-600"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Live facial recognition punch stream with automated push protocol (Model RSS20240475119).
                </p>
              </div>

              <div
                onClick={() => setGpsTracking((p) => !p)}
                className={`p-3.5 rounded-xl border cursor-pointer select-none transition-all ${
                  gpsTracking ? "bg-blue-50 border-blue-400" : "bg-slate-50 border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-slate-900">Transport GPS Bus Fleet Tracker</span>
                  <input
                    type="checkbox"
                    checked={gpsTracking}
                    onChange={() => {}}
                    className="rounded text-blue-600"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Real-time vehicle telematics, route stoppage alarms, and live parent bus tracking.
                </p>
              </div>

              <div
                onClick={() => setRfidGate((p) => !p)}
                className={`p-3.5 rounded-xl border cursor-pointer select-none transition-all ${
                  rfidGate ? "bg-blue-50 border-blue-400" : "bg-slate-50 border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-slate-900">RFID Turnstile / Boom Barrier Gate</span>
                  <input
                    type="checkbox"
                    checked={rfidGate}
                    onChange={() => {}}
                    className="rounded text-blue-600"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Automated gate opening relay on verified RFID student card / teacher punch.
                </p>
              </div>
            </div>

            {realtimeBiometrics && (
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs flex flex-col sm:flex-row items-center gap-3">
                <span className="font-bold text-slate-700 whitespace-nowrap">
                  Realtime Biometric Terminal Serial:
                </span>
                <input
                  type="text"
                  value={realtimeTerminalSerial}
                  onChange={(e) => setRealtimeTerminalSerial(e.target.value)}
                  placeholder="e.g. RSS20240475119"
                  className="h-8 px-2.5 rounded-md border border-slate-300 font-mono font-bold text-slate-800 bg-white w-full sm:w-64"
                />
              </div>
            )}
          </div>
        )}

        {/* TAB 6: BANK & BRANDING */}
        {activeTab === "bank" && (
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                School Bank Account (For Fees) &amp; White-Label Branding
              </h3>
              <p className="text-[11px] text-slate-500">
                Bank account for fee counter settlement and portal custom subdomain.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Fee Account Beneficiary Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Modern Cambridge School Operational A/C"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Fee Settlement Bank Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. HDFC Bank / State Bank of India"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  School Account Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. 50200034981122"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-mono text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Bank IFSC Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. HDFC0001205"
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-mono font-bold uppercase text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Bank Branch Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Knowledge Park Branch"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  UPI VPA Handle
                </label>
                <input
                  type="text"
                  placeholder="e.g. yourschool@hdfcbank"
                  value={upiVpa}
                  onChange={(e) => setUpiVpa(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-mono text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Custom Subdomain
                </label>
                <input
                  type="text"
                  placeholder="e.g. yourschool.schooliq.in"
                  value={subdomain}
                  onChange={(e) => setSubdomain(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-mono text-blue-700 font-semibold focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Primary Brand Color (HEX)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-full h-8 px-2 rounded-md border border-slate-300 font-mono text-slate-800 uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Secondary Accent Color (HEX)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="w-full h-8 px-2 rounded-md border border-slate-300 font-mono text-slate-800 uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  School Tagline / Motto
                </label>
                <input
                  type="text"
                  placeholder="e.g. Inspiring Future Leaders"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: SUPER ADMIN CREDENTIALS PROVISIONING */}
        {activeTab === "credentials" && (
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Primary School Administrator Login Credential Account
              </h3>
              <p className="text-[11px] text-slate-500">
                These credentials will be permanently created in the platform login vault so the Principal can log in immediately.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-0.5">
                    School Tenant Code
                  </label>
                  <div className="h-8 px-2.5 rounded-md border border-slate-200 bg-white font-mono font-bold text-blue-700 flex items-center">
                    {schoolCode || "AUTO-GENERATED"}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-0.5">
                    Admin Official Login Username / Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="principal@yourschool.edu.in"
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-md border border-slate-300 bg-white font-mono font-bold text-slate-900 focus:outline-hidden focus:border-blue-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-0.5">
                    Auto-Generated Secure Password
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={adminPasswordPreview}
                        onChange={(e) => setAdminPasswordPreview(e.target.value)}
                        className="w-full h-8 pl-2.5 pr-8 rounded-md border border-slate-300 bg-white font-mono font-bold text-amber-700"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => !p)}
                        className="absolute right-2 top-2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRegeneratePassword}
                      className="h-8 text-xs shrink-0"
                    >
                      <Sparkles className="w-3.5 h-3.5 mr-1 text-amber-500" />
                      Regenerate
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-0.5">
                    Assigned Platform Role
                  </label>
                  <div className="h-8 px-2.5 rounded-md border border-slate-200 bg-white font-semibold text-slate-800 flex items-center">
                    School Super Admin / Principal
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-0.5">
                    SaaS Subscription Plan
                  </label>
                  <select
                    value={plan}
                    onChange={(e) => setPlan(e.target.value as SubscriptionPlan)}
                    className="w-full h-8 px-2 rounded-md border border-slate-300 bg-white font-medium text-slate-800"
                  >
                    <option value="Enterprise">Enterprise (All 12 Modules + Priority SLA)</option>
                    <option value="Standard">Standard Tier</option>
                    <option value="Starter">Starter Tier</option>
                    <option value="Custom">Custom Enterprise Contract</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-0.5">
                    Annual Contract Value (INR ₹)
                  </label>
                  <input
                    type="number"
                    value={contractValueInr}
                    onChange={(e) => setContractValueInr(Number(e.target.value))}
                    className="w-full h-8 px-2.5 rounded-md border border-slate-300 bg-white font-mono font-bold text-emerald-700"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  id="send_whatsapp"
                  checked={sendWhatsAppOnCreate}
                  onChange={(e) => setSendWhatsAppOnCreate(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="send_whatsapp" className="font-semibold text-slate-700 cursor-pointer">
                  Simulate automated Welcome WhatsApp / SMS dispatch with credentials to Principal&apos;s Mobile
                </label>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 5. STICKY BOTTOM ACTIONS BAR */}
      <div className="fixed bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-slate-200 py-3 px-4 sm:px-8 shadow-lg">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-4">
          <div className="text-xs text-slate-500 hidden sm:block">
            School: <span className="font-bold text-slate-800">{schoolName || "New School"}</span> (
            <span className="font-mono text-blue-700 font-bold">{schoolCode || "No Code"}</span>)
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="text-xs h-8"
            >
              Cancel
            </Button>

            <Button
              type="button"
              size="sm"
              onClick={handleSaveSchool}
              disabled={isSubmitting}
              className="text-xs h-8 bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs px-4"
            >
              <Save className="w-3.5 h-3.5 mr-1" />
              {isSubmitting ? "Provisioning Tenant..." : "Complete Registration & Launch"}
            </Button>
          </div>
        </div>
      </div>

      {/* 6. SUCCESS CONFIRMATION MODAL WITH SCANNABLE QR & CREDENTIALS */}
      {registeredTenant && (
        <Modal
          isOpen={isSuccessModalOpen}
          onClose={() => {
            setIsSuccessModalOpen(false);
            router.push("/master-admin");
          }}
          title="School Tenant Successfully Provisioned!"
          size="lg"
        >
          <div className="p-6 text-center space-y-6">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {registeredTenant.name} is Live on SchoolIQ!
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Multi-tenant workspace provisioned with {registeredTenant.enabledModules.length} active modules.
              </p>
            </div>

            {/* Official Credentials Slip */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-left max-w-lg mx-auto shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Official School Credentials
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Tenant Active
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Tenant School Code</span>
                  <span className="font-mono font-bold text-blue-700 text-sm">
                    {registeredTenant.schoolCode}
                  </span>
                </div>

                <div>
                  <span className="text-slate-400 block font-medium">Regulatory Board</span>
                  <span className="font-semibold text-slate-800">{registeredTenant.board}</span>
                </div>

                <div>
                  <span className="text-slate-400 block font-medium">Admin Login Username</span>
                  <span className="font-mono text-slate-900 font-medium truncate block">
                    {registeredTenant.adminUsername}
                  </span>
                </div>

                <div>
                  <span className="text-slate-400 block font-medium">Initial Password</span>
                  <span className="font-mono font-bold text-amber-700 text-sm">
                    {registeredTenant.adminPasswordPreview}
                  </span>
                </div>
              </div>

              {/* Scannable Login QR Code */}
              <div className="pt-3 border-t border-slate-200 flex items-center gap-4">
                <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-2xs">
                  <QRCodeImage
                    value={`http://localhost:3000/login?code=${registeredTenant.schoolCode}`}
                    size={80}
                  />
                </div>
                <div className="text-xs text-slate-600 space-y-1">
                  <div className="font-bold text-slate-800">Scannable Tenant Login QR</div>
                  <p className="text-[11px] text-slate-500">
                    Scan with any smartphone or POS terminal to directly open the login page with pre-filled school code.
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button variant="outline" size="sm" onClick={copyCredentials} className="text-xs">
                <Copy className="w-3.5 h-3.5 mr-1" />
                {copiedStatus ? "Copied to Clipboard!" : "Copy Full Credentials"}
              </Button>

              <Link href="/login" target="_blank">
                <Button size="sm" className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-bold">
                  <ExternalLink className="w-3.5 h-3.5 mr-1" />
                  Test Login as School
                </Button>
              </Link>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsSuccessModalOpen(false);
                  router.push("/master-admin");
                }}
                className="text-xs text-slate-600"
              >
                Return to Directory
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
