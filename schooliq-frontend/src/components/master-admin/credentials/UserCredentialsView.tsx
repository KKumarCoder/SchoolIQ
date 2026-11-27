"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  KeyRound,
  Shield,
  Search,
  Plus,
  Copy,
  Eye,
  EyeOff,
  RotateCcw,
  CheckCircle2,
  Building2,
  Lock,
  Sparkles,
  ExternalLink,
  Mail,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { getAppBaseUrl } from "@/lib/utils";
import {
  UserCredentialAccount,
  RoleScope,
  MasterTeamRole,
  SchoolRoleType,
} from "@/types/masterAdmin";
import {
  getUserCredentials,
  createUserCredentialAccount,
  resetUserPassword,
  getMasterSchools,
} from "@/services/masterAdminStore";

export const UserCredentialsView: React.FC = () => {
  const [credentials, setCredentials] = useState<UserCredentialAccount[]>(() => {
    return typeof window !== "undefined" ? getUserCredentials() : [];
  });
  const [schools] = useState(() => {
    return typeof window !== "undefined" ? getMasterSchools() : [];
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [scopeFilter, setScopeFilter] = useState<"ALL" | RoleScope>("ALL");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [emailSentId, setEmailSentId] = useState<string | null>(null);
  const [isEmailingId, setIsEmailingId] = useState<string | null>(null);

  const handleSendEmail = async (c: UserCredentialAccount) => {
    setIsEmailingId(c.id);
    try {
      const school = schools.find((s) => s.schoolCode === c.tenantCode);
      const res = await fetch("/api/master/send-onboarding-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolName: c.tenantName,
          schoolCode: c.tenantCode,
          principalName: c.fullName,
          adminUsername: c.loginIdentifier,
          adminPasswordPreview: c.plainPasswordPreview,
          plan: school?.plan || "Enterprise",
          enabledModules: school?.enabledModules || [
            "admissions",
            "academics",
            "attendance",
          ],
          contactEmail: c.loginIdentifier,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setEmailSentId(c.id);
        setTimeout(() => setEmailSentId(null), 3000);
      } else {
        alert(`Email dispatch error: ${data.error || "Failed to send email."}`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error sending email";
      alert(msg);
    } finally {
      setIsEmailingId(null);
    }
  };

  // New Credential Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newScope, setNewScope] = useState<RoleScope>("SCHOOL_ROLE");
  const [selectedSchoolCode, setSelectedSchoolCode] = useState("ANVAYROBO-01");
  const [newFullName, setNewFullName] = useState("");
  const [newLoginId, setNewLoginId] = useState("");
  const [newPhone, setNewPhone] = useState("+91 98000 11222");
  const [newOrgRole, setNewOrgRole] = useState<MasterTeamRole>("Onboarding_Specialist");
  const [newSchoolRole, setNewSchoolRole] = useState<SchoolRoleType>("Fee_Accountant");
  const [newPassword, setNewPassword] = useState("SchoolIQ@2026");
  const [showPasswordMap, setShowPasswordMap] = useState<Record<string, boolean>>({});

  // Reset Password Modal
  const [activeAccountForReset, setActiveAccountForReset] = useState<UserCredentialAccount | null>(null);
  const [resetPwdValue, setResetPwdValue] = useState("");

  const refreshData = () => {
    setCredentials(getUserCredentials());
  };

  useEffect(() => {
    const handleUpdate = () => refreshData();
    window.addEventListener("schooliq_credentials_updated", handleUpdate);
    return () => window.removeEventListener("schooliq_credentials_updated", handleUpdate);
  }, []);

  const filteredCredentials = useMemo(() => {
    return credentials.filter((c) => {
      const matchesSearch =
        c.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.loginIdentifier.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.tenantCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.roleDisplayName.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesScope = scopeFilter === "ALL" || c.scope === scopeFilter;
      return matchesSearch && matchesScope;
    });
  }, [credentials, searchQuery, scopeFilter]);

  const handleTogglePasswordVisibility = (id: string) => {
    setShowPasswordMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyCredentials = (c: UserCredentialAccount) => {
    const portalPath =
      c.tenantCode && c.tenantCode !== "ANVAYROBO"
        ? `/portal/${encodeURIComponent(c.tenantCode)}`
        : "";
    const text = `*Official SchoolIQ ERP Credentials:*\n🏢 Institution / Org: ${c.tenantName} (${c.tenantCode})\n👤 Name: ${c.fullName}\n🔑 Role: ${c.roleDisplayName}\n🌐 Login Portal: ${getAppBaseUrl()}${portalPath || "/"}\n📧 Login ID / Username: ${c.loginIdentifier}\n🔒 Password: ${c.plainPasswordPreview}`;
    navigator.clipboard.writeText(text);
    setCopiedId(c.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRegeneratePassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789#@";
    let pwd = "SIQ#";
    for (let i = 0; i < 6; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewPassword(pwd);
  };

  const handleCreateCredential = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName || !newLoginId) return;

    let tenantName = "ANVAYROBO Platform Org";
    let tenantCode = "ANVAYROBO";
    let roleKey: MasterTeamRole | SchoolRoleType = newOrgRole;
    let roleDisplayName = newOrgRole.replace("_", " ");

    if (newScope === "SCHOOL_ROLE") {
      const sch = schools.find((s) => s.schoolCode === selectedSchoolCode);
      tenantName = sch ? sch.name : selectedSchoolCode;
      tenantCode = selectedSchoolCode;
      roleKey = newSchoolRole;
      roleDisplayName = newSchoolRole.replace("_", " ");
    }

    createUserCredentialAccount({
      tenantCode,
      tenantName,
      scope: newScope,
      fullName: newFullName.trim(),
      loginIdentifier: newLoginId.trim(),
      plainPasswordPreview: newPassword.trim(),
      roleKey,
      roleDisplayName,
      permissions: [roleDisplayName.toUpperCase()],
      contactPhone: newPhone.trim(),
      status: "Active",
      mustChangePasswordOnLogin: false,
    });

    setIsCreateModalOpen(false);
    setNewFullName("");
    setNewLoginId("");
    refreshData();
  };

  const handleOpenReset = (acc: UserCredentialAccount) => {
    setActiveAccountForReset(acc);
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@";
    let pwd = "Reset#";
    for (let i = 0; i < 6; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setResetPwdValue(pwd);
  };

  const handleSaveReset = () => {
    if (!activeAccountForReset) return;
    resetUserPassword(activeAccountForReset.id, resetPwdValue);
    setActiveAccountForReset(null);
    refreshData();
  };

  return (
    <div className="space-y-5 pb-16">
      {/* Top Header */}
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
            <span className="text-xs font-semibold text-slate-500">Security Vault</span>
          </div>
          <h1 className="text-lg font-bold text-slate-900 mt-1 flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-blue-600" />
            <span>Role &amp; Login Credential Vault</span>
          </h1>
          <p className="text-xs text-slate-500">
            Every assigned role is mapped to an active Login ID and secure temporary password.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/" target="_blank">
            <Button variant="outline" size="sm" className="text-xs h-8">
              <ExternalLink className="w-3.5 h-3.5 mr-1" />
              Open Login Portal
            </Button>
          </Link>

          <Button
            size="sm"
            onClick={() => {
              handleRegeneratePassword();
              setIsCreateModalOpen(true);
            }}
            className="text-xs h-8 bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            Assign Role &amp; Create Credentials
          </Button>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <Card className="border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Active Credentials
            </span>
            <KeyRound className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1.5">{credentials.length}</div>
          <div className="text-[11px] text-emerald-600 font-medium mt-0.5">
            Active login identities
          </div>
        </Card>

        <Card className="border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Platform Org Team
            </span>
            <Shield className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1.5">
            {credentials.filter((c) => c.scope === "INTERNAL_ORG").length}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">ANVAYROBO employees</div>
        </Card>

        <Card className="border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              School Staff Accounts
            </span>
            <Building2 className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1.5">
            {credentials.filter((c) => c.scope === "SCHOOL_ROLE").length}
          </div>
          <div className="text-[11px] text-teal-600 font-medium mt-0.5">
            Principals &amp; Staff Roles
          </div>
        </Card>

        <Card className="border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Authentication Method
            </span>
            <Lock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1.5">Tenant Scoped</div>
          <div className="text-[11px] text-slate-500 mt-0.5">School Code + Email + Password</div>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-3 flex flex-col md:flex-row items-center justify-between gap-3 shadow-xs">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, login ID, tenant code, or role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={scopeFilter}
            onChange={(e) => setScopeFilter(e.target.value as "ALL" | RoleScope)}
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">All Scopes</option>
            <option value="INTERNAL_ORG">ANVAYROBO Internal Org</option>
            <option value="SCHOOL_ROLE">School Level Roles</option>
          </select>
        </div>
      </div>

      {/* Credentials Table */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold text-[10px]">
              <tr>
                <th className="py-3 px-4">User Identity &amp; Contact</th>
                <th className="py-3 px-4">Scope &amp; Institution</th>
                <th className="py-3 px-4">Assigned Role</th>
                <th className="py-3 px-4">Login Username / Email</th>
                <th className="py-3 px-4">Temporary Password</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCredentials.map((c) => {
                const isPasswordShown = !!showPasswordMap[c.id];
                return (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* User Identity */}
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{c.fullName}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {c.contactPhone || "No Mobile"}
                      </div>
                    </td>

                    {/* Scope & Tenant */}
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800">{c.tenantName}</div>
                      <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded font-mono font-bold text-[10px] bg-blue-50 text-blue-700 border border-blue-200">
                        Code: {c.tenantCode}
                      </span>
                    </td>

                    {/* Assigned Role */}
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${c.scope === "INTERNAL_ORG"
                            ? "bg-purple-50 text-purple-700 border border-purple-200"
                            : "bg-teal-50 text-teal-800 border border-teal-200"
                          }`}
                      >
                        {c.roleDisplayName}
                      </span>
                    </td>

                    {/* Login Username */}
                    <td className="py-3 px-4">
                      <div className="font-mono text-xs font-semibold text-slate-800">
                        {c.loginIdentifier}
                      </div>
                    </td>

                    {/* Password Preview */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          {isPasswordShown ? c.plainPasswordPreview : "••••••••••••"}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleTogglePasswordVisibility(c.id)}
                          className="text-slate-400 hover:text-slate-600 transition-colors"
                          title={isPasswordShown ? "Hide Password" : "Show Password"}
                        >
                          {isPasswordShown ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {c.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSendEmail(c)}
                          disabled={isEmailingId === c.id}
                          className="px-2 py-1 rounded-md border border-blue-200 bg-blue-50/70 hover:bg-blue-100 text-blue-700 font-medium text-[11px] flex items-center gap-1 transition-all"
                          title="Send Official Credentials Email via Resend"
                        >
                          {emailSentId === c.id ? (
                            <span className="text-emerald-700 font-bold flex items-center gap-0.5">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Sent!
                            </span>
                          ) : isEmailingId === c.id ? (
                            <span className="flex items-center gap-0.5">
                              <RefreshCw className="w-3 h-3 animate-spin" /> Sending...
                            </span>
                          ) : (
                            <>
                              <Mail className="w-3 h-3 text-blue-600" /> Email
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopyCredentials(c)}
                          className="px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium text-[11px] flex items-center gap-1 transition-all"
                          title="Copy Full Credentials for WhatsApp/Email"
                        >
                          {copiedId === c.id ? (
                            <span className="text-emerald-600 font-bold flex items-center gap-0.5">
                              <CheckCircle2 className="w-3 h-3" /> Copied
                            </span>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" /> Copy
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenReset(c)}
                          className="px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium text-[11px] flex items-center gap-1 transition-all"
                          title="Reset Password"
                        >
                          <RotateCcw className="w-3 h-3 text-amber-600" /> Reset
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE CREDENTIAL MODAL */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Assign Role & Generate Login Credentials"
        size="md"
      >
        <form onSubmit={handleCreateCredential} className="p-5 space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Organization Scope</label>
            <div className="grid grid-cols-2 gap-2">
              <label
                onClick={() => setNewScope("SCHOOL_ROLE")}
                className={`p-2.5 rounded-xl border cursor-pointer select-none ${newScope === "SCHOOL_ROLE"
                    ? "bg-blue-50 border-blue-500 font-bold text-blue-800"
                    : "bg-white border-slate-200"
                  }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="scope_radio"
                    checked={newScope === "SCHOOL_ROLE"}
                    onChange={() => { }}
                  />
                  <span>School Level Role</span>
                </div>
              </label>

              <label
                onClick={() => setNewScope("INTERNAL_ORG")}
                className={`p-2.5 rounded-xl border cursor-pointer select-none ${newScope === "INTERNAL_ORG"
                    ? "bg-purple-50 border-purple-500 font-bold text-purple-800"
                    : "bg-white border-slate-200"
                  }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="scope_radio"
                    checked={newScope === "INTERNAL_ORG"}
                    onChange={() => { }}
                  />
                  <span>ANVAYROBO Platform Org</span>
                </div>
              </label>
            </div>
          </div>

          {newScope === "SCHOOL_ROLE" && (
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Select School Tenant <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedSchoolCode}
                onChange={(e) => setSelectedSchoolCode(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
              >
                {schools.map((s) => (
                  <option key={s.id} value={s.schoolCode}>
                    {s.name} ({s.schoolCode})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Select Role to Assign <span className="text-rose-500">*</span>
            </label>
            {newScope === "SCHOOL_ROLE" ? (
              <select
                value={newSchoolRole}
                onChange={(e) => setNewSchoolRole(e.target.value as SchoolRoleType)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
              >
                <option value="Principal_SchoolAdmin">School Admin / Principal</option>
                <option value="VicePrincipal_AcademicHead">Vice Principal / Academic Coordinator</option>
                <option value="Fee_Accountant">Fee Cashier &amp; Accountant</option>
                <option value="Class_Teacher">Class Teacher / Faculty</option>
                <option value="HR_Payroll_Manager">HR &amp; Payroll Manager</option>
                <option value="Transport_Manager">Transport &amp; Bus Fleet Head</option>
                <option value="Librarian">Librarian</option>
                <option value="FrontDesk_Receptionist">Front Desk / Admissions Counselor</option>
              </select>
            ) : (
              <select
                value={newOrgRole}
                onChange={(e) => setNewOrgRole(e.target.value as MasterTeamRole)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
              >
                <option value="Super_Admin">Super Admin (Unlimited Access)</option>
                <option value="Onboarding_Specialist">Onboarding Specialist</option>
                <option value="Sales_Executive">Sales Executive</option>
                <option value="Technical_Support">Technical Support Engineer</option>
              </select>
            )}
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Ramesh Chandra"
              value={newFullName}
              onChange={(e) => setNewFullName(e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Official Login ID / Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                required
                placeholder="ramesh@school.edu.in"
                value={newLoginId}
                onChange={(e) => setNewLoginId(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Contact Phone</label>
              <input
                type="tel"
                placeholder="+91 98112 34567"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Auto-Generated Secure Password
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono font-bold text-amber-700 text-xs bg-amber-50/50"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleRegeneratePassword}
                className="h-8 text-xs shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5 mr-1" /> Regenerate
              </Button>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" className="bg-blue-600 hover:bg-blue-700 text-white font-bold">
              Generate &amp; Activate Credentials
            </Button>
          </div>
        </form>
      </Modal>

      {/* RESET PASSWORD MODAL */}
      {activeAccountForReset && (
        <Modal
          isOpen={!!activeAccountForReset}
          onClose={() => setActiveAccountForReset(null)}
          title={`Reset Password: ${activeAccountForReset.fullName}`}
          size="sm"
        >
          <div className="p-5 space-y-4 text-xs">
            <p className="text-slate-500">
              Generate a new temporary password for{" "}
              <strong className="text-slate-800">{activeAccountForReset.loginIdentifier}</strong>.
            </p>

            <div>
              <label className="block font-bold text-slate-700 mb-1">New Temporary Password</label>
              <input
                type="text"
                value={resetPwdValue}
                onChange={(e) => setResetPwdValue(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono font-bold text-amber-700 bg-amber-50/60"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveAccountForReset(null)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSaveReset}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold"
              >
                Save New Password
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
