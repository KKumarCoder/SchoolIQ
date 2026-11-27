export type SchoolRole =
  | "PLATFORM_SUPER_ADMIN"
  | "PRINCIPAL"
  | "VICE_PRINCIPAL"
  | "TEACHER"
  | "FEE_ACCOUNTANT"
  | "TRANSPORT_MANAGER"
  | "LIBRARIAN"
  | "GATE_OPERATOR"
  | "STUDENT"
  | "PARENT";

export interface RolePolicy {
  label: string;
  workspaceSubtitle: string;
  allowedGroups: string[];
  allowedPathPrefixes: string[];
  visibleKpiIds: string[];
  visibleQuickActions: string[];
  canManageUsers: boolean;
  canViewAdmissions: boolean;
  canViewFinance: boolean;
  canViewTransport: boolean;
}

const ALL_SCHOOL_GROUPS = [
  "overview",
  "admissions",
  "academics",
  "staff-hr",
  "attendance",
  "examination",
  "finance",
  "transport",
  "communication",
  "ai-intelligence",
  "operations",
  "reports",
  "settings",
];

const ALL_SCHOOL_PATH_PREFIXES = [
  "/",
  "/admissions",
  "/academics",
  "/attendance",
  "/staff",
  "/examination",
  "/finance",
  "/transport",
  "/communication",
  "/ai-intelligence",
  "/operations",
  "/reports",
  "/settings",
];

export const ROLE_POLICIES: Record<SchoolRole, RolePolicy> = {
  PLATFORM_SUPER_ADMIN: {
    label: "Platform Super Admin",
    workspaceSubtitle: "Platform Operations & Tenant Governance",
    allowedGroups: ALL_SCHOOL_GROUPS,
    allowedPathPrefixes: ALL_SCHOOL_PATH_PREFIXES,
    visibleKpiIds: [
      "total-students",
      "total-teachers",
      "new-enquiries",
      "today-attendance",
      "fee-collection",
      "pending-dues",
    ],
    visibleQuickActions: ["new-enquiry", "add-student", "record-attendance", "schedule-ptm"],
    canManageUsers: false,
    canViewAdmissions: false,
    canViewFinance: false,
    canViewTransport: true,
  },
  PRINCIPAL: {
    label: "Principal & School Admin",
    workspaceSubtitle: "Executive School CRM & ERP Workspace",
    allowedGroups: ALL_SCHOOL_GROUPS,
    allowedPathPrefixes: ALL_SCHOOL_PATH_PREFIXES,
    visibleKpiIds: [
      "total-students",
      "total-teachers",
      "new-enquiries",
      "today-attendance",
      "fee-collection",
      "pending-dues",
    ],
    visibleQuickActions: ["new-enquiry", "add-student", "record-attendance", "schedule-ptm"],
    canManageUsers: true,
    canViewAdmissions: true,
    canViewFinance: true,
    canViewTransport: true,
  },
  VICE_PRINCIPAL: {
    label: "Vice Principal",
    workspaceSubtitle: "Academic & Admissions Operations Workspace",
    allowedGroups: ALL_SCHOOL_GROUPS,
    allowedPathPrefixes: ALL_SCHOOL_PATH_PREFIXES,
    visibleKpiIds: [
      "total-students",
      "total-teachers",
      "new-enquiries",
      "today-attendance",
      "fee-collection",
      "pending-dues",
    ],
    visibleQuickActions: ["new-enquiry", "add-student", "record-attendance", "schedule-ptm"],
    canManageUsers: true,
    canViewAdmissions: true,
    canViewFinance: true,
    canViewTransport: true,
  },
  TEACHER: {
    label: "Faculty / Class Teacher",
    workspaceSubtitle: "Teaching, Attendance & Academics Workspace",
    allowedGroups: [
      "overview",
      "academics",
      "attendance",
      "examination",
      "communication",
      "ai-intelligence",
    ],
    allowedPathPrefixes: [
      "/",
      "/academics",
      "/attendance",
      "/examination",
      "/communication",
      "/ai-intelligence",
    ],
    visibleKpiIds: ["total-students", "total-teachers", "today-attendance"],
    visibleQuickActions: ["record-attendance", "schedule-ptm"],
    canManageUsers: false,
    canViewAdmissions: false,
    canViewFinance: false,
    canViewTransport: false,
  },
  FEE_ACCOUNTANT: {
    label: "Fee Cashier & Accountant",
    workspaceSubtitle: "Fee Collection, Dues & Finance Workspace",
    allowedGroups: ["overview", "finance", "reports"],
    allowedPathPrefixes: ["/", "/finance", "/reports"],
    visibleKpiIds: ["total-students", "fee-collection", "pending-dues"],
    visibleQuickActions: [],
    canManageUsers: false,
    canViewAdmissions: false,
    canViewFinance: true,
    canViewTransport: false,
  },
  TRANSPORT_MANAGER: {
    label: "Transport & Fleet Manager",
    workspaceSubtitle: "School Fleet & Route Telemetry Workspace",
    allowedGroups: ["overview", "transport", "communication"],
    allowedPathPrefixes: ["/", "/transport", "/communication"],
    visibleKpiIds: ["total-students", "today-attendance"],
    visibleQuickActions: [],
    canManageUsers: false,
    canViewAdmissions: false,
    canViewFinance: false,
    canViewTransport: true,
  },
  LIBRARIAN: {
    label: "Librarian",
    workspaceSubtitle: "Library & Digital Catalog Workspace",
    allowedGroups: ["overview", "operations"],
    allowedPathPrefixes: ["/", "/operations"],
    visibleKpiIds: ["total-students"],
    visibleQuickActions: [],
    canManageUsers: false,
    canViewAdmissions: false,
    canViewFinance: false,
    canViewTransport: false,
  },
  GATE_OPERATOR: {
    label: "Gate & Biometric Operator",
    workspaceSubtitle: "Campus Gate & Biometric Kiosk Workspace",
    allowedGroups: ["overview", "attendance", "operations"],
    allowedPathPrefixes: ["/", "/attendance", "/operations"],
    visibleKpiIds: ["total-students", "today-attendance"],
    visibleQuickActions: ["record-attendance"],
    canManageUsers: false,
    canViewAdmissions: false,
    canViewFinance: false,
    canViewTransport: false,
  },
  STUDENT: {
    label: "Student",
    workspaceSubtitle: "Student Learning & Attendance Portal",
    allowedGroups: ["overview", "academics", "attendance", "communication"],
    allowedPathPrefixes: ["/", "/academics", "/attendance", "/communication"],
    visibleKpiIds: ["today-attendance"],
    visibleQuickActions: [],
    canManageUsers: false,
    canViewAdmissions: false,
    canViewFinance: false,
    canViewTransport: false,
  },
  PARENT: {
    label: "Parent / Guardian",
    workspaceSubtitle: "Parent Engagement & Student Updates",
    allowedGroups: ["overview", "academics", "attendance", "communication", "finance"],
    allowedPathPrefixes: ["/", "/academics", "/attendance", "/communication", "/finance"],
    visibleKpiIds: ["today-attendance", "pending-dues"],
    visibleQuickActions: [],
    canManageUsers: false,
    canViewAdmissions: false,
    canViewFinance: true,
    canViewTransport: true,
  },
};

export function normalizeRole(rawRole?: string | null): SchoolRole {
  const upper = (rawRole || "").trim().toUpperCase().replace(/\s+/g, "_");
  if (upper in ROLE_POLICIES) {
    return upper as SchoolRole;
  }
  return "TEACHER";
}

export function getRolePolicy(rawRole?: string | null): RolePolicy {
  return ROLE_POLICIES[normalizeRole(rawRole)];
}

export function getRoleLabel(rawRole?: string | null): string {
  return getRolePolicy(rawRole).label;
}

export function isGroupAllowedForRole(
  rawRole: string | null | undefined,
  groupId: string
): boolean {
  const policy = getRolePolicy(rawRole);
  return policy.allowedGroups.includes(groupId);
}

export function isPathAllowedForRole(
  rawRole: string | null | undefined,
  userType: string | null | undefined,
  pathname: string
): boolean {
  if (
    pathname === "/" ||
    pathname.startsWith("/portal/") ||
    pathname === "/master-admin/login"
  ) {
    return true;
  }

  if (pathname.startsWith("/master-admin")) {
    return userType === "MASTER_ADMIN" && normalizeRole(rawRole) === "PLATFORM_SUPER_ADMIN";
  }

  const policy = getRolePolicy(rawRole);
  return policy.allowedPathPrefixes.some(
    (prefix) =>
      prefix !== "/" &&
      (pathname === prefix || pathname.startsWith(`${prefix}/`))
  );
}

