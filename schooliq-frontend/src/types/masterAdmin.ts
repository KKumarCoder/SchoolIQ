export type ModuleKey =
  | "admissions"
  | "sis"
  | "academics"
  | "timetable"
  | "attendance"
  | "staff"
  | "finance"
  | "examinations"
  | "transport"
  | "library"
  | "operations"
  | "communication"
  | "reports";

export interface ModuleDefinition {
  key: ModuleKey;
  name: string;
  shortCode: string;
  description: string;
  category: "Core Academic" | "Operations & HR" | "Financials" | "Logistics & Fleet" | "Communication";
  iconName: string;
  isPopular?: boolean;
}

export const PLATFORM_MODULES: ModuleDefinition[] = [
  {
    key: "admissions",
    name: "Admissions CRM & Enrollment",
    shortCode: "CRM",
    description: "Lead intake, counselor follow-ups, document verification, and direct admissions.",
    category: "Core Academic",
    iconName: "UserPlus",
    isPopular: true,
  },
  {
    key: "sis",
    name: "Student Information System (SIS)",
    shortCode: "SIS",
    description: "Permanent student directory, house allocations, sibling links, and transfer TC.",
    category: "Core Academic",
    iconName: "Users",
    isPopular: true,
  },
  {
    key: "academics",
    name: "Academics & Curriculum Planner",
    shortCode: "ACAD",
    description: "Class & section master, subject syllabus, lesson planning, and homework assignments.",
    category: "Core Academic",
    iconName: "GraduationCap",
    isPopular: true,
  },
  {
    key: "timetable",
    name: "AI Timetable & Substitution Engine",
    shortCode: "TT",
    description: "Automated schedule collision solver, lab allocations, and absent teacher substitution.",
    category: "Core Academic",
    iconName: "CalendarDays",
  },
  {
    key: "attendance",
    name: "Hybrid Biometric Attendance & Gate Kiosk",
    shortCode: "ATTN",
    description: "Posiflow T-6900 USB QR scanner, Realtime Pro 304 Mini face push, roll call & statutory alerts.",
    category: "Operations & HR",
    iconName: "ScanLine",
    isPopular: true,
  },
  {
    key: "staff",
    name: "Staff & HR Payroll Master",
    shortCode: "HR",
    description: "Faculty directory, biometric punch logs, leave approvals, and automated salary payroll.",
    category: "Operations & HR",
    iconName: "Briefcase",
    isPopular: true,
  },
  {
    key: "finance",
    name: "Finance & Fee Counter Management",
    shortCode: "FIN",
    description: "Class fee structures, offline/online counter collection, dues, receipts, and scholarships.",
    category: "Financials",
    iconName: "Receipt",
    isPopular: true,
  },
  {
    key: "examinations",
    name: "Examinations & CBSE Report Cards",
    shortCode: "EXAM",
    description: "Exam scheduling, marks entry, term assessments, and printable CBSE report cards.",
    category: "Core Academic",
    iconName: "FileCheck",
  },
  {
    key: "transport",
    name: "Transport & Live Bus Fleet GPS",
    shortCode: "TRP",
    description: "Route builder, vehicle stops, driver allocations, and live bus telematics tracking.",
    category: "Logistics & Fleet",
    iconName: "Bus",
  },
  {
    key: "library",
    name: "Digital Library & ISBN Catalog",
    shortCode: "LIB",
    description: "Barcode book catalog, student issue/return workflows, and automated fine calculation.",
    category: "Operations & HR",
    iconName: "BookOpen",
  },
  {
    key: "operations",
    name: "Hostel & Visitor Gate Pass",
    shortCode: "OPS",
    description: "Hostel room allotments, asset inventory, and visitor security check-in slips.",
    category: "Operations & HR",
    iconName: "Building2",
  },
  {
    key: "communication",
    name: "Multi-Channel WhatsApp & SMS Gateway",
    shortCode: "COMM",
    description: "Automated attendance alerts, fee reminders, circulars, and parent-teacher broadcast.",
    category: "Communication",
    iconName: "MessageSquare",
    isPopular: true,
  },
  {
    key: "reports",
    name: "Executive Analytics & Statutory Reports",
    shortCode: "REP",
    description: "UDISE+ exports, CBSE 75% compliance, fee deficit projections, and school analytics.",
    category: "Core Academic",
    iconName: "BarChart3",
  },
];

export type SchoolStatus = "Active" | "Pending_Setup" | "Suspended" | "Trial";
export type SubscriptionPlan = "Starter" | "Standard" | "Enterprise" | "Custom";
export type BoardAffiliation = "CBSE" | "ICSE" | "IB" | "Cambridge" | "State Board";
export type SchoolCategory = "Co-Educational" | "Boys Only" | "Girls Only";
export type SchoolType = "Day School" | "Boarding" | "Day-Boarding";

export interface BankDetails {
  accountName: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  branch: string;
  upiVpa?: string;
}

export interface SchoolBranding {
  logoUrl?: string;
  crestUrl?: string;
  primaryColor: string; // e.g. "#081B4B"
  secondaryColor: string; // e.g. "#00BFA6"
  tagline?: string;
  receiptHeader?: string;
  receiptFooter?: string;
  subdomain?: string; // e.g. "dpsrkp.schooliq.in"
}

export interface SchoolTenant {
  id: string; // Internal UUID
  schoolCode: string; // Unique tenant identifier, e.g. "ANVAYROBO-01", "DPS-RKP"
  name: string;
  legalName?: string;
  trustSocietyName?: string;
  board: BoardAffiliation;
  affiliationNumber?: string;
  udiseNumber?: string;
  schoolCategory: SchoolCategory;
  schoolType: SchoolType;
  mediumOfInstruction: "English" | "Hindi" | "Bilingual";

  // Campus Address
  campusAddress: string;
  landmark?: string;
  villageOrSector?: string;
  city: string;
  district?: string;
  state: string;
  postalCode: string;
  latitude?: string;
  longitude?: string;

  // Capacity & Infrastructure
  totalClassrooms: number;
  studentCapacity: number;
  currentStudentCount: number;
  staffCapacity: number;
  currentStaffCount: number;
  totalBusFleet?: number;

  // Stakeholders
  principalName: string;
  principalEmail: string;
  principalPhone: string;
  chairmanName?: string;
  chairmanContact?: string;
  chiefAccountantName?: string;
  chiefAccountantContact?: string;
  contactEmail: string;
  contactPhone: string;
  schoolWebsite?: string;

  // Plan & Session
  status: SchoolStatus;
  plan: SubscriptionPlan;
  academicSession: string; // e.g. "2026-2027"
  sessionStartMonth: "April" | "June";
  subscriptionStartDate: string;
  subscriptionEndDate: string;
  contractValueInr?: number;

  // Modules & Hardware
  enabledModules: ModuleKey[];
  hardwareEntitlements: {
    posiflowScannerEnabled: boolean;
    realtimeBiometricsEnabled: boolean;
    realtimeTerminalSerial?: string;
    rfidGateBoomBarrier: boolean;
    gpsTrackingEnabled: boolean;
  };

  // Financials & Branding
  bankDetails?: BankDetails;
  branding?: SchoolBranding;

  // Super Admin Credentials
  adminUsername: string;
  adminPasswordPreview: string; // Initial/reset password displayed for provisioning
  createdAt: string;
}

// User Credential Account System
export type RoleScope = "INTERNAL_ORG" | "SCHOOL_ROLE";

export type MasterTeamRole =
  | "Super_Admin"
  | "Sales_Executive"
  | "Onboarding_Specialist"
  | "Technical_Support";

export type SchoolRoleType =
  | "Principal_SchoolAdmin"
  | "VicePrincipal_AcademicHead"
  | "Fee_Accountant"
  | "Class_Teacher"
  | "HR_Payroll_Manager"
  | "Transport_Manager"
  | "Librarian"
  | "FrontDesk_Receptionist";

export interface UserCredentialAccount {
  id: string;
  tenantCode: string; // "ANVAYROBO" for internal or School Code e.g. "DPS-RKP"
  tenantName: string;
  scope: RoleScope;
  fullName: string;
  loginIdentifier: string; // Email or Username or Mobile
  plainPasswordPreview: string; // Visible for admin creation/dispatch
  roleKey: MasterTeamRole | SchoolRoleType;
  roleDisplayName: string;
  permissions: string[];
  contactPhone?: string;
  status: "Active" | "Suspended" | "Pending_Invite";
  mustChangePasswordOnLogin: boolean;
  createdAt: string;
  lastLoginAt: string;
}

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
  action:
    | "SCHOOL_REGISTERED"
    | "MODULES_UPDATED"
    | "STATUS_CHANGED"
    | "PASSWORD_RESET"
    | "PLAN_UPGRADED"
    | "CREDENTIALS_DISPATCHED";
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
