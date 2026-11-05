"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Breadcrumbs, BreadcrumbEntry } from "@/components/ui/Breadcrumbs";
import { NAVIGATION_GROUPS } from "@/data/navigation";

export interface BreadcrumbNavigationProps {
  customItems?: BreadcrumbEntry[];
  className?: string;
}

export const BreadcrumbNavigation: React.FC<BreadcrumbNavigationProps> = ({
  customItems,
  className,
}) => {
  const pathname = usePathname();

  if (customItems) {
    return <Breadcrumbs items={customItems} className={className} />;
  }

  if (pathname === "/") {
    return <Breadcrumbs items={[{ label: "Principal Dashboard" }]} className={className} />;
  }

  // Derive breadcrumbs from navigation configuration or route
  let matchedGroupTitle: string | null = null;
  let matchedItemLabel: string | null = null;

  for (const group of NAVIGATION_GROUPS) {
    for (const item of group.items) {
      if (item.href === pathname) {
        matchedGroupTitle = group.title;
        matchedItemLabel = item.label;
        break;
      }
    }
    if (matchedItemLabel) break;
  }

  const items: BreadcrumbEntry[] = [];

  if (matchedGroupTitle && matchedItemLabel) {
    items.push({ label: matchedGroupTitle });
    items.push({ label: matchedItemLabel });
  } else {
    // Fallback: parse pathname segments
    const segments = pathname.split("/").filter(Boolean);
    segments.forEach((seg, index) => {
      const isLast = index === segments.length - 1;
      const formatted = seg
        .replace(/-/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());

      items.push({
        label: formatted,
        href: isLast ? undefined : `/${segments.slice(0, index + 1).join("/")}`,
      });
    });
  }

  return <Breadcrumbs items={items} className={className} />;
};

