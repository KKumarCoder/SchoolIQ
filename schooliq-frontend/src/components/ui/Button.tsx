"use client";

import React, { forwardRef } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  href?: string;
  variant?:
    | "primary"
    | "secondary"
    | "outline"
    | "ghost"
    | "danger"
    | "teal"
    | "link";
  size?: "xs" | "sm" | "md" | "lg";
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      href,
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      icon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const effectiveLeftIcon = leftIcon || icon;
    const variantStyles = {
      primary:
        "bg-[#2563EB] text-white hover:bg-[#1D4ED8] active:bg-[#1E40AF] shadow-xs focus-visible:ring-blue-500",
      secondary:
        "bg-[#081B4B] text-white hover:bg-[#061438] active:bg-[#040E26] shadow-xs focus-visible:ring-slate-900",
      teal: "bg-[#00BFA6] text-white hover:bg-[#00A892] active:bg-[#00917E] shadow-xs focus-visible:ring-teal-500",
      outline:
        "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 focus-visible:ring-blue-500 shadow-2xs",
      ghost:
        "text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200 focus-visible:ring-slate-400",
      danger:
        "bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 shadow-xs focus-visible:ring-rose-500",
      link: "text-[#2563EB] hover:underline p-0 h-auto font-medium focus-visible:ring-blue-500",
    };

    const sizeStyles = {
      xs: "h-7 px-2.5 text-[11px] rounded-lg gap-1.5",
      sm: "h-8.5 px-3 text-xs rounded-xl gap-2",
      md: "h-10 px-4 text-xs font-semibold rounded-xl gap-2",
      lg: "h-11.5 px-5 text-sm font-semibold rounded-xl gap-2.5",
    };

    const combinedClassName = cn(
      "inline-flex items-center justify-center font-medium transition-all duration-150 select-none cursor-pointer",
      "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2",
      "disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed",
      variantStyles[variant],
      variant !== "link" && sizeStyles[size],
      className
    );

    const content = (
      <>
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin shrink-0" />
        ) : (
          effectiveLeftIcon && <span className="shrink-0">{effectiveLeftIcon}</span>
        )}
        {children && (
          <span className="inline-flex items-center justify-center gap-1.5">
            {children}
          </span>
        )}
        {!isLoading && rightIcon && (
          <span className="shrink-0">{rightIcon}</span>
        )}
      </>
    );

    // If an href is supplied, render as a Next.js Link instead of a nested button to prevent hydration mismatch
    if (href) {
      return (
        <Link
          href={href}
          className={combinedClassName}
          suppressHydrationWarning
        >
          {content}
        </Link>
      );
    }

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={combinedClassName}
        suppressHydrationWarning
        {...props}
      >
        {content}
      </button>
    );
  }
);

Button.displayName = "Button";
