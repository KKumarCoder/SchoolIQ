import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { AdmissionEnquiryChart } from "@/components/dashboard/AdmissionEnquiryChart";
import { FeeCollectionChart } from "@/components/dashboard/FeeCollectionChart";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { BusTrackingCard } from "@/components/dashboard/BusTrackingCard";
import { UpcomingPTMCard } from "@/components/dashboard/UpcomingPTMCard";
import { RecentActivitiesCard } from "@/components/dashboard/RecentActivitiesCard";
import {
  MOCK_KPI_CARDS,
  MOCK_ADMISSION_TREND,
  MOCK_FEE_COLLECTION_DATA,
  MOCK_QUICK_ACTIONS,
  MOCK_BUS_FLEET,
  MOCK_UPCOMING_PTM,
  MOCK_RECENT_ACTIVITIES,
} from "@/data/mockDashboardData";

export default function PrincipalDashboardPage() {
  return (
    <DashboardLayout>
      <div className="space-y-5">
        {/* Dashboard Header */}
        <DashboardHeader />

        {/* 6 KPI Cards in One Row on Desktop */}
        <section aria-label="Key Performance Indicators">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
            {MOCK_KPI_CARDS.map((card) => (
              <MetricCard
                key={card.id}
                title={card.title}
                value={card.value}
                trend={card.trend}
                trendDirection={card.trendDirection}
                icon={card.iconName}
                accentColor={card.accentColor}
                waveColors={card.waveColors}
              />
            ))}
          </div>
        </section>

        {/* Row 1: Admission & Enquiry Overview, Fee Collection Trend, Quick Actions */}
        <section
          aria-label="Overview Charts and Actions"
          className="grid grid-cols-1 lg:grid-cols-12 gap-4"
        >
          {/* Admission & Enquiry Overview (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col">
            <AdmissionEnquiryChart data={MOCK_ADMISSION_TREND} />
          </div>

          {/* Fee Collection Trend (4 Cols) */}
          <div className="lg:col-span-4 flex flex-col">
            <FeeCollectionChart data={MOCK_FEE_COLLECTION_DATA} />
          </div>

          {/* Quick Actions (3 Cols) */}
          <div className="lg:col-span-3 flex flex-col">
            <QuickActions actions={MOCK_QUICK_ACTIONS} />
          </div>
        </section>

        {/* Row 2: Bus Tracking (Live), Upcoming PTM, Recent Activities */}
        <section
          aria-label="Live Operations, Conferences and Activity Feed"
          className="grid grid-cols-1 lg:grid-cols-12 gap-4"
        >
          {/* Bus Tracking Live (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col">
            <BusTrackingCard buses={MOCK_BUS_FLEET} />
          </div>

          {/* Upcoming PTM Conferences (4 Cols) */}
          <div className="lg:col-span-4 flex flex-col">
            <UpcomingPTMCard ptms={MOCK_UPCOMING_PTM} />
          </div>

          {/* Recent Activities (3 Cols) */}
          <div className="lg:col-span-3 flex flex-col">
            <RecentActivitiesCard activities={MOCK_RECENT_ACTIVITIES} />
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
