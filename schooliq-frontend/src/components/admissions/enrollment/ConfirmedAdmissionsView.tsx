"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  Download,
  GraduationCap,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Pagination } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { AdmissionsNav } from "@/components/admissions/AdmissionsNav";
import { ConfirmedAdmission } from "@/types/admissions";
import { MOCK_CONFIRMED_ADMISSIONS } from "@/data/admissions/mockData";

export const ConfirmedAdmissionsView: React.FC = () => {
  const toast = useToast();
  const [admissions, setAdmissions] = useState<ConfirmedAdmission[]>(
    MOCK_CONFIRMED_ADMISSIONS
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [classFilter, setClassFilter] = useState("all");

  // SIS Conversion Modal Preview
  const [selectedForSIS, setSelectedForSIS] = useState<ConfirmedAdmission | null>(
    null
  );
  const [assignedRollNumber, setAssignedRollNumber] = useState("");
  const [assignedSection, setAssignedSection] = useState("A");

  // Pagination & Sorting
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortColumn, setSortColumn] = useState<string>("admissionDate");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  // Filter
  const filteredData = useMemo(() => {
    return admissions.filter((item) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          item.studentName.toLowerCase().includes(q) ||
          item.admissionNumber.toLowerCase().includes(q) ||
          item.parentName.toLowerCase().includes(q) ||
          item.applicationRef.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (classFilter !== "all" && item.class !== classFilter) return false;
      return true;
    });
  }, [admissions, searchQuery, classFilter]);

  // Sort
  const sortedData = useMemo(() => {
    return [...filteredData].sort((a, b) => {
      let aVal = a[sortColumn as keyof ConfirmedAdmission] ?? "";
      let bVal = b[sortColumn as keyof ConfirmedAdmission] ?? "";
      if (typeof aVal === "string") aVal = aVal.toLowerCase();
      if (typeof bVal === "string") bVal = bVal.toLowerCase();

      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortColumn, sortDirection]);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const totalPages = Math.ceil(sortedData.length / pageSize) || 1;

  const handleSort = (key: string) => {
    if (sortColumn === key) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortColumn(key);
      setSortDirection("asc");
    }
  };

  const handleConvertStudent = () => {
    if (!selectedForSIS) return;

    setAdmissions((prev) =>
      prev.map((adm) =>
        adm.id === selectedForSIS.id
          ? {
              ...adm,
              status: "Enrolled to SIS",
              isConvertedToStudent: true,
              section: assignedSection,
            }
          : adm
      )
    );

    toast.success(
      "Enrolled into Student Information System",
      `${selectedForSIS.studentName} is now registered in SIS with Roll No. ${assignedRollNumber || "01"} in Section ${assignedSection}. Same record preserved without duplicate entry.`
    );
    setSelectedForSIS(null);
  };

  const handleExport = () => {
    toast.success(
      "Export Complete",
      `Exported ${filteredData.length} confirmed enrollment records.`
    );
  };

  const columns: Column<ConfirmedAdmission>[] = [
    {
      key: "admissionNumber",
      header: "Admission No",
      sortable: true,
      render: (row) => (
        <span className="font-mono text-[11px] font-bold text-[#081B4B]">
          {row.admissionNumber}
        </span>
      ),
    },
    {
      key: "studentName",
      header: "Student & Parent",
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-bold text-slate-900">{row.studentName}</p>
          <p className="text-[11px] text-slate-400">
            Parent: {row.parentName} ({row.parentContact})
          </p>
        </div>
      ),
    },
    {
      key: "class",
      header: "Class & Section",
      sortable: true,
      render: (row) => (
        <span className="rounded-lg bg-teal-50 px-2 py-0.5 text-xs font-bold text-[#00BFA6] border border-teal-200/50">
          {row.class} - Sec {row.section}
        </span>
      ),
    },
    {
      key: "academicSession",
      header: "Session",
      render: (row) => <span className="text-slate-600 font-medium">{row.academicSession}</span>,
    },
    {
      key: "admissionDate",
      header: "Admitted On",
      sortable: true,
      render: (row) => <span className="text-slate-600">{row.admissionDate}</span>,
    },
    {
      key: "feeReceiptNo",
      header: "Receipt #",
      render: (row) => (
        <span className="font-mono text-[10.5px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/60 font-semibold">
          {row.feeReceiptNo}
        </span>
      ),
    },
    {
      key: "status",
      header: "SIS Status",
      sortable: true,
      render: (row) => (
        <StatusBadge
          variant={
            row.status === "Enrolled to SIS"
              ? "teal"
              : row.status === "Confirmed"
              ? "success"
              : "warning"
          }
          size="sm"
        >
          {row.status}
        </StatusBadge>
      ),
    },
    {
      key: "actions",
      header: "SIS Action",
      align: "right",
      render: (row) => (
        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
          {!row.isConvertedToStudent ? (
            <Button
              variant="teal"
              size="xs"
              icon={<GraduationCap className="h-3.5 w-3.5" />}
              onClick={() => {
                setSelectedForSIS(row);
                setAssignedRollNumber("01");
                setAssignedSection(row.section || "A");
              }}
            >
              Enroll to SIS
            </Button>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#00BFA6]" /> In SIS
            </span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Confirmed Admissions & SIS Hand-off"
        subtitle="Manage enrolled students, fees receipt mappings, and unified transition into the Student Information System"
        breadcrumbs={[
          { label: "Admissions CRM", href: "/admissions/overview" },
          { label: "Confirmed Admissions" },
        ]}
        actions={
          <Button
            variant="outline"
            size="sm"
            icon={<Download className="h-4 w-4" />}
            onClick={handleExport}
          >
            Export Enrolled List
          </Button>
        }
      />

      {/* Module Navigation Subbar */}
      <AdmissionsNav />

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="relative w-full sm:max-w-md">
          <Input
            placeholder="Search by student name, admission number, or receipt..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            prefixIcon={<Search className="h-4 w-4 text-slate-400" />}
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select
            value={classFilter}
            onChange={(e) => {
              setClassFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-36"
          >
            <option value="all">All Classes</option>
            <option value="Nursery">Nursery</option>
            <option value="Class 1">Class 1</option>
            <option value="Class 4">Class 4</option>
            <option value="Class 7">Class 7</option>
            <option value="Class 9">Class 9</option>
          </Select>
        </div>
      </div>

      {/* Confirmed Admissions Data Table */}
      <DataTable
        columns={columns}
        data={paginatedData}
        rowKey={(row) => row.id}
        sortColumn={sortColumn}
        sortDirection={sortDirection}
        onSort={handleSort}
      />

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={sortedData.length}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
      />

      {/* SIS Hand-off Preview Modal */}
      {selectedForSIS && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedForSIS(null)}
          title="Convert Applicant to Enrolled Student (SIS)"
          description="Seamlessly graduate the confirmed admission record into the Academic SIS directory without creating duplicate database records."
          size="md"
        >
          <div className="space-y-4">
            <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-4 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-teal-950">
                <ShieldCheck className="h-4 w-4 text-[#00BFA6]" />
                <span>Single Source of Truth Architecture</span>
              </div>
              <p className="text-[11px] text-teal-900 leading-relaxed">
                The student record maintains its permanent ID ({selectedForSIS.admissionNumber}),
                preserving all admission history, parent communication, and document verification trails.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input
                label="Student Name"
                value={selectedForSIS.studentName}
                disabled
              />

              <Input
                label="Assigned Admission Number"
                value={selectedForSIS.admissionNumber}
                disabled
              />

              <Input
                label="Class & Grade"
                value={selectedForSIS.class}
                disabled
              />

              <Select
                label="Assign Section *"
                value={assignedSection}
                onChange={(e) => setAssignedSection(e.target.value)}
              >
                <option value="A">Section A</option>
                <option value="B">Section B</option>
                <option value="C">Section C</option>
                <option value="Lotus">Lotus (Pre-Primary)</option>
              </Select>

              <Input
                label="Roll Number"
                value={assignedRollNumber}
                placeholder="e.g. 14"
                onChange={(e) => setAssignedRollNumber(e.target.value)}
              />

              <Input
                label="Academic Year"
                value={selectedForSIS.academicSession}
                disabled
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <Button
                variant="outline"
                onClick={() => setSelectedForSIS(null)}
              >
                Cancel
              </Button>
              <Button
                variant="teal"
                icon={<CheckCircle2 className="h-4 w-4" />}
                onClick={handleConvertStudent}
              >
                Confirm & Enroll to SIS
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
