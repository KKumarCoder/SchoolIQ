"use client";

import {
  SchoolTenant,
  MasterTeamMember,
  ProvisioningAuditLog,
  ModuleKey,
  AuthSession,
  UserCredentialAccount,
} from "@/types/masterAdmin";

const STORAGE_KEYS = {
  SCHOOLS: "schooliq_master_schools_v2",
  TEAM_MEMBERS: "schooliq_master_team_v2",
  AUDIT_LOGS: "schooliq_master_audit_v2",
  USER_CREDENTIALS: "schooliq_user_credentials_v2",
  AUTH_SESSION: "schooliq_active_auth_session_v2",
};

export const INITIAL_SCHOOLS: SchoolTenant[] = [
  {
    id: "sch-anvayrobo-01",
    schoolCode: "ANVAYROBO-01",
    name: "ANVAYROBO Global Academy",
    legalName: "ANVAYROBO Educational Society Ltd",
    trustSocietyName: "ANVAYROBO Foundation for Science & Robotics",
    board: "CBSE",
    affiliationNumber: "CBSE/AFF/2130849",
    udiseNumber: "09100405201",
    schoolCategory: "Co-Educational",
    schoolType: "Day School",
    mediumOfInstruction: "English",

    campusAddress: "Expressway Knowledge Park, Plot 14, Sector 78",
    landmark: "Near Metro Expressway Station",
    villageOrSector: "Sector 78",
    city: "Noida",
    district: "Gautam Buddha Nagar",
    state: "Uttar Pradesh",
    postalCode: "201301",
    latitude: "28.5355",
    longitude: "77.3910",

    totalClassrooms: 48,
    studentCapacity: 2500,
    currentStudentCount: 1420,
    staffCapacity: 150,
    currentStaffCount: 98,
    totalBusFleet: 18,

    principalName: "Dr. Rajeshwar Sharma",
    principalEmail: "principal@anvayrobo.edu.in",
    principalPhone: "+91 98112 44331",
    chairmanName: "Er. Amitav Roy",
    chairmanContact: "+91 98110 00111",
    chiefAccountantName: "Sanjay Singhal",
    chiefAccountantContact: "+91 98112 77889",
    contactEmail: "admin@anvayrobo.edu.in",
    contactPhone: "+91 120 4433221",
    schoolWebsite: "https://anvayrobo.edu.in",

    status: "Active",
    plan: "Enterprise",
    academicSession: "2026-2027",
    sessionStartMonth: "April",
    subscriptionStartDate: "2026-04-01",
    subscriptionEndDate: "2027-03-31",
    contractValueInr: 350000,

    enabledModules: [
      "admissions",
      "sis",
      "academics",
      "timetable",
      "attendance",
      "staff",
      "finance",
      "examinations",
      "transport",
      "library",
      "operations",
      "communication",
      "reports",
    ],
    hardwareEntitlements: {
      posiflowScannerEnabled: true,
      realtimeBiometricsEnabled: true,
      realtimeTerminalSerial: "RSS20240475119",
      rfidGateBoomBarrier: true,
      gpsTrackingEnabled: true,
    },
    bankDetails: {
      accountName: "ANVAYROBO Global Academy Operational A/C",
      bankName: "HDFC Bank",
      accountNumber: "50200034981122",
      ifscCode: "HDFC0001205",
      branch: "Sector 78 Expressway Noida",
      upiVpa: "anvayrobo@hdfcbank",
    },
    branding: {
      primaryColor: "#081B4B",
      secondaryColor: "#00BFA6",
      tagline: "Inspiring Innovation & Academic Excellence",
      receiptHeader: "ANVAYROBO GLOBAL ACADEMY - AFFILIATED TO CBSE",
      receiptFooter: "Computer-Generated Official Fee Receipt. No Signature Required.",
      subdomain: "anvayrobo.schooliq.in",
    },
    adminUsername: "principal@anvayrobo.edu.in",
    adminPasswordPreview: "Anvay@2026",
    createdAt: "2026-01-15",
  },
  {
    id: "sch-dps-rkp",
    schoolCode: "DPS-RKP",
    name: "Delhi Public School, R.K. Puram",
    legalName: "The Delhi Public School Society",
    trustSocietyName: "DPS Educational Trust of India",
    board: "CBSE",
    affiliationNumber: "CBSE/AFF/2730017",
    udiseNumber: "07080102403",
    schoolCategory: "Co-Educational",
    schoolType: "Day-Boarding",
    mediumOfInstruction: "English",

    campusAddress: "Sector 12, R.K. Puram, Ring Road",
    landmark: "Opposite Sector 12 Market",
    city: "New Delhi",
    district: "South West Delhi",
    state: "Delhi",
    postalCode: "110022",
    latitude: "28.5670",
    longitude: "77.1780",

    totalClassrooms: 72,
    studentCapacity: 3500,
    currentStudentCount: 2840,
    staffCapacity: 200,
    currentStaffCount: 184,
    totalBusFleet: 32,

    principalName: "Padma Shri Dr. P. K. Khosla",
    principalEmail: "principal@dpsrkp.net",
    principalPhone: "+91 11 26174240",
    chairmanName: "V. K. Shunglu",
    contactEmail: "admin@dpsrkp.net",
    contactPhone: "+91 11 26174240",
    schoolWebsite: "https://dpsrkp.net",

    status: "Active",
    plan: "Enterprise",
    academicSession: "2026-2027",
    sessionStartMonth: "April",
    subscriptionStartDate: "2026-04-01",
    subscriptionEndDate: "2027-03-31",
    contractValueInr: 480000,

    enabledModules: [
      "admissions",
      "sis",
      "academics",
      "timetable",
      "attendance",
      "staff",
      "finance",
      "examinations",
      "transport",
      "reports",
    ],
    hardwareEntitlements: {
      posiflowScannerEnabled: true,
      realtimeBiometricsEnabled: true,
      realtimeTerminalSerial: "RSS20240475120",
      rfidGateBoomBarrier: false,
      gpsTrackingEnabled: true,
    },
    bankDetails: {
      accountName: "Delhi Public School R.K. Puram Society A/C",
      bankName: "State Bank of India",
      accountNumber: "109844002911",
      ifscCode: "SBIN0001274",
      branch: "R.K. Puram Sector 12 New Delhi",
      upiVpa: "dpsrkp@sbi",
    },
    branding: {
      primaryColor: "#0F2F24",
      secondaryColor: "#E0A922",
      tagline: "Service Before Self",
      subdomain: "dpsrkp.schooliq.in",
    },
    adminUsername: "principal@dpsrkp.net",
    adminPasswordPreview: "DpsRkp#2026",
    createdAt: "2026-02-10",
  },
  {
    id: "sch-ryan-ggn",
    schoolCode: "RYAN-GGN",
    name: "Ryan International School, Sector 40",
    legalName: "St. Xavier's Educational Trust",
    trustSocietyName: "Ryan International Group of Institutions",
    board: "CBSE",
    affiliationNumber: "CBSE/AFF/0530182",
    udiseNumber: "06180104509",
    schoolCategory: "Co-Educational",
    schoolType: "Day School",
    mediumOfInstruction: "English",

    campusAddress: "Sector 40, Urban Estate, Near Huda City Centre",
    city: "Gurugram",
    district: "Gurugram",
    state: "Haryana",
    postalCode: "122001",

    totalClassrooms: 40,
    studentCapacity: 2000,
    currentStudentCount: 1650,
    staffCapacity: 120,
    currentStaffCount: 88,
    totalBusFleet: 14,

    principalName: "Mrs. Anjali Sengupta",
    principalEmail: "principal@ryangroup.org",
    principalPhone: "+91 124 4085522",
    contactEmail: "admin.ggn@ryangroup.org",
    contactPhone: "+91 124 4085522",

    status: "Active",
    plan: "Standard",
    academicSession: "2026-2027",
    sessionStartMonth: "April",
    subscriptionStartDate: "2026-05-01",
    subscriptionEndDate: "2027-04-30",
    contractValueInr: 240000,

    enabledModules: [
      "admissions",
      "sis",
      "attendance",
      "academics",
      "finance",
      "staff",
      "reports",
    ],
    hardwareEntitlements: {
      posiflowScannerEnabled: true,
      realtimeBiometricsEnabled: false,
      rfidGateBoomBarrier: false,
      gpsTrackingEnabled: true,
    },
    adminUsername: "principal@ryangroup.org",
    adminPasswordPreview: "Ryan@2026Ggn",
    createdAt: "2026-03-01",
  },
  {
    id: "sch-stx-noida",
    schoolCode: "STX-NOIDA",
    name: "St. Xavier's High School, Expressway",
    board: "ICSE",
    udiseNumber: "09100408891",
    schoolCategory: "Co-Educational",
    schoolType: "Day School",
    mediumOfInstruction: "English",

    campusAddress: "Sector 168, Noida-Greater Noida Expressway",
    city: "Noida",
    district: "Gautam Buddha Nagar",
    state: "Uttar Pradesh",
    postalCode: "201305",

    totalClassrooms: 32,
    studentCapacity: 1200,
    currentStudentCount: 540,
    staffCapacity: 70,
    currentStaffCount: 42,

    principalName: "Fr. Thomas Varghese",
    principalEmail: "principal@stxaviersnoida.edu.in",
    principalPhone: "+91 120 6655441",
    contactEmail: "info@stxaviersnoida.edu.in",
    contactPhone: "+91 120 6655441",

    status: "Trial",
    plan: "Standard",
    academicSession: "2026-2027",
    sessionStartMonth: "April",
    subscriptionStartDate: "2026-10-01",
    subscriptionEndDate: "2026-12-31",

    enabledModules: ["admissions", "sis", "attendance", "academics", "reports"],
    hardwareEntitlements: {
      posiflowScannerEnabled: true,
      realtimeBiometricsEnabled: true,
      realtimeTerminalSerial: "RSS20240475125",
      rfidGateBoomBarrier: false,
      gpsTrackingEnabled: false,
    },
    adminUsername: "principal@stxaviersnoida.edu.in",
    adminPasswordPreview: "StXavier@2026",
    createdAt: "2026-10-01",
  },
];

export const INITIAL_USER_CREDENTIALS: UserCredentialAccount[] = [
  // ANVAYROBO Internal Team Members
  {
    id: "cred-ar-01",
    tenantCode: "ANVAYROBO",
    tenantName: "ANVAYROBO Platform Org",
    scope: "INTERNAL_ORG",
    fullName: "Aditya Verma",
    loginIdentifier: "aditya@anvayrobo.com",
    plainPasswordPreview: "SuperAdmin#2026!",
    roleKey: "Super_Admin",
    roleDisplayName: "Super Admin (Full Access)",
    permissions: ["FULL_ACCESS", "REGISTER_SCHOOLS", "MODIFY_MODULES", "RESET_CREDENTIALS"],
    contactPhone: "+91 98100 12345",
    status: "Active",
    mustChangePasswordOnLogin: false,
    createdAt: "2026-01-01",
    lastLoginAt: "Just now",
  },
  {
    id: "cred-ar-02",
    tenantCode: "ANVAYROBO",
    tenantName: "ANVAYROBO Platform Org",
    scope: "INTERNAL_ORG",
    fullName: "Neha Sharma",
    loginIdentifier: "neha@anvayrobo.com",
    plainPasswordPreview: "Onboard@2026",
    roleKey: "Onboarding_Specialist",
    roleDisplayName: "Onboarding Specialist",
    permissions: ["REGISTER_SCHOOLS", "SETUP_DATA_IMPORT", "CONFIGURE_HARDWARE"],
    contactPhone: "+91 98111 22334",
    status: "Active",
    mustChangePasswordOnLogin: false,
    createdAt: "2026-01-10",
    lastLoginAt: "Yesterday, 04:30 PM",
  },

  // School Level Principals & Roles
  {
    id: "cred-sch-01",
    tenantCode: "ANVAYROBO-01",
    tenantName: "ANVAYROBO Global Academy",
    scope: "SCHOOL_ROLE",
    fullName: "Dr. Rajeshwar Sharma",
    loginIdentifier: "principal@anvayrobo.edu.in",
    plainPasswordPreview: "Anvay@2026",
    roleKey: "Principal_SchoolAdmin",
    roleDisplayName: "Principal & School Admin",
    permissions: ["ALL_SCHOOL_MODULES", "VIEW_STUDENTS", "APPROVE_FEES", "STAFF_MANAGEMENT"],
    contactPhone: "+91 98112 44331",
    status: "Active",
    mustChangePasswordOnLogin: false,
    createdAt: "2026-01-15",
    lastLoginAt: "Today, 10:15 AM",
  },
  {
    id: "cred-sch-02",
    tenantCode: "ANVAYROBO-01",
    tenantName: "ANVAYROBO Global Academy",
    scope: "SCHOOL_ROLE",
    fullName: "Sanjay Singhal",
    loginIdentifier: "finance.sanjay@anvayrobo.edu.in",
    plainPasswordPreview: "AnvayFee@2026",
    roleKey: "Fee_Accountant",
    roleDisplayName: "Fee Cashier & Accountant",
    permissions: ["FINANCE_COLLECTION", "VIEW_DUES", "PRINT_RECEIPTS", "ISSUE_REFUNDS"],
    contactPhone: "+91 98112 77889",
    status: "Active",
    mustChangePasswordOnLogin: false,
    createdAt: "2026-01-20",
    lastLoginAt: "Today, 09:40 AM",
  },
  {
    id: "cred-sch-03",
    tenantCode: "DPS-RKP",
    tenantName: "Delhi Public School, R.K. Puram",
    scope: "SCHOOL_ROLE",
    fullName: "Padma Shri Dr. P. K. Khosla",
    loginIdentifier: "principal@dpsrkp.net",
    plainPasswordPreview: "DpsRkp#2026",
    roleKey: "Principal_SchoolAdmin",
    roleDisplayName: "Principal & School Admin",
    permissions: ["ALL_SCHOOL_MODULES"],
    contactPhone: "+91 11 26174240",
    status: "Active",
    mustChangePasswordOnLogin: false,
    createdAt: "2026-02-10",
    lastLoginAt: "Yesterday, 11:10 AM",
  },
];

export const INITIAL_TEAM_MEMBERS: MasterTeamMember[] = [
  {
    id: "tm-01",
    fullName: "Aditya Verma",
    email: "aditya@anvayrobo.com",
    phone: "+91 98100 12345",
    role: "Super_Admin",
    status: "Active",
    assignedSchoolsCount: 24,
    permissions: ["FULL_ACCESS", "REGISTER_SCHOOLS", "MODIFY_MODULES", "RESET_CREDENTIALS"],
    lastLogin: "Active Now",
  },
  {
    id: "tm-02",
    fullName: "Neha Sharma",
    email: "neha@anvayrobo.com",
    phone: "+91 98111 22334",
    role: "Onboarding_Specialist",
    status: "Active",
    assignedSchoolsCount: 14,
    permissions: ["REGISTER_SCHOOLS", "SETUP_DATA_IMPORT", "CONFIGURE_HARDWARE"],
    lastLogin: "Yesterday, 04:30 PM",
  },
  {
    id: "tm-03",
    fullName: "Kunal Mehra",
    email: "kunal@anvayrobo.com",
    phone: "+91 98222 33445",
    role: "Technical_Support",
    status: "Active",
    assignedSchoolsCount: 18,
    permissions: ["DEVICE_LOGS", "RESET_PASSWORDS", "VIEW_DIAGNOSTICS"],
    lastLogin: "Today, 08:45 AM",
  },
];

export const INITIAL_AUDIT_LOGS: ProvisioningAuditLog[] = [
  {
    id: "aud-01",
    timestamp: "2026-11-05 09:14 AM",
    actorName: "Aditya Verma (Super Admin)",
    schoolName: "St. Xavier's High School",
    schoolCode: "STX-NOIDA",
    action: "SCHOOL_REGISTERED",
    details: "New 60-day trial tenant onboarded with Admissions & Biometric Attendance suite.",
  },
  {
    id: "aud-02",
    timestamp: "2026-11-04 04:30 PM",
    actorName: "Neha Sharma (Onboarding)",
    schoolName: "Ryan International School",
    schoolCode: "RYAN-GGN",
    action: "MODULES_UPDATED",
    details: "Granted Finance & Fee Management module access upon annual upgrade.",
  },
  {
    id: "aud-03",
    timestamp: "2026-11-03 11:20 AM",
    actorName: "Aditya Verma (Super Admin)",
    schoolName: "ANVAYROBO Global Academy",
    schoolCode: "ANVAYROBO-01",
    action: "PLAN_UPGRADED",
    details: "Activated Realtime Pro 304 Mini biometric face push endpoint (RSS20240475119).",
  },
];

// Helper to get schools
export const getMasterSchools = (): SchoolTenant[] => {
  if (typeof window === "undefined") return INITIAL_SCHOOLS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SCHOOLS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.SCHOOLS, JSON.stringify(INITIAL_SCHOOLS));
      return INITIAL_SCHOOLS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_SCHOOLS;
  } catch {
    return INITIAL_SCHOOLS;
  }
};

// Helper to sync registered schools directly from Neon PostgreSQL database
export const syncSchoolsFromDb = async (): Promise<SchoolTenant[]> => {
  if (typeof window === "undefined") return getMasterSchools();
  try {
    const res = await fetch("/api/master/schools");
    if (!res.ok) return getMasterSchools();
    const data = await res.json();
    if (data.success && Array.isArray(data.tenants)) {
      interface DbTenantResponse {
        id: string;
        schoolCode: string;
        name: string;
        legalName?: string;
        trustSocietyName?: string;
        affiliationBoard?: "CBSE" | "ICSE" | "IB" | "CAMBRIDGE" | "STATE_BOARD";
        affiliationNo?: string;
        udiseNumber?: string;
        campusAddress?: string;
        city?: string;
        state?: string;
        postalCode?: string;
        contactEmail: string;
        contactPhone?: string;
        schoolWebsite?: string;
        status?: string;
        createdAt: string;
        logoUrl?: string;
        crestUrl?: string;
        primaryColor?: string;
        secondaryColor?: string;
        subdomain?: string;
        students?: unknown[];
        memberships?: Array<{ user?: { name?: string; email?: string } }>;
        academicSessions?: Array<{ name?: string }>;
        hardwareConfig?: {
          posiflowScannerEnabled?: boolean;
          realtimeFaceEnabled?: boolean;
          realtimeTerminalSerial?: string;
        };
      }

      const dbSchools: SchoolTenant[] = data.tenants.map((t: DbTenantResponse) => ({
        id: t.id,
        schoolCode: t.schoolCode,
        name: t.name,
        legalName: t.legalName || t.name,
        trustSocietyName: t.trustSocietyName || `${t.name} Educational Trust`,
        board: t.affiliationBoard || "CBSE",
        affiliationNumber: t.affiliationNo || undefined,
        udiseNumber: t.udiseNumber || undefined,
        schoolCategory: "K-12 Senior Secondary" as const,
        schoolType: "Co-Educational Day School" as const,
        mediumOfInstruction: "English" as const,
        campusAddress: t.campusAddress || "Main Campus",
        city: t.city || "New Delhi",
        state: t.state || "Delhi",
        postalCode: t.postalCode || "110001",
        totalClassrooms: 30,
        studentCapacity: 2000,
        currentStudentCount: t.students?.length || 0,
        staffCapacity: 100,
        currentStaffCount: 0,
        principalName: t.memberships?.[0]?.user?.name || "Principal",
        principalEmail: t.memberships?.[0]?.user?.email || t.contactEmail,
        principalPhone: t.contactPhone || "",
        contactEmail: t.contactEmail,
        contactPhone: t.contactPhone || "",
        schoolWebsite: t.schoolWebsite || undefined,
        status: t.status === "ACTIVE" ? ("Active" as const) : ("Pending" as const),
        plan: "PRO" as const,
        academicSession: t.academicSessions?.[0]?.name || "2026 – 2027",
        sessionStartMonth: "April" as const,
        subscriptionStartDate: t.createdAt.split("T")[0],
        subscriptionEndDate: new Date(
          new Date(t.createdAt).setFullYear(new Date(t.createdAt).getFullYear() + 1)
        )
          .toISOString()
          .split("T")[0],
        contractValueInr: 250000,
        enabledModules: [
          "admissions",
          "academics",
          "attendance",
          "finance",
          "staff",
          "communication",
        ],
        hardwareEntitlements: {
          posiflowScannerEnabled: Boolean(t.hardwareConfig?.posiflowScannerEnabled),
          realtimeBiometricsEnabled: Boolean(t.hardwareConfig?.realtimeFaceEnabled),
          realtimeTerminalSerial: t.hardwareConfig?.realtimeTerminalSerial || undefined,
        },
        branding: {
          logoUrl: t.logoUrl || undefined,
          crestUrl: t.crestUrl || undefined,
          primaryColor: t.primaryColor || "#051336",
          secondaryColor: t.secondaryColor || "#00BFA6",
          subdomain: t.subdomain || undefined,
        },
        adminUsername: t.memberships?.[0]?.user?.email || t.contactEmail,
        adminPasswordPreview: "••••••••",
        createdAt: t.createdAt.split("T")[0],
      }));

      const current = getMasterSchools();
      const merged = [...dbSchools];
      for (const curr of current) {
        if (!merged.some((m) => m.schoolCode.toUpperCase() === curr.schoolCode.toUpperCase())) {
          merged.push(curr);
        }
      }

      localStorage.setItem(STORAGE_KEYS.SCHOOLS, JSON.stringify(merged));
      return merged;
    }
  } catch (err) {
    console.warn("Could not sync schools from DB:", err);
  }
  return getMasterSchools();
};

// Helper to save new school tenant & automatically generate its Principal credential account
export const registerNewSchoolTenant = (
  newSchool: Omit<SchoolTenant, "id" | "createdAt">
): SchoolTenant => {
  const current = getMasterSchools();
  const id = `sch-${newSchool.schoolCode.toLowerCase().replace(/[^a-z0-9]/g, "-")}-${Date.now()}`;
  const school: SchoolTenant = {
    ...newSchool,
    id,
    createdAt: new Date().toISOString().split("T")[0],
  };

  const updated = [school, ...current];
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEYS.SCHOOLS, JSON.stringify(updated));

      // Auto-generate Principal / Super Admin user credential account for this school
      createUserCredentialAccount({
        tenantCode: school.schoolCode,
        tenantName: school.name,
        scope: "SCHOOL_ROLE",
        fullName: school.principalName || "Principal & Administrator",
        loginIdentifier: school.adminUsername,
        plainPasswordPreview: school.adminPasswordPreview,
        roleKey: "Principal_SchoolAdmin",
        roleDisplayName: "Principal & School Admin",
        permissions: ["ALL_SCHOOL_MODULES"],
        contactPhone: school.principalPhone || school.contactPhone,
        status: "Active",
        mustChangePasswordOnLogin: false,
      });

      addAuditLog({
        actorName: "ANVAYROBO Master Console",
        schoolName: school.name,
        schoolCode: school.schoolCode,
        action: "SCHOOL_REGISTERED",
        details: `Successfully registered ${school.name} (${school.schoolCode}) on ${school.plan} plan with ${school.enabledModules.length} modules.`,
      });

      window.dispatchEvent(new CustomEvent("schooliq_tenants_updated"));
    } catch (e) {
      console.warn("Storage write error:", e);
    }
  }
  return school;
};

// Update school modules
export const updateSchoolModules = (schoolId: string, modules: ModuleKey[]): boolean => {
  const schools = getMasterSchools();
  const index = schools.findIndex((s) => s.id === schoolId);
  if (index === -1) return false;

  const target = schools[index];
  target.enabledModules = modules;
  schools[index] = target;

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEYS.SCHOOLS, JSON.stringify(schools));
      addAuditLog({
        actorName: "ANVAYROBO Master Console",
        schoolName: target.name,
        schoolCode: target.schoolCode,
        action: "MODULES_UPDATED",
        details: `Updated active modules: ${modules.join(", ")}.`,
      });
      window.dispatchEvent(new CustomEvent("schooliq_tenants_updated"));
    } catch (e) {
      console.warn("Storage write error:", e);
    }
  }
  return true;
};

// Update school status (e.g. Active, Suspended, Trial)
export const updateSchoolStatus = (schoolId: string, status: SchoolTenant["status"]): boolean => {
  const schools = getMasterSchools();
  const index = schools.findIndex((s) => s.id === schoolId);
  if (index === -1) return false;

  const target = schools[index];
  target.status = status;
  schools[index] = target;

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEYS.SCHOOLS, JSON.stringify(schools));
      addAuditLog({
        actorName: "ANVAYROBO Master Console",
        schoolName: target.name,
        schoolCode: target.schoolCode,
        action: "STATUS_CHANGED",
        details: `School tenant status changed to ${status}.`,
      });
      window.dispatchEvent(new CustomEvent("schooliq_tenants_updated"));
    } catch (e) {
      console.warn("Storage write error:", e);
    }
  }
  return true;
};

// Reset School Admin Password
export const resetSchoolAdminPassword = (schoolId: string, newPasswordPreview: string): boolean => {
  const schools = getMasterSchools();
  const index = schools.findIndex((s) => s.id === schoolId);
  if (index === -1) return false;

  const target = schools[index];
  target.adminPasswordPreview = newPasswordPreview;
  schools[index] = target;

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEYS.SCHOOLS, JSON.stringify(schools));

      // Also sync user credentials table
      const creds = getUserCredentials();
      const userIndex = creds.findIndex(
        (c) => c.tenantCode === target.schoolCode && c.roleKey === "Principal_SchoolAdmin"
      );
      if (userIndex !== -1) {
        creds[userIndex].plainPasswordPreview = newPasswordPreview;
        localStorage.setItem(STORAGE_KEYS.USER_CREDENTIALS, JSON.stringify(creds));
      }

      addAuditLog({
        actorName: "ANVAYROBO Master Console",
        schoolName: target.name,
        schoolCode: target.schoolCode,
        action: "PASSWORD_RESET",
        details: `Temporary password reset for admin (${target.adminUsername}).`,
      });
      window.dispatchEvent(new CustomEvent("schooliq_tenants_updated"));
      window.dispatchEvent(new CustomEvent("schooliq_credentials_updated"));
    } catch (e) {
      console.warn("Storage write error:", e);
    }
  }
  return true;
};

// USER CREDENTIALS MANAGEMENT (Role assignment = ID + Password)
export const getUserCredentials = (): UserCredentialAccount[] => {
  if (typeof window === "undefined") return INITIAL_USER_CREDENTIALS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_CREDENTIALS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.USER_CREDENTIALS, JSON.stringify(INITIAL_USER_CREDENTIALS));
      return INITIAL_USER_CREDENTIALS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_USER_CREDENTIALS;
  } catch {
    return INITIAL_USER_CREDENTIALS;
  }
};

export const createUserCredentialAccount = (
  account: Omit<UserCredentialAccount, "id" | "createdAt" | "lastLoginAt">
): UserCredentialAccount => {
  const current = getUserCredentials();
  const newAccount: UserCredentialAccount = {
    ...account,
    id: `cred-${Date.now()}`,
    createdAt: new Date().toISOString().split("T")[0],
    lastLoginAt: "Never logged in",
  };
  const updated = [newAccount, ...current];
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEYS.USER_CREDENTIALS, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("schooliq_credentials_updated"));
    } catch (e) {
      console.warn("User credential write error:", e);
    }
  }
  return newAccount;
};

export const resetUserPassword = (userId: string, newPasswordPreview: string): boolean => {
  const creds = getUserCredentials();
  const index = creds.findIndex((c) => c.id === userId);
  if (index === -1) return false;

  creds[index].plainPasswordPreview = newPasswordPreview;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEYS.USER_CREDENTIALS, JSON.stringify(creds));
      window.dispatchEvent(new CustomEvent("schooliq_credentials_updated"));
    } catch (e) {
      console.warn("Password reset error:", e);
    }
  }
  return true;
};

// Team members
export const getMasterTeamMembers = (): MasterTeamMember[] => {
  if (typeof window === "undefined") return INITIAL_TEAM_MEMBERS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TEAM_MEMBERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.TEAM_MEMBERS, JSON.stringify(INITIAL_TEAM_MEMBERS));
      return INITIAL_TEAM_MEMBERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_TEAM_MEMBERS;
  } catch {
    return INITIAL_TEAM_MEMBERS;
  }
};

export const addMasterTeamMember = (
  member: Omit<MasterTeamMember, "id" | "lastLogin">
): MasterTeamMember => {
  const current = getMasterTeamMembers();
  const newMember: MasterTeamMember = {
    ...member,
    id: `tm-${Date.now()}`,
    lastLogin: "Never logged in",
  };
  const updated = [newMember, ...current];
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEYS.TEAM_MEMBERS, JSON.stringify(updated));

      // Also create credential account for internal team member!
      createUserCredentialAccount({
        tenantCode: "ANVAYROBO",
        tenantName: "ANVAYROBO Platform Org",
        scope: "INTERNAL_ORG",
        fullName: member.fullName,
        loginIdentifier: member.email,
        plainPasswordPreview: `AR#${Math.floor(1000 + Math.random() * 9000)}!`,
        roleKey: member.role,
        roleDisplayName: member.role.replace("_", " "),
        permissions: member.permissions,
        contactPhone: member.phone,
        status: "Active",
        mustChangePasswordOnLogin: true,
      });

      window.dispatchEvent(new CustomEvent("schooliq_team_updated"));
    } catch (e) {
      console.warn("Storage write error:", e);
    }
  }
  return newMember;
};

// Audit logs
export const getAuditLogs = (): ProvisioningAuditLog[] => {
  if (typeof window === "undefined") return INITIAL_AUDIT_LOGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
    if (!raw) return INITIAL_AUDIT_LOGS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_AUDIT_LOGS;
  } catch {
    return INITIAL_AUDIT_LOGS;
  }
};

export const addAuditLog = (log: Omit<ProvisioningAuditLog, "id" | "timestamp">) => {
  if (typeof window === "undefined") return;
  const current = getAuditLogs();
  const now = new Date();
  const timeStr = `${now.toISOString().split("T")[0]} ${now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
  const entry: ProvisioningAuditLog = {
    ...log,
    id: `aud-${Date.now()}`,
    timestamp: timeStr,
  };
  try {
    localStorage.setItem(
      STORAGE_KEYS.AUDIT_LOGS,
      JSON.stringify([entry, ...current.slice(0, 49)])
    );
  } catch (e) {
    console.warn("Audit write error:", e);
  }
};

// Authenticate School Login
export const authenticateSchoolLogin = (
  schoolCode: string,
  username: string,
  password: string
): { success: boolean; message: string; session?: AuthSession } => {
  const normalizedUser = username.trim().toLowerCase();

  // 1. Direct Platform Super Admin Authentication Check
  if (normalizedUser === "support@anvayrobo.com" && password === "Amitkumar12@") {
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
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
        window.dispatchEvent(new CustomEvent("schooliq_session_updated", { detail: session }));
      } catch (e) {
        console.warn("Session save error:", e);
      }
    }
    return {
      success: true,
      message: "Welcome back, Amit Kumar! Authenticated as Platform Super Admin.",
      session,
    };
  }

  const schools = getMasterSchools();
  const normalizedCode = schoolCode.trim().toUpperCase();

  const school = schools.find((s) => s.schoolCode.toUpperCase() === normalizedCode);
  if (!school) {
    return {
      success: false,
      message: `School tenant code "${schoolCode}" not found on SchoolIQ platform.`,
    };
  }

  if (school.status === "Suspended") {
    return {
      success: false,
      message: `Tenant "${school.name}" is currently suspended. Please contact ANVAYROBO billing support.`,
    };
  }

  // Check in user credentials store first for matching school and user
  const creds = getUserCredentials();
  const matchingCred = creds.find(
    (c) =>
      c.tenantCode.toUpperCase() === normalizedCode &&
      c.loginIdentifier.toLowerCase() === normalizedUser &&
      c.plainPasswordPreview === password
  );

  if (matchingCred) {
    const session: AuthSession = {
      isAuthenticated: true,
      userType: "SCHOOL_USER",
      tenant: school,
      user: {
        id: matchingCred.id,
        name: matchingCred.fullName,
        email: matchingCred.loginIdentifier,
        role: matchingCred.roleDisplayName,
      },
    };
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
      } catch (e) {
        console.warn("Session save error:", e);
      }
    }
    return {
      success: true,
      message: `Welcome ${matchingCred.fullName}! Authenticated as ${matchingCred.roleDisplayName}.`,
      session,
    };
  }

  // Fallback to School Tenant primary admin credentials
  if (
    school.adminUsername.toLowerCase() === normalizedUser &&
    school.adminPasswordPreview === password
  ) {
    const session: AuthSession = {
      isAuthenticated: true,
      userType: "SCHOOL_USER",
      tenant: school,
      user: {
        id: `usr-${school.id}`,
        name: school.principalName || "Principal",
        email: school.adminUsername,
        role: "Principal",
      },
    };
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
      } catch (e) {
        console.warn("Session save error:", e);
      }
    }
    return {
      success: true,
      message: `Welcome, ${school.principalName}! Logged into ${school.name}.`,
      session,
    };
  }

  return {
    success: false,
    message: "Invalid credentials. Please verify your Email/Username and Password.",
  };
};

export const getActiveAuthSession = (): AuthSession => {
  if (typeof window === "undefined") {
    return {
      isAuthenticated: true,
      userType: "SCHOOL_USER",
      tenant: INITIAL_SCHOOLS[0],
      user: {
        id: "usr-01",
        name: INITIAL_SCHOOLS[0].principalName,
        email: INITIAL_SCHOOLS[0].adminUsername,
        role: "Principal",
      },
    };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AUTH_SESSION);
    if (raw) return JSON.parse(raw);
  } catch {
    // fallback
  }

  return {
    isAuthenticated: true,
    userType: "SCHOOL_USER",
    tenant: INITIAL_SCHOOLS[0],
    user: {
      id: "usr-01",
      name: INITIAL_SCHOOLS[0].principalName,
      email: INITIAL_SCHOOLS[0].adminUsername,
      role: "Principal",
    },
  };
};

export const setActiveSchoolTenant = (school: SchoolTenant) => {
  if (typeof window === "undefined") return;
  const currentSession = getActiveAuthSession();
  const updated: AuthSession = {
    ...currentSession,
    tenant: school,
    user: currentSession?.user
      ? {
          ...currentSession.user,
          name: school.principalName || currentSession.user.name,
          email: school.adminUsername || currentSession.user.email,
        }
      : {
          id: `usr-${school.id}`,
          name: school.principalName || "Principal",
          email: school.adminUsername || "principal@school.edu",
          role: "Principal",
        },
  };
  localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(updated));
  window.dispatchEvent(new CustomEvent("schooliq_session_updated", { detail: updated }));
};

export const setActiveAuthSession = (session: AuthSession) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
    window.dispatchEvent(new CustomEvent("schooliq_session_updated", { detail: session }));
  } catch (e) {
    console.warn("Session save error:", e);
  }
};

export const logoutAuthSession = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
  }
};
