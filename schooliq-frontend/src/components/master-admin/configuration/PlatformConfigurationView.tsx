"use client";

import React, { useState } from "react";
import {
  Settings,
  Save,
  Cpu,
  CheckCircle2,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export const PlatformConfigurationView: React.FC = () => {
  const [academicSession, setAcademicSession] = useState("2026-2027");
  const [posiflowEndpoint, setPosiflowEndpoint] = useState("ws://127.0.0.1:8089/posiflow/t6900");
  const [realtimeFaceEndpoint, setRealtimeFaceEndpoint] = useState("http://api.schooliq.in/biometrics/realtime304");
  const [realtimeTerminalSerial, setRealtimeTerminalSerial] = useState("RSS20240475119");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-5 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                Platform Global Configuration
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                System Parameters
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Global platform settings, biometric push server endpoints, WhatsApp business API, and feature flags.
            </p>
          </div>
        </div>

        <Button
          size="sm"
          onClick={handleSave}
          className="text-xs h-8.5 bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs"
        >
          <Save className="w-3.5 h-3.5 mr-1" />
          Save Platform Settings
        </Button>
      </div>

      {saved && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Platform configuration saved successfully across all active tenants!</span>
        </div>
      )}

      {/* Grid of Settings Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Hardware & Biometrics Push Endpoints */}
        <Card className="border border-slate-200/80 bg-white shadow-xs p-5 rounded-2xl space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900">Hardware &amp; Biometric Push Endpoints</h3>
              <p className="text-[11px] text-slate-400">Posiflow T-6900 USB and Realtime Pro 304 Mini server</p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Posiflow T-6900 USB HID Web-Socket Listener
              </label>
              <input
                type="text"
                value={posiflowEndpoint}
                onChange={(e) => setPosiflowEndpoint(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-xs bg-slate-50 focus:bg-white"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Realtime Pro 304 Mini Face Push Endpoint
              </label>
              <input
                type="text"
                value={realtimeFaceEndpoint}
                onChange={(e) => setRealtimeFaceEndpoint(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-xs bg-slate-50 focus:bg-white"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Hardware Biometric Master Serial
              </label>
              <input
                type="text"
                value={realtimeTerminalSerial}
                onChange={(e) => setRealtimeTerminalSerial(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-xs bg-slate-50 focus:bg-white"
              />
            </div>
          </div>
        </Card>

        {/* Global Academic & Communication Settings */}
        <Card className="border border-slate-200/80 bg-white shadow-xs p-5 rounded-2xl space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900">Academic Sessions &amp; Communication</h3>
              <p className="text-[11px] text-slate-400">Default session cycle and statutory broadcast rules</p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Default Academic Session
              </label>
              <select
                value={academicSession}
                onChange={(e) => setAcademicSession(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white font-medium"
              >
                <option value="2026-2027">2026-2027 (Active Cycle)</option>
                <option value="2025-2026">2025-2026 (Archived Cycle)</option>
                <option value="2027-2028">2027-2028 (Next Session Planning)</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                WhatsApp Business Cloud API Token
              </label>
              <input
                type="password"
                placeholder="Configured via environment secret"
                defaultValue=""
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-xs bg-slate-50 focus:bg-white"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                DLT Statutory Template Header ID
              </label>
              <input
                type="text"
                defaultValue="SCHLIQ-110245"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono text-xs bg-slate-50 focus:bg-white"
              />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};