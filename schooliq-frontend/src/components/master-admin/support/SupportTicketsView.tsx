"use client";

import React, { useState } from "react";
import {
  Headphones,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface SupportTicket {
  id: string;
  ticketNumber: string;
  schoolName: string;
  schoolCode: string;
  subject: string;
  module: string;
  priority: "Urgent" | "High" | "Normal";
  status: "Open" | "In_Progress" | "Resolved";
  createdAt: string;
  lastReply: string;
}

const TICKETS_DATA: SupportTicket[] = [
  {
    id: "tk-01",
    ticketNumber: "#TK-7842",
    schoolName: "Lloyd Institute of Technology",
    schoolCode: "LLOYD-GN",
    subject: "Posiflow T-6900 USB scanner device timeout on Gate 2",
    module: "Attendance",
    priority: "High",
    status: "Resolved",
    createdAt: "Today, 09:15 AM",
    lastReply: "Driver reinstall resolved COM port collision.",
  },
  {
    id: "tk-02",
    ticketNumber: "#TK-7843",
    schoolName: "Delhi Public School, R.K. Puram",
    schoolCode: "DPS-RKP",
    subject: "Requesting fee receipt numbering prefix change for Term 2",
    module: "Finance",
    priority: "Normal",
    status: "In_Progress",
    createdAt: "Today, 10:45 AM",
    lastReply: "Assigned to Finance Onboarding Specialist.",
  },
  {
    id: "tk-03",
    ticketNumber: "#TK-7844",
    schoolName: "Green Valley International",
    schoolCode: "GVI-UDR",
    subject: "WhatsApp broadcast circular template approval pending",
    module: "Communication",
    priority: "Urgent",
    status: "Open",
    createdAt: "Today, 11:30 AM",
    lastReply: "Awaiting DLT verification approval.",
  },
  {
    id: "tk-04",
    ticketNumber: "#TK-7845",
    schoolName: "St. Xavier's Public School",
    schoolCode: "STX-JODH",
    subject: "Realtime Pro 304 Mini biometric face push sync verification",
    module: "Attendance",
    priority: "Normal",
    status: "Resolved",
    createdAt: "Yesterday, 04:20 PM",
    lastReply: "Face template sync verified with 1,240 records.",
  },
];

export const SupportTicketsView: React.FC = () => {
  const [tickets] = useState<SupportTicket[]>(TICKETS_DATA);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredTickets = tickets.filter((t) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      t.ticketNumber.toLowerCase().includes(q) ||
      t.schoolName.toLowerCase().includes(q) ||
      t.subject.toLowerCase().includes(q) ||
      t.module.toLowerCase().includes(q);

    const matchesStatus = statusFilter === "All" || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-5 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-teal-50 border border-teal-200/60 text-teal-600 flex items-center justify-center font-bold">
            <Headphones className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                School Support &amp; Issue Tickets
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                SLA Helpdesk
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Customer support tickets from school principals, device troubleshooting, and SLA tracking.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button size="sm" className="text-xs h-8.5 bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs">
            + New Ticket (Internal)
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <Card className="border border-slate-200/80 bg-white shadow-xs p-3.5 rounded-2xl">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by ticket #, school name, module, or issue description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs border border-slate-200 rounded-xl px-3 py-2 font-medium bg-white"
            >
              <option value="All">All Statuses ({tickets.length})</option>
              <option value="Open">Open</option>
              <option value="In_Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Tickets Table */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold text-[10px]">
              <tr>
                <th className="py-3 px-4">Ticket Ref &amp; Priority</th>
                <th className="py-3 px-4">School Tenant</th>
                <th className="py-3 px-4">Issue Description</th>
                <th className="py-3 px-4">Target Module</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Created Time</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTickets.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-mono font-bold text-blue-700 text-xs">
                      {t.ticketNumber}
                    </div>
                    <span
                      className={`inline-block px-1.5 py-0.2 rounded text-[9.5px] font-bold mt-1 ${
                        t.priority === "Urgent"
                          ? "bg-rose-50 text-rose-700 border border-rose-200"
                          : t.priority === "High"
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {t.priority}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">{t.schoolName}</div>
                    <span className="font-mono text-[10px] text-slate-400">{t.schoolCode}</span>
                  </td>

                  <td className="py-3.5 px-4 max-w-sm">
                    <div className="font-semibold text-slate-800 line-clamp-1">{t.subject}</div>
                    <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{t.lastReply}</p>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      {t.module}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        t.status === "Resolved"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : t.status === "In_Progress"
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : "bg-rose-50 text-rose-700 border-rose-200"
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {t.status.replace("_", " ")}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-slate-500 text-[11px] font-medium">
                    {t.createdAt}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <Button variant="ghost" size="sm" className="h-7 text-xs font-semibold text-blue-600 hover:text-blue-800">
                      Resolve
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};