"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import { Student } from "@/types/students";
import { Card } from "@/components/ui/Card";
import { apiFetchSchoolStudentById } from "@/services/admissionsApiService";
import { mapStudentDetailToStudent } from "@/lib/studentMappers";
import { StudentProfileView } from "./StudentProfileView";

interface StudentProfilePageClientProps {
  studentId: string;
}

export const StudentProfilePageClient: React.FC<
  StudentProfilePageClientProps
> = ({ studentId }) => {
  const [student, setStudent] = useState<Student | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const res = await apiFetchSchoolStudentById(studentId);
      if (!active) return;
      if (!res.success || !res.data) {
        setError(res.error || "Student record could not be found.");
        setStudent(null);
      } else {
        setStudent(mapStudentDetailToStudent(res.data));
        setError(null);
      }
      setLoading(false);
    };
    void load();
    return () => {
      active = false;
    };
  }, [studentId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-slate-500">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <p className="text-sm font-semibold">Loading student record...</p>
      </div>
    );
  }

  if (error || !student) {
    return (
      <Card className="mx-auto mt-10 max-w-xl p-8 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
        <h2 className="mt-3 text-lg font-bold text-slate-900">
          Student not available
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {error || "This student record could not be loaded."}
        </p>
        <Link
          href="/academics/students"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Students
        </Link>
      </Card>
    );
  }

  return <StudentProfileView student={student} />;
};
