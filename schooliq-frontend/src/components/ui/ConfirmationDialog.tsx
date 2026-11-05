"use client";

import React from "react";
import { AlertTriangle, Info, AlertCircle, CheckCircle } from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "./Button";
import { cn } from "@/lib/utils";

export interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "warning" | "info" | "primary";
  isLoading?: boolean;
}

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  isLoading = false,
}) => {
  const iconConfig = {
    danger: {
      icon: AlertCircle,
      bg: "bg-rose-100",
      color: "text-rose-600",
      buttonVariant: "danger" as const,
    },
    warning: {
      icon: AlertTriangle,
      bg: "bg-amber-100",
      color: "text-amber-600",
      buttonVariant: "primary" as const,
    },
    info: {
      icon: Info,
      bg: "bg-blue-100",
      color: "text-blue-600",
      buttonVariant: "primary" as const,
    },
    primary: {
      icon: CheckCircle,
      bg: "bg-teal-100",
      color: "text-teal-600",
      buttonVariant: "teal" as const,
    },
  }[variant];

  const IconComponent = iconConfig.icon;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <div className="flex flex-col items-center text-center p-2">
        <div
          className={cn(
            "flex h-12 w-12 items-center justify-center rounded-2xl mb-4",
            iconConfig.bg
          )}
        >
          <IconComponent className={cn("h-6 w-6", iconConfig.color)} />
        </div>

        <h3 className="text-base font-bold text-slate-900 mb-2">{title}</h3>

        <div className="text-xs text-slate-500 leading-relaxed mb-6">
          {description}
        </div>

        <div className="flex items-center gap-3 w-full">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1"
          >
            {cancelText}
          </Button>
          <Button
            variant={iconConfig.buttonVariant}
            onClick={onConfirm}
            isLoading={isLoading}
            className="flex-1"
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

