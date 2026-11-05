"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  Eye,
  FileCheck2,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Pagination } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AdmissionsNav } from "@/components/admissions/AdmissionsNav";
import { Application, ApplicationStatus } from "@/types/admissions";
import { MOCK_APPLICATIONS } from "@/data/admissions/mockData";

export const ApplicationsListView: React.FC = () => {
  const router = useRouter();
  const [applications] = useState<Application[]>(MOCK_APPLICATIONS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [classFilter, setClassFilter] = useState<string>("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortColumn, setSortColumn] = useState<string>("submissionDate");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  // Filter applications
  const filteredData = useMemo(() => {
    return applications.filter((app) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          app.studentName.toLowerCase().includes(q) ||
          app.applicationNumber.toLowerCase().includes(q) ||
          app.fatherName.toLowerCase().includes(q) ||
          app.guardianMobile.includes(q);
        if (!matches) return false;
      }
      if (statusFilter !== "all" && app.status !== statusFilter) return false;
      if (classFilter !== "all" && app.appliedClass !== classFilter) return false;
      return true;
    });
  }, [applications, searchQuery, statusFilter, classFilter]);

  // Sort
  const sortedData = useMemo(() => {
    return [...filteredData].sort((a, b) => {
      let aVal = a[sortColumn as keyof Application] ?? "";
      let bVal = b[sortColumn as keyof Application] ?? "";
      if (typeof aVal === "string") aVal = aVal.toLowerCase();
      if (typeof bVal === "string") bVal = bVal.toLowerCase();

      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortColumn, sortDirection]);

  // Paginate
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

  const getStatusBadgeVariant = (status: ApplicationStatus) => {
    switch (status) {
      case "draft":
        return "neutral";
      case "submitted":
        return "info";
      case "under_review":
        return "warning";
      case "documents_pending":
        return "danger";
      case "approved":
        return "teal";
      case "admitted":
        return "success";
      case "rejected":
        return "neutral";
    }
  };

  const columns: Column<Application>[] = [
    {
      key: "applicationNumber",
      header: "App Number",
      sortable: true,
      render: (row) => (
        <span className="font-mono text-[11px] font-bold text-[#2563EB]">
          {row.applicationNumber}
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
            {row.fatherName} • {row.guardianMobile}
          </p>
        </div>
      ),
    },
    {
      key: "appliedClass",
      header: "Applied Class",
      sortable: true,
      render: (row) => (
        <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
          {row.appliedClass} ({row.academicYear})
        </span>
      ),
    },
    {
      key: "submissionDate",
      header: "Submitted",
      sortable: true,
      render: (row) => <span className="text-slate-600">{row.submissionDate}</span>,
    },
    {
      key: "assignedReviewer",
      header: "Assigned Reviewer",
      render: (row) => (
        <span className="font-medium text-slate-800">{row.assignedReviewer}</span>
      ),
    },
    {
      key: "status",
      header: "Stage / Status",
      sortable: true,
      render: (row) => (
        <StatusBadge variant={getStatusBadgeVariant(row.status)} size="sm">
          {row.status.replace("_", " ")}
        </StatusBadge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (row) => (
        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
          <Link href={`/admissions/applications/${row.id}`} title="Review Application">
            <button className="p-1.5 rounded-lg text-slate-400 hover:text-[#2563EB] hover:bg-blue-50 transition-colors">
              <Eye className="h-4 w-4" />
            </button>
          </Link>
          <Link href={`/admissions/document-verification?appId=${row.id}`} title="Verify Documents">
            <button className="p-1.5 rounded-lg text-slate-400 hover:text-[#00BFA6] hover:bg-teal-50 transition-colors">
              <FileCheck2 className="h-4 w-4" />
            </button>
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Application Management"
        subtitle="Review, approve, and track submitted admission applications for academic year 2026-2027"
        breadcrumbs={[
          { label: "Admissions CRM", href: "/admissions/overview" },
          { label: "Applications" },
        ]}
        actions={
          <div className="flex items-center gap-2.5">
            <Link href="/admissions/applications/new">
              <Button
                variant="teal"
                size="sm"
                icon={<Plus className="h-4 w-4" />}
              >
                New Application Form
              </Button>
            </Link>
          </div>
        }
      />

      {/* Module Navigation Subbar */}
      <AdmissionsNav />

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="relative w-full sm:max-w-md">
          <Input
            placeholder="Search by student, parent, or application ID..."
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
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-40"
          >
            <option value="all">All Stages</option>
            <option value="submitted">Submitted</option>
            <option value="under_review">Under Review</option>
            <option value="documents_pending">Documents Pending</option>
            <option value="approved">Approved</option>
            <option value="admitted">Admitted</option>
            <option value="rejected">Rejected</option>
          </Select>

          <Select
            value={classFilter}
            onChange={(e) => {
              setClassFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-32"
          >
            <option value="all">All Classes</option>
            <option value="Class 1">Class 1</option>
            <option value="Class 3">Class 3</option>
            <option value="Class 4">Class 4</option>
            <option value="Class 6">Class 6</option>
            <option value="Class 8">Class 8</option>
          </Select>
        </div>
      </div>

      {/* Applications Data Table */}
      <DataTable
        columns={columns}
        data={paginatedData}
        rowKey={(row) => row.id}
        sortColumn={sortColumn}
        sortDirection={sortDirection}
        onSort={handleSort}
        onRowClick={(row) => router.push(`/admissions/applications/${row.id}`)}
      />

      {/* Pagination Bar */}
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
    </div>
  );
};
