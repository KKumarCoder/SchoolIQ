"use client";

import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "teal";
  size?: "xs" | "sm" | "md" | "lg";
  label: string; // Accessible aria-label requirement
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      className,
      variant = "ghost",
      size = "md",
      label,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const variantStyles = {
      primary: "bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-xs",
      secondary: "bg-[#081B4B] text-white hover:bg-[#061438] shadow-xs",
      teal: "bg-[#00BFA6] text-white hover:bg-[#00A892] shadow-xs",
      outline:
        "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 shadow-2xs",
      ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
      danger: "text-rose-600 hover:bg-rose-50 hover:text-rose-700",
    };

    const sizeStyles = {
      xs: "h-7 w-7 rounded-lg",
      sm: "h-8.5 w-8.5 rounded-xl",
      md: "h-10 w-10 rounded-xl",
      lg: "h-11.5 w-11.5 rounded-xl",
    };

    return (
      <button
        ref={ref}
        aria-label={label}
        title={label}
        disabled={disabled}
        className={cn(
          "inline-flex items-center justify-center transition-all duration-150 select-none cursor-pointer",
          "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500",
          "disabled:opacity-50 disabled:pointer-events-none",
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

IconButton.displayName = "IconButton";

