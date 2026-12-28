"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Bus, Play, Pause, CheckCircle2, XCircle, Plus, RefreshCw } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

interface TripRow {
  id: string;
  tripCode: string;
  tripType: "PICKUP" | "DROP";
  status: "SCHEDULED" | "READY" | "IN_PROGRESS" | "PAUSED" | "COMPLETED" | "CANCELLED";
  serviceDate: string;
  startedAt?: string | null;
  endedAt?: string | null;
  route?: { id: string; name: string } | null;
  vehicle?: { id: string; registrationNumber: string } | null;
  driver?: { id: string; fullName: string; mobile: string } | null;
}

const STATUS_BADGE: Record<string, string> = {
  SCHEDULED: "bg-slate-100 text-slate-700",
  READY: "bg-sky-100 text-sky-700",
  IN_PROGRESS: "bg-emerald-100 text-emerald-700",
  PAUSED: "bg-amber-100 text-amber-700",
  COMPLETED: "bg-blue-100 text-blue-700",
  CANCELLED: "bg-rose-100 text-rose-700",
};

export default function TransportTripsPage() {
  const [trips, setTrips] = useState<TripRow[]>([]);
  const [routes, setRoutes] = useState<Array<{ id: string; name: string }>>([]);
  const [vehicles, setVehicles] = useState<Array<{ id: string; registrationNumber: string }>>([]);
  const [drivers, setDrivers] = useState<Array<{ id: string; fullName: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [tripType, setTripType] = useState<"PICKUP" | "DROP">("PICKUP");
  const [routeId, setRouteId] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [driverId, setDriverId] = useState("");
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [tRes, rRes, vRes, dRes] = await Promise.all([
        fetch("/api/v1/transport/trips", { cache: "no-store" }),
        fetch("/api/v1/transport/routes", { cache: "no-store" }),
        fetch("/api/v1/transport/vehicles", { cache: "no-store" }),
        fetch("/api/v1/transport/drivers", { cache: "no-store" }),
      ]);
      if (tRes.ok) setTrips(await tRes.json());
      if (rRes.ok) setRoutes(await rRes.json());
      if (vRes.ok) setVehicles(await vRes.json());
      if (dRes.ok) setDrivers(await dRes.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!routeId || !vehicleId) return;
    setSaving(true);
    try {
      const res = await fetch("/api/v1/transport/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tripType,
          routeId,
          vehicleId,
          driverId: driverId || null,
        }),
      });
      if (res.ok) {
        setShowForm(false);
        setRouteId("");
        setVehicleId("");
        setDriverId("");
        await loadAll();
      }
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/v1/transport/trips/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) await loadAll();
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-[1440px] space-y-5 px-3 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#06345C] via-[#085A8C] to-[#087E91] p-5 text-white shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <Bus className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold sm:text-xl">Trip Management</h1>
              <p className="text-xs text-sky-100">
                Schedule, start, pause & complete daily school bus trips
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAll}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold hover:bg-white/25"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
            <button
              type="button"
              onClick={() => setShowForm((s) => !s)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-600"
            >
              <Plus className="h-4 w-4" /> New Trip
            </button>
          </div>
        </div>

        {showForm && (
          <form
            onSubmit={handleCreate}
            className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-5 dark:border-slate-700/70 dark:bg-[#112240]"
          >
            <select
              value={tripType}
              onChange={(e) => setTripType(e.target.value as "PICKUP" | "DROP")}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="PICKUP">PICKUP</option>
              <option value="DROP">DROP</option>
            </select>
            <select
              required
              value={routeId}
              onChange={(e) => setRouteId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">Select Route</option>
              {routes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <select
              required
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">Select Vehicle</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.registrationNumber}
                </option>
              ))}
            </select>
            <select
              value={driverId}
              onChange={(e) => setDriverId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">Assign Driver (Optional)</option>
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.fullName}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-xl bg-[#06345C] px-4 py-2 text-xs font-bold text-white hover:bg-[#085A8C] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Create Trip"}
            </button>
          </form>
        )}

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-700/70 dark:bg-[#112240]">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500 dark:border-slate-700 dark:bg-slate-800/60">
              <tr>
                <th className="px-4 py-3">Trip Code</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Route</th>
                <th className="px-4 py-3">Vehicle</th>
                <th className="px-4 py-3">Driver</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    Loading trips...
                  </td>
                </tr>
              ) : trips.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    No trips created yet. Click &ldquo;New Trip&rdquo; to schedule one.
                  </td>
                </tr>
              ) : (
                trips.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                      {t.tripCode}
                    </td>
                    <td className="px-4 py-3 font-semibold">{t.tripType}</td>
                    <td className="px-4 py-3">{t.route?.name || "—"}</td>
                    <td className="px-4 py-3 font-mono">{t.vehicle?.registrationNumber || "—"}</td>
                    <td className="px-4 py-3">{t.driver?.fullName || "—"}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          STATUS_BADGE[t.status] || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {t.status !== "IN_PROGRESS" &&
                          t.status !== "COMPLETED" &&
                          t.status !== "CANCELLED" && (
                            <button
                              type="button"
                              onClick={() => updateStatus(t.id, "IN_PROGRESS")}
                              title="Start Trip"
                              className="cursor-pointer rounded-lg bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                            >
                              <Play className="h-3.5 w-3.5" />
                            </button>
                          )}
                        {t.status === "IN_PROGRESS" && (
                          <button
                            type="button"
                            onClick={() => updateStatus(t.id, "PAUSED")}
                            title="Pause Trip"
                            className="cursor-pointer rounded-lg bg-amber-50 p-1.5 text-amber-700 hover:bg-amber-100"
                          >
                            <Pause className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {t.status === "IN_PROGRESS" && (
                          <button
                            type="button"
                            onClick={() => updateStatus(t.id, "COMPLETED")}
                            title="Complete Trip"
                            className="cursor-pointer rounded-lg bg-blue-50 p-1.5 text-blue-700 hover:bg-blue-100"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {t.status !== "COMPLETED" && t.status !== "CANCELLED" && (
                          <button
                            type="button"
                            onClick={() => updateStatus(t.id, "CANCELLED")}
                            title="Cancel Trip"
                            className="cursor-pointer rounded-lg bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
