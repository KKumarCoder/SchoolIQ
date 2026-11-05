"use client";

import React from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/lib/utils";

export interface ErrorStateProps {
  title?: string;
  message?: React.ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
  showHomeButton?: boolean;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = "Something went wrong",
  message = "An unexpected error occurred while processing this request. Please try again.",
  onRetry,
  retryLabel = "Try Again",
  showHomeButton = false,
  className,
}) => {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center p-8 text-center rounded-3xl border border-rose-200/60 bg-rose-50/30",
        className
      )}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 mb-4 shadow-xs">
        <AlertTriangle className="h-7 w-7 stroke-[1.75]" />
      </div>

      <h3 className="text-sm font-bold text-slate-900 mb-1">{title}</h3>

      <div className="max-w-md text-xs text-slate-600 leading-relaxed mb-5">
        {message}
      </div>

      <div className="flex items-center gap-3">
        {onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            icon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            {retryLabel}
          </Button>
        )}
        {showHomeButton && (
          <Button
            href="/"
            variant="secondary"
            size="sm"
            icon={<Home className="h-3.5 w-3.5" />}
          >
            Back to Dashboard
          </Button>
        )}
      </div>
    </div>
  );
};

