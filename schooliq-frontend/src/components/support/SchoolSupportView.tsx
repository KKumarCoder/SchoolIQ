"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Headphones,
  Send,
  Plus,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Mail,
  Clock,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getActiveAuthSession } from "@/services/masterAdminStore";
import { PLATFORM_MODULES } from "@/types/masterAdmin";

interface TicketMessage {
  id: string;
  senderType: "SCHOOL_USER" | "MASTER_ADMIN";
  senderName: string;
  senderEmail: string;
  message: string;
  createdAt: string;
}

interface SupportTicketItem {
  id: string;
  ticketNumber: string;
  subject: string;
  moduleKey: string;
  priority: "URGENT" | "HIGH" | "NORMAL";
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  createdAt: string;
  updatedAt: string;
  messages: TicketMessage[];
}

export const SchoolSupportView: React.FC = () => {
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [showNewForm, setShowNewForm] = useState(false);

  const [subject, setSubject] = useState("");
  const [moduleKey, setModuleKey] = useState("general");
  const [priority, setPriority] = useState<"NORMAL" | "HIGH" | "URGENT">("NORMAL");
  const [description, setDescription] = useState("");
  const [replyText, setReplyText] = useState("");
  const [bannerMsg, setBannerMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const session = typeof window !== "undefined" ? getActiveAuthSession() : null;
  const enabledModules = session?.tenant?.enabledModules || [];
  const moduleOptions = [
    { key: "general", name: "General / Login / Hardware" },
    ...PLATFORM_MODULES.filter(
      (m) => enabledModules.length === 0 || enabledModules.includes(m.key)
    ).map((m) => ({ key: m.key, name: m.name })),
  ];

  const fetchTicketList = useCallback(async () => {
    const res = await fetch("/api/support/tickets", { cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.success) return null;
    return (data.tickets || []) as SupportTicketItem[];
  }, []);

  const applyTicketList = useCallback((list: SupportTicketItem[] | null) => {
    if (list) {
      setTickets(list);
      setSelectedId((prev) => {
        if (prev && list.some((t) => t.id === prev)) return prev;
        return list[0]?.id || null;
      });
    }
    setLoading(false);
  }, []);

  const loadTickets = useCallback(async () => {
    try {
      const list = await fetchTicketList();
      applyTicketList(list);
    } catch {
      setErrorMsg("Unable to fetch support tickets.");
      setLoading(false);
    }
  }, [fetchTicketList, applyTicketList]);

  useEffect(() => {
    let active = true;
    const poll = () => {
      fetchTicketList()
        .then((list) => {
          if (active) applyTicketList(list);
        })
        .catch(() => {
          if (active) {
            setErrorMsg("Unable to fetch support tickets.");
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
  }, [fetchTicketList, applyTicketList]);

  const selectedTicket =
    tickets.find((t) => t.id === selectedId) || tickets[0] || null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selectedTicket?.messages.length]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setBannerMsg("");
    if (!subject.trim() || !description.trim()) {
      setErrorMsg("Please enter a subject and issue description.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subject.trim(),
          moduleKey,
          priority,
          message: description.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        setErrorMsg(data?.message || data?.error || "Failed to create ticket.");
        setCreating(false);
        return;
      }

      const created = data.ticket as SupportTicketItem;
      setSubject("");
      setDescription("");
      setPriority("NORMAL");
      setShowNewForm(false);
      setBannerMsg(
        `Ticket ${created.ticketNumber} created & notification sent to ANVAYROBO Admin (anvayrobo@gmail.com).`
      );
      await loadTickets();
      setSelectedId(created.id);
    } catch {
      setErrorMsg("Network error while creating ticket.");
    } finally {
      setCreating(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    setErrorMsg("");
    setSendingReply(true);
    try {
      const res = await fetch(
        `/api/support/tickets/${encodeURIComponent(selectedTicket.id)}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: replyText.trim() }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        setErrorMsg(data?.message || data?.error || "Failed to send message.");
        setSendingReply(false);
        return;
      }
      setReplyText("");
      await loadTickets();
    } catch {
      setErrorMsg("Network error while sending reply.");
    } finally {
      setSendingReply(false);
    }
  };

  return (
    <div className="space-y-5 pb-14">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-200/70 text-[#0264A5] flex items-center justify-center">
            <Headphones className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">
              Helpdesk &amp; Live Support Chat
            </h1>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#0284C7]" />
              <span>
                Raise any issue directly to ANVAYROBO Admin (alerts go to{" "}
                <strong className="text-slate-700">anvayrobo@gmail.com</strong> &amp; Admin Console)
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadTickets()}
            className="text-xs h-9"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Refresh
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => setShowNewForm((prev) => !prev)}
            className="text-xs h-9 bg-[#0264A5] hover:bg-[#045B9E] text-white font-bold"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            {showNewForm ? "Close Form" : "Raise Issue Ticket"}
          </Button>
        </div>
      </div>

      {bannerMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{bannerMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* New Ticket Drawer Card */}
      {showNewForm && (
        <Card className="p-5 bg-white border border-sky-200/80 rounded-2xl shadow-xs">
          <form onSubmit={handleCreateTicket} className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h2 className="text-sm font-bold text-slate-900">
                Create New Support Ticket
              </h2>
              <span className="text-[11px] font-semibold text-slate-500">
                School: {session?.tenant?.name || "Active School"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">
                  Issue Subject *
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Fee receipt logo not updating / Attendance scanner offline"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0264A5]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Target Module
                </label>
                <select
                  value={moduleKey}
                  onChange={(e) => setModuleKey(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#0264A5]"
                >
                  {moduleOptions.map((m) => (
                    <option key={m.key} value={m.key}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">
                  Describe Your Issue *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain the issue or change needed. This starts a live chat with ANVAYROBO Support."
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0264A5]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as "NORMAL" | "HIGH" | "URGENT")
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#0264A5]"
                >
                  <option value="NORMAL">Normal</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
                <p className="text-[10.5px] text-slate-400 mt-1.5">
                  Urgent &amp; High priority tickets notify admin immediately.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowNewForm(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={creating}
                className="text-xs bg-[#0264A5] hover:bg-[#045B9E] text-white font-bold"
              >
                {creating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5 mr-1.5" />
                    Submit Ticket &amp; Start Chat
                  </>
                )}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Split Pane: Ticket List + Live Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left List */}
        <div className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs flex flex-col max-h-[580px]">
          <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              My School Tickets ({tickets.length})
            </span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-400">
                Loading support tickets...
              </div>
            ) : tickets.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs font-semibold text-slate-600">
                  No tickets raised yet
                </p>
                <p className="text-[11px] text-slate-400">
                  Click &ldquo;Raise Issue Ticket&rdquo; to chat with ANVAYROBO support.
                </p>
              </div>
            ) : (
              tickets.map((tk) => {
                const active = selectedTicket?.id === tk.id;
                return (
                  <button
                    key={tk.id}
                    type="button"
                    onClick={() => setSelectedId(tk.id)}
                    className={`w-full text-left p-3.5 transition-colors cursor-pointer ${
                      active
                        ? "bg-sky-50/80 border-l-4 border-[#0264A5]"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-mono text-[11px] font-bold text-[#0264A5]">
                        {tk.ticketNumber}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold border ${
                          tk.status === "RESOLVED" || tk.status === "CLOSED"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : tk.status === "IN_PROGRESS"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        {tk.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 line-clamp-1">
                      {tk.subject}
                    </p>
                    <div className="flex items-center justify-between mt-1.5 text-[10.5px] text-slate-400">
                      <span className="uppercase font-semibold">{tk.moduleKey}</span>
                      <span>{tk.messages?.length || 0} msgs</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Live Chat Panel */}
        <div className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl shadow-xs flex flex-col h-[580px]">
          {!selectedTicket ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 space-y-2">
              <Headphones className="w-10 h-10 text-slate-300" />
              <p className="text-sm font-bold text-slate-600">
                Select a ticket or raise a new issue
              </p>
              <p className="text-xs max-w-sm">
                Messages appear here in real time and also trigger notifications to anvayrobo@gmail.com.
              </p>
            </div>
          ) : (
            <>
              <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#0264A5]">
                      {selectedTicket.ticketNumber}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200/70 text-slate-700 uppercase">
                      {selectedTicket.moduleKey}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        selectedTicket.priority === "URGENT"
                          ? "bg-rose-100 text-rose-700"
                          : selectedTicket.priority === "HIGH"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-sky-100 text-sky-700"
                      }`}
                    >
                      {selectedTicket.priority}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                    {selectedTicket.subject}
                  </h3>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{selectedTicket.status.replace("_", " ")}</span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F8FAFC]">
                {selectedTicket.messages.map((m) => {
                  const isSchool = m.senderType === "SCHOOL_USER";
                  return (
                    <div
                      key={m.id}
                      className={`flex ${isSchool ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-xs shadow-2xs ${
                          isSchool
                            ? "bg-[#0264A5] text-white rounded-br-sm"
                            : "bg-white border border-slate-200 text-slate-800 rounded-bl-sm"
                        }`}
                      >
                        <div
                          className={`text-[10px] font-bold mb-1 ${
                            isSchool ? "text-sky-100" : "text-[#0264A5]"
                          }`}
                        >
                          {m.senderName} (
                          {isSchool ? "School Staff" : "ANVAYROBO Support"})
                        </div>
                        <p className="whitespace-pre-wrap leading-relaxed">
                          {m.message}
                        </p>
                        <div
                          className={`text-[9.5px] mt-1 text-right ${
                            isSchool ? "text-sky-200" : "text-slate-400"
                          }`}
                        >
                          {new Date(m.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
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
                  placeholder="Type a message to ANVAYROBO Support..."
                  className="flex-1 px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0264A5]"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={sendingReply || !replyText.trim()}
                  className="h-9 px-4 text-xs bg-[#0264A5] hover:bg-[#045B9E] text-white font-bold"
                >
                  {sendingReply ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5 mr-1.5" />
                      Send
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

