"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  KeyRound,
  Shield,
  Search,
  Plus,
  Copy,
  RotateCcw,
  Building2,
  Lock,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { getAppBaseUrl } from "@/lib/utils";
import { SchoolTenant } from "@/types/masterAdmin";
import { syncSchoolsFromDb } from "@/services/masterAdminStore";

interface MasterDirectoryUser {
  membershipId: string;
  userId: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  role: string;
  designation?: string | null;
  scope: "INTERNAL_ORG" | "SCHOOL_ROLE";
  isActive: boolean;
  tenantId: string | null;
  tenantCode: string;
  tenantName: string;
  createdAt: string;
}

const ASSIGNABLE_ROLES = [
  { value: "PLATFORM_SUPER_ADMIN", label: "Platform Super Admin (Internal)" },
  { value: "PRINCIPAL", label: "Principal & School Admin" },
  { value: "VICE_PRINCIPAL", label: "Vice Principal" },
  { value: "TEACHER", label: "Faculty / Teacher" },
  { value: "FEE_ACCOUNTANT", label: "Fee Accountant" },
  { value: "TRANSPORT_MANAGER", label: "Transport Manager" },
  { value: "LIBRARIAN", label: "Librarian" },
  { value: "GATE_OPERATOR", label: "Gate Security Operator" },
];

export const UserCredentialsView: React.FC = () => {
  const [users, setUsers] = useState<MasterDirectoryUser[]>([]);
  const [schools, setSchools] = useState<SchoolTenant[]>([]);
  const [summary, setSummary] = useState({
    totalUsers: 0,
    internalCount: 0,
    schoolMembershipsCount: 0,
  });
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [searchQuery, setSearchQuery] = useState("");
  const [scopeFilter, setScopeFilter] = useState<
    "ALL" | "INTERNAL_ORG" | "SCHOOL_ROLE"
  >("ALL");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Create User Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState("PRINCIPAL");
  const [newTenantId, setNewTenantId] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  // Reset Password Modal State
  const [resetTarget, setResetTarget] = useState<MasterDirectoryUser | null>(
    null
  );
  const [resetPwdValue, setResetPwdValue] = useState("");
  const [resetting, setResetting] = useState(false);

  const loadDirectory = useCallback(async () => {
    setErrorMsg(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "25",
        scope: scopeFilter,
      });
      if (searchQuery.trim()) {
        params.set("search", searchQuery.trim());
      }

      const [usersRes, schoolList] = await Promise.all([
        fetch(`/api/master/users?${params.toString()}`, { cache: "no-store" }),
        syncSchoolsFromDb(),
      ]);

      const data = await usersRes.json().catch(() => null);
      if (!usersRes.ok || !data?.success) {
        setErrorMsg(
          data?.message ||
            data?.error ||
            `Failed to load user directory (HTTP ${usersRes.status}).`
        );
        return;
      }

      setUsers(data.items || []);
      setTotal(Number(data.total || 0));
      setTotalPages(Math.max(1, Number(data.totalPages || 1)));
      if (data.summary) setSummary(data.summary);
      setSchools(schoolList);
      if (schoolList.length > 0 && !newTenantId) {
        setNewTenantId(schoolList[0].id);
      }
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Network error loading PostgreSQL user directory."
      );
    } finally {
      setLoading(false);
    }
  }, [page, scopeFilter, searchQuery, newTenantId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadDirectory();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadDirectory]);

  const handleCopyPortalLink = (u: MasterDirectoryUser) => {
    const portalPath =
      u.tenantCode && u.tenantCode !== "ANVAYROBO"
        ? `/portal/${encodeURIComponent(u.tenantCode)}`
        : "/master-admin/login";
    const text = `Institution: ${u.tenantName} (${u.tenantCode})\nName: ${u.fullName}\nRole: ${u.role}\nEmail: ${u.email}\nPortal: ${getAppBaseUrl()}${portalPath}`;
    navigator.clipboard.writeText(text);
    setCopiedId(u.membershipId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError("");
    const isInternal = newRole === "PLATFORM_SUPER_ADMIN";

    if (!newName.trim() || !newEmail.trim() || newPassword.trim().length < 8) {
      setCreateError(
        "Full Name, Email, and Password (min 8 chars) are required."
      );
      return;
    }
    if (!isInternal && !newTenantId) {
      setCreateError("Please select a registered school tenant.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/master/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName.trim(),
          email: newEmail.trim().toLowerCase(),
          password: newPassword.trim(),
          role: newRole,
          tenantId: isInternal ? null : newTenantId,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setCreateError(
          data?.message || data?.error || "Failed to create user account."
        );
        return;
      }

      setIsCreateModalOpen(false);
      setNewName("");
      setNewEmail("");
      setNewPassword("");
      setStatusBanner(
        `User "${data.user.email}" persisted in PostgreSQL (${data.user.role}).`
      );
      await loadDirectory();
    } catch {
      setCreateError("Network error while creating user account.");
    } finally {
      setCreating(false);
    }
  };

  const handleSaveReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget || resetPwdValue.trim().length < 8) return;
    setResetting(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/master/users/${encodeURIComponent(resetTarget.userId)}/reset-password`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ newPassword: resetPwdValue.trim() }),
        }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setErrorMsg(data?.message || data?.error || "Failed to reset password.");
        return;
      }
      setStatusBanner(
        `Password updated cleanly (bcrypt hashed in DB) for ${resetTarget.email}.`
      );
      setResetTarget(null);
      setResetPwdValue("");
    } catch {
      setErrorMsg("Network error while updating password.");
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-5 pb-16">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/master-admin"
              className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors"
            >
              &larr; Back to Master Console
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-xs font-semibold text-slate-500">
              PostgreSQL Identity Directory
            </span>
          </div>
          <h1 className="text-lg font-bold text-slate-900 mt-1 flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-blue-600" />
            <span>User &amp; Role Management</span>
          </h1>
          <p className="text-xs text-slate-500">
            Live paginated accounts in Neon PostgreSQL (password hashes are never exposed via API).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setLoading(true);
              void loadDirectory();
            }}
            className="text-xs h-8"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            size="sm"
            onClick={() => setIsCreateModalOpen(true)}
            className="text-xs h-8 bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            Create User Account
          </Button>
        </div>
      </div>

      {/* Live Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card className="p-4 border border-slate-200/80 bg-white flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase">
              Total DB Users
            </div>
            <div className="text-xl font-bold text-slate-900 mt-0.5">
              {summary.totalUsers}
            </div>
          </div>
          <Shield className="w-5 h-5 text-blue-600" />
        </Card>
        <Card className="p-4 border border-slate-200/80 bg-white flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase">
              Internal Platform Admins
            </div>
            <div className="text-xl font-bold text-slate-900 mt-0.5">
              {summary.internalCount}
            </div>
          </div>
          <Lock className="w-5 h-5 text-purple-600" />
        </Card>
        <Card className="p-4 border border-slate-200/80 bg-white flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase">
              School Role Memberships
            </div>
            <div className="text-xl font-bold text-slate-900 mt-0.5">
              {summary.schoolMembershipsCount}
            </div>
          </div>
          <Building2 className="w-5 h-5 text-teal-600" />
        </Card>
      </div>

      {statusBanner && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              setLoading(true);
              void loadDirectory();
            }}
            className="text-xs h-7 border-rose-300 text-rose-700"
          >
            Retry
          </Button>
        </div>
      )}

      {/* Search & Scope Filters */}
      <Card className="p-3 border border-slate-200/80 bg-white flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by user name, email, school code..."
            value={searchQuery}
            onChange={(e) => {
              setPage(1);
              setSearchQuery(e.target.value);
            }}
            className="w-full pl-9 pr-4 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
          />
        </div>

        <select
          value={scopeFilter}
          onChange={(e) => {
            setPage(1);
            setScopeFilter(e.target.value as "ALL" | "INTERNAL_ORG" | "SCHOOL_ROLE");
          }}
          className="text-xs border border-slate-200 rounded-lg px-3 py-1.5 font-medium bg-white"
        >
          <option value="ALL">All Scopes</option>
          <option value="INTERNAL_ORG">Internal Platform Admins</option>
          <option value="SCHOOL_ROLE">School Portal Users</option>
        </select>
      </Card>

      {/* Users Table */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold text-[10px]">
              <tr>
                <th className="py-3 px-4">User &amp; Email</th>
                <th className="py-3 px-4">Tenant Organization</th>
                <th className="py-3 px-4">Role Scope</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    Loading user directory from Neon DB...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    No user accounts found in database matching your filters.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr
                    key={u.membershipId}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{u.fullName}</div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {u.email}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">
                        {u.tenantName}
                      </div>
                      <span className="font-mono text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-200/50">
                        {u.tenantCode}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {u.role}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {u.isActive ? "Active" : "Disabled"}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleCopyPortalLink(u)}
                          className="text-xs h-7 px-2"
                          title="Copy Portal Details"
                        >
                          <Copy className="w-3 h-3 mr-1" />
                          {copiedId === u.membershipId ? "Copied" : "Copy Info"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setResetTarget(u);
                            setResetPwdValue("");
                          }}
                          className="text-xs h-7 px-2 text-amber-700 border-amber-200 hover:bg-amber-50"
                        >
                          <RotateCcw className="w-3 h-3 mr-1" />
                          Reset Password
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
          <span>
            Page {page} of {totalPages} ({total} total memberships)
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="text-xs h-7.5"
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="text-xs h-7.5"
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      {/* Create User Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create PostgreSQL User & Role Membership"
        size="md"
      >
        <form onSubmit={handleCreateUser} className="p-6 space-y-4">
          {createError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
              {createError}
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Login Email <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Role Scope
            </label>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              {ASSIGNABLE_ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          {newRole !== "PLATFORM_SUPER_ADMIN" && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                School Tenant <span className="text-rose-500">*</span>
              </label>
              <select
                value={newTenantId}
                onChange={(e) => setNewTenantId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                {schools.length === 0 ? (
                  <option value="">No schools registered yet</option>
                ) : (
                  schools.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.schoolCode})
                    </option>
                  ))
                )}
              </select>
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Password (min 8 characters) <span className="text-rose-500">*</span>
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={creating}
              className="bg-blue-600 text-white font-bold"
            >
              {creating ? "Creating..." : "Create User"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        isOpen={!!resetTarget}
        onClose={() => setResetTarget(null)}
        title={`Reset Password (${resetTarget?.email || ""})`}
        size="sm"
      >
        <form onSubmit={handleSaveReset} className="p-6 space-y-4">
          <p className="text-xs text-slate-500">
            Enter a new password (min 8 characters). It will be bcrypt-hashed in PostgreSQL and logged in the Audit Stream.
          </p>
          <input
            type="password"
            required
            minLength={8}
            placeholder="New temporary password"
            value={resetPwdValue}
            onChange={(e) => setResetPwdValue(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setResetTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={resetting || resetPwdValue.trim().length < 8}
              className="bg-amber-600 text-white font-bold"
            >
              {resetting ? "Updating..." : "Confirm Password Reset"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
