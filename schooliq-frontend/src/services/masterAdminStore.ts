"use client";

import {
  SchoolTenant,
  MasterTeamMember,
  ProvisioningAuditLog,
  ModuleKey,
  AuthSession,
} from "@/types/masterAdmin";

const STORAGE_KEYS = {
  SCHOOLS: "schooliq_master_schools_v1",
  TEAM_MEMBERS: "schooliq_master_team_v1",
  AUDIT_LOGS: "schooliq_master_audit_v1",
  AUTH_SESSION: "schooliq_active_auth_session_v1",
};

export const INITIAL_SCHOOLS: SchoolTenant[] = [
  {
    id: "sch-anvayrobo-01",
    schoolCode: "ANVAYROBO-01",
    name: "ANVAYROBO Global Academy",
    tagline: "Inspiring Innovation & Academic Excellence",
    board: "CBSE",
    udiseNumber: "09100405201",
    city: "Noida",
    state: "Uttar Pradesh",
    address: "Expressway Campus, Sector 78",
    postalCode: "201301",
    contactEmail: "admin@anvayrobo.edu.in",
    contactPhone: "+91 120 4433221",
    principalName: "Dr. Rajeshwar Sharma",
    adminUsername: "principal@anvayrobo.edu.in",
    adminPasswordPreview: "Anvay@2026",
    status: "Active",
    plan: "Enterprise",
    studentCapacity: 2500,
    currentStudentCount: 1420,
    staffCapacity: 150,
    currentStaffCount: 98,
    subscriptionStartDate: "2026-04-01",
    subscriptionEndDate: "2027-03-31",
    enabledModules: [
      "admissions",
      "academics",
      "attendance",
      "staff",
      "finance",
      "transport",
      "examinations",
      "library",
      "reports",
    ],
    hardwareEntitlements: {
      posiflowScannerEnabled: true,
      realtimeBiometricsEnabled: true,
      rfidGateBoomBarrier: true,
    },
    createdAt: "2026-01-15",
  },
  {
    id: "sch-dps-rkp",
    schoolCode: "DPS-RKP",
    name: "Delhi Public School, R.K. Puram",
    tagline: "Service Before Self",
    board: "CBSE",
    udiseNumber: "07080102403",
    city: "New Delhi",
    state: "Delhi",
    address: "Sector 12, R.K. Puram",
    postalCode: "110022",
    contactEmail: "principal@dpsrkp.net",
    contactPhone: "+91 11 26174240",
    principalName: "Padma Shri Dr. P. K. Khosla",
    adminUsername: "principal@dpsrkp.net",
    adminPasswordPreview: "DpsRkp#2026",
    status: "Active",
    plan: "Enterprise",
    studentCapacity: 3500,
    currentStudentCount: 2840,
    staffCapacity: 200,
    currentStaffCount: 184,
    subscriptionStartDate: "2026-04-01",
    subscriptionEndDate: "2027-03-31",
    enabledModules: ["admissions", "academics", "attendance", "staff", "reports"],
    hardwareEntitlements: {
      posiflowScannerEnabled: true,
      realtimeBiometricsEnabled: true,
      rfidGateBoomBarrier: false,
    },
    createdAt: "2026-02-10",
  },
  {
    id: "sch-ryan-ggn",
    schoolCode: "RYAN-GGN",
    name: "Ryan International School, Sector 40",
    tagline: "Excellence in Education & Character",
    board: "CBSE",
    udiseNumber: "06180104509",
    city: "Gurugram",
    state: "Haryana",
    address: "Sector 40, Urban Estate",
    postalCode: "122001",
    contactEmail: "admin.ggn@ryangroup.org",
    contactPhone: "+91 124 4085522",
    principalName: "Mrs. Anjali Sengupta",
    adminUsername: "principal@ryangroup.org",
    adminPasswordPreview: "Ryan@2026Ggn",
    status: "Active",
    plan: "Standard",
    studentCapacity: 2000,
    currentStudentCount: 1650,
    staffCapacity: 120,
    currentStaffCount: 88,
    subscriptionStartDate: "2026-05-01",
    subscriptionEndDate: "2027-04-30",
    enabledModules: ["admissions", "attendance", "academics", "finance"],
    hardwareEntitlements: {
      posiflowScannerEnabled: true,
      realtimeBiometricsEnabled: false,
      rfidGateBoomBarrier: false,
    },
    createdAt: "2026-03-01",
  },
  {
    id: "sch-stx-noida",
    schoolCode: "STX-NOIDA",
    name: "St. Xavier's High School",
    tagline: "Faith and Fortitude",
    board: "ICSE",
    udiseNumber: "09100204312",
    city: "Noida",
    state: "Uttar Pradesh",
    address: "Plot 14, Knowledge Park III",
    postalCode: "201310",
    contactEmail: "info@stxaviersnoida.edu",
    contactPhone: "+91 120 2321100",
    principalName: "Rev. Fr. Thomas Kurian",
    adminUsername: "admin@stxaviersnoida.edu",
    adminPasswordPreview: "Xavier@Pass26",
    status: "Trial",
    plan: "Starter",
    studentCapacity: 800,
    currentStudentCount: 420,
    staffCapacity: 45,
    currentStaffCount: 32,
    subscriptionStartDate: "2026-10-15",
    subscriptionEndDate: "2026-12-15",
    enabledModules: ["admissions", "attendance"],
    hardwareEntitlements: {
      posiflowScannerEnabled: true,
      realtimeBiometricsEnabled: false,
      rfidGateBoomBarrier: false,
    },
    createdAt: "2026-10-15",
  },
];

export const INITIAL_TEAM_MEMBERS: MasterTeamMember[] = [
  {
    id: "tm-aditya",
    fullName: "Aditya Verma",
    email: "aditya@anvayrobo.com",
    phone: "+91 98111 22334",
    role: "Super_Admin",
    status: "Active",
    assignedSchoolsCount: 14,
    permissions: ["ALL_PRIVILEGES", "BILLING_MANAGE", "PROVISION_SCHOOLS", "TEAM_MANAGE"],
    lastLogin: "Just now",
  },
  {
    id: "tm-neha",
    fullName: "Neha Sharma",
    email: "neha.s@anvayrobo.com",
    phone: "+91 98222 33445",
    role: "Onboarding_Specialist",
    status: "Active",
    assignedSchoolsCount: 6,
    permissions: ["REGISTER_SCHOOLS", "SETUP_CAMPUS", "MODULE_TOGGLE", "SUPPORT_ACCESS"],
    lastLogin: "2 hours ago",
  },
  {
    id: "tm-kunal",
    fullName: "Kunal Malhotra",
    email: "kunal.m@anvayrobo.com",
    phone: "+91 98333 44556",
    role: "Technical_Support",
    status: "Active",
    assignedSchoolsCount: 8,
    permissions: ["HARDWARE_DEBUG", "BIOMETRIC_PUSH_LOGS", "RESET_CREDENTIALS"],
    lastLogin: "Yesterday",
  },
  {
    id: "tm-pooja",
    fullName: "Pooja Iyer",
    email: "pooja.i@anvayrobo.com",
    phone: "+91 98444 55667",
    role: "Sales_Executive",
    status: "Active",
    assignedSchoolsCount: 10,
    permissions: ["VIEW_DEMOS", "CREATE_TRIALS", "VIEW_PIPELINE"],
    lastLogin: "3 days ago",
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
    details: "New 60-day trial tenant onboarded with Admissions & Attendance module suite.",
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

// Helper to save new school
export const registerNewSchoolTenant = (newSchool: Omit<SchoolTenant, "id" | "createdAt">): SchoolTenant => {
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
      addAuditLog({
        actorName: "ANVAYROBO Master Console",
        schoolName: school.name,
        schoolCode: school.schoolCode,
        action: "SCHOOL_REGISTERED",
        details: `Successfully registered ${school.name} (${school.schoolCode}) on ${school.plan} plan.`,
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
      addAuditLog({
        actorName: "ANVAYROBO Master Console",
        schoolName: target.name,
        schoolCode: target.schoolCode,
        action: "PASSWORD_RESET",
        details: `Admin password credentials regenerated for username: ${target.adminUsername}.`,
      });
      window.dispatchEvent(new CustomEvent("schooliq_tenants_updated"));
    } catch (e) {
      console.warn("Storage write error:", e);
    }
  }
  return true;
};

// Get team members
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

// Add team member
export const addMasterTeamMember = (member: Omit<MasterTeamMember, "id" | "lastLogin">): MasterTeamMember => {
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
  const timeStr = `${now.toISOString().split("T")[0]} ${now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;
  const entry: ProvisioningAuditLog = {
    ...log,
    id: `aud-${Date.now()}`,
    timestamp: timeStr,
  };
  try {
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify([entry, ...current.slice(0, 49)]));
  } catch (e) {
    console.warn("Audit write error:", e);
  }
};

// Active Auth Session for Login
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
    // ignore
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

export const setActiveAuthSession = (session: AuthSession) => {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
      window.dispatchEvent(new CustomEvent("schooliq_session_changed", { detail: session }));
    } catch (e) {
      console.warn("Session write error:", e);
    }
  }
};

// Authenticate School Login
export const authenticateSchoolLogin = (
  schoolCode: string,
  emailOrUsername: string,
  password?: string
): { success: boolean; session?: AuthSession; message: string } => {
  const schools = getMasterSchools();
  const codeNormalized = schoolCode.trim().toUpperCase();
  const emailNormalized = emailOrUsername.trim().toLowerCase();

  const foundSchool = schools.find((s) => s.schoolCode.toUpperCase() === codeNormalized);
  if (!foundSchool) {
    return {
      success: false,
      message: `School Code "${schoolCode}" not found in SchoolIQ Registry. Please check with your school administrator.`,
    };
  }

  if (foundSchool.status === "Suspended") {
    return {
      success: false,
      message: `Account for ${foundSchool.name} is currently suspended. Please contact ANVAYROBO Billing Support.`,
    };
  }

  // Password verification: accept matching password or demo bypass
  if (
    password &&
    password !== foundSchool.adminPasswordPreview &&
    password !== "demo123" &&
    password !== "admin123"
  ) {
    return {
      success: false,
      message: "Invalid password for this school account. Try 'demo123' or check your provisioning slip.",
    };
  }

  const session: AuthSession = {
    isAuthenticated: true,
    userType: "SCHOOL_USER",
    tenant: foundSchool,
    user: {
      id: `usr-${foundSchool.id}`,
      name: foundSchool.principalName,
      email: emailNormalized || foundSchool.adminUsername,
      role: "Principal",
    },
  };

  setActiveAuthSession(session);
  return { success: true, session, message: `Welcome back to ${foundSchool.name}!` };
};
