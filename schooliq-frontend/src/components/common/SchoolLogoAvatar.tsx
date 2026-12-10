"use client";

import React, { useState } from "react";
import { Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface SchoolLogoAvatarProps {
  logoUrl?: string | null;
  name?: string;
  sizeClass?: string;
  className?: string;
  fallbackIcon?: React.ReactNode;
}

export function resolveSchoolLogoSrc(rawUrl?: string | null): string | null {
  const clean = (rawUrl || "").trim();
  if (!clean) return null;
  if (clean.includes("schooliqcrm.anvayrobo.com/")) {
    const keyPart = clean.split("schooliqcrm.anvayrobo.com/")[1];
    if (keyPart) {
      return `/api/media?key=${encodeURIComponent(keyPart)}`;
    }
  }
  return clean;
}

export const SchoolLogoAvatar: React.FC<SchoolLogoAvatarProps> = ({
  logoUrl,
  name = "School",
  sizeClass = "w-9 h-9",
  className,
  fallbackIcon,
}) => {
  const resolvedSrc = resolveSchoolLogoSrc(logoUrl);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(resolvedSrc) && failedSrc !== resolvedSrc;

  return (
    <div
      className={cn(
        "rounded-xl bg-blue-50 border border-blue-200/80 text-blue-700 font-bold flex items-center justify-center shrink-0 overflow-hidden",
        sizeClass,
        className
      )}
    >
      {showImage && resolvedSrc ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={resolvedSrc}
          alt={name}
          className="h-full w-full object-contain p-0.5 bg-white"
          onError={() => setFailedSrc(resolvedSrc)}
        />
      ) : (
        fallbackIcon || <Building2 className="w-4 h-4" />
      )}
    </div>
  );
};

