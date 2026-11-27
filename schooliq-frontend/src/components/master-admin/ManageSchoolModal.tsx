"use client";

import React, { useState } from "react";
import {
  Building2,
  CheckCircle2,
  Copy,
  Save,
  RotateCcw,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import {
  PLATFORM_MODULES,
  ModuleKey,
  SchoolTenant,
  SchoolStatus,
} from "@/types/masterAdmin";
import {
  updateSchoolModules,
  updateSchoolStatus,
  resetSchoolAdminPassword,
} from "@/services/masterAdminStore";
import { getAppBaseUrl } from "@/lib/utils";

interface ManageSchoolModalProps {
  school: SchoolTenant | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

export const ManageSchoolModal: React.FC<ManageSchoolModalProps> = ({
  school,
  isOpen,
  onClose,
  onUpdated,
}) => {
  if (!school) return null;

  return (
    <ManageSchoolModalContent
      key={school.id}
      school={school}
      isOpen={isOpen}
      onClose={onClose}
      onUpdated={onUpdated}
    />
  );
};

const ManageSchoolModalContent: React.FC<{
  school: SchoolTenant;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
}> = ({ school, isOpen, onClose, onUpdated }) => {
  const [activeTab, setActiveTab] = useState<"modules" | "credentials" | "status">("modules");
  const [selectedModules, setSelectedModules] = useState<ModuleKey[]>(school.enabledModules);
  const [status, setStatus] = useState<SchoolStatus>(school.status);
  const [passwordPreview, setPasswordPreview] = useState(school.adminPasswordPreview);
  const [isCopied, setIsCopied] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState("");

  const toggleModule = (modKey: ModuleKey) => {
    setSelectedModules((prev) =>
      prev.includes(modKey) ? prev.filter((m) => m !== modKey) : [...prev, modKey]
    );
  };

  const handleSaveModules = () => {
    updateSchoolModules(school.id, selectedModules);
    setFeedbackMsg("Module access permissions updated successfully!");
    onUpdated();
    setTimeout(() => setFeedbackMsg(""), 2500);
  };

  const handleSaveStatus = () => {
    updateSchoolStatus(school.id, status);
    setFeedbackMsg(`Tenant status updated to ${status}!`);
    onUpdated();
    setTimeout(() => setFeedbackMsg(""), 2500);
  };

  const handleResetPassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789#@";
    let pwd = "SIQ-";
    for (let i = 0; i < 6; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPasswordPreview(pwd);
    resetSchoolAdminPassword(school.id, pwd);
    setFeedbackMsg("New password generated and saved for tenant admin!");
    onUpdated();
    setTimeout(() => setFeedbackMsg(""), 2500);
  };

  const copyCredentials = () => {
    const text = `SchoolIQ School Login:\nPortal: ${getAppBaseUrl()}/portal/${encodeURIComponent(school.schoolCode)}\nSchool Code: ${school.schoolCode}\nUsername: ${school.adminUsername}\nPassword: ${passwordPreview}`;
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Manage Tenant: ${school.name}`}
      size="lg"
    >
      <div className="p-6 space-y-6">
        {/* Header summary banner */}
        <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm">{school.name}</span>
                <span className="font-mono text-xs px-2 py-0.5 rounded font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  {school.schoolCode}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {school.board} • {school.city}, {school.state} • Plan: {school.plan}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                status === "Active"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : status === "Trial"
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-rose-50 text-rose-700 border-rose-200"
              }`}
            >
              {status}
            </span>
          </div>
        </div>

        {/* Tab selection */}
        <div className="flex border-b border-slate-200 text-xs font-bold gap-4">
          <button
            type="button"
            onClick={() => setActiveTab("modules")}
            className={`pb-2 transition-colors border-b-2 ${
              activeTab === "modules"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            Module Access Control ({selectedModules.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("credentials")}
            className={`pb-2 transition-colors border-b-2 ${
              activeTab === "credentials"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            Admin Credentials & Login
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("status")}
            className={`pb-2 transition-colors border-b-2 ${
              activeTab === "status"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            Subscription & Status
          </button>
        </div>

        {/* Feedback message */}
        {feedbackMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium px-3 py-2 rounded-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{feedbackMsg}</span>
          </div>
        )}

        {/* TAB 1: MODULES */}
        {activeTab === "modules" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Permitted ERP & CRM Modules
                </h4>
                <p className="text-[11px] text-slate-500">
                  Toggle on/off modules for this school. Disabled modules will not appear in their menu.
                </p>
              </div>
              <Button size="sm" onClick={handleSaveModules} className="text-xs">
                <Save className="w-3.5 h-3.5 mr-1.5" />
                Save Module Access
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
              {PLATFORM_MODULES.map((mod) => {
                const isEnabled = selectedModules.includes(mod.key);
                return (
                  <div
                    key={mod.key}
                    onClick={() => toggleModule(mod.key)}
                    className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer select-none ${
                      isEnabled
                        ? "bg-blue-50/70 border-blue-300 shadow-2xs"
                        : "bg-white border-slate-200 hover:border-slate-300 opacity-60"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isEnabled}
                      onChange={() => {}} // Controlled by card click
                      className="mt-0.5 rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-slate-900 flex items-center justify-between">
                        <span>{mod.name}</span>
                        {isEnabled ? (
                          <span className="text-[10px] font-bold text-emerald-600">Active</span>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-400">Locked</span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {mod.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: CREDENTIALS */}
        {activeTab === "credentials" && (
          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Principal & School Admin Login Access
              </h4>
              <p className="text-[11px] text-slate-500">
                Dedicated school login URL for Principal, Teachers &amp; Staff:{" "}
                <code className="text-blue-700 bg-blue-50 px-1 py-0.5 rounded">
                  /portal/{school.schoolCode}
                </code>
                .
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                  Tenant School Code
                </label>
                <div className="font-mono text-sm font-bold text-blue-700 bg-white border border-slate-200 px-3 py-2 rounded-lg">
                  {school.schoolCode}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                  Admin Login Username / Email
                </label>
                <div className="font-mono text-sm text-slate-800 bg-white border border-slate-200 px-3 py-2 rounded-lg">
                  {school.adminUsername}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                  Current / Temporary Password
                </label>
                <div className="flex items-center gap-2">
                  <div className="font-mono text-sm font-bold text-amber-600 bg-white border border-slate-200 px-3 py-2 rounded-lg flex-1">
                    {passwordPreview}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleResetPassword}
                    className="shrink-0 text-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5 mr-1" />
                    Reset Password
                  </Button>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button variant="outline" size="sm" onClick={copyCredentials} className="text-xs">
                  <Copy className="w-3.5 h-3.5 mr-1.5" />
                  {isCopied ? "Copied to Clipboard!" : "Copy Full Login Credentials"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: STATUS & SUBSCRIPTION */}
        {activeTab === "status" && (
          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Tenant Lifecycle Status
              </h4>
              <p className="text-[11px] text-slate-500">
                Suspending a school immediately blocks access for all their teachers and staff.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { key: "Active", desc: "School has full access to permitted modules." },
                { key: "Trial", desc: "60-day evaluation trial mode." },
                { key: "Suspended", desc: "Access locked. Contact sales message shown." },
              ].map((s) => (
                <label
                  key={s.key}
                  onClick={() => setStatus(s.key as SchoolStatus)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    status === s.key
                      ? "bg-blue-50 border-blue-500 shadow-2xs"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-900">{s.key}</span>
                    <input
                      type="radio"
                      name="school_status"
                      checked={status === s.key}
                      onChange={() => {}}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">{s.desc}</p>
                </label>
              ))}
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-400 block font-medium">Subscription Period</span>
                <span className="font-semibold text-slate-700">
                  {school.subscriptionStartDate} to {school.subscriptionEndDate}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Licensed Capacity</span>
                <span className="font-semibold text-slate-700">
                  {school.currentStudentCount} / {school.studentCapacity} Students
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button size="sm" onClick={handleSaveStatus} className="text-xs">
                <Save className="w-3.5 h-3.5 mr-1.5" />
                Update Status
              </Button>
            </div>
          </div>
        )}

        <div className="flex justify-end pt-4 border-t border-slate-200">
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};
