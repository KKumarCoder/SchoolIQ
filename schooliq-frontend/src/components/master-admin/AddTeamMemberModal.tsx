"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { AlertCircle } from "lucide-react";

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
  const [designation, setDesignation] = useState("Onboarding Specialist");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!fullName.trim() || !email.trim() || password.trim().length < 8) {
      setErrorMsg(
        "Full name, official email, and password (minimum 8 characters) are required."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/master/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName.trim(),
          email: email.trim().toLowerCase(),
          password: password.trim(),
          role: "PLATFORM_SUPER_ADMIN",
          designation: designation.trim() || "Platform Admin",
          tenantId: null,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        setErrorMsg(
          data?.message ||
            data?.error ||
            `Failed to create internal admin user (HTTP ${res.status}).`
        );
        return;
      }

      onAdded();
      handleClose();
    } catch {
      setErrorMsg("Network error while creating internal team member.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFullName("");
    setEmail("");
    setDesignation("Onboarding Specialist");
    setPassword("");
    setErrorMsg("");
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create Internal ANVAYROBO Admin Account"
      size="md"
    >
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Full Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="Full Name"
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
            placeholder="member@anvayrobo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Internal Designation
          </label>
          <select
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium bg-white"
          >
            <option value="Platform Super Admin">Platform Super Admin</option>
            <option value="Onboarding Specialist">Onboarding Specialist</option>
            <option value="Technical Support Engineer">
              Technical Support Engineer
            </option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Initial Password (min 8 chars) <span className="text-rose-500">*</span>
          </label>
          <input
            type="password"
            required
            minLength={8}
            placeholder="Strong password (stored hashed via bcrypt)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
          />
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={isSubmitting}
            className="bg-blue-600 text-white font-bold"
          >
            {isSubmitting ? "Saving to DB..." : "Create Account"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
