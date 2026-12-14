import {
  BloodGroup,
  Gender,
  Guardian,
  GuardianRelationship,
  SocialCategory,
  Student,
  StudentDocument,
  StudentStatus,
} from "@/types/students";
import type { SchoolStudentDetailDto } from "@/services/admissionsApiService";

/**
 * Converts a stored media reference into a browser-loadable URL.
 * Backend returns `/api/media?key=...` for R2 assets, but older records
 * (or other services) may only carry the bare storage key.
 */
export function resolveMediaSrc(rawUrl?: string | null): string | null {
  const clean = (rawUrl || "").trim();
  if (!clean) return null;

  // Public R2 custom domain URLs may not be directly reachable in every
  // deployment; stream them through the authenticated media proxy instead.
  const publicDomainMatch = clean.match(
    /^https?:\/\/[^/]*schooliqcrm\.anvayrobo\.com\/(.+)$/i
  );
  if (publicDomainMatch) {
    return `/api/media?key=${encodeURIComponent(publicDomainMatch[1])}`;
  }

  if (clean.startsWith("data:") || clean.startsWith("blob:")) {
    return clean;
  }

  if (clean.startsWith("/") || /^https?:\/\//i.test(clean)) {
    return clean;
  }

  if (clean.startsWith("schooliq/")) {
    return `/api/media?key=${encodeURIComponent(clean)}`;
  }

  return clean;
}

export const resolveStudentPhotoSrc = resolveMediaSrc;

const BLOOD_GROUPS: BloodGroup[] = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const SOCIAL_CATEGORIES: SocialCategory[] = ["General", "OBC", "SC", "ST", "EWS"];

function formatDate(value?: string | Date | null): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0];
}

function normalizeGender(value?: string | null): Gender {
  const clean = (value || "").trim().toUpperCase();
  if (clean.startsWith("F")) return "Female";
  if (clean.startsWith("O")) return "Other";
  return "Male";
}

function normalizeStatus(value?: string | null): StudentStatus {
  const clean = (value || "").trim().toUpperCase();
  if (clean === "ALUMNI") return "Alumni";
  if (clean === "TRANSFERRED") return "Transferred";
  if (clean === "ON_LEAVE" || clean === "ON LEAVE") return "On Leave";
  if (clean === "SUSPENDED") return "Suspended";
  if (clean === "INACTIVE") return "Inactive";
  return "Active";
}

function normalizeBloodGroup(value?: string | null): BloodGroup {
  const clean = (value || "").trim().toUpperCase();
  return BLOOD_GROUPS.find((b) => b === clean) || "O+";
}

function normalizeCategory(value?: string | null): SocialCategory {
  const clean = (value || "").trim().toUpperCase();
  return SOCIAL_CATEGORIES.find((c) => c === clean) || "General";
}

function normalizeRelation(value?: string | null): GuardianRelationship {
  const clean = (value || "").trim().toUpperCase();
  if (clean.includes("MOTHER")) return "Mother";
  if (clean.includes("GUARDIAN")) return "Local Guardian";
  if (clean.includes("GRAND")) return "Grandparent";
  if (clean.includes("FATHER")) return "Father";
  return "Other";
}

function currentAcademicSession(): string {
  const now = new Date();
  const year = now.getFullYear();
  return now.getMonth() + 1 >= 4 ? `${year}-${year + 1}` : `${year - 1}-${year}`;
}

export function mapStudentDetailToStudent(
  raw: SchoolStudentDetailDto
): Student {
  const firstName = (raw.firstName || "").trim();
  const lastName = (raw.lastName || "").trim();
  const fullName = `${firstName} ${lastName}`.trim() || "Unnamed Student";

  const guardians: Guardian[] = (Array.isArray(raw.guardians) ? raw.guardians : []).map((g) => ({
    id: g.id,
    name: g.fullName || "",
    relationship: normalizeRelation(g.relation),
    mobile: g.phone || "",
    email: g.email || "",
    occupation: "",
    isPrimaryContact: Boolean(g.isPrimary),
    isEmergencyContact: Boolean(g.isPrimary),
  }));

  const primaryGuardian =
    guardians.find((g) => g.isPrimaryContact) || guardians[0];

  const rawDocuments = Array.isArray(raw.application?.documents)
    ? (raw.application?.documents ?? []).filter(Boolean)
    : [];

  const documents: StudentDocument[] = rawDocuments.map(
    (doc, index) => ({
      id: doc.id || `${raw.id}-doc-${index}`,
      title: doc.label || doc.type || "Document",
      documentType: doc.type || "other",
      fileName: doc.fileName || doc.label || "Document",
      fileSize: "",
      uploadDate: formatDate(doc.verifiedAt) || formatDate(raw.createdAt),
      verified: (doc.status || "").toUpperCase() === "VERIFIED",
      status:
        (doc.status || "").toUpperCase() === "VERIFIED"
          ? "Verified"
          : "Pending",
      fileUrl: doc.fileUrl,
      previewUrl: resolveStudentPhotoSrc(doc.previewUrl || doc.fileUrl) || undefined,
    })
  );

  const admissionDate = formatDate(raw.admissionDate) || formatDate(raw.createdAt);

  return {
    id: raw.id,
    admissionNumber: raw.admissionNo || "",
    admissionDate,
    applicationRef: raw.application?.applicationNumber || undefined,
    firstName,
    lastName,
    fullName,
    avatarUrl: resolveStudentPhotoSrc(raw.photoUrl) || undefined,
    dateOfBirth: formatDate(raw.dateOfBirth),
    gender: normalizeGender(raw.gender),
    bloodGroup: normalizeBloodGroup(raw.bloodGroup),
    socialCategory: normalizeCategory(raw.category),
    nationality: raw.nationality || "Indian",
    religion: raw.religion || undefined,
    caste: raw.caste || undefined,
    aadhaarNumber: raw.aadhaarNo || undefined,
    motherTongue: "",
    emergencyContactName: primaryGuardian?.name || "",
    emergencyContactNumber: primaryGuardian?.mobile || "",
    emergencyContactRelation: primaryGuardian?.relationship || "Father",
    currentClass: raw.section?.class?.name || "",
    currentSection: raw.section?.name || "",
    currentRollNumber: raw.rollNo || "—",
    currentSession: currentAcademicSession(),
    classTeacher: "",
    house: raw.houseName || "",
    status: normalizeStatus(raw.status),
    address: {
      residentialAddress: raw.application?.residentialAddress || "",
      permanentAddress: raw.application?.residentialAddress || "",
      city: raw.application?.city || "",
      state: raw.application?.state || "",
      pincode: raw.application?.postalCode || "",
      country: "India",
    },
    guardians,
    academicHistory: [],
    subjectAllocations: [],
    attendance: {
      overallPercentage: 0,
      totalWorkingDays: 0,
      attendedDays: 0,
      monthlyBreakdown: [],
      recentDailyRecords: [],
    },
    fees: {
      totalAnnualFee: 0,
      totalPaid: 0,
      totalPending: 0,
      feeRecords: [],
    },
    documents,
    activityTimeline: admissionDate
      ? [
          {
            id: `${raw.id}-admission`,
            timestamp: admissionDate,
            category: "Admission",
            title: "Student enrolled in the school",
            description: `Admission record created with admission number ${raw.admissionNo || "—"}.`,
            actor: "School Administration",
          },
        ]
      : [],
  };
}
