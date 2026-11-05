import { ModuleKey, SchoolTenant } from "@/types/masterAdmin";

const DEMO_MODE_STORAGE_KEY = "schooliq_demo_sandbox_active";
const DEMO_MODULE_STORAGE_KEY = "schooliq_demo_active_module";
const DEMO_DATA_STORAGE_KEY = "schooliq_demo_sandbox_data";

export const DEMO_SANDBOX_TENANT: SchoolTenant = {
  id: "DEMO-SCH-01",
  schoolCode: "DEMO-SANDBOX-01",
  name: "ANVAYROBO Demo Sandbox Academy",
  legalName: "SchoolIQ Sandbox Education Foundation",
  trustSocietyName: "ANVAYROBO R&D Lab",
  board: "CBSE",
  affiliationNumber: "CBSE/DEMO/2026/01",
  udiseNumber: "09100405201DEMO",
  schoolCategory: "Co-Educational",
  schoolType: "Day School",
  mediumOfInstruction: "English",
  campusAddress: "Plot 42, Tech Knowledge Park, Institutional Area",
  city: "Greater Noida",
  state: "Uttar Pradesh",
  postalCode: "201310",
  totalClassrooms: 40,
  studentCapacity: 1200,
  currentStudentCount: 650,
  staffCapacity: 80,
  currentStaffCount: 52,
  principalName: "Dr. Vikram Seth (Demo)",
  principalEmail: "demo-principal@schooliq.in",
  principalPhone: "+91 98765 00000",
  contactEmail: "demo-support@schooliq.in",
  contactPhone: "+91 98765 00001",
  status: "Trial",
  plan: "Enterprise",
  academicSession: "2026-2027",
  sessionStartMonth: "April",
  subscriptionStartDate: "2026-04-01",
  subscriptionEndDate: "2027-03-31",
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
    realtimeTerminalSerial: "RSS20240475119-DEMO",
    rfidGateBoomBarrier: true,
    gpsTrackingEnabled: true,
  },
  adminUsername: "demo.admin@schooliq.in",
  adminPasswordPreview: "DemoSandbox@2026",
  createdAt: "2026-04-01T00:00:00.000Z",
};

export interface DemoSampleData {
  studentsCount: number;
  invoicesCount: number;
  admissionsCount: number;
  attendancePunchesToday: number;
  lastResetAt: string;
}

const DEFAULT_DEMO_DATA: DemoSampleData = {
  studentsCount: 120,
  invoicesCount: 45,
  admissionsCount: 18,
  attendancePunchesToday: 94,
  lastResetAt: new Date().toISOString(),
};

export function isDemoModeActive(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(DEMO_MODE_STORAGE_KEY) === "true";
}

export function getActiveDemoModule(): ModuleKey | null {
  if (typeof window === "undefined") return null;
  return (localStorage.getItem(DEMO_MODULE_STORAGE_KEY) as ModuleKey) || null;
}

export function startDemoMode(modKey: ModuleKey): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(DEMO_MODE_STORAGE_KEY, "true");
  localStorage.setItem(DEMO_MODULE_STORAGE_KEY, modKey);
  if (!localStorage.getItem(DEMO_DATA_STORAGE_KEY)) {
    localStorage.setItem(
      DEMO_DATA_STORAGE_KEY,
      JSON.stringify(DEFAULT_DEMO_DATA)
    );
  }
  window.dispatchEvent(new CustomEvent("schooliq_demo_mode_changed"));
}

export function exitDemoMode(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(DEMO_MODE_STORAGE_KEY);
  localStorage.removeItem(DEMO_MODULE_STORAGE_KEY);
  window.dispatchEvent(new CustomEvent("schooliq_demo_mode_changed"));
}

export function resetDemoData(): DemoSampleData {
  if (typeof window === "undefined") return DEFAULT_DEMO_DATA;
  const freshData: DemoSampleData = {
    ...DEFAULT_DEMO_DATA,
    lastResetAt: new Date().toISOString(),
  };
  localStorage.setItem(DEMO_DATA_STORAGE_KEY, JSON.stringify(freshData));
  window.dispatchEvent(new CustomEvent("schooliq_demo_mode_changed"));
  return freshData;
}

export function getDemoData(): DemoSampleData {
  if (typeof window === "undefined") return DEFAULT_DEMO_DATA;
  try {
    const raw = localStorage.getItem(DEMO_DATA_STORAGE_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_DEMO_DATA;
  } catch {
    return DEFAULT_DEMO_DATA;
  }
}
