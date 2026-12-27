"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { useToast } from "@/components/ui/Toast";

export interface SchoolActivity {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  category: string;
  venue: string;
  incharge: string;
  targetClass?: string;
  status: "Planned" | "In Progress" | "Completed" | "Cancelled";
  notes?: string;
}

const STORAGE_KEY = "schooliq_activities_v1";

const CATEGORIES = [
  "Assembly",
  "ATL / Robotics",
  "Exam / OMR",
  "Sports",
  "Cultural",
  "PTM / Meeting",
  "Other",
];

const STATUSES: SchoolActivity["status"][] = [
  "Planned",
  "In Progress",
  "Completed",
  "Cancelled",
];

function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatTime12(time24: string): string {
  if (!time24) return "";
  const [hStr, m] = time24.split(":");
  let h = parseInt(hStr || "0", 10);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${String(h).padStart(2, "0")}:${m || "00"} ${ampm}`;
}

function getCategoryBadge(cat: string): string {
  const map: Record<string, string> = {
    "ATL / Robotics": "bg-[#1F74C9]/10 text-[#1F74C9] border-[#1F74C9]/20",
    "Exam / OMR": "bg-[#0F294A]/10 dark:bg-sky-400/15 text-[#0F294A] dark:text-sky-300 border-[#0F294A]/15",
    Sports: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
    Assembly: "bg-[#0FA990]/10 text-[#0FA990] border-[#0FA990]/20",
    Cultural: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20",
    "PTM / Meeting": "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
  };
  return map[cat] || "bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20";
}

function getStatusStyle(status: SchoolActivity["status"]): string {
  const map: Record<SchoolActivity["status"], string> = {
    Planned: "bg-[#1F74C9]/10 text-[#1F74C9] border-[#1F74C9]/25",
    "In Progress": "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25",
    Completed: "bg-[#0FA990]/12 text-[#0FA990] border-[#0FA990]/30",
    Cancelled: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25",
  };
  return map[status];
}

function defaultActivities(today: string): SchoolActivity[] {
  return [
    {
      id: "act-101",
      title: "Morning Assembly & Prayer",
      date: today,
      startTime: "08:00",
      endTime: "08:30",
      category: "Assembly",
      venue: "Main Courtyard",
      incharge: "School Principal",
      targetClass: "All Classes",
      status: "Completed",
    },
    {
      id: "act-102",
      title: "ATL Lab Robotics Exhibition Prep",
      date: today,
      startTime: "09:30",
      endTime: "11:00",
      category: "ATL / Robotics",
      venue: "ATL Innovation Lab",
      incharge: "Science Faculty",
      targetClass: "Classes 7–10",
      status: "In Progress",
    },
    {
      id: "act-103",
      title: "Staff Coordination Meeting",
      date: today,
      startTime: "14:00",
      endTime: "14:45",
      category: "PTM / Meeting",
      venue: "Conference Room",
      incharge: "Administration",
      targetClass: "All Faculty",
      status: "Planned",
    },
  ];
}

export const TodayActivitiesPlanCard: React.FC = () => {
  const { toast } = useToast();
  const today = useMemo(() => getTodayIso(), []);
  const [activities, setActivities] = useState<SchoolActivity[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(today);
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("11:00");
  const [category, setCategory] = useState("Assembly");
  const [status, setStatus] = useState<SchoolActivity["status"]>("Planned");
  const [venue, setVenue] = useState("");
  const [incharge, setIncharge] = useState("");

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setActivities(parsed);
            return;
          }
        }
      } catch {
        // ignore parse errors
      }
      const seeded = defaultActivities(today);
      setActivities(seeded);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      } catch {
        // ignore quota errors
      }
    });
    return () => cancelAnimationFrame(id);
  }, [today]);

  const persist = (next: SchoolActivity[]) => {
    setActivities(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  };

  const todayItems = useMemo(
    () =>
      activities
        .filter((a) => a.date === today)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [activities, today]
  );

  const openAdd = () => {
    setEditingId(null);
    setTitle("");
    setDate(today);
    setStartTime("10:00");
    setEndTime("11:00");
    setCategory("Assembly");
    setStatus("Planned");
    setVenue("");
    setIncharge("");
    setModalOpen(true);
  };

  const openEdit = (item: SchoolActivity) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDate(item.date);
    setStartTime(item.startTime);
    setEndTime(item.endTime);
    setCategory(item.category);
    setStatus(item.status);
    setVenue(item.venue);
    setIncharge(item.incharge);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !venue.trim() || !incharge.trim()) return;
    const payload: SchoolActivity = {
      id: editingId || `act-${Date.now()}`,
      title: title.trim(),
      date,
      startTime,
      endTime,
      category,
      status,
      venue: venue.trim(),
      incharge: incharge.trim(),
    };
    const next = editingId
      ? activities.map((x) => (x.id === editingId ? payload : x))
      : [payload, ...activities];
    persist(next);
    setModalOpen(false);
    toast({
      title: editingId ? "Activity updated" : "Activity added",
      variant: "success",
    });
  };

  const handleStatusChange = (id: string, nextStatus: SchoolActivity["status"]) => {
    persist(activities.map((a) => (a.id === id ? { ...a, status: nextStatus } : a)));
  };

  const handleDelete = (id: string) => {
    persist(activities.filter((a) => a.id !== id));
    toast({ title: "Activity removed", variant: "warning" });
  };

  const todayNice = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700/70 dark:bg-[#112240]">
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="mb-4 flex items-start justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-700/60">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0FA990]/10 text-[#0FA990]">
              <CalendarDays className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-[15px] font-bold leading-tight text-[#0F294A] dark:text-white">
                Today Activities Plan
              </h3>
              <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                {todayNice} · {todayItems.length}{" "}
                {todayItems.length === 1 ? "activity" : "activities"} scheduled
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openAdd}
            className="no-btn-anim inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#0FA990] px-2.5 py-1.5 text-[11.5px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0B8A75]"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto pr-1 max-h-[285px]">
          {todayItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-[#F4F7FA]/60 px-4 py-8 text-center dark:border-slate-700 dark:bg-[#0A192F]/50">
              <p className="text-[13px] font-bold text-[#0F294A] dark:text-white">
                No activities planned for today
              </p>
              <p className="mt-1 text-[11.5px] text-slate-500 dark:text-slate-400">
                Click &ldquo;+ Add&rdquo; to schedule today&apos;s school plan.
              </p>
            </div>
          ) : (
            todayItems.map((a) => (
              <div
                key={a.id}
                className="flex flex-col gap-2 rounded-xl border border-slate-200/80 bg-[#F4F7FA]/75 p-3 transition-colors hover:border-[#1F74C9]/40 dark:border-slate-700/70 dark:bg-[#0A192F]/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="shrink-0 rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-[#0F294A] tabular-nums dark:border-slate-700 dark:bg-[#112240] dark:text-sky-300">
                    {formatTime12(a.startTime)} – {formatTime12(a.endTime)}
                  </span>
                  <span
                    className={`truncate rounded-full border px-2 py-0.5 text-[10px] font-bold ${getCategoryBadge(a.category)}`}
                  >
                    {a.category}
                  </span>
                </div>

                <p
                  className={`text-[12.5px] font-bold leading-snug text-[#0F294A] dark:text-white ${
                    a.status === "Cancelled" ? "line-through opacity-60" : ""
                  }`}
                >
                  {a.title}
                </p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10.5px] text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="h-3 w-3 shrink-0 text-[#0FA990]" />
                    {a.venue}
                  </span>
                  <span className="inline-flex items-center gap-1 truncate">
                    <UserCheck className="h-3 w-3 shrink-0 text-[#1F74C9]" />
                    {a.incharge}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-200/60 pt-2 dark:border-slate-700/60">
                  <select
                    value={a.status}
                    onChange={(e) =>
                      handleStatusChange(a.id, e.target.value as SchoolActivity["status"])
                    }
                    className={`h-7 cursor-pointer rounded-lg border px-2 text-[10.5px] font-bold focus:outline-none ${getStatusStyle(a.status)}`}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s} className="bg-white text-slate-900">
                        {s}
                      </option>
                    ))}
                  </select>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(a)}
                      className="no-btn-anim flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-[#1F74C9]/40 hover:text-[#1F74C9] dark:border-slate-700 dark:bg-[#112240]"
                      title="Edit Activity"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(a.id)}
                      className="no-btn-anim flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-rose-300 hover:text-rose-500 dark:border-slate-700 dark:bg-[#112240]"
                      title="Delete Activity"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-[12px] dark:border-slate-700/60">
        <span className="flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400">
          <span className="h-2 w-2 rounded-full bg-[#1F74C9]" />
          Live local sync
        </span>
        <button
          type="button"
          onClick={openAdd}
          className="no-btn-anim inline-flex items-center gap-1 font-bold text-[#0FA990] hover:underline"
        >
          Plan Activity <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4">
          <div
            onClick={() => setModalOpen(false)}
            className="absolute inset-0 bg-[#0A192F]/60 backdrop-blur-xs"
          />
          <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#112240]">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-700">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0FA990]/10 text-[#0FA990]">
                  <CalendarPlus className="h-4 w-4" />
                </div>
                <h3 className="text-[15px] font-bold text-[#0F294A] dark:text-white">
                  {editingId ? "Edit Activity" : "Plan New Activity"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="no-btn-anim rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 overflow-y-auto p-5 text-xs">
              <div>
                <label className="mb-1 block font-bold text-[#0F294A] dark:text-slate-200">
                  Activity Title *
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., ATL Lab Robotics Exhibition Prep"
                  className="h-9 w-full rounded-xl border border-slate-200 bg-[#F4F7FA] px-3 text-xs font-medium dark:border-slate-700 dark:bg-[#0A192F]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="mb-1 block font-bold">Date *</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-[#F4F7FA] px-2.5 text-xs dark:border-slate-700 dark:bg-[#0A192F]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold">Start *</label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-[#F4F7FA] px-2.5 text-xs dark:border-slate-700 dark:bg-[#0A192F]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold">End *</label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-[#F4F7FA] px-2.5 text-xs dark:border-slate-700 dark:bg-[#0A192F]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block font-bold">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-[#F4F7FA] px-2.5 text-xs dark:border-slate-700 dark:bg-[#0A192F]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as SchoolActivity["status"])}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-[#F4F7FA] px-2.5 text-xs dark:border-slate-700 dark:bg-[#0A192F]"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block font-bold">Venue *</label>
                  <input
                    required
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g., Main Courtyard"
                    className="h-9 w-full rounded-xl border border-slate-200 bg-[#F4F7FA] px-3 text-xs dark:border-slate-700 dark:bg-[#0A192F]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold">In-charge *</label>
                  <input
                    required
                    value={incharge}
                    onChange={(e) => setIncharge(e.target.value)}
                    placeholder="e.g., Amit Jakhar"
                    className="h-9 w-full rounded-xl border border-slate-200 bg-[#F4F7FA] px-3 text-xs dark:border-slate-700 dark:bg-[#0A192F]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-700/60">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="no-btn-anim rounded-xl bg-slate-100 px-4 py-2 font-semibold text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="no-btn-anim rounded-xl bg-[#0FA990] px-5 py-2 font-semibold text-white shadow-xs hover:bg-[#0B8A75]"
                >
                  Save Activity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
