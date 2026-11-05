"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface PageContainerProps {
  children: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "7xl" | "full";
  className?: string;
}

const maxWidthClasses = {
  sm: "max-w-screen-sm",
  md: "max-w-screen-md",
  lg: "max-w-screen-lg",
  xl: "max-w-screen-xl",
  "2xl": "max-w-screen-2xl",
  "7xl": "max-w-7xl",
  full: "w-full",
};

export const PageContainer: React.FC<PageContainerProps> = ({
  children,
  maxWidth = "full",
  className,
}) => {
  return (
    <main
      className={cn(
        "flex-1 p-4 sm:p-6 lg:p-8 mx-auto w-full transition-all duration-200",
        maxWidthClasses[maxWidth],
        className
      )}
    >
      {children}
    </main>
  );
};

