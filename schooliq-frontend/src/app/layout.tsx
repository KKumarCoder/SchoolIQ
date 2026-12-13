import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import { DemoBanner } from "@/components/layout/DemoBanner";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#081B4B",
};

export const metadata: Metadata = {
  title: "SchoolIQ | ANVAYROBO – AI-Native School Operating System",
  description: "Next-generation School Operating System & Principal Intelligence Dashboard by ANVAYROBO",
  manifest: "/manifest.json",
  icons: {
    icon: "/icons-anv.png",
    shortcut: "/icons-anv.png",
    apple: "/icons-anv.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "SchoolIQ",
  },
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

