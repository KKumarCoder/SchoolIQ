"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bus,
  MapPin,
  Navigation,
  RefreshCw,
  Radio,
  WifiOff,
  List,
  Map as MapIcon,
  Phone,
  Clock,
  ShieldAlert,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

interface LiveVehicle {
  vehicleId: string;
  registrationNumber: string;
  vehicleCode?: string | null;
  capacity: number;
  status: string;
  hasGpsDevice: boolean;
  imei: string | null;
  isOnline: boolean;
  location: {
    latitude: number;
    longitude: number;
    speedKmh: number;
    heading: number | null;
    recordedAt: string | null;
  } | null;
  activeTrip: {
    id: string;
    tripCode: string;
    tripType: string;
    status: string;
    routeName: string | null;
    driverName: string | null;
    driverMobile: string | null;
  } | null;
}

interface Overview {
  totalVehicles: number;
  totalDevices: number;
  onlineDevices: number;
  offlineDevices: number;
  totalDrivers: number;
  totalRoutes: number;
  activeTrips: number;
}

export default function LiveBusTrackingPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [vehicles, setVehicles] = useState<LiveVehicle[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"map" | "list">("map");
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "ONLINE" | "OFFLINE">("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const [ovRes, liveRes] = await Promise.all([
        fetch("/api/v1/transport/overview", { cache: "no-store" }),
        fetch("/api/v1/transport/live", { cache: "no-store" }),
      ]);
      if (!ovRes.ok || !liveRes.ok) {
        const msg =
          ovRes.status === 404
            ? "Transport tracking tables not yet synced. Run prisma db push & restart backend."
            : "Failed to load live bus tracking data.";
        setError(msg);
        return;
      }
      const [ovJson, liveJson] = await Promise.all([ovRes.json(), liveRes.json()]);
      setOverview(ovJson);
      setVehicles(Array.isArray(liveJson) ? liveJson : []);
      setError(null);
    } catch {
      setError("Network error connecting to live tracking service.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const timer = setInterval(() => loadData(false), 15_000);
    return () => clearInterval(timer);
  }, [loadData]);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      if (filter === "ACTIVE") return Boolean(v.activeTrip);
      if (filter === "ONLINE") return v.isOnline;
      if (filter === "OFFLINE") return !v.isOnline;
      return true;
    });
  }, [vehicles, filter]);

  const selected = useMemo(
    () => vehicles.find((v) => v.vehicleId === selectedId) || filteredVehicles[0] || null,
    [vehicles, filteredVehicles, selectedId]
  );

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-[1440px] space-y-5 px-3 py-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#06345C] via-[#085A8C] to-[#087E91] p-5 text-white shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <Bus className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight sm:text-xl">
                Live Bus Tracking
              </h1>
              <p className="text-xs text-sky-100">
                Real-time GPS fleet monitoring • SchoolIQ Powered by AnvayRobo
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadData(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/25"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-700/70 dark:bg-[#112240]">
            <p className="text-[11px] font-semibold text-slate-500">Total Vehicles</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#0F294A] dark:text-white">
              {overview?.totalVehicles ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-700/70 dark:bg-[#112240]">
            <p className="text-[11px] font-semibold text-slate-500">Active Trips</p>
            <p className="mt-1 font-mono text-2xl font-bold text-blue-600 dark:text-blue-400">
              {overview?.activeTrips ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-700/70 dark:bg-[#112240]">
            <p className="text-[11px] font-semibold text-slate-500">GPS Online</p>
            <p className="mt-1 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {overview?.onlineDevices ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-700/70 dark:bg-[#112240]">
            <p className="text-[11px] font-semibold text-slate-500">GPS Offline</p>
            <p className="mt-1 font-mono text-2xl font-bold text-rose-600 dark:text-rose-400">
              {overview?.offlineDevices ?? 0}
            </p>
          </div>
        </div>

        {/* Filters & View Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs dark:border-slate-700/70 dark:bg-[#112240]">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["ALL", "ACTIVE", "ONLINE", "OFFLINE"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                  filter === f
                    ? "bg-[#06345C] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {f === "ALL"
                  ? "All Buses"
                  : f === "ACTIVE"
                    ? "Active Trips"
                    : f === "ONLINE"
                      ? "GPS Online"
                      : "GPS Offline"}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setViewMode("map")}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${
                viewMode === "map"
                  ? "bg-white text-[#06345C] shadow-xs dark:bg-slate-700 dark:text-white"
                  : "text-slate-500"
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" /> Map
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${
                viewMode === "list"
                  ? "bg-white text-[#06345C] shadow-xs dark:bg-slate-700 dark:text-white"
                  : "text-slate-500"
              }`}
            >
              <List className="h-3.5 w-3.5" /> List
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Main Content */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-xs font-semibold text-slate-400 dark:border-slate-700/70 dark:bg-[#112240]">
            Loading live fleet telemetry...
          </div>
        ) : viewMode === "map" ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Map Canvas */}
            <div className="relative min-h-[440px] overflow-hidden rounded-2xl border border-slate-200 bg-[#EAF2FF] shadow-xs lg:col-span-2 dark:border-slate-700/70 dark:bg-[#0D1A33]">
              {(() => {
                const lat = selected?.location?.latitude ?? 28.5921;
                const lng = selected?.location?.longitude ?? 76.2653;
                const delta = selected?.location ? 0.015 : 0.06;
                const bbox = `${lng - delta}%2C${lat - delta}%2C${lng + delta}%2C${lat + delta}`;
                const marker = selected?.location ? `&marker=${lat}%2C${lng}` : "";
                const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik${marker}`;
                return (
                  <iframe
                    title="School Bus Live Map"
                    src={mapUrl}
                    className="h-[440px] w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                );
              })()}

              {/* Floating Live / Waiting Status Overlay */}
              <div className="pointer-events-none absolute left-3 right-3 bottom-3 flex flex-wrap items-center justify-between gap-2">
                {selected?.location ? (
                  <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-white/95 px-3.5 py-2 shadow-md backdrop-blur-sm dark:border-emerald-500/30 dark:bg-[#112240]/95">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                      <Navigation className="h-4 w-4" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                        {selected.registrationNumber} • {selected.location.speedKmh.toFixed(1)} km/h
                      </p>
                      <p className="font-mono text-[10px] text-slate-500 dark:text-slate-300">
                        {selected.location.latitude.toFixed(5)}, {selected.location.longitude.toFixed(5)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-3.5 py-2 text-xs shadow-md backdrop-blur-sm dark:border-slate-700 dark:bg-[#112240]/95">
                    <MapPin className="h-4 w-4 shrink-0 text-[#06345C] dark:text-sky-400" />
                    <span className="font-bold text-[#06345C] dark:text-white">
                      Map Ready • Waiting for GPS Device Signal
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Selected Vehicle Panel */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-700/70 dark:bg-[#112240]">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Fleet Vehicles ({filteredVehicles.length})
              </h2>
              {filteredVehicles.length === 0 ? (
                <p className="mt-6 text-center text-xs text-slate-400">
                  No buses match this filter yet.
                </p>
              ) : (
                <div className="mt-3 max-h-[360px] space-y-2 overflow-y-auto pr-1">
                  {filteredVehicles.map((v) => {
                    const isActive = selected?.vehicleId === v.vehicleId;
                    return (
                      <button
                        key={v.vehicleId}
                        type="button"
                        onClick={() => setSelectedId(v.vehicleId)}
                        className={`w-full cursor-pointer rounded-xl border p-3 text-left transition ${
                          isActive
                            ? "border-[#0878D1] bg-[#EAF2FF]/70 dark:border-sky-500 dark:bg-sky-500/10"
                            : "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                            {v.registrationNumber}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              v.isOnline
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-rose-100 text-rose-700"
                            }`}
                          >
                            {v.isOnline ? (
                              <Radio className="h-3 w-3" />
                            ) : (
                              <WifiOff className="h-3 w-3" />
                            )}
                            {v.isOnline ? "Online" : "Offline"}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {v.activeTrip?.routeName || "No active trip"}
                          {v.imei ? ` • IMEI: ${v.imei}` : " • No GPS device"}
                        </p>
                        {v.activeTrip?.driverName && (
                          <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                            <Phone className="h-3 w-3" /> {v.activeTrip.driverName}
                          </p>
                        )}
                        {v.location?.recordedAt && (
                          <p className="mt-1 flex items-center gap-1 text-[10px] text-slate-400">
                            <Clock className="h-3 w-3" />
                            {new Date(v.location.recordedAt).toLocaleTimeString()}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* List View */
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-700/70 dark:bg-[#112240]">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500 dark:border-slate-700 dark:bg-slate-800/60">
                <tr>
                  <th className="px-4 py-3">Vehicle</th>
                  <th className="px-4 py-3">GPS / IMEI</th>
                  <th className="px-4 py-3">Active Route</th>
                  <th className="px-4 py-3">Driver</th>
                  <th className="px-4 py-3">Speed</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredVehicles.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                      No vehicles registered yet.
                    </td>
                  </tr>
                ) : (
                  filteredVehicles.map((v) => (
                    <tr key={v.vehicleId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                        {v.registrationNumber}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                        {v.imei || "Not mapped"}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {v.activeTrip?.routeName || "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {v.activeTrip?.driverName || "—"}
                      </td>
                      <td className="px-4 py-3 font-mono">
                        {v.location ? `${v.location.speedKmh.toFixed(1)} km/h` : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            v.isOnline
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {v.isOnline ? "GPS Online" : "GPS Offline"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
