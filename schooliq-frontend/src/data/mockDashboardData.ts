import {
  KPICardData,
  AdmissionDataPoint,
  FeeCollectionDataPoint,
  BusTrackingItem,
  UpcomingPTMItem,
  RecentActivityItem,
  QuickActionItem,
  SchoolProfile,
  UserSession,
} from "@/types/dashboard";

export const MOCK_SCHOOL_PROFILE: SchoolProfile = {
  schoolName: "",
  branchName: "",
  tenantId: "",
  affiliationNumber: "",
  board: "",
  academicYear: "",
  currentTerm: "",
};

export const MOCK_USER_SESSION: UserSession = {
  name: "",
  role: "",
  email: "",
  lastLogin: "",
};

export const MOCK_KPI_CARDS: KPICardData[] = [];
export const MOCK_ADMISSION_TREND: AdmissionDataPoint[] = [];
export const MOCK_FEE_COLLECTION_DATA: FeeCollectionDataPoint[] = [];
export const MOCK_QUICK_ACTIONS: QuickActionItem[] = [];
export const MOCK_BUS_FLEET: BusTrackingItem[] = [];
export const MOCK_UPCOMING_PTM: UpcomingPTMItem[] = [];
export const MOCK_RECENT_ACTIVITIES: RecentActivityItem[] = [];
