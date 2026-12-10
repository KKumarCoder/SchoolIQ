import { ModuleKey } from "@/types/masterAdmin";

export interface DemoSampleData {
  studentsCount: number;
  invoicesCount: number;
  admissionsCount: number;
  attendancePunchesToday: number;
  lastResetAt: string;
}

export function isDemoModeActive(): boolean {
  return false;
}

export function getActiveDemoModule(): ModuleKey | null {
  return null;
}

export function startDemoMode(): void {
  // Demo mode permanently disabled in backend-connected environment.
}

export function exitDemoMode(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem("schooliq_demo_sandbox_active");
  localStorage.removeItem("schooliq_demo_active_module");
}

export function resetDemoData(): DemoSampleData {
  return {
    studentsCount: 0,
    invoicesCount: 0,
    admissionsCount: 0,
    attendancePunchesToday: 0,
    lastResetAt: new Date().toISOString(),
  };
}
