"use client";

import { Enquiry, PipelineCard } from "@/types/admissions";
import { getTenantEnquiriesList, saveTenantEnquiry } from "./tenantDataStore";
import { getActiveAuthSession } from "./masterAdminStore";

function getAuthHeaders(): HeadersInit {
  const session = getActiveAuthSession();
  const token = session?.token;
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function apiFetchEnquiries(): Promise<{ data: Enquiry[]; success: boolean }> {
  try {
    const res = await fetch("/api/admissions/enquiries", {
      headers: getAuthHeaders(),
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        return { data: json.data, success: true };
      }
    }
  } catch (err) {
    console.warn("Failed to fetch enquiries from API, falling back to local tenant store:", err);
  }
  return { data: getTenantEnquiriesList(), success: false };
}

export async function apiCreateEnquiry(payload: Partial<Enquiry>): Promise<{ data?: Enquiry; success: boolean; error?: string }> {
  try {
    const res = await fetch("/api/admissions/enquiries", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        // Also sync local store
        saveTenantEnquiry(undefined, json.data);
        return { data: json.data, success: true };
      }
    }
  } catch (err) {
    console.warn("Failed to post enquiry to API, saving to local store:", err);
  }

  // Fallback to local save if backend is unreachable
  const session = getActiveAuthSession();
  const fallbackEnquiry: Enquiry = {
    id: `enq_${Date.now()}`,
    enquiryNumber: `ENQ-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    studentName: payload.studentName || "",
    dateOfBirth: payload.dateOfBirth || "2018-05-15",
    gender: (payload.gender as any) || "Male",
    parentName: payload.parentName || "",
    relationship: (payload.relationship as any) || "Father",
    mobileNumber: payload.mobileNumber || "",
    email: payload.email || "",
    interestedClass: payload.interestedClass || "Class 1",
    previousSchool: payload.previousSchool,
    source: (payload.source as any) || "Website",
    status: "New",
    pipelineStage: "NEW_LEAD",
    priority: "Medium",
    assignedCounsellor: payload.assignedCounsellor || "Priya Sharma",
    notes: payload.notes,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  saveTenantEnquiry(session?.tenant?.schoolCode, fallbackEnquiry);
  return { data: fallbackEnquiry, success: true };
}

export async function apiFetchPipeline(): Promise<Record<string, PipelineCard[]> | null> {
  try {
    const res = await fetch("/api/admissions/pipeline", {
      headers: getAuthHeaders(),
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        return json.data;
      }
    }
  } catch (err) {
    console.warn("Failed to fetch pipeline from API:", err);
  }
  return null;
}

export async function apiUpdatePipelineStage(enquiryId: string, stage: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/admissions/pipeline/${enquiryId}/stage`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ stage }),
    });
    return res.ok;
  } catch (err) {
    console.warn("Failed to update pipeline stage via API:", err);
    return false;
  }
}
