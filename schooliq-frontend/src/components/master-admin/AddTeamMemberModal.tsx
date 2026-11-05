"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { MasterTeamRole } from "@/types/masterAdmin";
import { addMasterTeamMember } from "@/services/masterAdminStore";

interface AddTeamMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdded: () => void;
}

export const AddTeamMemberModal: React.FC<AddTeamMemberModalProps> = ({
  isOpen,
  onClose,
  onAdded,
}) => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<MasterTeamRole>("Onboarding_Specialist");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getPermissionsForRole = (r: MasterTeamRole): string[] => {
    switch (r) {
      case "Super_Admin":
        return ["FULL_ACCESS", "REGISTER_SCHOOLS", "MODIFY_MODULES", "RESET_CREDENTIALS", "DELETE_TENANTS"];
      case "Sales_Executive":
        return ["VIEW_DEMOS", "CREATE_TRIALS", "VIEW_PIPELINE"];
      case "Onboarding_Specialist":
        return ["REGISTER_SCHOOLS", "SETUP_DATA_IMPORT", "CONFIGURE_HARDWARE", "TRAIN_STAFF"];
      case "Technical_Support":
        return ["VIEW_DIAGNOSTICS", "RESET_PASSWORDS", "DEVICE_LOGS", "TICKET_MANAGEMENT"];
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email) return;

    setIsSubmitting(true);
    setTimeout(() => {
      addMasterTeamMember({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || "+91 99000 11222",
        role,
        status: "Active",
        assignedSchoolsCount: 0,
        permissions: getPermissionsForRole(role),
      });

      setIsSubmitting(false);
      onAdded();
      handleClose();
    }, 500);
  };

  const handleClose = () => {
    setFullName("");
    setEmail("");
    setPhone("");
    setRole("Onboarding_Specialist");
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Invite Team Member to ANVAYROBO Master Console"
      size="md"
    >
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Full Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Priya Sharma"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Official Email Address <span className="text-rose-500">*</span>
          </label>
          <input
            type="email"
            required
            placeholder="priya@anvayrobo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
          <input
            type="tel"
            placeholder="+91 98765 43210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Internal Platform Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as MasterTeamRole)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
          >
            <option value="Super_Admin">Super Admin (Unlimited Access)</option>
            <option value="Onboarding_Specialist">Onboarding Specialist (Tenant Provisioning)</option>
            <option value="Sales_Executive">Sales Executive (Trial Provisioning & Leads)</option>
            <option value="Technical_Support">Technical Support (Diagnostics & Password Reset)</option>
          </select>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-600">
          <div className="font-bold text-slate-700 mb-1">Role Permissions:</div>
          <div className="flex flex-wrap gap-1">
            {getPermissionsForRole(role).map((p) => (
              <span key={p} className="bg-white border border-slate-200 px-1.5 py-0.5 rounded text-[10px] font-mono text-slate-600">
                {p}
              </span>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
          <Button type="button" variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || !fullName || !email}>
            {isSubmitting ? "Adding..." : "Add Team Member"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
