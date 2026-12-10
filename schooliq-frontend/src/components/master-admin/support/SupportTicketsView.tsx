"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Headphones,
  Search,
  Send,
  RefreshCw,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface TicketMessage {
  id: string;
  senderType: "SCHOOL_USER" | "MASTER_ADMIN";
  senderName: string;
  senderEmail: string;
  message: string;
  createdAt: string;
}

interface MasterTicketRecord {
  id: string;
  ticketNumber: string;
  subject: string;
  moduleKey: string;
  priority: "URGENT" | "HIGH" | "NORMAL";
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  createdByName: string;
  createdByEmail: string;
  createdByRole: string;
  createdAt: string;
  updatedAt: string;
  tenant: {
    id: string;
    name: string;
    schoolCode: string;
  };
  messages: TicketMessage[];
  _count?: {
    messages: number;
  };
}

export const SupportTicketsView: React.FC = () => {
  const [tickets, setTickets] = useState<MasterTicketRecord[]>([]);
  const [selectedTicket, setSelectedTicket] =
    useState<MasterTicketRecord | null>(null);
  const [openCount, setOpenCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const selectedIdRef = useRef<string | null>(null);

  useEffect(() => {
    selectedIdRef.current = selectedTicket?.id || null;
  }, [selectedTicket]);

  const applyTicketSnapshot = useCallback(
    (
      snapshot: {
        list: MasterTicketRecord[];
        openCount: number;
        detailTicket: MasterTicketRecord | null;
      } | null
    ) => {
      if (snapshot) {
        setTickets(snapshot.list);
        setOpenCount(snapshot.openCount);
        setSelectedTicket(snapshot.detailTicket);
      }
      setLoading(false);
    },
    []
  );

  const fetchTicketsSnapshot = useCallback(async () => {
    const params = new URLSearchParams();
    if (statusFilter !== "All") params.set("status", statusFilter);
    if (searchQuery.trim()) params.set("search", searchQuery.trim());

    const res = await fetch(
      `/api/master/tickets${params.toString() ? `?${params.toString()}` : ""}`,
      { cache: "no-store" }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.success) return null;

    const list = (data.tickets || []) as MasterTicketRecord[];
    const activeId = selectedIdRef.current || list[0]?.id;
    let detailTicket: MasterTicketRecord | null = null;
    if (activeId) {
      const detailRes = await fetch(
        `/api/master/tickets/${encodeURIComponent(activeId)}`,
        { cache: "no-store" }
      );
      const detailData = await detailRes.json().catch(() => ({}));
      if (detailRes.ok && detailData?.success && detailData.ticket) {
        detailTicket = detailData.ticket as MasterTicketRecord;
      }
    }

    return {
      list,
      openCount: Number(data.openCount || 0),
      detailTicket,
    };
  }, [searchQuery, statusFilter]);

  const loadTickets = useCallback(async () => {
    try {
      const snapshot = await fetchTicketsSnapshot();
      applyTicketSnapshot(snapshot);
    } catch {
      setErrorMsg("Unable to load tickets from backend.");
      setLoading(false);
    }
  }, [fetchTicketsSnapshot, applyTicketSnapshot]);

  useEffect(() => {
    let active = true;
    const poll = () => {
      fetchTicketsSnapshot()
        .then((snapshot) => {
          if (active) applyTicketSnapshot(snapshot);
        })
        .catch(() => {
          if (active) {
            setErrorMsg("Unable to load tickets from backend.");
            setLoading(false);
          }
        });
    };
    poll();
    const timer = setInterval(poll, 8000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [fetchTicketsSnapshot, applyTicketSnapshot]);

  const handleSelectTicket = async (tk: MasterTicketRecord) => {
    setErrorMsg("");
    try {
      const res = await fetch(`/api/master/tickets/${encodeURIComponent(tk.id)}`, {
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.success && data.ticket) {
        setSelectedTicket(data.ticket as MasterTicketRecord);
      } else {
        setSelectedTicket(tk);
      }
    } catch {
      setSelectedTicket(tk);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selectedTicket?.messages?.length]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    setErrorMsg("");
    setSending(true);
    try {
      const res = await fetch(
        `/api/master/tickets/${encodeURIComponent(selectedTicket.id)}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: replyText.trim() }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        setErrorMsg(data?.message || data?.error || "Failed to send reply.");
        setSending(false);
        return;
      }
      setReplyText("");
      setSelectedTicket(data.ticket as MasterTicketRecord);
      await loadTickets();
    } catch {
      setErrorMsg("Network error while sending reply.");
    } finally {
      setSending(false);
    }
  };

  const handleChangeStatus = async (
    nextStatus: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED"
  ) => {
    if (!selectedTicket) return;
    setErrorMsg("");
    setUpdatingStatus(true);
    try {
      const res = await fetch(
        `/api/master/tickets/${encodeURIComponent(selectedTicket.id)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        setErrorMsg(data?.message || data?.error || "Failed to update status.");
        setUpdatingStatus(false);
        return;
      }
      setSelectedTicket(data.ticket as MasterTicketRecord);
      await loadTickets();
    } catch {
      setErrorMsg("Network error while updating status.");
    } finally {
      setUpdatingStatus(false);
    }
  };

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
                School Support &amp; Issue Chat Console
              </h1>
              <span className="px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                {openCount} Active
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Live tickets from school staff (with automatic email alerts to anvayrobo@gmail.com).
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadTickets()}
          className="text-xs h-8.5"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          Sync Tickets
        </Button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <Card className="border border-slate-200/80 bg-white shadow-xs p-3.5 rounded-2xl">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by ticket #, school name, code, reporter, or subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-xl px-3 py-2 font-medium bg-white w-full sm:w-auto"
          >
            <option value="All">All Statuses ({tickets.length})</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>
      </Card>

      {/* Split Pane Ticket Queue & Live Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs flex flex-col max-h-[600px]">
          <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-200 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
            School Ticket Queue ({tickets.length})
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-400">
                Loading real tickets from database...
              </div>
            ) : tickets.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No support tickets match your filter.
              </div>
            ) : (
              tickets.map((t) => {
                const isSelected = selectedTicket?.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => void handleSelectTicket(t)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-blue-50/70 border-l-4 border-blue-600"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-blue-700">
                          {t.ticketNumber}
                        </span>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[9.5px] font-bold ${
                            t.priority === "URGENT"
                              ? "bg-rose-100 text-rose-700"
                              : t.priority === "HIGH"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {t.priority}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold border ${
                          t.status === "RESOLVED" || t.status === "CLOSED"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : t.status === "IN_PROGRESS"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        {t.status.replace("_", " ")}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-slate-900 line-clamp-1">
                      {t.subject}
                    </div>
                    <div className="flex items-center justify-between mt-1.5 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1 truncate font-medium">
                        <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                        {t.tenant?.name} ({t.tenant?.schoolCode})
                      </span>
                      <span className="font-mono text-[10px] text-slate-400 shrink-0">
                        {t._count?.messages ?? t.messages?.length ?? 0} msgs
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl shadow-xs flex flex-col h-[600px]">
          {!selectedTicket ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <Headphones className="w-10 h-10 text-slate-300 mb-2" />
              <p className="text-sm font-bold text-slate-600">
                Select a ticket from the queue
              </p>
              <p className="text-xs mt-1">
                Read the full conversation, chat back with the school, or resolve the issue.
              </p>
            </div>
          ) : (
            <>
              <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-blue-700">
                      {selectedTicket.ticketNumber}
                    </span>
                    <span className="font-bold text-slate-800">
                      {selectedTicket.tenant?.name}
                    </span>
                    <span className="font-mono text-[10.5px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700">
                      {selectedTicket.tenant?.schoolCode}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                    {selectedTicket.subject}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Reporter: {selectedTicket.createdByName} (
                    {selectedTicket.createdByEmail}) &bull; {selectedTicket.createdByRole}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {selectedTicket.status !== "IN_PROGRESS" && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={updatingStatus}
                      onClick={() => void handleChangeStatus("IN_PROGRESS")}
                      className="h-7 text-[11px]"
                    >
                      <Clock className="w-3 h-3 mr-1" />
                      In Progress
                    </Button>
                  )}
                  {selectedTicket.status !== "RESOLVED" && (
                    <Button
                      type="button"
                      size="sm"
                      disabled={updatingStatus}
                      onClick={() => void handleChangeStatus("RESOLVED")}
                      className="h-7 text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                    >
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Mark Resolved
                    </Button>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F8FAFC]">
                {(selectedTicket.messages || []).map((m) => {
                  const isAdmin = m.senderType === "MASTER_ADMIN";
                  return (
                    <div
                      key={m.id}
                      className={`flex ${isAdmin ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-xs shadow-2xs ${
                          isAdmin
                            ? "bg-[#081B4B] text-white rounded-br-sm"
                            : "bg-white border border-slate-200 text-slate-800 rounded-bl-sm"
                        }`}
                      >
                        <div
                          className={`text-[10px] font-bold mb-1 ${
                            isAdmin ? "text-teal-300" : "text-blue-700"
                          }`}
                        >
                          {m.senderName} ({isAdmin ? "Super Admin" : "School Reporter"})
                        </div>
                        <p className="whitespace-pre-wrap leading-relaxed">
                          {m.message}
                        </p>
                        <div
                          className={`text-[9.5px] mt-1 text-right ${
                            isAdmin ? "text-slate-300" : "text-slate-400"
                          }`}
                        >
                          {new Date(m.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <form
                onSubmit={handleSendReply}
                className="p-3.5 border-t border-slate-100 bg-white flex items-center gap-2"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Reply to school (also emails reporter via Resend)..."
                  className="flex-1 px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={sending || !replyText.trim()}
                  className="h-9 px-4 text-xs bg-blue-600 hover:bg-blue-700 text-white font-bold"
                >
                  {sending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5 mr-1.5" />
                      Send Reply
                    </>
                  )}
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
