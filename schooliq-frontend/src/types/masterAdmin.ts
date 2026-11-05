export type ModuleKey =
  | "admissions"
  | "attendance"
  | "academics"
  | "staff"
  | "finance"
  | "transport"
  | "examinations"
  | "library"
  | "reports";

export interface ModuleDefinition {
  key: ModuleKey;
  name: string;
  description: string;
  category: "Core Academic" | "Operations & HR" | "Financials" | "Logistics";
  iconName: string;
  isPopular?: boolean;
}

export const PLATFORM_MODULES: ModuleDefinition[] = [
  {
    key: "admissions",
    name: "Admissions CRM & Enrollment",
    description: "Lead capture, follow-up pipeline, and direct admission enrollment.",
    category: "Core Academic",
    iconName: "UserPlus",
    isPopular: true,
  },
  {
    key: "academics",
    name: "Academics & Timetable Engine",
    description: "Classes, sections, subjects, AI lesson plans, and timetable builder.",
    category: "Core Academic",
    iconName: "GraduationCap",
    isPopular: true,
  },
  {
    key: "attendance",
    name: "Hybrid Biometric Attendance & Kiosk",
    description: "Posiflow T-6900 QR scanner, Realtime Pro 304 Mini face terminal, and teacher roll call.",
    category: "Operations & HR",
    iconName: "ScanLine",
    isPopular: true,
  },
  {
    key: "staff",
    name: "Staff & HR Payroll Master",
    description: "Staff directory, biometric logs, leave workflows, and salary payroll.",
    category: "Operations & HR",
    iconName: "Briefcase",
  },
  {
    key: "finance",
    name: "Finance & Fee Management",
    description: "Fee structures, collection counter, receipts, and defaulter tracking.",
    category: "Financials",
    iconName: "Receipt",
    isPopular: true,
  },
  {
    key: "transport",
    name: "Transport & GPS Fleet Tracking",
    description: "Route management, bus allocation, live driver GPS, and stoppage logs.",
    category: "Logistics",
    iconName: "Bus",
  },
  {
    key: "examinations",
    name: "Examination & CBSE Report Cards",
    description: "Grade entry, exam schedules, term assessments, and report card generation.",
    category: "Core Academic",
    iconName: "FileCheck",
  },
  {
    key: "library",
    name: "Digital Library & Book Catalog",
    description: "Barcode book catalog, student issue/return, and fine calculations.",
    category: "Logistics",
    iconName: "BookOpen",
  },
];

export type SchoolStatus = "Active" | "Pending_Setup" | "Suspended" | "Trial";
export type SubscriptionPlan = "Starter" | "Standard" | "Enterprise" | "Custom";
export type BoardAffiliation = "CBSE" | "ICSE" | "IB" | "Cambridge" | "State Board";

export interface SchoolTenant {
  id: string; // Internal UUID
  schoolCode: string; // Unique tenant identifier, e.g. "ANVAYROBO-01", "DPS-RKP"
  name: string;
  tagline?: string;
  logoUrl?: string;
  board: BoardAffiliation;
  udiseNumber?: string;
  city: string;
  state: string;
  address: string;
  postalCode: string;
  contactEmail: string;
  contactPhone: string;
  principalName: string;
  adminUsername: string;
  adminPasswordPreview: string; // Initial/reset password displayed for provisioning
  status: SchoolStatus;
  plan: SubscriptionPlan;
  studentCapacity: number;
  currentStudentCount: number;
  staffCapacity: number;
  currentStaffCount: number;
  subscriptionStartDate: string;
  subscriptionEndDate: string;
  enabledModules: ModuleKey[];
  hardwareEntitlements: {
    posiflowScannerEnabled: boolean;
    realtimeBiometricsEnabled: boolean;
    rfidGateBoomBarrier: boolean;
  };
  createdAt: string;
}

export type MasterTeamRole =
  | "Super_Admin"
  | "Sales_Executive"
  | "Onboarding_Specialist"
  | "Technical_Support";

export interface MasterTeamMember {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: MasterTeamRole;
  status: "Active" | "Inactive";
  assignedSchoolsCount: number;
  avatarUrl?: string;
  permissions: string[];
  lastLogin: string;
}

export interface ProvisioningAuditLog {
  id: string;
  timestamp: string;
  actorName: string;
  schoolName: string;
  schoolCode: string;
  action: "SCHOOL_REGISTERED" | "MODULES_UPDATED" | "STATUS_CHANGED" | "PASSWORD_RESET" | "PLAN_UPGRADED";
  details: string;
}

export interface AuthSession {
  isAuthenticated: boolean;
  userType: "SCHOOL_USER" | "MASTER_ADMIN" | "GUEST";
  tenant?: SchoolTenant;
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar?: string;
  };
}
