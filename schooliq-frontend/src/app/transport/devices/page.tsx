"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Radio, WifiOff, Plus, RefreshCw, Bus, CheckCircle2, AlertCircle } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

interface DeviceRow {
  id: string;
  imei: string;
  simNumber?: string | null;
  status: string;
  isOnline: boolean;
  lastSeenAt?: string | null;
  lastSpeedKmh?: number | null;
  vehicle?: { id: string; registrationNumber: string } | null;
  provider?: { id: string; name: string; code: string } | null;
}

interface VehicleRow {
  id: string;
  registrationNumber: string;
}

export default function TransportGpsDevicesPage() {
  const [devices, setDevices] = useState<DeviceRow[]>([]);
  const [vehicles, setVehicles] = useState<VehicleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  const [imei, setImei] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [simNumber, setSimNumber] = useState("");

  const loadAll = useCallback(async () => {
    try {
      const [dRes, vRes] = await Promise.all([
        fetch("/api/v1/transport/devices", { cache: "no-store" }),
        fetch("/api/v1/transport/vehicles", { cache: "no-store" }),
      ]);
      if (dRes.ok) setDevices(await dRes.json());
      if (vRes.ok) setVehicles(await vRes.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imei.trim()) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/v1/transport/devices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imei: imei.trim(),
          vehicleId: vehicleId || undefined,
          registrationNumber: !vehicleId ? registrationNumber.trim() : undefined,
          simNumber: simNumber.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: "err", msg: data?.message || data?.error || "Failed to save GPS device." });
        return;
      }
      setFeedback({ type: "ok", msg: `IMEI ${imei.trim()} mapped successfully!` });
      setImei("");
      setVehicleId("");
      setRegistrationNumber("");
      setSimNumber("");
      await loadAll();
    } catch {
      setFeedback({ type: "err", msg: "Network error while saving GPS device." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-[1440px] space-y-5 px-3 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#06345C] via-[#085A8C] to-[#087E91] p-5 text-white shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <Radio className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold sm:text-xl">GPS Devices (IMEI Mapping)</h1>
              <p className="text-xs text-sky-100">
                Server: <span className="font-mono font-bold">145.223.18.236:5023</span> (GT06 TCP)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadAll}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold hover:bg-white/25"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>

        {/* Add / Map IMEI Form */}
        <form
          onSubmit={handleSave}
          className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700/70 dark:bg-[#112240]"
        >
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Register &amp; Map GPS Device
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <input
              required
              value={imei}
              onChange={(e) => setImei(e.target.value)}
              placeholder="IMEI Number (e.g. 869364084420421)"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-xs font-semibold outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
            />
            <select
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">Or enter new Bus No →</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.registrationNumber}
                </option>
              ))}
            </select>
            <input
              disabled={Boolean(vehicleId)}
              value={registrationNumber}
              onChange={(e) => setRegistrationNumber(e.target.value)}
              placeholder="Bus Reg. No (e.g. HR-19-0034)"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold uppercase outline-none focus:border-blue-500 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              value={simNumber}
              onChange={(e) => setSimNumber(e.target.value)}
              placeholder="SIM Number (Optional)"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {feedback ? (
              <div
                className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                  feedback.type === "ok" ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                {feedback.type === "ok" ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                {feedback.msg}
              </div>
            ) : (
              <span className="text-[11px] text-slate-400">
                Existing bus select karein ya naya Bus Reg. No likh kar Save karein.
              </span>
            )}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#06345C] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#085A8C] disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {saving ? "Saving..." : "Save & Map IMEI"}
            </button>
          </div>
        </form>

        {/* Mapped Devices Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-700/70 dark:bg-[#112240]">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500 dark:border-slate-700 dark:bg-slate-800/60">
              <tr>
                <th className="px-4 py-3">IMEI Number</th>
                <th className="px-4 py-3">Mapped Bus</th>
                <th className="px-4 py-3">Provider</th>
                <th className="px-4 py-3">SIM</th>
                <th className="px-4 py-3">Last Seen</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                    Loading GPS devices...
                  </td>
                </tr>
              ) : devices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                    No GPS devices registered yet. Add your first IMEI above.
                  </td>
                </tr>
              ) : (
                devices.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                      {d.imei}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Bus className="h-3.5 w-3.5 text-[#087E91]" />
                        {d.vehicle?.registrationNumber || "Unassigned"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {d.provider?.name || "GT06_TCP"}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                      {d.simNumber || "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {d.lastSeenAt ? new Date(d.lastSeenAt).toLocaleString() : "Waiting..."}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          d.isOnline
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {d.isOnline ? <Radio className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                        {d.isOnline ? "Online" : "Offline"}
                      </span>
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
