export type EnquiryStatus =
  | "new"
  | "contacted"
  | "follow_up"
  | "converted"
  | "closed";

export type EnquirySource =
  | "Website"
  | "Campus Walk-in"
  | "Parent Referral"
  | "Social Media"
  | "Google Ads"
  | "Education Fair"
  | "Phone Enquiry";

export type FollowUpType =
  | "phone_call"
  | "campus_visit"
  | "virtual_meeting"
  | "email"
  | "whatsapp";

export type FollowUpStatus =
  | "scheduled"
  | "completed"
  | "overdue"
  | "cancelled";

export type ApplicationStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "documents_pending"
  | "approved"
  | "rejected"
  | "admitted";

export type DocumentType =
  | "birth_certificate"
  | "previous_school_records"
  | "transfer_certificate"
  | "student_photo"
  | "parent_id_proof"
  | "address_proof"
  | "other";

export type DocumentVerificationStatus = "pending" | "verified" | "rejected";

export type PipelineStage =
  | "new_enquiry"
  | "contacted"
  | "follow_up"
  | "app_started"
  | "app_submitted"
  | "under_review"
  | "approved"
  | "admitted"
  | "rejected";

export interface ActivityTimelineItem {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  performedBy: string;
  type: "status_change" | "call" | "note" | "document" | "email";
}

export interface Enquiry {
  id: string;
  enquiryNumber: string;
  studentName: string;
  dateOfBirth: string;
  gender: "Male" | "Female" | "Other";
  parentName: string;
  relationship: "Father" | "Mother" | "Guardian";
  mobileNumber: string;
  email: string;
  interestedClass: string;
  previousSchool?: string;
  source: EnquirySource;
  address: string;
  city: string;
  assignedCounsellor: string;
  status: EnquiryStatus;
  priority: "High" | "Medium" | "Low";
  notes?: string;
  createdAt: string;
  lastContactedAt?: string;
  nextFollowUpDate?: string;
  timeline?: ActivityTimelineItem[];
}

export interface FollowUp {
  id: string;
  enquiryId: string;
  enquiryNumber: string;
  studentName: string;
  parentName: string;
  contactNumber: string;
  interestedClass: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM AM/PM
  type: FollowUpType;
  assignedCounsellor: string;
  notes: string;
  nextAction?: string;
  status: FollowUpStatus;
}

export interface ApplicationDocument {
  id: string;
  type: DocumentType;
  label: string;
  fileName?: string;
  fileSize?: string;
  uploadDate?: string;
  status: DocumentVerificationStatus;
  rejectionReason?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  previewUrl?: string;
}

export interface Application {
  id: string;
  applicationNumber: string;
  enquiryReferenceId?: string;
  studentName: string;
  dateOfBirth: string;
  gender: "Male" | "Female" | "Other";
  bloodGroup?: string;
  category: "General" | "OBC" | "SC" | "ST" | "EWS";
  appliedClass: string;
  academicYear: string;
  studentPhotoUrl?: string | null;
  enrolledStudentId?: string | null;
  assignedSectionName?: string | null;
  enrolledAt?: string | null;
  enrolledStudent?: {
    id: string;
    admissionNo: string;
    rollNo?: string | null;
    photoUrl?: string | null;
    status: string;
    section?: {
      name: string;
      class?: { name: string };
    };
  } | null;
  fatherName: string;
  fatherOccupation?: string;
  motherName: string;
  motherOccupation?: string;
  guardianMobile: string;
  email: string;
  residentialAddress: string;
  city: string;
  pincode: string;
  previousSchool?: string;
  previousClass?: string;
  lastPercentage?: string;
  status: ApplicationStatus;
  submissionDate: string;
  assignedReviewer: string;
  reviewNotes?: string;
  documents: ApplicationDocument[];
  timeline: ActivityTimelineItem[];
}

export interface PipelineCard {
  id: string;
  title: string;
  referenceNumber: string;
  studentName: string;
  parentName: string;
  contactNumber: string;
  interestedClass: string;
  stage: PipelineStage;
  counsellor: string;
  source: string;
  daysInStage: number;
  priority: "High" | "Medium" | "Low";
  lastActivity: string;
  amount?: string;
}

export interface ConfirmedAdmission {
  id: string;
  applicationId?: string;
  admissionNumber: string;
  studentName: string;
  gender: string;
  class: string;
  section: string;
  rollNo?: string | null;
  studentPhotoUrl?: string | null;
  qrTokenIssued?: boolean;
  enrolledStudentId?: string | null;
  academicSession: string;
  parentName: string;
  parentContact: string;
  parentEmail: string;
  admissionDate: string;
  applicationRef: string;
  feeReceiptNo: string;
  status: "Confirmed" | "Enrolled to SIS" | "Provisional";
  isConvertedToStudent?: boolean;
}

export interface AdmissionMetrics {
  totalEnquiries: number;
  newEnquiries: number;
  applicationsReceived: number;
  applicationsUnderReview: number;
  approvedApplications: number;
  confirmedAdmissions: number;
  conversionRate: number;
  pendingFollowUps: number;
}

