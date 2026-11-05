import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import { DemoBanner } from "@/components/layout/DemoBanner";

export const metadata: Metadata = {
  title: "SchoolIQ | ANVAYROBO – AI-Native School Operating System",
  description: "Next-generation School Operating System & Principal Intelligence Dashboard by ANVAYROBO",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body
        className="min-h-full flex flex-col bg-[#F5F8FC] text-slate-800 selection:bg-teal-500 selection:text-white"
        suppressHydrationWarning
      >
        <ToastProvider>
          <DemoBanner />
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}

