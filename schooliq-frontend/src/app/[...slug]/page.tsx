"use client";

import React from "react";
import { useParams } from "next/navigation";
import { SIDEBAR_NAVIGATION } from "@/data/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageContainer } from "@/components/layout/PageContainer";
import { BreadcrumbNavigation } from "@/components/layout/BreadcrumbNavigation";
import { ComingSoonPage } from "@/components/common/ComingSoonPage";

export default function CatchAllModulePage() {
  const params = useParams();
  const slug = params?.slug;
  const slugArray = Array.isArray(slug) ? slug : slug ? [slug] : [];
  const currentPath = `/${slugArray.join("/")}`;

  let matchedItem = null;
  let matchedGroup = null;

  for (const group of SIDEBAR_NAVIGATION) {
    const item = group.items.find(
      (it) => it.href === currentPath || it.href === `/${slugArray.join("/")}`
    );
    if (item) {
      matchedItem = item;
      matchedGroup = group;
      break;
    }
  }

  const fallbackTitle =
    slugArray.length > 0
      ? slugArray[slugArray.length - 1]
          .split("-")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ")
      : "Module";

  const moduleName = matchedItem ? matchedItem.label : fallbackTitle;
  const categoryName = matchedGroup ? matchedGroup.title : "SchoolIQ Module";
  const description =
    matchedItem?.description ||
    "Upcoming SchoolIQ enterprise module for ANVAYROBO connected schools.";
  const badge = matchedItem?.badge || "Roadmap Feature";

  return (
    <DashboardLayout>
      <PageContainer>
        <div className="mb-4">
          <BreadcrumbNavigation />
        </div>
        <ComingSoonPage
          moduleName={moduleName}
          categoryName={categoryName}
          description={description}
          badge={badge}
        />
      </PageContainer>
    </DashboardLayout>
  );
}
