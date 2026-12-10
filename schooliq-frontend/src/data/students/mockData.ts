import {
  Student,
  PromotionCandidate,
  TransferCertificate,
} from "@/types/students";

export const MOCK_STUDENTS: Student[] = [];
export const MOCK_PROMOTION_CANDIDATES: PromotionCandidate[] = [];

export const MOCK_SAMPLE_TC: TransferCertificate = {
  tcNumber: "",
  issueDate: "",
  studentId: "",
  admissionNumber: "",
  studentName: "",
  fatherName: "",
  motherName: "",
  nationality: "Indian",
  dateOfAdmission: "",
  classAdmitted: "",
  classLeaving: "",
  schoolLeavingDate: "",
  reasonForLeaving: "",
  generalConduct: "",
  duesCleared: true,
  academicSession: "",
};
